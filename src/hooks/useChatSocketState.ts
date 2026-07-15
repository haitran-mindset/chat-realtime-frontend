import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { SocketEventBus } from "@/lib/socket";
import type { TypedSocket } from "@/lib/socket-manager";
import type { DisplayMessage } from "@/types/message";
import type { RoomListItem } from "@/types/room";
import type { OnlineUser } from "@/types/user";

export interface TypingUser {
  userId: string;
  username: string;
}

export interface UseChatSocketStateParams {
  socket: TypedSocket | null;
  connected: boolean;
  currentUserId: string;
  currentUsername: string;
  currentAvatar: string;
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
}

export function useChatSocketState({
  socket,
  connected,
  currentUserId,
  currentUsername,
  currentAvatar,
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
  const prevConnectedRef = useRef<boolean | null>(null);

  useEffect(() => {
    const unsub = SocketEventBus.on("rooms_list", (list) => setRooms(list ?? []));
    if (socket) socket.emit("get_rooms");
    return () => unsub();
  }, [socket]);

  useEffect(() => {
    const unsub = SocketEventBus.onResyncRequest(() => {
      if (socket) {
        socket.emit("get_rooms");
        socket.emit("get_online_users");
        socket.emit("get_room_history", { roomId: currentRoom });
      }
    });
    return () => unsub();
  }, [socket, currentRoom]);

  useEffect(() => {
    if (!socket) return;
    socket.on("moved_to_general", () => setCurrentRoom("general"));
    return () => {
      socket.off("moved_to_general");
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
    socket.emit("get_online_users");
    return () => {
      socket.off("online_users");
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
      toast("New message", {
        description: `${data.username ?? "Someone"} sent you a message`,
      });
    });
    return () => {
      socket.off("private_message");
    };
  }, [socket, currentUserId]);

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
      if (data.userId !== currentUserId) {
        toast(`${data.username ?? "Someone"} joined the room`);
      }
    });
    socket.on("user_left_room", (data) => {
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

  return {
    rooms,
    currentRoom,
    setCurrentRoom,
    messagesByRoom,
    privateMessages,
    systemMessages,
    typingUsers,
    onlineUsers,
  };
}
