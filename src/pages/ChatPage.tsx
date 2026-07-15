import { useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/routes";
import { useSocket } from "../context/SocketContext";
import { ChatLayout } from "../components/ChatLayout";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { useSocketStore } from "@/lib/socket";
import {
  useChatSocketState,
  useChatActions,
  useDisplayMessages,
} from "@/hooks";
import type { OnlineUser } from "@/types/user";

interface ChatPageProps {
  currentUsername: string;
  currentUserId: string;
  currentAvatar: string;
}

/**
 * Chat page: layout with sidebar (rooms + online users) and main chat window.
 * Socket state and actions are encapsulated in custom hooks.
 */
export default function ChatPage({
  currentUsername,
  currentUserId,
  currentAvatar,
}: ChatPageProps) {
  const { socket, connected, emitSafe } = useSocket();
  const queueLength = useSocketStore((s) => s.queueLength);
  const reconnecting = useSocketStore((s) => s.reconnecting);
  const [selectedUser, setSelectedUser] = useState<OnlineUser | null>(null);

  const chatState = useChatSocketState({
    socket,
    connected,
    currentUserId,
    currentUsername,
    currentAvatar,
  });

  const actions = useChatActions({
    socket,
    emitSafe,
    currentRoom: chatState.currentRoom,
    setCurrentRoom: chatState.setCurrentRoom,
    setSelectedUser,
    currentUserId,
    currentUsername,
    currentAvatar,
    selectedUser,
  });

  const displayMessages = useDisplayMessages({
    messagesByRoom: chatState.messagesByRoom,
    currentRoom: chatState.currentRoom,
    privateMessages: chatState.privateMessages,
    systemMessages: chatState.systemMessages,
    selectedUser,
  });

  const headerExtra = (
    <>
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${connected ? "bg-emerald-500" : "bg-red-500"} animate-pulse`}
      />
      <span className="text-slate-400 text-xs sm:text-sm hidden sm:inline">
        {reconnecting
          ? "Reconnecting…"
          : connected
            ? "Connected"
            : "Disconnected"}
      </span>
      {queueLength > 0 && (
        <span className="text-amber-400 text-xs">({queueLength})</span>
      )}
      <span className="text-slate-500 hidden sm:inline">|</span>
      <Link
        to={ROUTES.SETTINGS}
        className="text-slate-400 hover:text-white text-xs sm:text-sm transition truncate max-w-[80px] sm:max-w-none"
      >
        Settings
      </Link>
      <span className="text-slate-500 hidden sm:inline">|</span>
      <Avatar className="h-7 w-7 sm:h-8 sm:w-8 border border-slate-600 shrink-0">
        <AvatarImage src={currentAvatar} alt="" />
        <AvatarFallback className="text-xs bg-slate-600">
          {currentUsername?.charAt(0)?.toUpperCase() ?? "?"}
        </AvatarFallback>
      </Avatar>
      <span className="text-white font-medium text-sm truncate max-w-[60px] sm:max-w-[120px]">
        {currentUsername}
      </span>
    </>
  );

  return (
    <ChatLayout
      headerTitle="WebSocket Chat"
      headerExtra={headerExtra}
      rooms={chatState.rooms}
      currentRoom={chatState.currentRoom}
      onJoinRoom={actions.joinRoom}
      onCreateRoom={actions.createRoom}
      onRenameRoom={actions.renameRoom}
      onDeleteRoom={actions.deleteRoom}
      onlineUsers={chatState.onlineUsers}
      currentUserId={currentUserId}
      selectedUser={selectedUser}
      onSelectUser={actions.handleSelectUser}
      socket={socket}
      messages={displayMessages}
      typingUsers={chatState.typingUsers}
      onSendMessage={actions.sendMessage}
      onTyping={actions.sendTyping}
      connected={connected}
    />
  );
}
