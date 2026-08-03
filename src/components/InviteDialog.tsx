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
      !members.some((m) => m.userId === f.userId)
  );

  const filteredMembers = members.filter((m) =>
    m.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-card rounded-xl border border-border shadow-2xl flex flex-col overflow-hidden max-h-[80vh] animate-fade-in font-sans">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/80">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Manage Channel
            </p>
            <p className="text-sm font-extrabold text-foreground mt-0.5">
              #{room.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition cursor-pointer border border-transparent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex p-1 bg-secondary/10 border-b border-border/80 gap-1 select-none p-1.5">
          <button
            onClick={() => { setActiveTab("invite"); setSearch(""); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === "invite"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:bg-secondary/40"
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Invite Friends</span>
          </button>
          <button
            onClick={() => { setActiveTab("members"); setSearch(""); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === "members"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:bg-secondary/40"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Members ({members.length})</span>
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-border/85 bg-secondary/5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={activeTab === "invite" ? "Search friends..." : "Search members..."}
              className="w-full h-8 pl-8 pr-3 text-xs rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5 scrollbar-thin max-h-[40vh]">
          {activeTab === "invite" ? (
            filteredFriends.length === 0 ? (
              <p className="text-[11px] text-muted-foreground text-center py-8 italic">
                No friends available to invite
              </p>
            ) : (
              filteredFriends.map((user) => {
                const isInvited = invited.has(user.userId);
                const isOnline = user.status === "ONLINE";
                return (
                  <div
                    key={user.userId}
                    className="flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-secondary/40 transition group"
                  >
                    <div className="relative shrink-0">
                      <Avatar className="h-7.5 w-7.5 border border-border">
                        <AvatarImage src={user.avatar} alt="" />
                        <AvatarFallback className="text-xs bg-primary/10 text-primary font-bold">
                          {user.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-card ${
                          isOnline ? "bg-emerald-400" : "bg-muted-foreground/30"
                        }`}
                      />
                    </div>
                    
                    <div className="flex-1 min-w-0 flex flex-col">
                      <span className="text-xs font-semibold text-foreground truncate">
                        {user.username}
                      </span>
                      <span className="text-[9px] text-muted-foreground">
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </div>
                    
                    <button
                      onClick={() => !isInvited && handleInvite(user)}
                      disabled={isInvited}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition cursor-pointer border ${
                        isInvited
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                          : "bg-primary/10 text-primary border-primary/20 hover:bg-primary hover:text-white"
                      }`}
                    >
                      {isInvited ? (
                        <><Check className="h-3.5 w-3.5" /> Invited</>
                      ) : (
                        <><UserPlus className="h-3.5 w-3.5" /> Invite</>
                      )}
                    </button>
                  </div>
                );
              })
            )
          ) : (
            /* Members Tab */
            loadingMembers ? (
              <p className="text-[11px] text-muted-foreground text-center py-8 animate-pulse italic">
                Loading members...
              </p>
            ) : filteredMembers.length === 0 ? (
              <p className="text-[11px] text-muted-foreground text-center py-8 italic">
                No members found
              </p>
            ) : (
              filteredMembers.map((member) => {
                const isMemberOwner = member.userId === room.createdBy;
                const canRemove = isOwner && !isMemberOwner;

                return (
                  <div
                    key={member.userId}
                    className="flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-secondary/40 transition group"
                  >
                    <Avatar className="h-7.5 w-7.5 border border-border shrink-0">
                      <AvatarImage src={member.avatar} alt="" />
                      <AvatarFallback className="text-xs bg-primary/10 text-primary font-bold">
                        {member.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0 flex flex-col">
                      <span className="text-xs font-semibold text-foreground truncate flex items-center gap-1.5">
                        {member.username}
                        {isMemberOwner && (
                          <span className="text-[8px] font-bold text-primary bg-primary/10 border border-primary/20 px-1.5 py-0.2 rounded-md select-none uppercase tracking-wider">
                            Owner
                          </span>
                        )}
                      </span>
                      {member.bio && (
                        <span className="text-[9px] text-muted-foreground truncate mt-0.5">
                          {member.bio}
                        </span>
                      )}
                    </div>

                    {canRemove && (
                      <button
                        onClick={() => handleKick(member.userId)}
                        className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold text-destructive bg-destructive/10 border border-destructive/20 hover:bg-destructive hover:text-white transition cursor-pointer"
                        title="Remove member from room"
                      >
                        <UserMinus className="h-3.5 w-3.5" />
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
        <div className="px-4 py-3 border-t border-border/80 bg-secondary/5">
          <button
            onClick={onClose}
            className="w-full h-8 rounded-lg text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-secondary/60 border border-border transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
