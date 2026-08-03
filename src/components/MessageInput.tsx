import React, { useState, useRef, useCallback, FormEvent, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";

interface MessageInputProps {
  onSendMessage: (text: string, options?: { roomId?: string; targetUserId?: string }) => void;
  onTyping?: (isTyping: boolean, roomId: string | undefined) => void;
  disabled: boolean;
  roomId: string;
}

export default function MessageInput({
  onSendMessage,
  onTyping,
  disabled,
  roomId,
}: MessageInputProps) {
  const [value, setValue] = useState("");
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTypingIndicator = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    onTyping?.(false, roomId);
  }, [onTyping, roomId]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    onTyping?.(true, roomId);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(clearTypingIndicator, 1500);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSendMessage(trimmed, roomId ? { roomId } : {});
    setValue("");
    clearTypingIndicator();
  };

  const handleBlur = () => {
    if (!value.trim()) clearTypingIndicator();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex-shrink-0 p-3 border-t border-border/80 bg-secondary/10"
    >
      <div className="relative flex items-center bg-card border border-border rounded-xl shadow-xs pr-1.5 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/80 transition-all duration-300">
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Type a message..."
          disabled={disabled}
          className="flex-1 min-w-0 h-9.5 px-3.5 text-xs sm:text-sm bg-transparent text-foreground placeholder:text-muted-foreground/50 border-none outline-none focus:ring-0 focus:outline-none"
        />
        <Button
          type="submit"
          disabled={disabled || !value.trim()}
          size="icon"
          className="h-7.5 w-7.5 shrink-0 bg-primary hover:opacity-95 text-primary-foreground rounded-lg shadow-xs flex items-center justify-center cursor-pointer disabled:opacity-40"
        >
          <Send className="h-3.5 w-3.5" />
        </Button>
      </div>
    </form>
  );
}
