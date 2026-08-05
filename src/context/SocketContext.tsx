import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { ClientToServerEvents } from "@/types/socket-events";
import { SocketManager, type TypedSocket } from "@/lib/socket-manager";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3001";

export type EmitSafe = <K extends keyof ClientToServerEvents>(
  event: K,
  ...args: Parameters<ClientToServerEvents[K]>
) => void;

interface SocketContextValue {
  socket: TypedSocket | null;
  connected: boolean;
  emitSafe: EmitSafe;
}

const SocketContext = createContext<SocketContextValue | null>(null);

interface SocketProviderProps {
  children: ReactNode;
  userId: string;
  username: string;
  avatar: string;
  email: string;
}

/**
 * Chỉ subscribe vào SocketManager, không tạo socket.
 * Socket được tạo 1 lần duy nhất bởi SocketManager (singleton).
 */
export function SocketProvider({
  children,
  userId,
  username,
  avatar,
  email,
}: SocketProviderProps) {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!userId || !username) return;

    const unsubscribe = SocketManager.subscribe((isConnected) => {
      setConnected(isConnected);
    });

    return () => {
      unsubscribe();
      SocketManager.disconnect();
    };
  }, [userId]);

  useEffect(() => {
    if (userId && username) {
      SocketManager.connect(SOCKET_URL, { userId, username, avatar, email });
    }
  }, [userId, username, avatar, email]);

  const value: SocketContextValue = {
    socket: SocketManager.getSocket(),
    connected,
    emitSafe: SocketManager.emitSafe.bind(SocketManager),
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export function useSocket(): SocketContextValue {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within SocketProvider");
  }
  return context;
}

export type { TypedSocket } from "@/lib/socket-manager";
