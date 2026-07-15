import React, { useState, useRef, useCallback, FormEvent, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
      className="flex-shrink-0 p-3 sm:p-4 border-t border-slate-700 bg-slate-800/50"
    >
      <div className="flex gap-2 min-w-0">
        <Input
          type="text"
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Type a message..."
          disabled={disabled}
          className="flex-1 min-w-0 h-10 sm:h-11"
        />
        <Button type="submit" disabled={disabled || !value.trim()} className="h-10 sm:h-11 px-4 sm:px-5 shrink-0">
          Send
        </Button>
      </div>
    </form>
  );
}
