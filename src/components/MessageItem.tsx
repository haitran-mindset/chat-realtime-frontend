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

export function MessageItem({ message, isOwn }: MessageItemProps) {
  // System notification styling
  if (message.type === "system") {
    const sys = message as SystemMessage;
    return (
      <div className="flex justify-center py-2 select-none animate-fade-in">
        <span className="text-[10px] font-bold text-muted-foreground bg-secondary/30 px-3 py-1 rounded-md border border-border/80">
          {sys.message.replace(/[🌸🐾✨]/g, "")}
        </span>
      </div>
    );
  }

  const msg = message as DisplayMessage & { userId?: string; username?: string; avatar?: string; message: string; timestamp?: number; roomId?: string; type?: string };
  
  return (
    <div
      className={cn(
        "flex gap-3 py-1.5 px-2 rounded-xl transition-all duration-200 select-text animate-fade-in group",
        isOwn ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <Avatar className="h-8.5 w-8.5 shrink-0 border border-border shadow-xs hover:scale-[1.03] transition-transform cursor-pointer">
        <AvatarImage src={msg.avatar} alt="" />
        <AvatarFallback className="text-xs bg-primary/10 text-primary font-bold">
          {(msg.username || "?").charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>

      {/* Message Info Panel */}
      <div
        className={cn(
          "flex flex-col min-w-0 max-w-[80%] sm:max-w-[70%]",
          isOwn ? "items-end" : "items-start"
        )}
      >
        {/* Sender details and time */}
        <div className="flex items-center gap-1.5 flex-wrap pb-0.5">
          <span className="text-[11px] font-bold text-foreground/80 truncate max-w-full">
            {msg.username}
          </span>
          {msg.type === "private" && (
            <span className="text-[8px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.2 rounded-md select-none uppercase tracking-wider">
              Private
            </span>
          )}
          <span className="text-[9px] text-muted-foreground/60 select-none">
            {formatTime(msg.timestamp)}
          </span>
        </div>

        {/* Bubble */}
        <div
          className={cn(
            "px-3.5 py-2 text-xs sm:text-sm break-words max-w-full leading-relaxed shadow-xs",
            isOwn
              ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-xs"
              : "bg-secondary text-foreground rounded-2xl rounded-tl-xs border border-border/80"
          )}
        >
          {msg.message}
        </div>
      </div>
    </div>
  );
}
