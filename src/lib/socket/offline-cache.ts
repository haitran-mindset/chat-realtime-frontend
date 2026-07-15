const CACHE_KEY_PREFIX = "ws_offline_";
const MAX_MESSAGES_PER_CHANNEL = 100;

export interface CachedMessage {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  message: string;
  roomId?: string;
  timestamp: number;
  type?: "room" | "private" | "public";
}

function channelKey(roomId: string | undefined, targetUserId: string | undefined): string {
  if (targetUserId) return `private_${targetUserId}`;
  return `room_${roomId ?? "general"}`;
}

function loadChannel(key: string): CachedMessage[] {
  try {
    const raw = localStorage.getItem(CACHE_KEY_PREFIX + key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CachedMessage[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveChannel(key: string, messages: CachedMessage[]): void {
  try {
    const slice = messages.slice(-MAX_MESSAGES_PER_CHANNEL);
    localStorage.setItem(CACHE_KEY_PREFIX + key, JSON.stringify(slice));
  } catch {
    // quota or disabled
  }
}

/**
 * Offline cache: persist messages to localStorage.
 * Load khi init, merge với server state khi resync.
 */
export const SocketOfflineCache = {
  append(roomId: string | undefined, targetUserId: string | undefined, message: CachedMessage): void {
    const key = channelKey(roomId, targetUserId);
    const list = loadChannel(key);
    if (list.some((m) => m.id === message.id)) return;
    list.push(message);
    saveChannel(key, list);
  },

  get(roomId: string | undefined, targetUserId: string | undefined): CachedMessage[] {
    const key = channelKey(roomId, targetUserId);
    return loadChannel(key);
  },

  clear(roomId?: string | undefined, targetUserId?: string | undefined): void {
    if (roomId === undefined && targetUserId === undefined) {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k?.startsWith(CACHE_KEY_PREFIX)) keys.push(k);
      }
      keys.forEach((k) => localStorage.removeItem(k));
      return;
    }
    const key = channelKey(roomId, targetUserId);
    localStorage.removeItem(CACHE_KEY_PREFIX + key);
  },
};
