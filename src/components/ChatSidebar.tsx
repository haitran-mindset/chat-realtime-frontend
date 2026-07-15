import { useState, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { Settings } from "lucide-react";
import { ROUTES } from "@/routes";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RoomItem } from "./RoomItem";
import type { TypedSocket } from "@/context/SocketContext";
import type { RoomListItem } from "@/types/room";

interface ChatSidebarProps {
  rooms: RoomListItem[];
  currentRoom: string;
  onJoinRoom: (roomId: string) => void;
  onCreateRoom: (roomName: string) => void;
  onRenameRoom: (roomId: string, newName: string) => void;
  onDeleteRoom: (roomId: string) => void;
  socket: TypedSocket | null;
}

interface DeleteConfirmState {
  open: boolean;
  title: string;
  description: string;
  roomId: string | null;
}

/**
 * Sidebar: room list with dropdown actions, create room, Settings link.
 * Online users are rendered separately (right column or Sheet).
 */
export default function ChatSidebar({
  rooms,
  currentRoom,
  onJoinRoom,
  onCreateRoom,
  onRenameRoom,
  onDeleteRoom,
  socket,
}: ChatSidebarProps) {
  const [createName, setCreateName] = useState("");
  const [renameRoomId, setRenameRoomId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({
    open: false,
    title: "",
    description: "",
    roomId: null,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!socket) return;
    socket.on("room_error", (data) =>
      setError(data?.message || "Room action failed"),
    );
    return () => {
      socket.off("room_error");
    };
  }, [socket]);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(t);
  }, [error]);

  const isGeneral = (id: string) => id === "general";

  const handleCreate = useCallback(() => {
    const name = createName.trim();
    if (!name) return;
    setError("");
    onCreateRoom(name);
    setCreateName("");
  }, [createName, onCreateRoom]);

  const openRename = useCallback((room: RoomListItem) => {
    setRenameRoomId(room.id);
    setRenameValue(room.name);
  }, []);

  const handleRenameSubmit = useCallback(() => {
    const newName = renameValue.trim();
    if (!renameRoomId || !newName) return;
    setError("");
    onRenameRoom(renameRoomId, newName);
    setRenameRoomId(null);
    setRenameValue("");
  }, [renameRoomId, renameValue, onRenameRoom]);

  const closeRename = useCallback(() => {
    setRenameRoomId(null);
    setRenameValue("");
  }, []);

  const openDeleteConfirm = useCallback((room: RoomListItem) => {
    if (isGeneral(room.id)) return;
    setDeleteConfirm({
      open: true,
      title: "Delete Room",
      description: `Are you sure you want to delete "${room.name}"? Users in the room will be moved to General.`,
      roomId: room.id,
    });
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (deleteConfirm.roomId) onDeleteRoom(deleteConfirm.roomId);
    setDeleteConfirm((prev) => ({ ...prev, open: false, roomId: null }));
  }, [deleteConfirm.roomId, onDeleteRoom]);

  return (
    <div className="flex flex-col h-full">
      <Card className="rounded-none border-0 border-b border-slate-700 flex flex-col flex-1 min-h-0">
        <div className="p-4 pb-2">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
            Rooms
          </h2>
          <ScrollArea className="h-[200px] pr-2">
            <div className="space-y-0.5">
              {rooms.map((room) => (
                <RoomItem
                  key={room.id}
                  room={room}
                  isActive={currentRoom === room.id}
                  isGeneral={isGeneral(room.id)}
                  onSelect={onJoinRoom}
                  onOpenRename={openRename}
                  onOpenDeleteConfirm={openDeleteConfirm}
                  isRenaming={renameRoomId === room.id}
                  renameValue={renameValue}
                  onRenameValueChange={setRenameValue}
                  onRenameSubmit={handleRenameSubmit}
                  onRenameCancel={closeRename}
                />
              ))}
            </div>
          </ScrollArea>
          <div className="flex gap-2 mt-3">
            <Input
              placeholder="New room name"
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              className="flex-1 h-9"
            />
            <Button
              onClick={handleCreate}
              size="default"
              className="shrink-0 h-auto"
            >
              +
            </Button>
          </div>
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
        </div>
      </Card>

      <div className="p-3 border-t border-slate-700 shrink-0">
        <Link
          to={ROUTES.SETTINGS}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition px-3 py-2 rounded-lg hover:bg-slate-700/50"
        >
          <Settings className="h-4 w-4 shrink-0" />
          Settings
        </Link>
      </div>

      <ConfirmDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm((prev) => ({ ...prev, open }))}
        title={deleteConfirm.title}
        description={deleteConfirm.description}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        destructive
      />
    </div>
  );
}
