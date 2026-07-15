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
  handleSelectUser: (user: OnlineUser | null) => void;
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
    },
    [
      socket,
      currentRoom,
      currentUserId,
      currentUsername,
      currentAvatar,
      setCurrentRoom,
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

  const handleSelectUser = useCallback(
    (user: OnlineUser | null) => {
      setSelectedUser((prev) =>
        prev?.userId === user?.userId ? null : user,
      );
    },
    [setSelectedUser],
  );

  return {
    sendMessage,
    sendTyping,
    joinRoom,
    createRoom,
    renameRoom,
    deleteRoom,
    handleSelectUser,
  };
}
