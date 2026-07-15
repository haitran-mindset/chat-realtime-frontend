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
      <div className="flex justify-center py-1">
        <span className="text-[10px] sm:text-xs font-bold text-pink-500 bg-pink-100/30 dark:bg-pink-950/20 px-3.5 py-1 rounded-full border border-pink-100/10 dark:border-pink-900/10 select-none">
          {sys.message}
        </span>
      </div>
    );
  }

  const msg = message as DisplayMessage & { userId?: string; username?: string; avatar?: string; message: string; timestamp?: number; roomId?: string; type?: string };
  return (
    <div
      className={cn(
        "flex gap-3 py-2 px-2.5 rounded-2xl hover:bg-pink-100/10 dark:hover:bg-slate-800/10 transition duration-300",
        isOwn && "flex-row-reverse"
      )}
    >
      <Avatar className="h-10 w-10 shrink-0 border border-pink-100/50 dark:border-slate-800 transition-transform duration-300 hover:scale-110 hover:rotate-3 cursor-pointer shadow-sm shadow-pink-100/5">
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
          <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 truncate max-w-full">{msg.username}</span>
          {msg.type === "private" && (
            <span className="text-[9px] sm:text-[10px] font-bold text-amber-500 dark:text-amber-400 bg-amber-100/40 dark:bg-amber-900/20 px-1.5 py-0.5 rounded-full select-none">(private)</span>
          )}
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium select-none">{formatTime(msg.timestamp)}</span>
        </div>
        <div
          className={cn(
            "mt-1 px-4 py-2.5 text-xs sm:text-sm break-words max-w-full shadow-sm leading-relaxed",
            isOwn
              ? "bg-gradient-to-r from-pink-400 to-rose-400 text-white rounded-2xl rounded-tr-none shadow-pink-100/30 dark:shadow-none"
              : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-2xl rounded-tl-none border border-pink-50/20 dark:border-slate-700/50 shadow-slate-100/50 dark:shadow-none"
          )}
        >
          {msg.message}
        </div>
      </div>
    </div>
  );
}

