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
      <div className="flex-shrink-0 px-4 py-3 bg-white/40 dark:bg-slate-950/20 border-b border-pink-100/30 dark:border-slate-800/40 min-w-0 flex items-center justify-between gap-2">
        <span className="text-slate-550 dark:text-slate-400 text-xs sm:text-sm font-semibold truncate">
          {selectedUser ? (
            <>
              Private chat with{" "}
              <span className="text-pink-500 dark:text-pink-300 font-bold bg-pink-100/40 dark:bg-pink-900/10 px-2 py-0.5 rounded-full">
                {selectedUser.username}
              </span>
              <span className="text-slate-400 dark:text-slate-500 font-normal ml-1 sm:ml-2 hidden sm:inline">
                (click user in sidebar to close)
              </span>
            </>
          ) : (
            <>
              Chat in room{" "}
              <span className="text-indigo-500 dark:text-indigo-300 font-bold bg-indigo-100/40 dark:bg-indigo-900/10 px-2 py-0.5 rounded-full">
                #{currentRoom}
              </span>
              {currentRoom === "general" && (
                <span className="text-slate-400 dark:text-slate-500 font-normal ml-1">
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
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-400 hover:text-rose-500 hover:bg-rose-50/60 dark:hover:bg-rose-950/20 border border-rose-200/40 dark:border-rose-800/20 transition-all duration-200 cursor-pointer shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear History</span>
          </button>
        )}
      </div>

      {/* Confirm Dialog */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-[90%] max-w-sm bg-white dark:bg-slate-900 rounded-2xl border border-pink-100/40 dark:border-slate-800/50 shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-white">
                  Clear General History?
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  This will permanently delete all messages in #general for everyone.
                </p>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setConfirmOpen(false)}
                className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleClearConfirm}
                className="flex-1 h-10 rounded-xl bg-gradient-to-r from-rose-400 to-rose-500 hover:from-rose-500 hover:to-rose-600 text-white text-sm font-bold shadow-md shadow-rose-200/30 transition cursor-pointer"
              >
                Yes, clear all
              </button>
            </div>
          </div>
        </div>
      )}

      <MessageList messages={filteredMessages} currentUserId={currentUserId} />

      {typingUsers.length > 0 && (
        <div className="flex-shrink-0 px-4 py-1 bg-slate-800/30 border-t border-slate-700/50">
          <p className="text-xs text-slate-500 italic animate-fade-in">
            {typingUsers.map((u) => u.username).join(", ")} typing...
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
