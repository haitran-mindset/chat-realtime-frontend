import { Routes, Route } from "react-router-dom";
import ChatPage from "@/pages/ChatPage";
import SettingsPage from "@/pages/SettingsPage";

/** Route paths – use these for Link/navigate to avoid typos */
export const ROUTES = {
  HOME: "/",
  SETTINGS: "/settings",
} as const;

export interface AppRoutesProps {
  userId: string;
  displayUsername: string;
  displayAvatar: string;
  onSignOut?: () => void;
}

/**
 * App route definitions. Keeps App.tsx focused on auth/layout.
 */
export function AppRoutes({
  userId,
  displayUsername,
  displayAvatar,
  onSignOut,
}: AppRoutesProps) {
  return (
    <Routes>
      <Route
        path={ROUTES.HOME}
        element={
          <ChatPage
            currentUsername={displayUsername}
            currentUserId={userId}
            currentAvatar={displayAvatar}
          />
        }
      />
      <Route
        path={ROUTES.SETTINGS}
        element={
          <SettingsPage
            currentUserId={userId}
            currentUsername={displayUsername}
            currentAvatar={displayAvatar}
            onSignOut={onSignOut}
          />
        }
      />
    </Routes>
  );
}
