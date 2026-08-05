import { useState, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { Settings, Users, MessageSquare, Plus, Check, X, UserMinus } from "lucide-react";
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
  onOpenSettings?: () => void;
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
  onOpenSettings,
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
    <div className="flex flex-col h-full bg-transparent font-sans">
      {/* Sleek Tabs Switcher */}
      <div className="flex border-b border-border/80 bg-secondary/10 shrink-0 select-none p-1 gap-1">
        <button
          onClick={() => setActiveTab("rooms")}
          className={cn(
            "flex-1 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer",
            activeTab === "rooms"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
          )}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>Rooms</span>
        </button>
        <button
          onClick={() => setActiveTab("friends")}
          className={cn(
            "flex-1 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer relative",
            activeTab === "friends"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
          )}
        >
          <Users className="h-3.5 w-3.5" />
          <span>Friends</span>
          {pendingReceived.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-destructive text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
              {pendingReceived.length}
            </span>
          )}
        </button>
      </div>

      <div className="flex-1 flex flex-col min-h-0 p-3">
        {activeTab === "rooms" ? (
          <div className="flex flex-col flex-1 min-h-0">
            {/* Rooms Header */}
            <div className="flex items-center justify-between mb-2 shrink-0 px-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  Channels
                </span>
                <span className="bg-secondary text-muted-foreground text-[9px] px-1.5 py-0.5 rounded-md font-bold">
                  {rooms.length}
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowCreateForm(!showCreateForm)}
                className={cn(
                  "h-5 w-5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-transform cursor-pointer",
                  showCreateForm && "rotate-45"
                )}
                title="Create Room"
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Smooth inline room creation */}
            {showCreateForm && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCreate();
                  setShowCreateForm(false);
                }}
                className="mb-3 p-2 bg-secondary/35 border border-border/80 rounded-xl animate-fade-in"
              >
                <div className="flex gap-1.5">
                  <Input
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    placeholder="New channel name..."
                    className="h-8 text-[11px] bg-card border-border text-foreground rounded-lg focus-visible:ring-primary/20 shadow-xs"
                    autoFocus
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="h-8 px-2.5 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold shadow-xs text-xs shrink-0 cursor-pointer"
                  >
                    Add
                  </Button>
                </div>
              </form>
            )}

            <ScrollArea className="flex-1 min-h-0 pr-1">
              {/* Room invitations */}
              {roomInvitations && roomInvitations.length > 0 && (
                <div className="mb-4 shrink-0 px-1">
                  <h3 className="text-[9px] font-bold text-amber-500 uppercase tracking-wider mb-2">
                    Room Invites ({roomInvitations.length})
                  </h3>
                  <div className="space-y-1.5">
                    {roomInvitations.map((invite) => (
                      <div
                        key={invite.roomId}
                        className="flex items-center justify-between bg-card border border-border/80 p-2 rounded-xl gap-2 shadow-xs"
                      >
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-xs text-foreground truncate font-bold">
                            #{invite.roomName}
                          </span>
                          <span className="text-[9px] text-muted-foreground truncate">
                            From {invite.inviterUsername}
                          </span>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button
                            size="sm"
                            className="h-5 w-5 p-0 rounded-md bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer flex items-center justify-center border-0"
                            onClick={() => onRespondRoomInvite(invite.roomId, true)}
                            title="Accept"
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            className="h-5 w-5 p-0 rounded-md bg-destructive hover:bg-destructive/90 text-white cursor-pointer flex items-center justify-center border-0"
                            onClick={() => onRespondRoomInvite(invite.roomId, false)}
                            title="Decline"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-0.5 pb-2">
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
            {error && <p className="mt-1 text-[10px] text-red-500 shrink-0 px-1">{error}</p>}
          </div>
        ) : (
          <div className="flex flex-col flex-1 min-h-0">
            <ScrollArea className="flex-1 min-h-0 pr-1">
              {/* Pending Received Requests */}
              {pendingReceived.length > 0 && (
                <div className="mb-4 shrink-0 px-1">
                  <h3 className="text-[9px] font-bold text-amber-500 uppercase tracking-wider mb-2">
                    Friend Invites ({pendingReceived.length})
                  </h3>
                  <div className="space-y-1.5">
                    {pendingReceived.map((req) => (
                      <div
                        key={req.userId}
                        className="flex items-center justify-between bg-card p-2 rounded-xl border border-border gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <Avatar className="h-6 w-6 shrink-0 border border-border">
                            <AvatarImage src={req.avatar} />
                            <AvatarFallback className="text-[9px] font-bold">
                              {req.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-foreground truncate font-semibold">
                            {req.username}
                          </span>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button
                            size="sm"
                            className="h-5 w-5 p-0 rounded-md bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer flex items-center justify-center border-0"
                            onClick={() => onRespondFriendRequest(req.userId, "accept")}
                            title="Accept"
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            className="h-5 w-5 p-0 rounded-md bg-destructive/10 hover:bg-destructive/20 text-destructive cursor-pointer flex items-center justify-center border-0"
                            onClick={() => onRespondFriendRequest(req.userId, "decline")}
                            title="Decline"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* My Friends List */}
              <div className="flex flex-col">
                <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2 px-1">
                  Direct Messages ({friends.length})
                </h3>
                
                {friends.length === 0 ? (
                  <div className="text-center py-6 px-3 border border-dashed border-border rounded-xl mx-1 bg-secondary/15">
                    <p className="text-[10px] text-muted-foreground italic">
                      No friends yet.
                    </p>
                    <p className="text-[9px] text-muted-foreground/60 mt-1">
                      Add friends from the online list panel!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    {friends.map((friend) => {
                      const isOnline = friend.status === "ONLINE";
                      const isActive = selectedUser?.userId === friend.userId;
                      return (
                        <div
                          key={friend.userId}
                          onClick={() => onSelectUser(friend)}
                          className={cn(
                            "flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-all border group",
                            isActive
                              ? "bg-primary text-primary-foreground border-transparent font-bold"
                              : "hover:bg-secondary/40 border-transparent text-foreground/80 hover:text-foreground"
                          )}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="relative shrink-0">
                              <Avatar className="h-7 w-7 border border-border/40">
                                <AvatarImage src={friend.avatar} />
                                <AvatarFallback className="text-[9px] font-bold">
                                  {friend.username.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <span
                                className={cn(
                                  "absolute bottom-0 right-0 w-2 h-2 rounded-full border border-card",
                                  isOnline ? "bg-emerald-500" : "bg-muted-foreground/30"
                                )}
                              />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs truncate">{friend.username}</span>
                              {friend.bio && (
                                <span className={cn("text-[9px] truncate max-w-[120px]", isActive ? "text-primary-foreground/75" : "text-muted-foreground")}>
                                  {friend.bio}
                                </span>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            className={cn(
                              "h-5 w-5 rounded-md transition-all p-0 shrink-0 cursor-pointer",
                              isActive
                                ? "text-white/80 hover:text-white hover:bg-white/10"
                                : "text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10"
                            )}
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveFriend(friend.userId);
                            }}
                            title="Unfriend"
                          >
                            <UserMinus className="h-3 w-3" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Pending Sent Requests */}
              {pendingSent.length > 0 && (
                <div className="mt-4 shrink-0 px-1">
                  <h3 className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
                    Sent Invites ({pendingSent.length})
                  </h3>
                  <div className="space-y-1">
                    {pendingSent.map((req) => (
                      <div
                        key={req.userId}
                        className="flex items-center justify-between bg-secondary/10 p-1.5 rounded-lg border border-border/60 gap-2 opacity-75"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Avatar className="h-5 w-5 shrink-0 border border-border opacity-70">
                            <AvatarImage src={req.avatar} />
                            <AvatarFallback className="text-[8px] font-bold">
                              {req.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-[11px] text-muted-foreground truncate italic">
                            {req.username}
                          </span>
                        </div>
                        <span className="text-[8px] text-muted-foreground/60 italic pr-1 select-none">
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

      {/* User profile footer */}
      <div className="p-3 border-t border-border/80 bg-secondary/15 shrink-0 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Avatar className="h-8 w-8 border border-border shrink-0">
            <AvatarImage src={myAvatar} alt="" />
            <AvatarFallback className="text-[9px] font-bold">
              {(myUsername || "?").charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-foreground truncate">
              {myUsername || "Guest"}
            </span>
            <span className="text-[9px] text-muted-foreground truncate">
              {myBio || "Active"}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex items-center justify-center h-7 w-7 rounded-lg hover:bg-secondary border border-transparent hover:border-border/30 text-muted-foreground hover:text-primary transition-all shrink-0 cursor-pointer"
          title="Settings"
        >
          <Settings className="h-4 w-4" />
        </button>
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
