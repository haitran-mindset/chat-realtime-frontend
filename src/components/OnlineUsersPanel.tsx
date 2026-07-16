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
    <div className={cn("flex flex-col h-full bg-transparent select-none", className)}>
      <h2 className="text-xs font-bold text-muted-foreground/80 uppercase tracking-wider px-4 py-4 border-b border-border/60 bg-secondary/35 shrink-0 select-none font-heading">
        Online ({onlineUsers.length})
      </h2>
      <ScrollArea className="flex-1 pr-2">
        <ul className="space-y-0.5 p-2 pb-4">
          {onlineUsers.map((user) => {
            const isFriend = friends.some((f) => f.userId === user.userId);
            const isPendingSent = pendingSent.some((p) => p.userId === user.userId);
            const isPendingReceived = pendingReceived.some((p) => p.userId === user.userId);
            const isActive = selectedUser?.userId === user.userId;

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
                  "flex items-center gap-3 px-3 py-2.5 rounded-2xl transition border",
                  user.userId === currentUserId
                    ? "bg-secondary/40 text-muted-foreground border-transparent cursor-default select-none"
                    : selectedUser?.userId === user.userId
                      ? "bg-primary text-primary-foreground border-transparent font-bold shadow-md shadow-primary/15"
                      : "text-foreground/80 hover:text-foreground hover:bg-secondary/50 border-transparent cursor-pointer"
                )}
              >
                <div className="relative shrink-0">
                  <Avatar className="h-8 w-8 border border-border/40">
                    <AvatarImage src={user.avatar} alt="" />
                    <AvatarFallback className="text-xs font-bold">
                      {user.username?.charAt(0)?.toUpperCase() ?? "?"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-card bg-emerald-500" />
                </div>
                
                <span className="truncate font-semibold text-xs sm:text-sm">
                  {user.username}
                  {user.userId === currentUserId && " (you)"}
                </span>

                {user.userId !== currentUserId && (
                  <>
                    {isFriend && (
                      <span className={cn(
                        "text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 shrink-0 ml-auto select-none border",
                        isActive
                          ? "bg-white/20 text-white border-white/30"
                          : "bg-primary/10 text-primary border-primary/20"
                      )}>
                        <UserCheck className="h-3 w-3" />
                        Friend
                      </span>
                    )}

                    {isPendingSent && (
                      <span className={cn(
                        "text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 shrink-0 ml-auto select-none animate-pulse border",
                        isActive
                          ? "bg-white/20 text-white border-white/30"
                          : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                      )}>
                        <Clock className="h-3 w-3" />
                        Pending
                      </span>
                    )}

                    {isPendingReceived && (
                      <Button
                        size="sm"
                        className="h-6 px-2 text-[10px] bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl cursor-pointer"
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
                        className={cn(
                          "h-6 px-2 text-[10px] rounded-xl shrink-0 ml-auto flex items-center gap-1 squishy cursor-pointer border",
                          isActive
                            ? "text-white border-white/40 hover:bg-white/20"
                            : "text-primary border-primary/30 hover:text-white hover:bg-primary"
                        )}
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
