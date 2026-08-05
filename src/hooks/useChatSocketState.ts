import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { SocketEventBus, SocketOfflineCache } from "@/lib/socket";
import { useSettingsStore } from "@/stores/settings-store";
import type { TypedSocket } from "@/lib/socket-manager";
import type { DisplayMessage } from "@/types/message";
import type { RoomListItem } from "@/types/room";
import type { OnlineUser } from "@/types/user";

export interface TypingUser {
  userId: string;
  username: string;
}

export interface Friend {
  userId: string;
  username: string;
  avatar: string;
  bio?: string;
  status: "ONLINE" | "OFFLINE";
}

export interface UseChatSocketStateParams {
  socket: TypedSocket | null;
  connected: boolean;
  currentUserId: string;
  currentUsername: string;
  currentAvatar: string;
  selectedUserId?: string;
}

export interface RoomInvitation {
  roomId: string;
  roomName: string;
  inviterUsername: string;
  createdAt: number;
}

export interface UseChatSocketStateReturn {
  rooms: RoomListItem[];
  currentRoom: string;
  setCurrentRoom: (room: string) => void;
  messagesByRoom: Record<string, DisplayMessage[]>;
  privateMessages: Record<string, DisplayMessage[]>;
  systemMessages: DisplayMessage[];
  typingUsers: TypingUser[];
  onlineUsers: OnlineUser[];
  friends: Friend[];
  pendingSent: Array<{ userId: string; username: string; avatar: string; bio?: string }>;
  pendingReceived: Array<{ userId: string; username: string; avatar: string; bio?: string }>;
  roomInvitations: RoomInvitation[];
}


