import type { Message } from "./message";
import type { RoomListItem } from "./room";
import type { OnlineUser } from "./user";

/** Payloads for server → client events */
export interface ServerToClientEvents {
  rooms_list: (list: RoomListItem[]) => void;
  moved_to_general: (payload: { roomId: string; reason?: string }) => void;
  room_created: (data: { roomId: string; roomName: string; createdBy: string }) => void;
  room_renamed: (data: { roomId: string; oldName: string; newName: string }) => void;
  room_deleted: (data: { roomId: string; roomName: string; deletedBy: string }) => void;
  room_history: (data: { roomId: string; messages: Message[] }) => void;
  online_users: (users: OnlineUser[]) => void;
  message: (data: Message & { roomId?: string }) => void;
  private_message: (data: Message & { targetUserId?: string }) => void;
  room_message: (data: Message & { roomId: string }) => void;
  user_joined_room: (data: { userId: string; username: string; roomId: string; timestamp?: string }) => void;
  user_left_room: (data: { userId: string; username: string; roomId: string; timestamp?: string; action?: 'leave' | 'exit' }) => void;
  typing: (data: { userId: string; username: string; roomId?: string; isTyping: boolean }) => void;
  room_error: (data: { action: string; message: string }) => void;
  profile_updated: (data: { userId: string; username: string; avatar: string; bio?: string }) => void;
  friends_list: (data: {
    friends: Array<{ userId: string; username: string; avatar: string; bio?: string; status: 'ONLINE' | 'OFFLINE' }>;
    pendingSent: Array<{ userId: string; username: string; avatar: string; bio?: string }>;
    pendingReceived: Array<{ userId: string; username: string; avatar: string; bio?: string }>;
  }) => void;
  private_history: (data: { targetUserId: string; messages: Message[] }) => void;
  friend_request_received: (data: { userId: string; username: string; avatar: string }) => void;
  friend_request_accepted: (data: { userId: string; username: string }) => void;
  room_invitations_list: (invitations: Array<{ roomId: string; roomName: string; inviterUsername: string; createdAt: number }>) => void;
  room_invite_received: (data: { roomId: string; roomName: string; invitedBy: string }) => void;
}

/** Payloads for client → server events */
export interface ClientToServerEvents {
  get_rooms: () => void;
  join_room: (payload: { userId: string; username: string; avatar?: string; roomId: string }) => void;
  leave_room: (payload: { roomId: string }) => void;
  get_room_history: (payload: { roomId: string }) => void;
  get_online_users: () => void;
  message: (payload: { userId: string; username: string; avatar?: string; message: string }) => void;
  private_message: (payload: {
    userId: string;
    username: string;
    avatar?: string;
    message: string;
    targetUserId: string;
  }) => void;
  room_message: (payload: {
    userId: string;
    username: string;
    avatar?: string;
    message: string;
    roomId: string;
  }) => void;
  typing: (payload: {
    userId: string;
    username: string;
    roomId: string | null;
    isTyping: boolean;
  }) => void;
  create_room: (payload: { roomName: string }) => void;
  rename_room: (payload: { roomId: string; newName: string }) => void;
  delete_room: (payload: { roomId: string }) => void;
  exit_room: (payload: { roomId: string }) => void;
  kick_member: (payload: { roomId: string; targetUserId: string }) => void;
  update_profile: (payload: { userId: string; username: string; avatar: string; bio?: string }) => void;
  send_friend_request: (payload: { targetUserId: string }) => void;
  respond_to_friend_request: (payload: { targetUserId: string; action: 'accept' | 'decline' }) => void;
  remove_friend: (payload: { targetUserId: string }) => void;
  get_friends: () => void;
  get_private_history: (payload: { targetUserId: string }) => void;
  get_room_invitations: () => void;
  respond_to_room_invite: (payload: { roomId: string; accept: boolean }) => void;
  invite_to_room: (payload: { roomId: string; targetUserId: string }) => void;
  /**
   * Batch multiple client→server events into a single network request.
   * Each item stores original event name and its positional args.
   */
  batch: (payload: {
    items: Array<{
      event: Exclude<keyof ClientToServerEvents, "batch">;
      args: unknown[];
    }>;
  }) => void;
}

