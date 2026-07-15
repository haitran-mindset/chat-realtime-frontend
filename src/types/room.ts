export interface Room {
  id: string;
  name: string;
  createdBy: string;
  createdAt: number;
}

/** Room list item sent to clients. */
export interface RoomListItem {
  id: string;
  name: string;
  createdBy: string;
  isPrivate: boolean;
}
