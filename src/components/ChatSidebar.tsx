import { useState, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { Settings, Users, MessageSquare, Plus, Check, X } from "lucide-react";
import { ROUTES } from "@/routes";
import { useSettingsStore } from "@/stores/settings-store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RoomItem } from "./RoomItem";
import { InviteDialog } from "./InviteDialog";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { cn } from "@/lib/utils";
import type { TypedSocket } from "@/context/SocketContext";
import type { RoomListItem } from "@/types/room";
import type { Friend } from "@/hooks";
import type { OnlineUser } from "@/types/user";

interface ChatSidebarProps {
  rooms: RoomListItem[];
  currentRoom: string;
  currentUserId: string;
  onlineUsers: OnlineUser[];
  onJoinRoom: (roomId: string) => void;
  onCreateRoom: (roomName: string) => void;
  onRenameRoom: (roomId: string, newName: string) => void;
  onDeleteRoom: (roomId: string) => void;
  onInviteToRoom: (roomId: string, targetUserId: string) => void;
  socket: TypedSocket | null;
  friends: Friend[];
  pendingSent: Array<{ userId: string; username: string; avatar: string; bio?: string }>;
  pendingReceived: Array<{ userId: string; username: string; avatar: string; bio?: string }>;
  onRespondFriendRequest: (targetUserId: string, action: "accept" | "decline") => void;
  onRemoveFriend: (targetUserId: string) => void;
  selectedUser: OnlineUser | null;
  onSelectUser: (user: OnlineUser | null) => void;
  onExitRoom: (roomId: string) => void;
  onKickMember: (roomId: string, targetUserId: string) => void;
  roomInvitations: RoomInvitation[];
  onRespondRoomInvite: (roomId: string, accept: boolean) => void;
}

export interface RoomInvitation {
  roomId: string;
  roomName: string;
  inviterUsername: string;
  createdAt: number;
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
  currentUserId,
  onlineUsers,
  onJoinRoom,
  onCreateRoom,
  onRenameRoom,
  onDeleteRoom,
  onInviteToRoom,
  socket,
  friends,
  pendingSent,
  pendingReceived,
  onRespondFriendRequest,
  onRemoveFriend,
  selectedUser,
  onSelectUser,
  onExitRoom,
  onKickMember,
  roomInvitations,
  onRespondRoomInvite,
}: ChatSidebarProps) {
  const myUsername = useSettingsStore((s) => s.username);
  const myAvatar = useSettingsStore((s) => s.avatar);
  const myBio = useSettingsStore((s) => s.bio);

  const [activeTab, setActiveTab] = useState<"rooms" | "friends">("rooms");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createName, setCreateName] = useState("");
  const [renameRoomId, setRenameRoomId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({
    open: false,
    title: "",
    description: "",
    roomId: null,
  });
  const [leaveConfirm, setLeaveConfirm] = useState<{
    open: boolean;
    roomId: string | null;
    roomName: string;
  }>({
    open: false,
    roomId: null,
    roomName: "",
  });
  const [inviteRoom, setInviteRoom] = useState<RoomListItem | null>(null);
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

  const openLeaveConfirm = useCallback((room: RoomListItem) => {
    if (isGeneral(room.id)) return;
    setLeaveConfirm({
      open: true,
      roomId: room.id,
      roomName: room.name,
    });
  }, []);

  const handleLeaveConfirm = useCallback(() => {
    if (leaveConfirm.roomId) {
      onExitRoom(leaveConfirm.roomId);
      if (currentRoom === leaveConfirm.roomId) {
        onJoinRoom("general");
      }
    }
    setLeaveConfirm({ open: false, roomId: null, roomName: "" });
  }, [leaveConfirm.roomId, onExitRoom, currentRoom, onJoinRoom]);

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Tabs */}
      <div className="flex border-b border-pink-100/30 dark:border-slate-800/40 bg-white/40 dark:bg-slate-950/20 shrink-0">
        <button
          onClick={() => setActiveTab("rooms")}
          className={`flex-1 py-3.5 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition flex items-center justify-center gap-1.5 ${
            activeTab === "rooms"
              ? "border-pink-400 text-pink-500 dark:text-pink-300 bg-pink-50/20 dark:bg-pink-950/10"
              : "border-transparent text-slate-400 dark:text-slate-500 hover:text-pink-400"
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Rooms
        </button>
        <button
          onClick={() => setActiveTab("friends")}
          className={`flex-1 py-3.5 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition flex items-center justify-center gap-1.5 ${
            activeTab === "friends"
              ? "border-pink-400 text-pink-500 dark:text-pink-300 bg-pink-50/20 dark:bg-pink-950/10"
              : "border-transparent text-slate-400 dark:text-slate-500 hover:text-pink-400"
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          Friends
          {pendingReceived.length > 0 && (
            <span className="bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full shrink-0 font-bold leading-none animate-pulse">
              {pendingReceived.length}
            </span>
          )}
        </button>
      </div>

      <Card className="rounded-none border-0 flex flex-col flex-1 min-h-0 bg-transparent">
        <div className="flex-1 flex flex-col min-h-0 p-4">
          {activeTab === "rooms" ? (
            <div className="flex flex-col flex-1 min-h-0">
              {/* Rooms Header with Toggle Plus Button */}
              <div className="flex items-center justify-between mb-3 shrink-0">
                <div className="flex items-center gap-1.5 select-none">
                  <h2 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    Rooms List
                  </h2>
                  <span className="bg-pink-100/60 dark:bg-pink-950/20 text-pink-500 dark:text-pink-300 text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                    {rooms.length}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowCreateForm(!showCreateForm)}
                  className={cn(
                    "h-6 w-6 rounded-lg text-slate-400 hover:text-pink-500 dark:hover:text-pink-350 hover:bg-pink-50/50 dark:hover:bg-slate-800/50 transition-all duration-300 squishy cursor-pointer",
                    showCreateForm && "rotate-45 text-pink-500"
                  )}
                  title="Create Room"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Smooth Inline Create Form */}
              {showCreateForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleCreate();
                    setShowCreateForm(false);
                  }}
                  className="mb-3 p-2 bg-pink-50/30 dark:bg-slate-900/30 border border-pink-100/20 dark:border-slate-800/20 rounded-2xl animate-fade-in"
                >
                  <div className="flex gap-1.5">
                    <Input
                      value={createName}
                      onChange={(e) => setCreateName(e.target.value)}
                      placeholder="New room name..."
                      className="h-8.5 text-[11px] bg-white/80 dark:bg-slate-950/80 border-pink-100/40 dark:border-slate-800 text-slate-800 dark:text-white rounded-xl focus-visible:ring-pink-400/50 shadow-sm"
                      autoFocus
                    />
                    <Button
                      type="submit"
                      size="sm"
                      className="h-8.5 px-3 bg-linear-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white rounded-xl font-bold squishy shadow-sm text-xs shrink-0 cursor-pointer"
                    >
                      Add
                    </Button>
                  </div>
                </form>
              )}

              <ScrollArea className="flex-1 min-h-0 pr-2">
                {/* Room Invitations */}
                {roomInvitations && roomInvitations.length > 0 && (
                  <div className="mb-4 shrink-0">
                    <h3 className="text-[10px] font-bold text-amber-500 dark:text-amber-400 uppercase tracking-wider mb-2">
                      Room Invitations ({roomInvitations.length})
                    </h3>
                    <div className="space-y-1.5">
                      {roomInvitations.map((invite) => (
                        <div
                          key={invite.roomId}
                          className="flex items-center justify-between bg-white/60 dark:bg-slate-900/40 p-2.5 rounded-2xl border border-pink-100/30 dark:border-slate-800/30 gap-2 animate-fade-in"
                        >
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-xs text-slate-700 dark:text-slate-200 truncate font-extrabold">
                              #{invite.roomName}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                              Invited by {invite.inviterUsername}
                            </span>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <Button
                              size="sm"
                              className="h-6 w-6 p-0 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer font-bold shrink-0 transition-colors flex items-center justify-center"
                              onClick={() => onRespondRoomInvite(invite.roomId, true)}
                              title="Accept"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              className="h-6 w-6 p-0 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 dark:bg-rose-500/20 dark:hover:bg-rose-500/30 text-rose-600 dark:text-rose-400 cursor-pointer font-bold shrink-0 transition-colors border-0 flex items-center justify-center"
                              onClick={() => onRespondRoomInvite(invite.roomId, false)}
                              title="Decline"
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5 pb-2">
                  {(() => {
                    const sortedRooms = [...rooms].sort((a, b) => {
                      const aGen = isGeneral(a.id);
                      const bGen = isGeneral(b.id);
                      if (aGen && !bGen) return -1;
                      if (!aGen && bGen) return 1;
                      return a.name.localeCompare(b.name);
                    });

                    return sortedRooms.map((room) => (
                      <RoomItem
                        key={room.id}
                        room={room}
                        isActive={currentRoom === room.id && !selectedUser}
                        isGeneral={isGeneral(room.id)}
                        isOwner={room.createdBy === currentUserId}
                        onSelect={(id) => {
                          onSelectUser(null);
                          onJoinRoom(id);
                        }}
                        onOpenRename={openRename}
                        onOpenDeleteConfirm={openDeleteConfirm}
                        onOpenInvite={(r) => setInviteRoom(r)}
                        onOpenLeaveConfirm={openLeaveConfirm}
                        isRenaming={renameRoomId === room.id}
                        renameValue={renameValue}
                        onRenameValueChange={setRenameValue}
                        onRenameSubmit={handleRenameSubmit}
                        onRenameCancel={closeRename}
                      />
                    ));
                  })()}
                </div>
              </ScrollArea>
              {error && <p className="mt-2 text-xs text-red-400 shrink-0">{error}</p>}
            </div>
          ) : (
            <div className="flex flex-col flex-1 min-h-0">
              <ScrollArea className="flex-1 min-h-0 pr-2">
                {/* Pending Requests Received */}
                {pendingReceived.length > 0 && (
                  <div className="mb-4 shrink-0">
                    <h3 className="text-[10px] font-bold text-amber-500 dark:text-amber-400 uppercase tracking-wider mb-2">
                      Friend Requests ({pendingReceived.length})
                    </h3>
                    <div className="space-y-1.5">
                      {pendingReceived.map((req) => (
                        <div
                          key={req.userId}
                          className="flex items-center justify-between bg-white/60 dark:bg-slate-900/40 p-2 rounded-2xl border border-pink-100/30 dark:border-slate-800/30 gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <Avatar className="h-7 w-7 shrink-0 border border-pink-150">
                              <AvatarImage src={req.avatar} />
                              <AvatarFallback className="text-[10px] bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold">
                                {req.username.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs text-slate-700 dark:text-slate-200 truncate font-semibold">
                              {req.username}
                            </span>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <Button
                              size="sm"
                              className="h-6 w-6 p-0 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer font-bold shrink-0 transition-colors flex items-center justify-center"
                              onClick={() => onRespondFriendRequest(req.userId, "accept")}
                              title="Accept"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              className="h-6 w-6 p-0 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 dark:bg-rose-500/20 dark:hover:bg-rose-500/30 text-rose-600 dark:text-rose-450 cursor-pointer font-bold shrink-0 transition-colors border-0 flex items-center justify-center"
                              onClick={() => onRespondFriendRequest(req.userId, "decline")}
                              title="Decline"
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* My Friends List */}
                <div className="flex flex-col">
                  <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 shrink-0">
                    My Friends ({friends.length})
                  </h3>
                  {friends.length === 0 ? (
                    <div className="text-center py-6 px-4 border border-dashed border-pink-100/30 rounded-2xl shrink-0">
                      <p className="text-xs text-slate-400 italic">
                        No friends yet.
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1.5">
                        Add friends from the online list on the right!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {friends.map((friend) => {
                        const isOnline = friend.status === "ONLINE";
                        const isActive = selectedUser?.userId === friend.userId;
                        return (
                          <div
                            key={friend.userId}
                            onClick={() => onSelectUser(friend)}
                            className={`flex items-center justify-between px-3 py-2.5 rounded-2xl cursor-pointer transition border group ${
                              isActive
                                ? "bg-gradient-to-r from-pink-400 to-rose-400 border-transparent text-white font-extrabold shadow-sm shadow-pink-200/30 dark:shadow-none"
                                : "hover:bg-white/40 dark:hover:bg-slate-800/40 border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-850"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="relative shrink-0">
                                <Avatar className="h-8 w-8 rounded-xl border border-pink-100/60 dark:border-slate-800">
                                  <AvatarImage src={friend.avatar} className="rounded-xl" />
                                  <AvatarFallback className="text-[10px] bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold rounded-xl">
                                    {friend.username.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <span
                                  className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900 ${
                                    isOnline ? "bg-emerald-500" : "bg-slate-400"
                                  }`}
                                />
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="text-xs font-semibold truncate">
                                  {friend.username}
                                </span>
                                {friend.bio && (
                                  <span className={isActive ? "text-[10px] text-pink-100 truncate max-w-[130px]" : "text-[10px] text-slate-450 truncate max-w-[130px]"}>
                                    {friend.bio}
                                  </span>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              className={cn(
                                "h-6 w-6 opacity-0 group-hover:opacity-100 rounded-full transition p-0 shrink-0",
                                isActive
                                  ? "text-white hover:bg-white/20"
                                  : "text-slate-450 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-red-950/40"
                              )}
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveFriend(friend.userId);
                              }}
                              title="Unfriend"
                            >
                              <span className="text-sm font-bold">×</span>
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Pending Requests Sent */}
                {pendingSent.length > 0 && (
                  <div className="mt-6 shrink-0">
                    <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                      Sent Requests ({pendingSent.length})
                    </h3>
                    <div className="space-y-1.5">
                      {pendingSent.map((req) => (
                        <div
                          key={req.userId}
                          className="flex items-center justify-between bg-slate-50/20 dark:bg-slate-800/10 p-2 rounded-2xl border border-pink-100/10 dark:border-slate-800/20 gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Avatar className="h-6 w-6 shrink-0 border border-pink-50 opacity-60">
                              <AvatarImage src={req.avatar} />
                              <AvatarFallback className="text-[10px] bg-slate-700 text-white font-bold">
                                {req.username.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs text-slate-400 dark:text-slate-500 truncate font-medium italic">
                              {req.username}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 italic shrink-0 pr-1 select-none">
                            Pending
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </ScrollArea>
            </div>
          )}
        </div>
      </Card>

      <div className="p-3 border-t border-pink-100/20 dark:border-slate-800/30 bg-white/30 dark:bg-slate-950/10 shrink-0 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Avatar className="h-8.5 w-8.5 rounded-xl border border-pink-150 shrink-0">
            <AvatarImage src={myAvatar} alt="" className="rounded-xl" />
            <AvatarFallback className="text-[10px] bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold rounded-xl">
              {(myUsername || "?").charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
              {myUsername || "Guest"}
            </span>
            <span className="text-[9px] text-slate-450 dark:text-slate-400 truncate">
              {myBio || "Status: Online 🌸"}
            </span>
          </div>
        </div>
        <Link
          to={ROUTES.SETTINGS}
          className="flex items-center justify-center h-8.5 w-8.5 rounded-xl hover:bg-pink-100/40 dark:hover:bg-slate-800/60 border border-transparent hover:border-pink-100/20 text-slate-400 hover:text-pink-500 transition-all duration-300 squishy shrink-0"
          title="Settings"
        >
          <Settings className="h-4.5 w-4.5" />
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

      <ConfirmDialog
        open={leaveConfirm.open}
        onOpenChange={(open) => setLeaveConfirm((prev) => ({ ...prev, open }))}
        title={`Leave Room #${leaveConfirm.roomName}?`}
        description="Are you sure you want to leave this room? You will need to be invited back to join again."
        confirmText="Leave"
        cancelText="Cancel"
        onConfirm={handleLeaveConfirm}
        destructive
      />

      {/* Invite dialog — rendered outside scrollable area so it covers full screen */}
      {inviteRoom && (
        <InviteDialog
          room={inviteRoom}
          friends={friends}
          currentUserId={currentUserId}
          onInvite={(roomId, targetUserId) => {
            onInviteToRoom(roomId, targetUserId);
          }}
          onClose={() => setInviteRoom(null)}
          socket={socket}
          onKickMember={onKickMember}
        />
      )}
    </div>
  );
}
