import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { OnlineUser } from "@/types/user";

interface OnlineUsersPanelProps {
  onlineUsers: OnlineUser[];
  currentUserId: string;
  selectedUser: OnlineUser | null;
  onSelectUser: (user: OnlineUser | null) => void;
  className?: string;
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
}: OnlineUsersPanelProps) {
  return (
    <div className={cn("flex flex-col h-full", className)}>
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider px-4 py-3 border-b border-slate-700 shrink-0">
        Online ({onlineUsers.length})
      </h2>
      <ScrollArea className="flex-1 pr-2">
        <ul className="space-y-0.5 p-2 pb-4">
          {onlineUsers.map((user) => (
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
                "flex items-center gap-3 px-3 py-2 rounded-lg transition cursor-pointer",
                user.userId === currentUserId
                  ? "bg-slate-700/50 text-slate-300 cursor-default"
                  : selectedUser?.userId === user.userId
                    ? "bg-amber-900/40 text-amber-200 ring-1 ring-amber-500/50"
                    : "text-slate-200 hover:bg-slate-700/30"
              )}
            >
              <Avatar className="h-8 w-8 shrink-0 border border-slate-600">
                <AvatarImage src={user.avatar} alt="" />
                <AvatarFallback className="text-xs bg-slate-600">
                  {user.username?.charAt(0)?.toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>
              <span className="truncate font-medium text-sm">
                {user.username}
                {user.userId === currentUserId && " (you)"}
              </span>
              {user.userId !== currentUserId && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 ml-auto" />
              )}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
