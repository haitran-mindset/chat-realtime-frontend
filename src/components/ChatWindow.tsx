import React, { useMemo, useState } from "react";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import { Trash2, AlertTriangle } from "lucide-react";
import type { DisplayMessage } from "@/types/message";
import type { OnlineUser } from "@/types/user";

interface TypingUser {
  userId: string;
  username: string;
}

interface ChatWindowProps {
  messages: DisplayMessage[];
  currentUserId: string;
  currentRoom: string;
  selectedUser: OnlineUser | null;
  typingUsers: TypingUser[];
  onSendMessage: (text: string, options?: { roomId?: string; targetUserId?: string }) => void;
  onTyping: (isTyping: boolean, roomId: string | undefined) => void;
  connected: boolean;
  isAdmin?: boolean;
  onClearHistory?: (roomId: string) => void;
}

export default function ChatWindow({
  messages,
  currentUserId,
  currentRoom,
  selectedUser,
  typingUsers,
  onSendMessage,
  onTyping,
  connected,
  isAdmin = false,
  onClearHistory,
}: ChatWindowProps) {
  const filteredMessages = useMemo(() => messages, [messages]);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const sendMessage = (text: string, options: { roomId?: string; targetUserId?: string } = {}) => {
    if (selectedUser) {
      onSendMessage(text, { targetUserId: selectedUser.userId });
    } else if (currentRoom && currentRoom !== "general") {
      onSendMessage(text, { roomId: currentRoom });
    } else {
      onSendMessage(text, options);
    }
  };

  const handleClearConfirm = () => {
    onClearHistory?.(currentRoom);
    setConfirmOpen(false);
  };

  const showClearBtn = isAdmin && !selectedUser && currentRoom === "general";

  return (
    <div className="flex flex-col flex-1 min-h-0 min-w-0 bg-transparent relative">
      {/* Room header bar */}
      <div className="flex-shrink-0 px-4 py-3 bg-secondary/15 border-b border-border/80 min-w-0 flex items-center justify-between gap-2 select-none">
        <div className="text-xs sm:text-sm font-semibold truncate flex items-center gap-1.5 text-foreground/80">
          {selectedUser ? (
            <>
              <span>Private Chat:</span>
              <span className="text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-md">
                @{selectedUser.username}
              </span>
              <span className="text-muted-foreground font-normal text-[11px] ml-1 hidden sm:inline">
                (click user in sidebar to close)
              </span>
            </>
          ) : (
            <>
              <span>Channel:</span>
              <span className="text-foreground font-bold bg-secondary/80 border border-border px-2 py-0.5 rounded-md text-[11px] sm:text-xs">
                #{currentRoom}
              </span>
              {currentRoom === "general" && (
                <span className="text-muted-foreground font-normal text-[11px] ml-1 hidden sm:inline">
                  (public lobby)
                </span>
              )}
            </>
          )}
        </div>

        {/* ADMIN-only: Clear History button */}
        {showClearBtn && (
          <button
            onClick={() => setConfirmOpen(true)}
            title="Clear all history (ADMIN only)"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-destructive hover:text-white hover:bg-destructive border border-destructive/25 transition-all cursor-pointer shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear History</span>
          </button>
        )}
      </div>

      {/* Confirm Dialog Overlay */}
      {confirmOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm bg-card rounded-2xl border border-border shadow-2xl p-5 space-y-4 text-foreground animate-fade-in">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0 border border-destructive/20 mt-0.5">
                <AlertTriangle className="h-4 w-4 text-destructive" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-foreground">
                  Clear General History?
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  This action is permanent and will delete all public messages in #general for all users.
                </p>
              </div>
            </div>
            <div className="flex gap-2 pt-1 border-t border-border/40">
              <button
                onClick={() => setConfirmOpen(false)}
                className="flex-1 h-9 rounded-lg border border-border text-xs font-bold text-muted-foreground hover:bg-secondary transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleClearConfirm}
                className="flex-1 h-9 rounded-lg bg-destructive hover:bg-destructive/90 text-white text-xs font-bold shadow-sm transition cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message List Feed */}
      <MessageList messages={filteredMessages} currentUserId={currentUserId} />

      {/* Typing Users Panel */}
      {typingUsers.length > 0 && (
        <div className="flex-shrink-0 px-4 py-1.5 bg-secondary/5 border-t border-border/80 select-none">
          <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold italic animate-fade-in flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 bg-primary/60 rounded-full animate-pulse" />
            {typingUsers.map((u) => u.username).join(", ")} is typing...
          </p>
        </div>
      )}

      {/* Message Input Form */}
      <MessageInput
        onSendMessage={sendMessage}
        onTyping={onTyping}
        disabled={!connected}
        roomId={currentRoom}
      />
    </div>
  );
}
