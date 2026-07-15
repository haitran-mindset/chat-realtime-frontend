import { useMemo, useState } from "react";
import { Toaster } from "sonner";
import { BrowserRouter } from "react-router-dom";
import { SocketProvider } from "./context/SocketContext";
import JoinScreen from "./components/JoinScreen";
import { AppRoutes } from "./routes";
import { useSettingsStore } from "./stores/settings-store";

interface JoinPayload {
  username: string;
  avatar: string;
}

interface JoinedUser extends JoinPayload {}

/**
 * App root: Join screen then Chat or Settings. Uses sonner for toasts (top-right).
 * Display name/avatar come from settings store so profile updates in Settings reflect on Chat.
 */
export default function App() {
  const [user, setUser] = useState<JoinedUser | null>(null);
  const storeUsername = useSettingsStore((s) => s.username);
  const storeAvatar = useSettingsStore((s) => s.avatar);
  const setProfile = useSettingsStore((s) => s.setProfile);

  const userId = useMemo(
    () =>
      user
        ? `user-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
        : "",
    [user]
  );

  const handleJoin = (payload: JoinPayload) => {
    setUser({ username: payload.username, avatar: payload.avatar });
    setProfile({
      username: payload.username,
      avatar: payload.avatar,
      bio: "",
    });
  };

  // Prefer settings store (updated in Settings page) so profile changes reflect on Chat
  const displayUsername = (storeUsername || user?.username) ?? "";
  const displayAvatar = (storeAvatar || user?.avatar) ?? "";

  if (!user) {
    return <JoinScreen onJoin={handleJoin} />;
  }

  return (
    <>
      <Toaster position="top-right" richColors duration={3000} />
      <SocketProvider userId={userId} username={displayUsername} avatar={displayAvatar}>
        <BrowserRouter>
          <AppRoutes
            userId={userId}
            displayUsername={displayUsername}
            displayAvatar={displayAvatar}
          />
        </BrowserRouter>
      </SocketProvider>
    </>
  );
}
