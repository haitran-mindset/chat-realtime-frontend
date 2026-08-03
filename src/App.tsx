import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { BrowserRouter } from "react-router-dom";
import { SocketProvider } from "./context/SocketContext";
import LoginScreen from "./components/LoginScreen";
import ProfileSetupScreen from "./components/ProfileSetupScreen";
import { AppRoutes } from "./routes";
import { useSettingsStore } from "./stores/settings-store";
import { supabase } from "./lib/supabase";
import type { User } from "@supabase/supabase-js";

/**
 * App root: Handles Supabase auth, profile setup, and mounts Chat / Settings.
 * Displays sonner for toasts (top-right).
 */
export default function App() {
  const [sbUser, setSbUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isProfileSetup, setIsProfileSetup] = useState(false);

  const storeUsername = useSettingsStore((s) => s.username);
  const storeAvatar = useSettingsStore((s) => s.avatar);
  const setProfile = useSettingsStore((s) => s.setProfile);
  const resetProfile = useSettingsStore((s) => s.reset);

  useEffect(() => {
    // Theme initialization
    const savedTheme = localStorage.getItem("theme") || "light";
    const root = window.document.documentElement;
    if (savedTheme === "dark") {
      root.classList.add("dark");
    } else if (savedTheme === "light") {
      root.classList.remove("dark");
    } else {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      if (mediaQuery.matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }

    // 1. Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user ?? null;
      setSbUser(user);
      if (user) {
        checkProfile(user.id);
      } else {
        setIsAuthLoading(false);
      }
    });

    // 2. Listen to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      const user = session?.user ?? null;
      setSbUser(user);
      if (user) {
        checkProfile(user.id);
      } else {
        resetProfile();
        setIsProfileSetup(false);
        setIsAuthLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const checkProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("username, avatar, bio")
        .eq("id", userId)
        .single();

      if (data && !error) {
        setProfile({
          username: data.username,
          avatar: data.avatar,
          bio: data.bio ?? "",
        });
        setIsProfileSetup(true);
      } else {
        setIsProfileSetup(false);
      }
    } catch {
      setIsProfileSetup(false);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleProfileComplete = (username: string, avatar: string) => {
    setProfile({ username, avatar, bio: "" });
    setIsProfileSetup(true);
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" richColors duration={3000} />
      {!sbUser ? (
        <LoginScreen />
      ) : !isProfileSetup ? (
        <ProfileSetupScreen
          email={sbUser.email || ""}
          onComplete={handleProfileComplete}
        />
      ) : (
        <SocketProvider
          userId={sbUser.id}
          username={storeUsername}
          avatar={storeAvatar}
          email={sbUser.email || ""}
        >
          <BrowserRouter>
            <AppRoutes
              userId={sbUser.id}
              displayUsername={storeUsername}
              displayAvatar={storeAvatar}
            />
          </BrowserRouter>
        </SocketProvider>
      )}
    </>
  );
}
