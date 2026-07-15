import { UserPlus, UserCheck, Clock } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { OnlineUser } from "@/types/user";
import type { Friend } from "@/hooks";

interface OnlineUsersPanelProps {
  onlineUsers: OnlineUser[];
  currentUserId: string;
  selectedUser: OnlineUser | null;
  onSelectUser: (user: OnlineUser | null) => void;
  className?: string;
  friends: Friend[];
  pendingSent: Array<{ userId: string; username: string; avatar: string; bio?: string }>;
  pendingReceived: Array<{ userId: string; username: string; avatar: string; bio?: string }>;
  onSendFriendRequest: (targetUserId: string) => void;
  onRespondFriendRequest: (targetUserId: string, action: "accept" | "decline") => void;
}

/**
 * Online users list: avatars and names. Reused in right sidebar (desktop) and Sheet (mobile/tablet).
 */
export function OnlineUsersPanel({
  onlineUsers,
  currentUserId,
  selectedUser,
  onSelectUser,
  className,
  friends,
  pendingSent,
  pendingReceived,
  onSendFriendRequest,
  onRespondFriendRequest,
}: OnlineUsersPanelProps) {
  return (
    <div className={cn("flex flex-col h-full bg-transparent", className)}>
      <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-4 py-4 border-b border-pink-100/30 dark:border-slate-800/40 bg-white/40 dark:bg-slate-950/20 shrink-0 select-none">
        Online ({onlineUsers.length})
      </h2>
      <ScrollArea className="flex-1 pr-2">
        <ul className="space-y-0.5 p-2 pb-4">
          {onlineUsers.map((user) => {
            const isFriend = friends.some((f) => f.userId === user.userId);
            const isPendingSent = pendingSent.some((p) => p.userId === user.userId);
            const isPendingReceived = pendingReceived.some((p) => p.userId === user.userId);

            return (
              <li
                key={user.socketId}
                role="button"
                tabIndex={0}
                onClick={() =>
                  user.userId !== currentUserId && onSelectUser(user)
                }
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  user.userId !== currentUserId &&
                  onSelectUser(user)
                }
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-2xl transition cursor-pointer border",
                  user.userId === currentUserId
                    ? "bg-slate-500/5 text-slate-450 dark:text-slate-500 border-transparent cursor-default select-none"
                    : selectedUser?.userId === user.userId
                      ? "bg-gradient-to-r from-pink-50/50 to-purple-50/50 dark:from-pink-950/20 dark:to-purple-950/20 border-pink-100/80 dark:border-pink-900/30 text-pink-600 dark:text-pink-300 font-semibold"
                      : "text-slate-600 dark:text-slate-355 hover:bg-white/40 dark:hover:bg-slate-800/40 border-transparent hover:text-slate-850"
                )}
              >
                <div className="relative shrink-0">
                  <Avatar className="h-8 w-8 border border-pink-100/60 dark:border-slate-850">
                    <AvatarImage src={user.avatar} alt="" />
                    <AvatarFallback className="text-xs bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold">
                      {user.username?.charAt(0)?.toUpperCase() ?? "?"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900 bg-emerald-500" />
                </div>
                
                <span className="truncate font-semibold text-xs sm:text-sm">
                  {user.username}
                  {user.userId === currentUserId && " (you)"}
                </span>

                {user.userId !== currentUserId && (
                  <>
                    {isFriend && (
                      <span className="text-[9px] sm:text-[10px] bg-pink-50/40 text-pink-500 dark:bg-pink-950/20 dark:text-pink-300 border border-pink-100/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 shrink-0 ml-auto select-none">
                        <UserCheck className="h-3 w-3" />
                        Friend
                      </span>
                    )}

                    {isPendingSent && (
                      <span className="text-[9px] sm:text-[10px] bg-amber-50/40 text-amber-500 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-100/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 shrink-0 ml-auto select-none animate-pulse">
                        <Clock className="h-3 w-3" />
                        Pending
                      </span>
                    )}

                    {isPendingReceived && (
                      <Button
                        size="sm"
                        className="h-6 px-2 text-[10px] bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRespondFriendRequest(user.userId, "accept");
                        }}
                      >
                        Accept
                      </Button>
                    )}

                    {!isFriend && !isPendingSent && !isPendingReceived && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2 text-[10px] text-pink-500 dark:text-pink-300 hover:text-white hover:bg-pink-400 dark:hover:bg-pink-900/60 border border-pink-100/40 dark:border-pink-900/20 rounded-xl shrink-0 ml-auto flex items-center gap-1 squishy"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSendFriendRequest(user.userId);
                        }}
                      >
                        <UserPlus className="h-3 w-3" />
                        Add
                      </Button>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </ScrollArea>
    </div>
  );

}
