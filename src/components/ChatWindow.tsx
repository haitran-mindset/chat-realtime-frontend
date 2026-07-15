import React, { useMemo } from "react";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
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
}

/**
 * Main chat area: message list, typing indicator, and input.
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
}: ChatWindowProps) {
  const filteredMessages = useMemo(() => messages, [messages]);

  const sendMessage = (text: string, options: { roomId?: string; targetUserId?: string } = {}) => {
    if (selectedUser) {
      onSendMessage(text, { targetUserId: selectedUser.userId });
    } else if (currentRoom && currentRoom !== "general") {
      onSendMessage(text, { roomId: currentRoom });
    } else {
      onSendMessage(text, options);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 min-w-0">
      <div className="flex-shrink-0 px-3 sm:px-4 py-2 bg-slate-800/50 border-b border-slate-700 min-w-0">
        {selectedUser ? (
          <span className="text-slate-400 text-xs sm:text-sm truncate block">
            Private with <span className="text-amber-400 font-medium">{selectedUser.username}</span>
            <span className="text-slate-500 ml-1 sm:ml-2 hidden sm:inline">(click user again to exit)</span>
          </span>
        ) : (
          <span className="text-slate-400 text-xs sm:text-sm truncate block">
            Chat in <span className="text-indigo-400 font-medium">#{currentRoom}</span>
            {currentRoom === "general" && " (broadcast to everyone)"}
          </span>
        )}
      </div>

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
