import type { ClientToServerEvents } from "@/types/socket-events";

type EmitKey = keyof ClientToServerEvents;
type EmitArgs<K extends EmitKey> = Parameters<ClientToServerEvents[K]>;

/** Events that are safe to queue when offline and replay when connected */
const QUEUEABLE_EVENTS: Set<EmitKey> = new Set([
  "message",
  "room_message",
  "private_message",
]);

export interface QueuedEmit {
  event: EmitKey;
  args: unknown[];
}

const queue: QueuedEmit[] = [];
let onQueueChange: ((length: number) => void) | null = null;

export const SocketMessageQueue = {
  push<K extends EmitKey>(event: K, ...args: EmitArgs<K>): void {
    if (!QUEUEABLE_EVENTS.has(event)) return;
    queue.push({ event, args });
    onQueueChange?.(queue.length);
  },

  flush(emit: (event: EmitKey, ...args: unknown[]) => void): void {
    while (queue.length > 0) {
      const item = queue.shift()!;
      emit(item.event, ...item.args);
    }
    onQueueChange?.(queue.length);
  },

  length(): number {
    return queue.length;
  },

  setOnQueueChange(cb: (length: number) => void): () => void {
    onQueueChange = cb;
    cb(queue.length);
    return () => {
      onQueueChange = null;
    };
  },
};
