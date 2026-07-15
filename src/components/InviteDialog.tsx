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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-pink-100/40 dark:border-slate-800/50 shadow-2xl flex flex-col overflow-hidden max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-pink-100/30 dark:border-slate-800/40">
          <div>
            <p className="text-sm font-extrabold text-slate-800 dark:text-white">
              Manage Room <span className="text-indigo-500">#{room.name}</span>
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Invite friends and view or manage room members
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex p-2 bg-slate-50 dark:bg-slate-950/30 border-b border-pink-100/10 gap-2 select-none justify-center">
          <button
            onClick={() => {
              setActiveTab("invite");
              setSearch("");
            }}
            className={`flex-1 max-w-[200px] flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer ${
              activeTab === "invite"
                ? "bg-white dark:bg-slate-800 text-pink-500 dark:text-pink-300 shadow-md shadow-pink-100/5 dark:shadow-none scale-[1.02]"
                : "text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800/20"
            }`}
          >
            <UserPlus className="h-4 w-4 shrink-0" />
            <span>Invite Friends</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("members");
              setSearch("");
            }}
            className={`flex-1 max-w-[200px] flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer ${
              activeTab === "members"
                ? "bg-white dark:bg-slate-800 text-pink-500 dark:text-pink-300 shadow-md shadow-pink-100/5 dark:shadow-none scale-[1.02]"
                : "text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800/20"
            }`}
          >
            <Users className="h-4 w-4 shrink-0" />
            <span>Members ({members.length})</span>
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3 border-b border-pink-100/20 dark:border-slate-800/30">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={activeTab === "invite" ? "Search friends..." : "Search members..."}
              className="w-full h-9 pl-8 pr-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-pink-100/40 dark:border-slate-700/50 text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300/40"
            />
          </div>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5 scrollbar-thin">
          {activeTab === "invite" ? (
            filteredFriends.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">
                No friends available to invite
              </p>
            ) : (
              filteredFriends.map((user) => {
                const isInvited = invited.has(user.userId);
                const isOnline = user.status === "ONLINE";
                return (
                  <div
                    key={user.userId}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition group"
                  >
                    <div className="relative shrink-0">
                      <Avatar className="h-8 w-8 rounded-xl border border-pink-100/50 dark:border-slate-700">
                        <AvatarImage src={user.avatar} alt="" className="rounded-xl" />
                        <AvatarFallback className="text-xs bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold rounded-xl">
                          {user.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900 ${
                          isOnline ? "bg-emerald-400" : "bg-slate-300 dark:bg-slate-600"
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {user.username}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </div>
                    <button
                      onClick={() => !isInvited && handleInvite(user)}
                      disabled={isInvited}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        isInvited
                          ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 border border-emerald-200/50"
                          : "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/30"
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
              <p className="text-xs text-slate-400 text-center py-8 animate-pulse">
                Loading members...
              </p>
            ) : filteredMembers.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">
                No members found
              </p>
            ) : (
              filteredMembers.map((member) => {
                const isMemberOwner = member.userId === room.createdBy;
                const canRemove = isOwner && !isMemberOwner; // Owner cannot kick themselves

                return (
                  <div
                    key={member.userId}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition group"
                  >
                    <Avatar className="h-8 w-8 rounded-xl border border-pink-100/50 dark:border-slate-700 shrink-0">
                      <AvatarImage src={member.avatar} alt="" className="rounded-xl" />
                      <AvatarFallback className="text-xs bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold rounded-xl">
                        {member.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {member.username}
                        {isMemberOwner && (
                          <span className="ml-1.5 text-[9px] font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100/30 px-1.5 py-0.5 rounded-full select-none">
                            Owner
                          </span>
                        )}
                      </span>
                      {member.bio && (
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                          {member.bio}
                        </span>
                      )}
                    </div>

                    {canRemove && (
                      <button
                        onClick={() => handleKick(member.userId)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/20 border border-rose-200/40 dark:border-rose-900/30 hover:bg-rose-100 dark:hover:bg-rose-950/40 transition cursor-pointer"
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
        <div className="px-4 py-3 border-t border-pink-100/20 dark:border-slate-800/30">
          <button
            onClick={onClose}
            className="w-full h-9 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
