import { io, type Socket } from "socket.io-client";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "@/types/socket-events";
import { SocketEventBus } from "./event-bus";
import { useSocketStore } from "./socket-store";
import { SocketMessageQueue } from "./message-queue";
import { SocketOfflineCache, type CachedMessage } from "./offline-cache";

export type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export interface SocketManagerConnectOptions {
  userId: string;
  username: string;
  avatar?: string;
  email?: string;
}

type ConnectionListener = (connected: boolean) => void;

type EmitKey = keyof ClientToServerEvents;
type EmitMiddlewareContext<K extends EmitKey = EmitKey> = {
  event: K;
  args: Parameters<ClientToServerEvents[K]>;
  setArgs: (next: Parameters<ClientToServerEvents[K]>) => void;
};
type EmitMiddleware = (ctx: EmitMiddlewareContext, next: () => void) => void;

function toCachedMessage(data: Record<string, unknown> & { roomId?: string; targetUserId?: string }): CachedMessage {
  return {
    id: (data.id as string) ?? `msg-${Date.now()}`,
    userId: (data.userId as string) ?? "",
    username: (data.username as string) ?? "",
    avatar: (data.avatar as string) ?? "",
    message: (data.message as string) ?? "",
    roomId: data.roomId as string | undefined,
    timestamp: typeof data.timestamp === "number" ? data.timestamp : Date.now(),
    type: data.type as "room" | "private" | "public" | undefined,
  };
}

class SocketManagerImpl {
  private static instance: SocketManagerImpl | null = null;
  private socket: TypedSocket | null = null;
  private connected = false;
  private readonly listeners = new Set<ConnectionListener>();

  private readonly emitMiddlewares: EmitMiddleware[] = [];

  // Batching (reduce network requests)
  private readonly BATCH_WINDOW_MS = 30;
  private readonly MAX_BATCH_SIZE = 50;
  private readonly BATCHABLE_EVENTS: Set<EmitKey> = new Set([
    "message",
    "room_message",
    "private_message",
  ]);
  private batchTimer: ReturnType<typeof setTimeout> | null = null;
  private batchItems: Array<{ event: Exclude<EmitKey, "batch">; args: unknown[] }> = [];

  static getInstance(): SocketManagerImpl {
    if (!SocketManagerImpl.instance) {
      SocketManagerImpl.instance = new SocketManagerImpl();
    }
    return SocketManagerImpl.instance;
  }

  /**
   * Register an outbound emit middleware.
   * Middleware can transform args or short-circuit by not calling next().
   */
  useEmitMiddleware(mw: EmitMiddleware): () => void {
    this.emitMiddlewares.push(mw);
    return () => {
      const idx = this.emitMiddlewares.indexOf(mw);
      if (idx >= 0) this.emitMiddlewares.splice(idx, 1);
    };
  }

  connect(url: string, options: SocketManagerConnectOptions): void {
    if (!options.userId || !options.username) return;

    if (this.socket) {
      const q = this.socket.io.opts.query as Record<string, string> | undefined;
      if (q?.userId === options.userId) {
        if (q.username !== options.username || q.avatar !== options.avatar) {
          q.username = options.username;
          if (options.avatar !== undefined) q.avatar = options.avatar;
          if (this.socket.connected) {
            this.socket.emit("updateProfile", {
              username: options.username,
              avatar: options.avatar ?? "",
            });
          }
        }
        return;
      }
      this.destroySocket();
    }

    this.socket = io(url, {
      query: {
        userId: options.userId,
        username: options.username,
        avatar: options.avatar ?? "",
        email: options.email ?? "",
      },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    }) as TypedSocket;

    this.bindSocketEvents();
  }

  private bindSocketEvents(): void {
    const s = this.socket!;
    const store = useSocketStore.getState();

    s.on("connect", () => {
      this.connected = true;
      store.setConnected(true);
      store.setReconnecting(false);
      store.setLastError(null);
      this.notify();
      this.flushQueue();
      SocketEventBus.emitResyncRequest();
      store.setLastSyncAt(Date.now());
    });

    s.on("disconnect", () => {
      this.connected = false;
      store.setConnected(false);
      this.notify();
    });

    s.on("connect_error", (err) => {
      this.connected = false;
      store.setConnected(false);
      store.setLastError(err?.message ?? "Connection error");
      this.notify();
    });

    (s.io.engine as { on: (ev: string, fn: () => void) => void }).on("reconnect_attempt", () => {
      store.setReconnecting(true);
    });

    const bus = SocketEventBus;
    s.on("rooms_list", (p) => bus.emit("rooms_list", p));
    s.on("moved_to_general", (p) => bus.emit("moved_to_general", p));
    s.on("room_created", (p) => bus.emit("room_created", p));
    s.on("room_renamed", (p) => bus.emit("room_renamed", p));
    s.on("room_deleted", (p) => bus.emit("room_deleted", p));
    s.on("room_history", (p) => bus.emit("room_history", p));
    s.on("online_users", (p) => bus.emit("online_users", p));
    s.on("message", (p) => {
      bus.emit("message", p);
      SocketOfflineCache.append("general", undefined, toCachedMessage({ ...p, roomId: "general", type: "public" }));
    });
    s.on("private_message", (p) => {
      bus.emit("private_message", p);
      const target = p.targetUserId ?? p.userId;
      SocketOfflineCache.append(undefined, target, toCachedMessage({ ...p, type: "private" }));
    });
    s.on("room_message", (p) => {
      bus.emit("room_message", p);
      SocketOfflineCache.append(p.roomId, undefined, toCachedMessage({ ...p, type: "room" }));
    });
    s.on("user_joined_room", (p) => bus.emit("user_joined_room", p));
    s.on("user_left_room", (p) => bus.emit("user_left_room", p));
    s.on("typing", (p) => bus.emit("typing", p));
    s.on("room_error", (p) => bus.emit("room_error", p));
    s.on("profile_updated", (p) => bus.emit("profile_updated", p));
    s.on("friends_list", (p) => bus.emit("friends_list", p));
    s.on("private_history", (p) => bus.emit("private_history", p));
    s.on("friend_request_received", (p) => bus.emit("friend_request_received", p));
    s.on("friend_request_accepted", (p) => bus.emit("friend_request_accepted", p));
    s.on("room_invitations_list", (p) => bus.emit("room_invitations_list", p));
    s.on("room_invite_received", (p) => bus.emit("room_invite_received", p));

  }

