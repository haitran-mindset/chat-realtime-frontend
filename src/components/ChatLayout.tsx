import { useState } from "react";
import { Menu, Users } from "lucide-react";
import ChatSidebar from "./ChatSidebar";
import ChatWindow from "./ChatWindow";
import { OnlineUsersPanel } from "./OnlineUsersPanel";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetBody,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import type { TypedSocket } from "@/context/SocketContext";
import type { DisplayMessage } from "@/types/message";
import type { RoomListItem } from "@/types/room";
import type { OnlineUser } from "@/types/user";
import type { Friend } from "@/hooks";


interface TypingUser {
  userId: string;
  username: string;
}

interface ChatLayoutProps {
  headerTitle: string;
  headerExtra: React.ReactNode;
  rooms: RoomListItem[];
  currentRoom: string;
  onJoinRoom: (roomId: string) => void;
  onCreateRoom: (roomName: string) => void;
  onRenameRoom: (roomId: string, newName: string) => void;
  onDeleteRoom: (roomId: string) => void;
  onlineUsers: OnlineUser[];
  currentUserId: string;
  selectedUser: OnlineUser | null;
  onSelectUser: (user: OnlineUser | null) => void;
  socket: TypedSocket | null;
  messages: DisplayMessage[];
  typingUsers: TypingUser[];
  onSendMessage: (text: string, options?: { roomId?: string; targetUserId?: string }) => void;
  onTyping: (isTyping: boolean, roomId: string | undefined) => void;
  connected: boolean;
  friends: Friend[];
  pendingSent: Array<{ userId: string; username: string; avatar: string; bio?: string }>;
  pendingReceived: Array<{ userId: string; username: string; avatar: string; bio?: string }>;
  onSendFriendRequest: (targetUserId: string) => void;
  onRespondFriendRequest: (targetUserId: string, action: "accept" | "decline") => void;
  onRemoveFriend: (targetUserId: string) => void;
  isAdmin?: boolean;
  onClearHistory?: (roomId: string) => void;
  onInviteToRoom: (roomId: string, targetUserId: string) => void;
  onExitRoom: (roomId: string) => void;
  onKickMember: (roomId: string, targetUserId: string) => void;
  roomInvitations: RoomInvitation[];
  onRespondRoomInvite: (roomId: string, accept: boolean) => void;
}

interface RoomInvitation {
  roomId: string;
  roomName: string;
  inviterUsername: string;
  createdAt: number;
}


/**
 * Responsive chat layout:
 * - Mobile: Chat only; sidebar and users in Sheets (hamburger / users icon).
 * - Tablet (md): Sidebar | Chat; users in Sheet.
 * - Desktop (lg+): Sidebar | Chat | Users.
 */
