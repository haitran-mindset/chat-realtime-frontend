import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { logoutApi, updateProfileApi } from "@/lib/auth-api";
import {
  X,
  User,
  Palette,
  Bell,
  Shield,
  Cpu,
  RotateCw,
  ChevronRight,
  Sparkles,
  Clock,
  Lock,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useSettingsStore } from "@/stores/settings-store";
import { useSocket } from "@/context/SocketContext";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

const DICE_BEAR_BASE = "https://api.dicebear.com/7.x/avataaars/svg?seed=";
const AVATAR_SEEDS = [
  "John",
  "Mike",
  "Anna",
  "Sarah",
  "Alex",
  "Jane",
  "Bob",
  "Emma",
  "Leo",
  "Mia",
];

type TabId = "profile" | "appearance" | "notifications" | "privacy" | "advanced";

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy & Security", icon: Shield },
  { id: "advanced", label: "Advanced", icon: Cpu },
];

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUserId: string;
  currentUsername: string;
  currentAvatar: string;
  onSignOut?: () => void;
}

function ComingSoonCard({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center select-none animate-fade-in">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-foreground">{title}</h4>
        <p className="text-xs text-muted-foreground max-w-[260px]">
          {description}
        </p>
      </div>
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20 mt-1">
        <Sparkles className="h-3 w-3" /> Coming Soon
      </span>
    </div>
  );
}

