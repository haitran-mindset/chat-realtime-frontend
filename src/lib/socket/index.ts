/**
 * Socket architecture (production-style):
 *
 * - SocketManager: singleton, 1 socket instance, connect/disconnect/emitSafe
 * - Event Bus: pub/sub for server events; components subscribe by event name
 * - Socket Store (Zustand): connected, reconnecting, lastError, queueLength, lastSyncAt
 * - Message Queue: queue message/room_message/private_message when offline; flush on connect
 * - Offline Cache: persist messages to localStorage; load as fallback when no server data
 * - Auto Resync: on connect, emit resync request → app refetches rooms, online users, room history
 */

export { SocketManager, type TypedSocket, type SocketManagerConnectOptions } from "./socket-manager";
export { SocketEventBus, type SocketEventName } from "./event-bus";
export { useSocketStore } from "./socket-store";
export type { SocketState, SocketActions } from "./socket-store";
export { SocketMessageQueue } from "./message-queue";
export { SocketOfflineCache, type CachedMessage } from "./offline-cache";
