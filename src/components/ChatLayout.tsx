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
}: ChatLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [usersOpen, setUsersOpen] = useState(false);

  const sidebarContent = (
    <ChatSidebar
      rooms={rooms}
      currentRoom={currentRoom}
      onJoinRoom={(id) => {
        onJoinRoom(id);
        setSidebarOpen(false);
      }}
      onCreateRoom={onCreateRoom}
      onRenameRoom={onRenameRoom}
      onDeleteRoom={onDeleteRoom}
      socket={socket}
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
    />
  );

  return (
    <div className="h-screen flex flex-col bg-slate-900">
      <header className="shrink-0 h-14 border-b border-slate-700 flex items-center justify-between px-3 sm:px-4 bg-slate-800 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 md:hidden h-9 w-9 text-slate-400 hover:text-white hover:bg-slate-700"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-base sm:text-lg font-semibold text-white truncate">
            {headerTitle}
          </h1>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 lg:hidden h-9 w-9 text-slate-400 hover:text-white hover:bg-slate-700"
            onClick={() => setUsersOpen(true)}
            aria-label="Online users"
          >
            <Users className="h-5 w-5" />
          </Button>
          {headerExtra}
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Left sidebar: visible md+, drawer on mobile */}
        <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col border-r border-slate-700 bg-slate-800/80">
          {sidebarContent}
        </aside>

        {/* Mobile: Sidebar Sheet */}
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" showClose={true} className="p-0 flex flex-col w-[85%] max-w-sm">
            <SheetHeader className="p-4 border-b border-slate-700">
              <SheetTitle className="text-white">Rooms</SheetTitle>
            </SheetHeader>
            <SheetBody className="flex-1 overflow-hidden p-0">
              {sidebarContent}
            </SheetBody>
          </SheetContent>
        </Sheet>

        {/* Main chat */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          <ChatWindow
            messages={messages}
            currentUserId={currentUserId}
            currentRoom={currentRoom}
            selectedUser={selectedUser}
            typingUsers={typingUsers}
            onSendMessage={onSendMessage}
            onTyping={onTyping}
            connected={connected}
          />
        </main>

        {/* Right sidebar (users): visible lg+ */}
        <aside className="hidden lg:flex lg:w-64 xl:w-72 shrink-0 flex-col border-l border-slate-700 bg-slate-800/80">
          {usersContent}
        </aside>

        {/* Mobile/Tablet: Users Sheet */}
        <Sheet open={usersOpen} onOpenChange={setUsersOpen}>
          <SheetContent side="right" showClose={true} className="p-0 flex flex-col w-[85%] max-w-sm">
            <SheetHeader className="p-4 border-b border-slate-700">
              <SheetTitle className="text-white">Online users</SheetTitle>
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
