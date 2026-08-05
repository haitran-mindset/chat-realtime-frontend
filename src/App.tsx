import { useEffect, useState, useCallback } from "react";
import { Toaster } from "sonner";
import { BrowserRouter } from "react-router-dom";
import { SocketProvider } from "./context/SocketContext";
import LoginScreen from "./components/LoginScreen";
import ProfileSetupScreen from "./components/ProfileSetupScreen";
import { AppRoutes } from "./routes";
import { useSettingsStore } from "./stores/settings-store";
import { supabase } from "./lib/supabase";
import { getMeApi, updateProfileApi } from "./lib/auth-api";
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



  const checkAuth = useCallback(async () => {
    setIsAuthLoading(true);
    try {
      const data = await getMeApi();
      if (data && data.user) {
        setSbUser(data.user);
        if (data.profile && data.profile.username) {
          setProfile({
            username: data.profile.username,
            avatar: data.profile.avatar,
            bio: data.profile.bio ?? "",
          });
          setIsProfileSetup(true);
        } else {
          setIsProfileSetup(false);
        }
      } else {
        setSbUser(null);
        resetProfile();
        setIsProfileSetup(false);
      }
    } catch {
      setSbUser(null);
      resetProfile();
      setIsProfileSetup(false);
    } finally {
      setIsAuthLoading(false);
    }
  }, [setProfile, resetProfile]);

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

    // 1. Clear legacy localStorage keys if any
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("sb-") && key.endsWith("-auth-token")) {
        localStorage.removeItem(key);
      }
    });

    // 2. Fetch user from HttpOnly Cookie via NestJS backend
    checkAuth();
  }, [checkAuth]);



  const handleProfileComplete = async (username: string, avatar: string) => {
    try {
      await updateProfileApi(username, avatar);
    } catch {
      // Ignore
    }
    setProfile({ username, avatar, bio: "" });
    setIsProfileSetup(true);
  };

  const handleSignOut = () => {
    window.history.pushState({}, "", "/");
    setSbUser(null);
    setIsProfileSetup(false);
    resetProfile();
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
        <LoginScreen onAuthSuccess={checkAuth} />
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
              onSignOut={handleSignOut}
            />
          </BrowserRouter>
        </SocketProvider>
      )}
    </>
  );
}
