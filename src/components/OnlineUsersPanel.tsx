import { UserPlus, UserCheck, Clock } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useSettingsStore } from "@/stores/settings-store";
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
  const storeUsername = useSettingsStore((s) => s.username);
  const storeAvatar = useSettingsStore((s) => s.avatar);

  return (
    <div className={cn("flex flex-col h-full bg-transparent select-none font-sans", className)}>
      <h2 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-4 py-4 border-b border-border/80 bg-secondary/10 shrink-0 select-none">
        Online ({onlineUsers.length})
      </h2>
      <ScrollArea className="flex-1 pr-1">
        <ul className="space-y-0.5 p-2 pb-4">
          {onlineUsers.map((user) => {
            const isSelf = user.userId === currentUserId;
            const displayUsername = isSelf ? storeUsername || user.username : user.username;
            const displayAvatar = isSelf ? storeAvatar || user.avatar : user.avatar;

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
                  !isSelf && onSelectUser(user)
                }
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  !isSelf &&
                  onSelectUser(user)
                }
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all border",
                  isSelf
                    ? "bg-secondary/20 text-muted-foreground border-transparent cursor-default select-none"
                    : selectedUser?.userId === user.userId
                      ? "bg-primary text-primary-foreground border-transparent font-bold"
                      : "text-foreground/80 hover:text-foreground hover:bg-secondary/40 border-transparent cursor-pointer"
                )}
              >
                <div className="relative shrink-0">
                  <Avatar className="h-7.5 w-7.5 border border-border/40">
                    <AvatarImage src={displayAvatar} alt="" />
                    <AvatarFallback className="text-[10px] font-bold">
                      {displayUsername?.charAt(0)?.toUpperCase() ?? "?"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full border border-card bg-emerald-500" />
                </div>
                
                <span className="truncate text-xs font-semibold flex-1">
                  {displayUsername}
                  {isSelf && " (you)"}
                </span>

                {user.userId !== currentUserId && (
                  <div className="shrink-0 flex items-center">
                    {isFriend && (
                      <span className={cn(
                        "text-[9px] px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 border select-none",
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
                        "text-[9px] px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 border select-none animate-pulse",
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
                        className="h-5 px-2 text-[9px] bg-emerald-500 hover:bg-emerald-600 text-white rounded-md cursor-pointer border-0"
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
                          "h-5.5 px-2 text-[9px] rounded-md shrink-0 flex items-center gap-1 cursor-pointer border transition-colors",
                          isActive
                            ? "text-white border-white/40 hover:bg-white/10"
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
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </ScrollArea>
    </div>
  );
}
