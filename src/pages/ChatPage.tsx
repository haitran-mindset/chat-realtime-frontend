import { useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/routes";
import { Settings } from "lucide-react";
import { useSocket } from "../context/SocketContext";
import { ChatLayout } from "../components/ChatLayout";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { useSocketStore } from "@/lib/socket";
import { useSettingsStore } from "@/stores/settings-store";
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

  const isAdmin = useSettingsStore((s) => s.role) === "ADMIN";

  const chatState = useChatSocketState({
    socket,
    connected,
    currentUserId,
    currentUsername,
    currentAvatar,
    selectedUserId: selectedUser?.userId,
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

  const handleClearHistory = (roomId: string) => {
    if (socket && connected) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (socket as any).emit("clear_room_history", { roomId });
    }
  };

  const handleInviteToRoom = (roomId: string, targetUserId: string) => {
    if (socket && connected) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (socket as any).emit("invite_to_room", { roomId, targetUserId });
    }
  };

  const displayMessages = useDisplayMessages({
    messagesByRoom: chatState.messagesByRoom,
    currentRoom: chatState.currentRoom,
    privateMessages: chatState.privateMessages,
    systemMessages: chatState.systemMessages,
    selectedUser,
  });

  const headerExtra = (
    <div className="flex items-center gap-3">
      {/* Status Pill */}
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold shadow-sm select-none transition-all duration-300 ${
          connected
            ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-300"
            : "bg-rose-500/10 border-rose-500/25 text-rose-600 dark:text-rose-300 animate-pulse"
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-500" : "bg-rose-500"} ${
            connected ? "" : "animate-ping"
          }`}
        />
        <span className="hidden sm:inline">
          {reconnecting ? "Reconnecting…" : connected ? "Connected" : "Offline"}
        </span>
        {queueLength > 0 && (
          <span className="bg-amber-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold ml-1">
            {queueLength}
          </span>
        )}
      </div>

      {/* Settings Button */}
      <Link
        to={ROUTES.SETTINGS}
        className="flex items-center justify-center h-9 w-9 rounded-2xl bg-white/50 dark:bg-slate-900/60 hover:bg-pink-100/40 dark:hover:bg-slate-800/60 border border-pink-100/20 dark:border-slate-800/30 hover:border-pink-200 text-slate-500 hover:text-pink-500 transition-all duration-300 squishy"
        title="Settings"
      >
        <Settings className="h-4 w-4" />
      </Link>

      {/* Profile Capsule */}
      <Link
        to={ROUTES.SETTINGS}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-2xl bg-white/50 dark:bg-slate-900/60 hover:bg-pink-100/40 dark:hover:bg-slate-800/60 border border-pink-100/20 dark:border-slate-800/30 hover:border-pink-200 transition-all duration-300 squishy"
      >
        <Avatar className="h-6 w-6 rounded-xl border border-pink-150 shrink-0">
          <AvatarImage src={currentAvatar} alt="" className="rounded-xl" />
          <AvatarFallback className="text-[10px] bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold rounded-xl">
            {currentUsername?.charAt(0)?.toUpperCase() ?? "?"}
          </AvatarFallback>
        </Avatar>
        <span className="text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm truncate max-w-[80px] sm:max-w-[120px]">
          {currentUsername}
        </span>
      </Link>
    </div>
  );

  return (
    <ChatLayout
      headerTitle="WeHeyChat"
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
      friends={chatState.friends}
      pendingSent={chatState.pendingSent}
      pendingReceived={chatState.pendingReceived}
      onSendFriendRequest={actions.sendFriendRequest}
      onRespondFriendRequest={actions.respondToFriendRequest}
      onRemoveFriend={actions.removeFriend}
      isAdmin={isAdmin}
      onClearHistory={handleClearHistory}
      onInviteToRoom={handleInviteToRoom}
      onExitRoom={actions.exitRoom}
      onKickMember={actions.kickMember}
      roomInvitations={chatState.roomInvitations}
      onRespondRoomInvite={actions.respondToRoomInvite}
    />
  );
}

