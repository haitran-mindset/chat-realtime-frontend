import type { ServerToClientEvents } from "@/types/socket-events";

type EventMap = {
  [K in keyof ServerToClientEvents]: Parameters<ServerToClientEvents[K]>[0];
};

export type SocketEventName = keyof ServerToClientEvents;

type Listener<K extends SocketEventName> = (payload: EventMap[K]) => void;

const listeners = new Map<SocketEventName, Set<Listener<SocketEventName>>>();
const resyncListeners = new Set<() => void>();

export type SocketEventDirection = "inbound";

export type SocketEventMiddlewareContext<K extends SocketEventName = SocketEventName> = {
  direction: SocketEventDirection;
  event: K;
  payload: EventMap[K];
  setPayload: (next: EventMap[K]) => void;
};

export type SocketEventMiddleware = <K extends SocketEventName>(
  ctx: SocketEventMiddlewareContext<K>,
  next: () => void,
) => void;

const middlewares: SocketEventMiddleware[] = [];

/**
 * Event Bus: pub/sub cho socket events.
 * Components subscribe theo event name, không cần trực tiếp socket.on().
 */
export const SocketEventBus = {
  /**
   * Register an inbound event middleware.
   * Middleware can transform payload or short-circuit by not calling next().
   */
  use(mw: SocketEventMiddleware): () => void {
    middlewares.push(mw);
    return () => {
      const idx = middlewares.indexOf(mw);
      if (idx >= 0) middlewares.splice(idx, 1);
    };
  },

  on<K extends SocketEventName>(event: K, listener: Listener<K>): () => void {
    if (!listeners.has(event)) listeners.set(event, new Set());
    const set = listeners.get(event)!;
    set.add(listener as Listener<SocketEventName>);
    return () => set.delete(listener as Listener<SocketEventName>);
  },

  emit<K extends SocketEventName>(event: K, payload: EventMap[K]): void {
    let currentPayload: EventMap[K] = payload;
    const ctx: SocketEventMiddlewareContext<K> = {
      direction: "inbound",
      event,
      payload: currentPayload,
      setPayload: (next) => {
        currentPayload = next;
        ctx.payload = next;
      },
    };

    const dispatch = () => {
      listeners.get(event)?.forEach((fn) => fn(currentPayload));
    };

    if (middlewares.length === 0) {
      dispatch();
      return;
    }

    let i = -1;
    const run = () => {
      i += 1;
      const mw = middlewares[i];
      if (!mw) {
        dispatch();
        return;
      }
      mw(ctx, run);
    };
    run();
  },

  onResyncRequest(listener: () => void): () => void {
    resyncListeners.add(listener);
    return () => resyncListeners.delete(listener);
  },

  emitResyncRequest(): void {
    resyncListeners.forEach((fn) => fn());
  },
};