export default function SettingsModal({
  open,
  onOpenChange,
  currentUserId,
  currentUsername,
  currentAvatar,
  onSignOut,
}: SettingsModalProps) {
  const { socket, connected } = useSocket();
  const {
    username: storeUsername,
    avatar: storeAvatar,
    bio: storeBio,
    setProfile,
  } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [saving, setSaving] = useState(false);

  // Local state for profile inputs
  const [username, setUsername] = useState(storeUsername || currentUsername || "");
  const [avatar, setAvatar] = useState(storeAvatar || currentAvatar || "");
  const [bio, setBio] = useState(storeBio || "");

  // Theme states
  const [theme, setThemeState] = useState<"light" | "dark" | "system">(() => {
    return (localStorage.getItem("theme") as "light" | "dark" | "system") || "light";
  });

  // Update local states when store hydration completes
  useEffect(() => {
    if (storeUsername) setUsername(storeUsername);
    if (storeAvatar) setAvatar(storeAvatar);
    if (storeBio) setBio(storeBio);
  }, [storeUsername, storeAvatar, storeBio]);

  const previewAvatar = avatar.trim() || currentAvatar;
  const previewUsername = username.trim() || currentUsername;

  const handleRandomAvatar = () => {
    const randomSeed =
      AVATAR_SEEDS[Math.floor(Math.random() * AVATAR_SEEDS.length)] +
      Math.floor(Math.random() * 1000);
    setAvatar(DICE_BEAR_BASE + randomSeed);
  };

  const handleSaveProfile = useCallback(async () => {
    if (!username.trim()) {
      toast.error("Username cannot be empty");
      return;
    }

    if (!connected || !socket) {
      toast.error("Not connected to server");
      return;
    }

    setSaving(true);
    const finalUsername = username.trim();
    const finalAvatar = avatar.trim();
    const finalBio = bio.trim();

    try {
      // 1. Persist to database via NestJS backend
      await updateProfileApi(finalUsername, finalAvatar, finalBio);

      // 2. Update local store
      setProfile({
        username: finalUsername,
        avatar: finalAvatar,
        bio: finalBio,
      });

      // 3. Emit socket event to update profile across rooms
      if (socket && connected) {
        socket.emit("updateProfile", {
          username: finalUsername,
          avatar: finalAvatar,
          bio: finalBio,
        });
      }

      toast.success("Profile updated successfully");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update profile";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }, [username, avatar, bio, connected, socket, setProfile]);

  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    setThemeState(newTheme);
    localStorage.setItem("theme", newTheme);

    const root = window.document.documentElement;
    if (newTheme === "dark") {
      root.classList.add("dark");
    } else if (newTheme === "light") {
      root.classList.remove("dark");
    } else {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      if (mediaQuery.matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
    toast.success(`Theme switched to ${newTheme}`);
  };

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab)!;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[860px] h-[600px] p-0 overflow-hidden border-border bg-card/95 backdrop-blur-xl shadow-2xl rounded-2xl">
        <DialogTitle className="sr-only">Settings</DialogTitle>
        <DialogDescription className="sr-only">Manage your profile, appearance, and account settings</DialogDescription>

        <div className="w-full h-full flex overflow-hidden relative">
          {/* Close button */}
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-3.5 right-3.5 z-20 h-8 w-8 rounded-full bg-secondary/80 hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer border border-border/40"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>

          {/* ── Settings Navigation Panel ── */}
          <aside className="w-48 sm:w-52 shrink-0 flex flex-col border-r border-border/80 bg-secondary/10">
            {/* Title header */}
            <div className="h-14 flex items-center px-4 border-b border-border/85 select-none">
              <span className="text-sm font-bold text-foreground tracking-tight">
                Settings
              </span>
            </div>

            {/* Mini User details */}
            <div className="px-4 py-4 border-b border-border/85">
              <div className="flex items-center gap-2.5 min-w-0 select-none">
                <Avatar className="h-9 w-9 border border-border shadow-xs shrink-0">
                  <AvatarImage src={previewAvatar} alt="" />
                  <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-bold">
                    {previewUsername?.charAt(0)?.toUpperCase() ?? "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-foreground truncate">
                    {previewUsername}
                  </p>
                  <p className="text-[9px] text-muted-foreground truncate mt-0.5">
                    {bio || "Status active"}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation Item Lists */}
            <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto scrollbar-thin">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={cn(
                      "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer group",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-xs font-bold"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        isActive
                          ? "text-primary-foreground"
                          : "text-muted-foreground/80 group-hover:text-foreground"
                      )}
                    />
                    <span className="flex-1 text-left">{label}</span>
                    {isActive && (
                      <ChevronRight className="h-3.5 w-3.5 text-primary-foreground/80" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Log out option */}
            <div className="p-2 border-t border-border/85">
              <button
                onClick={async () => {
                  try {
                    await logoutApi();
                  } catch {
                    // Ignore
                  }
                  onOpenChange(false);
                  if (onSignOut) {
                    onSignOut();
                  } else {
                    window.location.href = "/";
                  }
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-destructive hover:bg-destructive/10 transition-all cursor-pointer"
              >
                <Lock className="h-4 w-4 shrink-0" />
                Sign Out
              </button>
            </div>
          </aside>

          {/* ── Settings Content Container ── */}
          <main className="flex-1 flex flex-col min-w-0 bg-transparent">
            {/* Header title */}
            <div className="h-14 flex items-center justify-between px-6 border-b border-border/85 bg-secondary/5 shrink-0 select-none pr-14">
              <div className="flex items-center gap-2">
                <activeNav.icon className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-bold text-foreground">
                  {activeNav.label}
                </h3>
              </div>
            </div>

            {/* Tab Body Content */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
              {/* 1. PROFILE TAB */}
              {activeTab === "profile" && (
                <div className="space-y-6 max-w-lg animate-fade-in">
                  {/* Avatar Picker Section */}
                  <div className="space-y-3">
                    <Label className="text-xs font-bold text-foreground">
                      Profile Avatar
                    </Label>

                    <div className="flex items-center gap-4 p-3 bg-secondary/20 rounded-xl border border-border/60">
                      <Avatar className="h-16 w-16 border-2 border-border shadow-sm shrink-0">
                        <AvatarImage src={previewAvatar} alt="" />
                        <AvatarFallback className="text-lg bg-primary/10 text-primary font-bold">
                          {previewUsername?.charAt(0)?.toUpperCase() ?? "?"}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 space-y-2 min-w-0">
                        <p className="text-[11px] text-muted-foreground font-medium">
                          Choose a preset or generate a random avatar.
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {AVATAR_SEEDS.map((seed) => {
                            const url = DICE_BEAR_BASE + seed;
                            const isSelected = avatar === url;
                            return (
                              <button
                                key={seed}
                                type="button"
                                onClick={() => setAvatar(url)}
                                className={cn(
                                  "w-7 h-7 rounded-lg overflow-hidden border-2 transition-all cursor-pointer bg-card",
                                  isSelected
                                    ? "border-primary shadow-xs"
                                    : "border-border/60 hover:border-primary/50"
                                )}
                              >
                                <img
                                  src={url}
                                  alt={seed}
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            );
                          })}

                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={handleRandomAvatar}
                            className="border-border text-foreground hover:bg-secondary rounded-lg h-7 w-7 cursor-pointer shrink-0"
                            title="Randomize Avatar"
                          >
                            <RotateCw className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="custom-avatar" className="text-[10px] text-muted-foreground font-semibold">
                        Or enter custom Avatar URL
                      </Label>
                      <Input
                        id="custom-avatar"
                        value={avatar}
                        onChange={(e) => setAvatar(e.target.value)}
                        placeholder="https://example.com/avatar.png"
                        className="text-xs h-9"
                      />
                    </div>
                  </div>

                  {/* Display Name Input */}
                  <div className="space-y-1.5">
                    <Label htmlFor="settings-username" className="text-xs font-bold text-foreground">
                      Display Name
                    </Label>
                    <Input
                      id="settings-username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Your display name"
                      maxLength={32}
                      className="text-xs h-9"
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Visible to members in all public and private rooms.
                    </p>
                  </div>

                  {/* Status / Bio Input */}
                  <div className="space-y-1.5">
                    <Label htmlFor="settings-bio" className="text-xs font-bold text-foreground">
                      Bio / Status Message
                    </Label>
                    <Textarea
                      id="settings-bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Write a short bio about yourself..."
                      maxLength={120}
                      rows={3}
                      className="text-xs resize-none"
                    />
                  </div>

                  {/* Save Profile Button */}
                  <div className="pt-2">
                    <Button
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="premium-btn-gradient text-white text-xs font-bold h-9 px-5 rounded-xl cursor-pointer shadow-xs"
                    >
                      {saving ? "Saving..." : "Save Profile Changes"}
                    </Button>
                  </div>
                </div>
              )}

              {/* 2. APPEARANCE TAB */}
              {activeTab === "appearance" && (
                <div className="space-y-6 max-w-lg animate-fade-in">
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Theme Preference</h4>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Customize the visual experience for WeHeyChat interface.
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => handleThemeChange("light")}
                        className={cn(
                          "flex flex-col items-center gap-2 p-3.5 rounded-xl border-2 transition-all cursor-pointer bg-card text-card-foreground",
                          theme === "light"
                            ? "border-primary shadow-xs"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        <Sun className="h-5 w-5 text-amber-500" />
                        <span className="text-xs font-bold">Light</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleThemeChange("dark")}
                        className={cn(
                          "flex flex-col items-center gap-2 p-3.5 rounded-xl border-2 transition-all cursor-pointer bg-card text-card-foreground",
                          theme === "dark"
                            ? "border-primary shadow-xs"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        <Moon className="h-5 w-5 text-indigo-400" />
                        <span className="text-xs font-bold">Dark</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleThemeChange("system")}
                        className={cn(
                          "flex flex-col items-center gap-2 p-3.5 rounded-xl border-2 transition-all cursor-pointer bg-card text-card-foreground",
                          theme === "system"
                            ? "border-primary shadow-xs"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        <Monitor className="h-5 w-5 text-muted-foreground" />
                        <span className="text-xs font-bold">System</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. NOTIFICATIONS TAB */}
              {activeTab === "notifications" && (
                <ComingSoonCard
                  title="Notification Controls"
                  description="Sound effects, push alerts, and room mention preferences are coming soon."
                  icon={Bell}
                />
              )}

              {/* 4. PRIVACY TAB */}
              {activeTab === "privacy" && (
                <ComingSoonCard
                  title="Privacy & Security"
                  description="End-to-end encryption toggles and active session manager."
                  icon={Shield}
                />
              )}

              {/* 5. ADVANCED TAB */}
              {activeTab === "advanced" && (
                <div className="space-y-6 max-w-lg animate-fade-in select-none">
                  <div className="p-4 rounded-xl border border-border/80 bg-secondary/20 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                      <Clock className="h-4 w-4 text-primary" />
                      <span>Account Metadata</span>
                    </div>

                    <div className="text-[11px] space-y-1.5 text-muted-foreground">
                      <div className="flex justify-between">
                        <span>User ID:</span>
                        <span className="font-mono text-foreground">{currentUserId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Connection Status:</span>
                        <span className={connected ? "text-emerald-500 font-bold" : "text-amber-500 font-bold"}>
                          {connected ? "WebSocket Connected" : "Disconnected"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </DialogContent>
    </Dialog>
  );
}
