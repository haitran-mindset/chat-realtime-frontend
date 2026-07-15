import React, { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageItem } from "./MessageItem";
import type { DisplayMessage } from "@/types/message";

interface MessageListProps {
  messages: DisplayMessage[];
  currentUserId: string;
}

/**
 * Scrollable message list with auto-scroll to bottom.
 */
export default function MessageList({ messages, currentUserId }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <ScrollArea className="flex-1 min-h-0">
      <div className="p-3 sm:p-4 min-w-0">
        {messages.length === 0 && (
          <div className="text-center text-slate-500 py-8">No messages yet. Say hello!</div>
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
