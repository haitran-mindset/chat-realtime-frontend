import React, { useState, useEffect } from "react";
import { X, Search, UserPlus, Check, Users, UserMinus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Friend } from "@/hooks";
import type { RoomListItem } from "@/types/room";
import type { TypedSocket } from "@/context/SocketContext";

interface InviteDialogProps {
  room: RoomListItem;
  friends: Friend[];
  currentUserId: string;
  onInvite: (roomId: string, targetUserId: string) => void;
  onClose: () => void;
  socket: TypedSocket | null;
  onKickMember?: (roomId: string, targetUserId: string) => void;
}

interface RoomMember {
  userId: string;
  username: string;
  avatar: string;
  bio?: string;
}

/**
 * Modal dialog to manage room membership:
 * - Tab 1: Invite Friends (shows user's friends with invite status).
 * - Tab 2: Room Members (shows current members, allows owner to kick/remove).
 */
export function InviteDialog({
  room,
  friends,
  currentUserId,
  onInvite,
  onClose,
  socket,
  onKickMember,
}: InviteDialogProps) {
  const [activeTab, setActiveTab] = useState<"invite" | "members">("invite");
  const [search, setSearch] = useState("");
  const [invited, setInvited] = useState<Set<string>>(new Set());
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  const isOwner = room.createdBy === currentUserId;

  // Listen to members list from server
  useEffect(() => {
    if (!socket) return;

    const handleRoomMembers = (data: { roomId: string; members: RoomMember[] }) => {
      if (data.roomId === room.id) {
        setMembers(data.members || []);
        setLoadingMembers(false);
      }
    };

    socket.on("room_members" as any, handleRoomMembers as any);

    // Request initial list
    socket.emit("get_room_members" as any, { roomId: room.id });

    return () => {
      socket.off("room_members" as any, handleRoomMembers as any);
    };
  }, [socket, room.id]);

  // Handle invitation
  const handleInvite = (friend: Friend) => {
    onInvite(room.id, friend.userId);
    setInvited((prev) => new Set(prev).add(friend.userId));
  };

  // Handle kick/remove member
  const handleKick = (memberId: string) => {
    if (onKickMember) {
      onKickMember(room.id, memberId);
    }
  };

  // Filter list depending on tab
  const filteredFriends = friends.filter(
    (f) =>
      f.userId !== currentUserId &&
      f.username.toLowerCase().includes(search.toLowerCase()) &&
      !members.some((m) => m.userId === f.userId) // Do not invite existing members
  );

  const filteredMembers = members.filter((m) =>
    m.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-card rounded-3xl border border-border shadow-2xl flex flex-col overflow-hidden max-h-[85vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/60">
          <div>
            <p className="text-sm font-extrabold text-foreground">
              Manage Room <span className="text-primary">#{room.name}</span>
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Invite friends and view or manage room members
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex p-2 bg-secondary/40 border-b border-border/40 gap-2 select-none justify-center">
          <button
            onClick={() => { setActiveTab("invite"); setSearch(""); }}
            className={`flex-1 max-w-[200px] flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer squishy ${
              activeTab === "invite"
                ? "bg-card text-primary shadow-md scale-[1.02]"
                : "text-muted-foreground hover:bg-card/60"
            }`}
          >
            <UserPlus className="h-4 w-4 shrink-0" />
            <span>Invite Friends</span>
          </button>
          <button
            onClick={() => { setActiveTab("members"); setSearch(""); }}
            className={`flex-1 max-w-[200px] flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer squishy ${
              activeTab === "members"
                ? "bg-card text-primary shadow-md scale-[1.02]"
                : "text-muted-foreground hover:bg-card/60"
            }`}
          >
            <Users className="h-4 w-4 shrink-0" />
            <span>Members ({members.length})</span>
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3 border-b border-border/40">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={activeTab === "invite" ? "Search friends..." : "Search members..."}
              className="w-full h-9 pl-8 pr-3 text-xs rounded-xl bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
            />
          </div>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5 scrollbar-thin">
          {activeTab === "invite" ? (
            filteredFriends.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                No friends available to invite
              </p>
            ) : (
              filteredFriends.map((user) => {
                const isInvited = invited.has(user.userId);
                const isOnline = user.status === "ONLINE";
                return (
                  <div
                    key={user.userId}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary/50 transition group"
                  >
                    <div className="relative shrink-0">
                      <Avatar className="h-8 w-8 rounded-xl border border-border">
                        <AvatarImage src={user.avatar} alt="" className="rounded-xl" />
                        <AvatarFallback className="text-xs bg-primary/10 text-primary font-bold rounded-xl">
                          {user.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-card ${
                          isOnline ? "bg-emerald-400" : "bg-muted-foreground/40"
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <span className="text-sm font-semibold text-foreground truncate">
                        {user.username}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </div>
                    <button
                      onClick={() => !isInvited && handleInvite(user)}
                      disabled={isInvited}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer squishy ${
                        isInvited
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/25"
                          : "bg-primary/10 text-primary border border-primary/25 hover:bg-primary/20"
                      }`}
                    >
                      {isInvited ? (
                        <><Check className="h-3 w-3" /> Invited</>
                      ) : (
                        <><UserPlus className="h-3 w-3" /> Invite</>
                      )}
                    </button>
                  </div>
                );
              })
            )
          ) : (
            /* Members Tab */
            loadingMembers ? (
              <p className="text-xs text-muted-foreground text-center py-8 animate-pulse">
                Loading members...
              </p>
            ) : filteredMembers.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                No members found
              </p>
            ) : (
              filteredMembers.map((member) => {
                const isMemberOwner = member.userId === room.createdBy;
                const canRemove = isOwner && !isMemberOwner;

                return (
                  <div
                    key={member.userId}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary/50 transition group"
                  >
                    <Avatar className="h-8 w-8 rounded-xl border border-border shrink-0">
                      <AvatarImage src={member.avatar} alt="" className="rounded-xl" />
                      <AvatarFallback className="text-xs bg-primary/10 text-primary font-bold rounded-xl">
                        {member.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <span className="text-sm font-semibold text-foreground truncate">
                        {member.username}
                        {isMemberOwner && (
                          <span className="ml-1.5 text-[9px] font-bold text-primary bg-primary/10 border border-primary/20 px-1.5 py-0.5 rounded-full select-none">
                            Owner
                          </span>
                        )}
                      </span>
                      {member.bio && (
                        <span className="text-[10px] text-muted-foreground truncate mt-0.5">
                          {member.bio}
                        </span>
                      )}
                    </div>

                    {canRemove && (
                      <button
                        onClick={() => handleKick(member.userId)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-destructive bg-destructive/10 border border-destructive/25 hover:bg-destructive/20 transition cursor-pointer squishy"
                        title="Remove member from room"
                      >
                        <UserMinus className="h-3 w-3" />
                        Remove
                      </button>
                    )}
                  </div>
                );
              })
            )
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-border/60">
          <button
            onClick={onClose}
            className="w-full h-9 rounded-xl text-xs font-bold text-muted-foreground hover:bg-secondary border border-border transition cursor-pointer squishy"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