export function ChatLayout({
  headerTitle,
  headerExtra,
  rooms,
  currentRoom,
  onJoinRoom,
  onCreateRoom,
  onRenameRoom,
  onDeleteRoom,
  onlineUsers,
  currentUserId,
  selectedUser,
  onSelectUser,
  socket,
  messages,
  typingUsers,
  onSendMessage,
  onTyping,
  connected,
  friends,
  pendingSent,
  pendingReceived,
  onSendFriendRequest,
  onRespondFriendRequest,
  onRemoveFriend,
  isAdmin,
  onClearHistory,
  onInviteToRoom,
  onExitRoom,
  onKickMember,
  roomInvitations,
  onRespondRoomInvite,
}: ChatLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [usersOpen, setUsersOpen] = useState(false);

  const sidebarContent = (
    <ChatSidebar
      rooms={rooms}
      currentRoom={currentRoom}
      currentUserId={currentUserId}
      onlineUsers={onlineUsers}
      onJoinRoom={(id) => {
        onJoinRoom(id);
        setSidebarOpen(false);
      }}
      onCreateRoom={onCreateRoom}
      onRenameRoom={onRenameRoom}
      onDeleteRoom={onDeleteRoom}
      onInviteToRoom={onInviteToRoom}
      socket={socket}
      friends={friends}
      pendingSent={pendingSent}
      pendingReceived={pendingReceived}
      onRespondFriendRequest={onRespondFriendRequest}
      onRemoveFriend={onRemoveFriend}
      selectedUser={selectedUser}
      onSelectUser={(user) => {
        onSelectUser(user);
        setSidebarOpen(false);
      }}
      onExitRoom={onExitRoom}
      onKickMember={onKickMember}
      roomInvitations={roomInvitations}
      onRespondRoomInvite={onRespondRoomInvite}
    />
  );

  const usersContent = (
    <OnlineUsersPanel
      onlineUsers={onlineUsers}
      currentUserId={currentUserId}
      selectedUser={selectedUser}
      onSelectUser={(user) => {
        onSelectUser(user);
        setUsersOpen(false);
      }}
      friends={friends}
      pendingSent={pendingSent}
      pendingReceived={pendingReceived}
      onSendFriendRequest={onSendFriendRequest}
      onRespondFriendRequest={onRespondFriendRequest}
    />
  );


  return (
    <div className="h-screen flex flex-col bg-gradient-to-tr from-pink-100/50 via-purple-50/40 to-sky-100/50 dark:from-slate-950 dark:via-purple-950/20 dark:to-indigo-950/30 text-foreground">
      <header className="shrink-0 h-14 border-b border-pink-100/40 dark:border-slate-800/40 flex items-center justify-between px-3 sm:px-4 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md gap-2 shadow-sm shadow-pink-100/5">
        <div className="flex items-center gap-2 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 md:hidden h-9 w-9 text-slate-400 hover:text-slate-800 hover:bg-pink-100/50 dark:hover:text-white dark:hover:bg-slate-800 rounded-full"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-base sm:text-lg font-bold text-slate-800 dark:text-pink-200 tracking-tight truncate">
            {headerTitle}
          </h1>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 lg:hidden h-9 w-9 text-slate-400 hover:text-slate-800 hover:bg-pink-100/50 dark:hover:text-white dark:hover:bg-slate-800 rounded-full"
            onClick={() => setUsersOpen(true)}
            aria-label="Online users"
          >
            <Users className="h-5 w-5" />
          </Button>
          {headerExtra}
        </div>
      </header>

      <div className="flex flex-1 min-h-0 p-3 sm:p-4 gap-3 sm:gap-4 overflow-hidden">
        {/* Left sidebar: visible md+, drawer on mobile */}
        <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col rounded-3xl overflow-hidden shadow-md shadow-pink-100/10 dark:shadow-none border border-pink-100/30 dark:border-slate-850 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
          {sidebarContent}
        </aside>

        {/* Mobile: Sidebar Sheet */}
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" showClose={true} className="p-0 flex flex-col w-[85%] max-w-sm border-r border-pink-100/20 bg-slate-900">
            <SheetHeader className="p-4 border-b border-pink-100/10">
              <SheetTitle className="text-white font-bold">Rooms</SheetTitle>
            </SheetHeader>
            <SheetBody className="flex-1 overflow-hidden p-0">
              {sidebarContent}
            </SheetBody>
          </SheetContent>
        </Sheet>

        {/* Main chat */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 rounded-3xl overflow-hidden shadow-md shadow-pink-100/10 dark:shadow-none border border-pink-100/30 dark:border-slate-850 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
          <ChatWindow
            messages={messages}
            currentUserId={currentUserId}
            currentRoom={currentRoom}
            selectedUser={selectedUser}
            typingUsers={typingUsers}
            onSendMessage={onSendMessage}
            onTyping={onTyping}
            connected={connected}
            isAdmin={isAdmin}
            onClearHistory={onClearHistory}
          />
        </main>

        {/* Right sidebar (users): visible lg+ */}
        <aside className="hidden lg:flex lg:w-64 xl:w-72 shrink-0 flex-col rounded-3xl overflow-hidden shadow-md shadow-pink-100/10 dark:shadow-none border border-pink-100/30 dark:border-slate-850 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
          {usersContent}
        </aside>

        {/* Mobile/Tablet: Users Sheet */}
        <Sheet open={usersOpen} onOpenChange={setUsersOpen}>
          <SheetContent side="right" showClose={true} className="p-0 flex flex-col w-[85%] max-w-sm border-l border-pink-100/10 bg-slate-900">
            <SheetHeader className="p-4 border-b border-pink-100/10">
              <SheetTitle className="text-white font-bold">Online users</SheetTitle>
            </SheetHeader>
            <SheetBody className="flex-1 overflow-hidden p-0">
              {usersContent}
            </SheetBody>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );

}
