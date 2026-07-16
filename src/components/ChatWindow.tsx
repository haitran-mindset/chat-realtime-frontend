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

/**
 * Main chat area: message list, typing indicator, and input.
 * ADMIN users see a "Clear History" button in the General channel header.
 */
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
    <div className="flex flex-col flex-1 min-h-0 min-w-0 bg-transparent">
      {/* Room header bar */}
      <div className="flex-shrink-0 px-4 py-3 bg-white/30 dark:bg-slate-950/15 border-b border-border/60 min-w-0 flex items-center justify-between gap-2 select-none">
        <span className="text-muted-foreground text-xs sm:text-sm font-semibold truncate">
          {selectedUser ? (
            <>
              Private chat with{" "}
              <span className="text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full">
                {selectedUser.username}
              </span>
              <span className="text-muted-foreground/80 font-normal ml-1 sm:ml-2 hidden sm:inline">
                (click user in sidebar to close)
              </span>
            </>
          ) : (
            <>
              Chat in room{" "}
              <span className="text-indigo-500 dark:text-indigo-300 font-bold bg-indigo-500/10 px-2.5 py-0.5 rounded-full">
                #{currentRoom}
              </span>
              {currentRoom === "general" && (
                <span className="text-muted-foreground/80 font-normal ml-1">
                  (public lobby)
                </span>
              )}
            </>
          )}
        </span>

        {/* ADMIN-only: Clear History button */}
        {showClearBtn && (
          <button
            onClick={() => setConfirmOpen(true)}
            title="Clear all history (ADMIN only)"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-destructive hover:text-white hover:bg-destructive border border-destructive/35 transition-all duration-200 cursor-pointer shrink-0 squishy"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear History</span>
          </button>
        )}
      </div>

      {/* Confirm Dialog */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-[90%] max-w-sm bg-card rounded-3xl border border-border shadow-2xl p-6 space-y-4 text-foreground animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-destructive/10 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-foreground">
                  Clear General History?
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  This will permanently delete all messages in #general for everyone.
                </p>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setConfirmOpen(false)}
                className="flex-1 h-10 rounded-2xl border border-border text-sm font-bold text-muted-foreground hover:bg-secondary transition cursor-pointer squishy"
              >
                Cancel
              </button>
              <button
                onClick={handleClearConfirm}
                className="flex-1 h-10 rounded-2xl bg-destructive hover:bg-destructive/90 text-white text-sm font-bold shadow-md shadow-destructive/20 transition cursor-pointer squishy"
              >
                Yes, clear all
              </button>
            </div>
          </div>
        </div>
      )}

      <MessageList messages={filteredMessages} currentUserId={currentUserId} />

      {typingUsers.length > 0 && (
        <div className="flex-shrink-0 px-4 py-1.5 bg-secondary/40 border-t border-border/40 select-none">
          <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold italic animate-fade-in">
            {typingUsers.map((u) => u.username).join(", ")} typing... 🌸
          </p>
        </div>
      )}

      <MessageInput
        onSendMessage={sendMessage}
        onTyping={onTyping}
        disabled={!connected}
        roomId={currentRoom}
      />
    </div>
  );
}