  private flushQueue(): void {
    const s = this.socket;
    if (!s?.connected) return;
    SocketMessageQueue.flush((event, ...args) => {
      this.emitConnected(event, ...(args as never));
    });
    useSocketStore.getState().setQueueLength(0);
  }

  disconnect(): void {
    this.destroySocket();
    this.connected = false;
    useSocketStore.getState().setConnected(false);
    useSocketStore.getState().setReconnecting(false);
    useSocketStore.getState().setLastError(null);
    useSocketStore.getState().setQueueLength(SocketMessageQueue.length());
    this.notify();
  }

  private destroySocket(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket(): TypedSocket | null {
    return this.socket;
  }

  getConnected(): boolean {
    return this.connected;
  }

  /**
   * Emit ngay nếu connected, không thì đẩy vào queue (message / room_message / private_message).
   */
  emitSafe<K extends keyof ClientToServerEvents>(
    event: K,
    ...args: Parameters<ClientToServerEvents[K]>
  ): void {
    if (this.socket?.connected) {
      this.emitConnected(event, ...args);
      return;
    }
    SocketMessageQueue.push(event, ...args);
    useSocketStore.getState().setQueueLength(SocketMessageQueue.length());
  }

  private emitConnected<K extends keyof ClientToServerEvents>(
    event: K,
    ...args: Parameters<ClientToServerEvents[K]>
  ): void {
    const s = this.socket;
    if (!s?.connected) return;

    // Run outbound middleware chain
    let currentArgs: Parameters<ClientToServerEvents[K]> = args;
    const ctx: EmitMiddlewareContext<K> = {
      event,
      args: currentArgs,
      setArgs: (next) => {
        currentArgs = next;
        ctx.args = next;
      },
    };

    const doEmit = () => {
      this.emitMaybeBatched(event, ...(currentArgs as never));
    };

    if (this.emitMiddlewares.length === 0) {
      doEmit();
      return;
    }

    let i = -1;
    const run = () => {
      i += 1;
      const mw = this.emitMiddlewares[i];
      if (!mw) {
        doEmit();
        return;
      }
      mw(ctx as EmitMiddlewareContext, run);
    };
    run();
  }

  private emitMaybeBatched<K extends keyof ClientToServerEvents>(
    event: K,
    ...args: Parameters<ClientToServerEvents[K]>
  ): void {
    const s = this.socket;
    if (!s?.connected) return;

    if (event === "batch") {
      (s.emit as (event: string, ...args: unknown[]) => void)(event, ...args);
      return;
    }

    if (!this.BATCHABLE_EVENTS.has(event as EmitKey)) {
      (s.emit as (event: string, ...args: unknown[]) => void)(event, ...args);
      return;
    }

    // Collect batch item (positional args)
    this.batchItems.push({ event: event as Exclude<EmitKey, "batch">, args: args as unknown[] });

    if (this.batchItems.length >= this.MAX_BATCH_SIZE) {
      this.flushBatchNow();
      return;
    }

    if (!this.batchTimer) {
      this.batchTimer = setTimeout(() => this.flushBatchNow(), this.BATCH_WINDOW_MS);
    }
  }

  private flushBatchNow(): void {
    const s = this.socket;
    if (this.batchTimer) {
      clearTimeout(this.batchTimer);
      this.batchTimer = null;
    }
    if (!s?.connected) return;
    if (this.batchItems.length === 0) return;

    const items = this.batchItems.splice(0, this.batchItems.length);

    // If only one, emit directly to keep latency minimal
    if (items.length === 1) {
      const one = items[0]!;
      (s.emit as (event: string, ...args: unknown[]) => void)(one.event, ...one.args);
      return;
    }

    (s.emit as (event: string, ...args: unknown[]) => void)("batch", { items });
  }

  subscribe(listener: ConnectionListener): () => void {
    this.listeners.add(listener);
    listener(this.connected);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn(this.connected));
  }
}

export const SocketManager = SocketManagerImpl.getInstance();
