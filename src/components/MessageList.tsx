import React, { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageItem } from "./MessageItem";
import { MessageSquare } from "lucide-react";
import type { DisplayMessage } from "@/types/message";

interface MessageListProps {
  messages: DisplayMessage[];
  currentUserId: string;
}

export default function MessageList({ messages, currentUserId }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <ScrollArea className="flex-1 min-h-0">
      <div className="p-4 min-w-0">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center select-none">
            <div className="w-10 h-10 rounded-xl bg-secondary/50 border border-border flex items-center justify-center text-muted-foreground/60 mb-3">
              <MessageSquare className="h-5 w-5" />
            </div>
            <p className="text-xs font-bold text-foreground/80">No messages yet</p>
            <p className="text-[10px] text-muted-foreground mt-1 max-w-[200px]">
              Send the first message to start the conversation!
            </p>
          </div>
        )}
        <div className="space-y-1">
          {messages.map((msg, i) => (
            <MessageItem
              key={"id" in msg && msg.id ? msg.id : `msg-${i}`}
              message={msg}
              isOwn={"userId" in msg ? msg.userId === currentUserId : false}
            />
          ))}
        </div>
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
