import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { DisplayMessage, SystemMessage } from "@/types/message";

interface MessageItemProps {
  message: DisplayMessage;
  isOwn: boolean;
}

function formatTime(ts: number | undefined | null): string {
  if (ts == null) return "";
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Single message row: Avatar, username, message, timestamp. Discord/Slack style.
 */
export function MessageItem({ message, isOwn }: MessageItemProps) {
  if (message.type === "system") {
    const sys = message as SystemMessage;
    return (
      <div className="flex justify-center py-1 select-none">
        <span className="text-[10px] sm:text-xs font-bold text-primary bg-primary/10 px-3.5 py-1 rounded-full border border-primary/20">
          {sys.message}
        </span>
      </div>
    );
  }

  const msg = message as DisplayMessage & { userId?: string; username?: string; avatar?: string; message: string; timestamp?: number; roomId?: string; type?: string };
  return (
    <div
      className={cn(
        "flex gap-3 py-2 px-2.5 rounded-2xl hover:bg-secondary/40 transition duration-300",
        isOwn && "flex-row-reverse"
      )}
    >
      <Avatar className="h-10 w-10 shrink-0 border border-border transition-transform duration-300 hover:scale-110 hover:rotate-3 cursor-pointer shadow-sm">
        <AvatarImage src={msg.avatar} alt="" />
        <AvatarFallback className="text-sm bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold">
          {(msg.username || "?").charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div
        className={cn(
          "flex flex-col min-w-0 max-w-[80%] sm:max-w-[75%]",
          isOwn ? "items-end" : "items-start"
        )}
      >
        <div className="flex items-baseline gap-2 flex-wrap gap-y-0.5">
          <span className="text-xs sm:text-sm font-bold text-foreground/90 truncate max-w-full">{msg.username}</span>
          {msg.type === "private" && (
            <span className="text-[9px] sm:text-[10px] font-bold text-amber-500 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-full select-none">(private)</span>
          )}
          <span className="text-[10px] text-muted-foreground/80 font-medium select-none">{formatTime(msg.timestamp)}</span>
        </div>
        <div
          className={cn(
            "mt-1 px-4 py-2.5 text-xs sm:text-sm break-words max-w-full shadow-sm leading-relaxed",
            isOwn
              ? "bg-primary text-white rounded-[1.25rem] rounded-tr-[0.25rem] shadow-pink-100/20 dark:shadow-none"
              : "bg-secondary text-foreground rounded-[1.25rem] rounded-tl-[0.25rem] border border-border/50"
          )}
        >
          {msg.message}
        </div>
      </div>
    </div>
  );
}

