import React, { useState, useRef, useCallback, FormEvent, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";


interface MessageInputProps {
  onSendMessage: (text: string, options?: { roomId?: string; targetUserId?: string }) => void;
  onTyping?: (isTyping: boolean, roomId: string | undefined) => void;
  disabled: boolean;
  roomId: string;
}

/**
 * Message input with send button. Triggers onTyping (debounced).
 */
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
      className="flex-shrink-0 p-3 sm:p-4 border-t border-border bg-secondary/35"
    >
      <div className="relative flex items-center bg-card border border-border rounded-full shadow-sm pr-1.5 focus-within:ring-3 focus-within:ring-primary/25 focus-within:border-primary transition-all duration-300">
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Write something sweet... 🌸"
          disabled={disabled}
          className="flex-1 min-w-0 h-10 sm:h-11 px-4 text-xs sm:text-sm bg-transparent text-foreground placeholder:text-muted-foreground/60 border-none outline-none focus:ring-0 focus:outline-none"
        />
        <Button
          type="submit"
          disabled={disabled || !value.trim()}
          size="icon"
          className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 bg-primary hover:bg-primary/95 text-white rounded-full squishy shadow-md font-bold flex items-center justify-center cursor-pointer disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </form>

  );
}
