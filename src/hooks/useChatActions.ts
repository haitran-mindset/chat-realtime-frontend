import { useCallback, type Dispatch, type SetStateAction } from "react";
import type { TypedSocket } from "@/lib/socket-manager";
import type { EmitSafe } from "@/context/SocketContext";
import type { OnlineUser } from "@/types/user";

export interface UseChatActionsParams {
  socket: TypedSocket | null;
  emitSafe: EmitSafe;
  currentRoom: string;
  setCurrentRoom: (room: string) => void;
  setSelectedUser: Dispatch<SetStateAction<OnlineUser | null>>;
  currentUserId: string;
  currentUsername: string;
  currentAvatar: string;
  selectedUser: OnlineUser | null;
}

export interface UseChatActionsReturn {
  sendMessage: (
    text: string,
    options?: { roomId?: string; targetUserId?: string },
  ) => void;
  sendTyping: (isTyping: boolean, roomId: string | undefined) => void;
  joinRoom: (roomId: string) => void;
  createRoom: (roomName: string) => void;
  renameRoom: (roomId: string, newName: string) => void;
  deleteRoom: (roomId: string) => void;
  exitRoom: (roomId: string) => void;
  kickMember: (roomId: string, targetUserId: string) => void;
  handleSelectUser: (user: OnlineUser | null) => void;
  sendFriendRequest: (targetUserId: string) => void;
  respondToFriendRequest: (targetUserId: string, action: "accept" | "decline") => void;
  removeFriend: (targetUserId: string) => void;
  respondToRoomInvite: (roomId: string, accept: boolean) => void;
}

export function useChatActions({
  socket,
  emitSafe,
  currentRoom,
  setCurrentRoom,
  setSelectedUser,
  currentUserId,
  currentUsername,
  currentAvatar,
  selectedUser,
}: UseChatActionsParams): UseChatActionsReturn {
  const sendMessage = useCallback(
    (
      text: string,
      options: { roomId?: string; targetUserId?: string } = {},
    ) => {
      if (!text.trim()) return;
      const payload = {
        userId: currentUserId,
        username: currentUsername,
        avatar: currentAvatar ?? "",
        message: text.trim(),
      };
      const targetUserId = selectedUser?.userId ?? options.targetUserId;
      if (targetUserId) {
        emitSafe("private_message", { ...payload, targetUserId });
      } else if (options.roomId) {
        emitSafe("room_message", { ...payload, roomId: options.roomId });
      } else {
        emitSafe("message", payload);
      }
    },
    [
      emitSafe,
      currentUserId,
      currentUsername,
      currentAvatar,
      selectedUser?.userId,
    ],
  );

  const sendTyping = useCallback(
    (isTyping: boolean, roomId: string | undefined) => {
      if (!socket) return;
      socket.emit("typing", {
        userId: currentUserId,
        username: currentUsername,
        roomId: roomId ?? null,
        isTyping,
      });
    },
    [socket, currentUserId, currentUsername],
  );

  const joinRoom = useCallback(
    (roomId: string) => {
      if (!socket || roomId === currentRoom) return;
      socket.emit("leave_room", { roomId: currentRoom });
      socket.emit("join_room", {
        userId: currentUserId,
        username: currentUsername,
        avatar: currentAvatar,
        roomId,
      });
      setCurrentRoom(roomId);
      setSelectedUser(null);
    },
    [
      socket,
      currentRoom,
      currentUserId,
      currentUsername,
      currentAvatar,
      setCurrentRoom,
      setSelectedUser,
    ],
  );


  const createRoom = useCallback(
    (roomName: string) => {
      if (!socket) return;
      socket.emit("create_room", { roomName });
    },
    [socket],
  );

  const renameRoom = useCallback(
    (roomId: string, newName: string) => {
      if (!socket) return;
      socket.emit("rename_room", { roomId, newName });
    },
    [socket],
  );

  const deleteRoom = useCallback(
    (roomId: string) => {
      if (!socket) return;
      socket.emit("delete_room", { roomId });
    },
    [socket],
  );

  const exitRoom = useCallback(
    (roomId: string) => {
      if (!socket) return;
      socket.emit("exit_room", { roomId });
    },
    [socket],
  );

  const kickMember = useCallback(
    (roomId: string, targetUserId: string) => {
      if (!socket) return;
      socket.emit("kick_member", { roomId, targetUserId });
    },
    [socket],
  );

  const handleSelectUser = useCallback(
    (user: OnlineUser | null) => {
      setSelectedUser((prev) => {
        const next = prev?.userId === user?.userId ? null : user;
        if (next && socket) {
          socket.emit("get_private_history", { targetUserId: next.userId });
        }
        return next;
      });
    },
    [setSelectedUser, socket],
  );

  const sendFriendRequest = useCallback(
    (targetUserId: string) => {
      if (!socket) return;
      socket.emit("send_friend_request", { targetUserId });
    },
    [socket],
  );

  const respondToFriendRequest = useCallback(
    (targetUserId: string, action: "accept" | "decline") => {
      if (!socket) return;
      socket.emit("respond_to_friend_request", { targetUserId, action });
    },
    [socket],
  );

  const removeFriend = useCallback(
    (targetUserId: string) => {
      if (!socket) return;
      socket.emit("remove_friend", { targetUserId });
    },
    [socket],
  );

  const respondToRoomInvite = useCallback(
    (roomId: string, accept: boolean) => {
      if (!socket) return;
      socket.emit("respond_to_room_invite", { roomId, accept });
    },
    [socket],
  );

  return {
    sendMessage,
    sendTyping,
    joinRoom,
    createRoom,
    renameRoom,
    deleteRoom,
    exitRoom,
    kickMember,
    handleSelectUser,
    sendFriendRequest,
    respondToFriendRequest,
    removeFriend,
    respondToRoomInvite,
  };
}

