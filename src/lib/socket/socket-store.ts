import { create } from "zustand";

export interface SocketState {
  connected: boolean;
  reconnecting: boolean;
  lastError: string | null;
  queueLength: number;
  lastSyncAt: number | null;
}

export interface SocketActions {
  setConnected: (connected: boolean) => void;
  setReconnecting: (reconnecting: boolean) => void;
  setLastError: (error: string | null) => void;
  setQueueLength: (n: number) => void;
  setLastSyncAt: (at: number | null) => void;
}

export const useSocketStore = create<SocketState & SocketActions>((set) => ({
  connected: false,
  reconnecting: false,
  lastError: null,
  queueLength: 0,
  lastSyncAt: null,

  setConnected: (connected) => set({ connected, lastError: connected ? null : undefined }),
  setReconnecting: (reconnecting) => set({ reconnecting }),
  setLastError: (lastError) => set({ lastError }),
  setQueueLength: (queueLength) => set({ queueLength }),
  setLastSyncAt: (lastSyncAt) => set({ lastSyncAt }),
}));
