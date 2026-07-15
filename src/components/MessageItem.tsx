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
        <span className="text-xs text-slate-500 bg-slate-700/50 px-3 py-1 rounded-full">
          {sys.message}
        </span>
      </div>
    );
  }

  const msg = message as DisplayMessage & { userId?: string; username?: string; avatar?: string; message: string; timestamp?: number; roomId?: string; type?: string };
  return (
    <div
      className={cn(
        "flex gap-3 py-1.5 px-2 rounded-lg hover:bg-slate-800/30 transition",
        isOwn && "flex-row-reverse"
      )}
    >
      <Avatar className="h-10 w-10 shrink-0 border border-slate-600">
        <AvatarImage src={msg.avatar} alt="" />
        <AvatarFallback className="text-sm bg-slate-600">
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
          <span className="text-sm font-semibold text-slate-200 truncate max-w-full">{msg.username}</span>
          {msg.type === "private" && (
            <span className="text-xs text-amber-400 shrink-0">(private)</span>
          )}
          {msg.roomId && msg.type === "room" && (
            <span className="text-xs text-slate-500 shrink-0">#{msg.roomId}</span>
          )}
          <span className="text-xs text-slate-500 shrink-0">{formatTime(msg.timestamp)}</span>
        </div>
        <div
          className={cn(
            "mt-0.5 px-3 py-2 rounded-lg text-slate-100 break-words max-w-full",
            isOwn
              ? "bg-indigo-600 text-white rounded-br-md"
              : "bg-slate-700 rounded-bl-md"
          )}
        >
          {msg.message}
        </div>
      </div>
    </div>
  );
}
