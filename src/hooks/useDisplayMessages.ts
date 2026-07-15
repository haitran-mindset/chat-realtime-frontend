import { useMemo } from "react";
import { SocketOfflineCache } from "@/lib/socket/offline-cache";
import type { DisplayMessage } from "@/types/message";
import type { OnlineUser } from "@/types/user";

export interface UseDisplayMessagesParams {
  messagesByRoom: Record<string, DisplayMessage[]>;
  currentRoom: string;
  privateMessages: Record<string, DisplayMessage[]>;
  systemMessages: DisplayMessage[];
  selectedUser: OnlineUser | null;
}

export function useDisplayMessages({
  messagesByRoom,
  currentRoom,
  privateMessages,
  systemMessages,
  selectedUser,
}: UseDisplayMessagesParams): DisplayMessage[] {
  return useMemo(() => {
    const serverMessages: DisplayMessage[] = selectedUser
      ? (privateMessages[selectedUser.userId] ?? [])
      : [...(messagesByRoom[currentRoom] ?? []), ...systemMessages];
    const offlineFallback: DisplayMessage[] =
      SocketOfflineCache?.get?.(
        selectedUser ? undefined : currentRoom,
        selectedUser?.userId,
      ) ?? [];
    const list =
      serverMessages.length > 0 ? serverMessages : offlineFallback;
    return [...list].sort((a, b) => {
      const tA = "timestamp" in a ? (a.timestamp ?? 0) : Date.now();
      const tB = "timestamp" in b ? (b.timestamp ?? 0) : Date.now();
      return tA - tB;
    });
  }, [
    messagesByRoom,
    currentRoom,
    privateMessages,
    systemMessages,
    selectedUser,
  ]);
}
