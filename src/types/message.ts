export interface Message {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  message: string;
  roomId?: string;
  timestamp: number;
}

export interface PrivateMessagePayload extends Message {
  targetUserId?: string;
}

/** System message (join/leave room). */
export interface SystemMessage {
  type: "system";
  message: string;
  userId?: string;
  username?: string;
  roomId?: string;
  timestamp: number;
}

/** Display message: either a regular message or system. */
export type DisplayMessage = (Message & { type?: "room" | "private" | "public" }) | SystemMessage;