export function useChatSocketState({
  socket,
  connected,
  currentUserId,
  currentUsername,
  currentAvatar,
  selectedUserId,
}: UseChatSocketStateParams): UseChatSocketStateReturn {
  const [rooms, setRooms] = useState<RoomListItem[]>([]);
  const [currentRoom, setCurrentRoom] = useState("general");
  const [messagesByRoom, setMessagesByRoom] = useState<
    Record<string, DisplayMessage[]>
  >({});
  const [privateMessages, setPrivateMessages] = useState<
    Record<string, DisplayMessage[]>
  >({});
  const [systemMessages, setSystemMessages] = useState<DisplayMessage[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingSent, setPendingSent] = useState<Array<{ userId: string; username: string; avatar: string; bio?: string }>>([]);
  const [pendingReceived, setPendingReceived] = useState<Array<{ userId: string; username: string; avatar: string; bio?: string }>>([]);
  const [roomInvitations, setRoomInvitations] = useState<RoomInvitation[]>([]);
  const prevConnectedRef = useRef<boolean | null>(null);

  const setRole = useSettingsStore((s) => s.setRole);

  useEffect(() => {
    const unsub = SocketEventBus.on("rooms_list", (list) => setRooms(list ?? []));
    if (socket) socket.emit("get_rooms");
    return () => unsub();
  }, [socket]);

  useEffect(() => {
    const unsub = SocketEventBus.on("room_invitations_list", (invitations) => {
      setRoomInvitations(invitations ?? []);
    });
    if (socket) socket.emit("get_room_invitations");
    return () => unsub();
  }, [socket]);

  useEffect(() => {
    const unsub = SocketEventBus.onResyncRequest(() => {
      if (socket) {
        socket.emit("get_rooms");
        socket.emit("get_online_users");
        socket.emit("get_friends");
        socket.emit("get_room_history", { roomId: currentRoom });
        socket.emit("get_room_invitations");
      }
    });
    return () => unsub();
  }, [socket, currentRoom]);


  useEffect(() => {
    if (!socket) return;
    socket.on("moved_to_general", (data) => {
      setCurrentRoom("general");
      if (data?.reason === "kick") {
        toast.error("Removed from room", {
          description: "You were kicked from the room by the owner",
        });
      }
    });
    return () => {
      socket.off("moved_to_general");
    };
  }, [socket]);

  // Receive role from server on connect
  useEffect(() => {
    if (!socket) return;
    const handler = (data: { role: 'USER' | 'ADMIN' }) => {
      setRole(data.role);
    };
    socket.on("my_role" as never, handler as never);
    return () => {
      socket.off("my_role" as never, handler as never);
    };
  }, [socket, setRole]);

  // Clear messages from state when ADMIN clears room history
  useEffect(() => {
    if (!socket) return;
    const handler = (data: { roomId: string }) => {
      // Clear offline local storage cache for the room
      SocketOfflineCache.clear(data.roomId, undefined);
      
      setMessagesByRoom((prev) => ({ ...prev, [data.roomId]: [] }));
      toast.success("Chat history cleared", {
        description: `All messages in #${data.roomId} have been deleted`,
      });
    };
    socket.on("room_history_cleared" as never, handler as never);
    return () => {
      socket.off("room_history_cleared" as never, handler as never);
    };
  }, [socket]);

  // Notify user when they're invited to a private room
  useEffect(() => {
    if (!socket) return;
    const handler = (data: { roomId: string; roomName: string; invitedBy: string }) => {
      toast.success(`Invited to #${data.roomName}`, {
        description: `${data.invitedBy} invited you to join this room`,
      });
      socket.emit("get_room_invitations");
    };
    socket.on("room_invite_received", handler);
    return () => {
      socket.off("room_invite_received", handler);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;
    socket.on("room_created", (data) => {
      toast.success("Room created", {
        description: `${data?.roomName ?? "Room"} has been created`,
      });
    });
    return () => {
      socket.off("room_created");
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;
    socket.on("room_renamed", (data) => {
      toast("Room renamed", {
        description: `Renamed to ${data?.newName ?? "Unknown"}`,
      });
    });
    return () => {
      socket.off("room_renamed");
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;
    socket.on("room_deleted", (data) => {
      toast.error("Room deleted", {
        description: `"${data?.roomName ?? "Room"}" was deleted`,
      });
    });
    return () => {
      socket.off("room_deleted");
    };
  }, [socket]);

  useEffect(() => {
    if (prevConnectedRef.current === true && !connected) {
      toast.error("Connection lost");
    }
    if (prevConnectedRef.current === false && connected) {
      toast.success("Reconnected");
    }
    prevConnectedRef.current = connected;
  }, [connected]);

  useEffect(() => {
    if (!socket || !connected) return;
    socket.emit("join_room", {
      userId: currentUserId,
      username: currentUsername,
      avatar: currentAvatar,
      roomId: "general",
    });
  }, [socket, connected, currentUserId, currentUsername, currentAvatar]);

  useEffect(() => {
    if (!socket) return;
    socket.emit("get_room_history", { roomId: currentRoom });
  }, [socket, currentRoom]);

  useEffect(() => {
    if (!socket) return;
    socket.on("room_history", ({ roomId, messages }) => {
      setMessagesByRoom((prev) => ({
        ...prev,
        [roomId]: (messages ?? []).map((m) => ({
          ...m,
          type: "room" as const,
          roomId: m.roomId ?? roomId,
        })),
      }));
    });
    return () => {
      socket.off("room_history");
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;
    socket.on("online_users", (users) => setOnlineUsers(users ?? []));
    socket.on("profile_updated", (data) => {
      setOnlineUsers((prev) =>
        prev.map((u) =>
          u.userId === data.userId
            ? { ...u, username: data.username, avatar: data.avatar }
            : u
        )
      );
    });
    socket.emit("get_online_users");
    return () => {
      socket.off("online_users");
      socket.off("profile_updated");
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;
    socket.on("message", (data) => {
      setMessagesByRoom((prev) => ({
        ...prev,
        general: [
          ...(prev.general ?? []),
          {
            ...data,
            type: "public" as const,
            roomId: "general",
            id: data.id ?? `msg-${Date.now()}`,
            timestamp:
              typeof data.timestamp === "number" ? data.timestamp : Date.now(),
          },
        ],
      }));
    });
    return () => {
      socket.off("message");
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;
    socket.on("private_message", (data) => {
      const otherId =
        data.userId === currentUserId ? data.targetUserId : data.userId;
      if (!otherId) return;
      setPrivateMessages((prev) => ({
        ...prev,
        [otherId]: [
          ...(prev[otherId] ?? []),
          {
            ...data,
            type: "private" as const,
            id: data.id ?? `msg-${Date.now()}`,
            timestamp:
              typeof data.timestamp === "number" ? data.timestamp : Date.now(),
          },
        ],
      }));
      if (otherId !== selectedUserId && data.userId !== currentUserId) {
        toast("New message", {
          description: `${data.username ?? "Someone"} sent you a message`,
        });
      }
    });
    return () => {
      socket.off("private_message");
    };
  }, [socket, currentUserId, selectedUserId]);

  useEffect(() => {
    if (!socket) return;
    socket.on("room_message", (data) => {
      const roomId = data.roomId ?? "general";
      setMessagesByRoom((prev) => ({
        ...prev,
        [roomId]: [
          ...(prev[roomId] ?? []),
          {
            ...data,
            type: "room" as const,
            id: data.id ?? `msg-${Date.now()}`,
            timestamp:
              typeof data.timestamp === "number" ? data.timestamp : Date.now(),
          },
        ],
      }));
    });
    return () => {
      socket.off("room_message");
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;
    socket.on("user_joined_room", (data) => {
      setSystemMessages((prev) => [
        ...prev,
        {
          type: "system" as const,
          message: `${data.username} joined the room`,
          ...data,
          timestamp: Date.now(),
        },
      ]);
    });
    socket.on("user_left_room", (data) => {
      if (data.action === "exit") {
        setSystemMessages((prev) => [
          ...prev,
          {
            type: "system" as const,
            message: `${data.username} left the room`,
            ...data,
            timestamp: Date.now(),
          },
        ]);
        if (data.userId !== currentUserId) {
          toast(`${data.username ?? "Someone"} left the room`);
        }
      }
    });
    return () => {
      socket.off("user_joined_room");
      socket.off("user_left_room");
    };
  }, [socket, currentUserId]);

  useEffect(() => {
    setSystemMessages([]);
  }, [currentRoom]);

  useEffect(() => {
    if (!socket) return;
    socket.on("typing", (data) => {
      setTypingUsers((prev) =>
        data.isTyping
          ? [
              ...prev.filter((u) => u.userId !== data.userId),
              { userId: data.userId, username: data.username },
            ]
          : prev.filter((u) => u.userId !== data.userId),
      );
    });
    return () => {
      socket.off("typing");
    };
  }, [socket]);

  useEffect(() => {
    const unsub = SocketEventBus.on("friends_list", (data) => {
      setFriends(data.friends ?? []);
      setPendingSent(data.pendingSent ?? []);
      setPendingReceived(data.pendingReceived ?? []);
    });
    if (socket && connected) {
      socket.emit("get_friends");
    }
    return () => unsub();
  }, [socket, connected]);

  useEffect(() => {
    const unsubRecv = SocketEventBus.on("friend_request_received", (data) => {
      toast.success("New friend request", {
        description: `${data.username} sent you a friend request.`,
      });
    });
    const unsubAccept = SocketEventBus.on("friend_request_accepted", (data) => {
      toast.success("Friend request accepted", {
        description: `${data.username} accepted your friend request!`,
      });
    });
    return () => {
      unsubRecv();
      unsubAccept();
    };
  }, []);

  useEffect(() => {
    const unsub = SocketEventBus.on("private_history", ({ targetUserId, messages }) => {
      setPrivateMessages((prev) => ({
        ...prev,
        [targetUserId]: (messages ?? []).map((m) => ({
          ...m,
          type: "private" as const,
        })),
      }));
    });
    return () => unsub();
  }, []);

  return {
    rooms,
    currentRoom,
    setCurrentRoom,
    messagesByRoom,
    privateMessages,
    systemMessages,
    typingUsers,
    onlineUsers,
    friends,
    pendingSent,
    pendingReceived,
    roomInvitations,
  };
}

