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
import logoImg from "@/assets/logo.jpg";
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
  onOpenSettings?: () => void;
}

interface RoomInvitation {
  roomId: string;
  roomName: string;
  inviterUsername: string;
  createdAt: number;
}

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
  onOpenSettings,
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
      onOpenSettings={() => {
        setSidebarOpen(false);
        if (onOpenSettings) onOpenSettings();
      }}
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
    <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden font-sans">
      {/* Premium Header */}
      <header className="shrink-0 h-14 border-b border-border/80 flex items-center justify-between px-4 bg-card/40 backdrop-blur-md gap-2 shadow-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 md:hidden h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary/60 rounded-lg cursor-pointer"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-4.5 w-4.5" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md overflow-hidden border border-border shrink-0 shadow-xs">
              <img src={logoImg} alt="" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-sm font-bold tracking-tight text-foreground select-none">
              {headerTitle.replace(/[🌸🐾✨]/g, "").trim()}
            </h1>
          </div>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 lg:hidden h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary/60 rounded-lg cursor-pointer"
            onClick={() => setUsersOpen(true)}
            aria-label="Online users"
          >
            <Users className="h-4.5 w-4.5" />
          </Button>
          {headerExtra}
        </div>
      </header>

      {/* Main Layout Area */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left sidebar: visible md+ */}
        <aside className="hidden md:flex md:w-60 lg:w-64 shrink-0 flex-col border-r border-border/85 bg-card/30">
          {sidebarContent}
        </aside>

        {/* Mobile: Sidebar Sheet */}
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" showClose={true} className="p-0 flex flex-col w-[85%] max-w-[320px] border-r border-border bg-card text-foreground">
            <SheetHeader className="p-4 border-b border-border/80">
              <SheetTitle className="text-foreground text-xs font-bold uppercase tracking-wider">Chat Spaces</SheetTitle>
            </SheetHeader>
            <SheetBody className="flex-1 overflow-hidden p-0 bg-transparent">
              {sidebarContent}
            </SheetBody>
          </SheetContent>
        </Sheet>

        {/* Main chat window */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 bg-background">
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

        {/* Right sidebar: visible lg+ */}
        <aside className="hidden lg:flex lg:w-60 xl:w-64 shrink-0 flex-col border-l border-border/85 bg-card/30">
          {usersContent}
        </aside>

        {/* Mobile/Tablet: Users Sheet */}
        <Sheet open={usersOpen} onOpenChange={setUsersOpen}>
          <SheetContent side="right" showClose={true} className="p-0 flex flex-col w-[85%] max-w-[320px] border-l border-border bg-card text-foreground">
            <SheetHeader className="p-4 border-b border-border/80">
              <SheetTitle className="text-foreground text-xs font-bold uppercase tracking-wider">Active Users</SheetTitle>
            </SheetHeader>
            <SheetBody className="flex-1 overflow-hidden p-0 bg-transparent">
              {usersContent}
            </SheetBody>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
