import { useState } from "react";
import { useSocket } from "../context/SocketContext";
import { ChatLayout } from "../components/ChatLayout";
import SettingsModal from "../components/SettingsModal";
import { useSocketStore } from "@/lib/socket";
import { useSettingsStore } from "@/stores/settings-store";
import { cn } from "@/lib/utils";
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
  onSignOut?: () => void;
}

/**
 * Chat page: layout with sidebar (rooms + online users) and main chat window.
 * Socket state and actions are encapsulated in custom hooks.
 */
export default function ChatPage({
  currentUsername,
  currentUserId,
  currentAvatar,
  onSignOut,
}: ChatPageProps) {
  const { socket, connected, emitSafe } = useSocket();
  const queueLength = useSocketStore((s) => s.queueLength);
  const reconnecting = useSocketStore((s) => s.reconnecting);
  const [selectedUser, setSelectedUser] = useState<OnlineUser | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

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
    <div className="flex items-center gap-2">
      {/* Premium Connection Status Pill */}
      <div
        className={cn(
          "flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold shadow-xs select-none transition-all duration-300 backdrop-blur-md",
          connected
            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500 shadow-emerald-500/5"
            : reconnecting
            ? "bg-amber-500/10 border-amber-500/30 text-amber-500 animate-pulse"
            : "bg-destructive/10 border-destructive/30 text-destructive animate-pulse"
        )}
      >
        <span className="relative flex h-2.5 w-2.5">
          {connected ? (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-xs" />
            </>
          ) : reconnecting ? (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
            </>
          ) : (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-destructive" />
            </>
          )}
        </span>

        <span className="font-extrabold tracking-tight text-[11px]">
          {reconnecting ? "Reconnecting…" : connected ? "Live Realtime" : "Offline"}
        </span>

        {queueLength > 0 && (
          <span className="bg-amber-500 text-white text-[9px] px-1.5 py-0.2 rounded-full font-extrabold ml-0.5">
            {queueLength}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <>
      <ChatLayout
        headerTitle="WeHeyChat 🌸"
        headerExtra={headerExtra}
        onOpenSettings={() => setIsSettingsOpen(true)}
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
      <SettingsModal
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        currentUserId={currentUserId}
        currentUsername={currentUsername}
        currentAvatar={currentAvatar}
        onSignOut={onSignOut}
      />
    </>
  );
}

