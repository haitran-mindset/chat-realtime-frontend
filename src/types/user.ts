export interface User {
  id: string;
  username: string;
  avatar: string;
}

/** Online user from server (matches backend: userId, username, avatar, socketId). */
export interface OnlineUser {
  userId: string;
  username: string;
  avatar: string;
  socketId?: string;
}

