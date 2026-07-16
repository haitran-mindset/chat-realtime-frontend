import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ROUTES } from "@/routes";
import {
  ArrowLeft,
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSocket } from "@/context/SocketContext";
import { useSettingsStore } from "@/stores/settings-store";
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
  { id: "privacy", label: "Privacy", icon: Shield },
  { id: "advanced", label: "Advanced", icon: Cpu },
];

interface SettingsPageProps {
  currentUserId: string;
  currentUsername: string;
  currentAvatar: string;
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
    <div className="flex flex-col items-center justify-center gap-4 py-16 px-8 text-center select-none animate-fade-in">
      <div className="w-16 h-16 rounded-[1.25rem] bg-primary/10 flex items-center justify-center shadow-inner">
        <Icon className="h-8 w-8 text-primary dark:text-pink-300" />
      </div>
      <div className="space-y-1">
        <p className="text-base font-bold text-foreground">{title}</p>
        <p className="text-xs font-semibold text-muted-foreground max-w-xs leading-relaxed">
          {description}
        </p>
      </div>
      <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/25 rounded-full px-4 py-1.5 shadow-sm">
        <Clock className="h-3.5 w-3.5 text-primary" />
        <span className="text-xs font-bold text-primary dark:text-pink-300">Coming soon 🌸</span>
      </div>
    </div>
  );
}

export default function SettingsPage({
  currentUserId,
  currentUsername,
  currentAvatar,
}: SettingsPageProps) {
  const { socket, connected } = useSocket();
  const {
    username: storeUsername,
    avatar: storeAvatar,
    bio: storeBio,
    setProfile,
  } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [saving, setSaving] = useState(false);

  // Local state for profile inputs to prevent instant global update before saving
  const [username, setUsername] = useState(storeUsername || currentUsername || "");
  const [avatar, setAvatar] = useState(storeAvatar || currentAvatar || "");
  const [bio, setBio] = useState(storeBio || "");

  // Update local states when store/hydration completes
  useEffect(() => {
    if (storeUsername) setUsername(storeUsername);
    if (storeAvatar) setAvatar(storeAvatar);
    if (storeBio) setBio(storeBio);
  }, [storeUsername, storeAvatar, storeBio]);

  const displayUsername = username || currentUsername;
  const displayAvatar = avatar || currentAvatar;

  const pickRandomAvatar = () => {
    const seed =
      AVATAR_SEEDS[Math.floor(Math.random() * AVATAR_SEEDS.length)] +
      Math.floor(Math.random() * 100);
    setAvatar(DICE_BEAR_BASE + seed);
  };

  const handleSaveProfile = useCallback(async () => {
    if (!connected || !socket) {
      toast.error("Not connected to server");
      return;
    }
    setSaving(true);
    const payload = {
      userId: currentUserId,
      username: username.trim() || currentUsername,
      avatar: avatar || currentAvatar,
      bio: bio.trim(),
    };
    socket.emit("update_profile", payload);
    setProfile(payload);
    toast.success("Profile updated");
    setSaving(false);
  }, [
    socket,
    connected,
    currentUserId,
    currentUsername,
    currentAvatar,
    username,
    avatar,
    bio,
    setProfile,
  ]);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab)!;

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-linear-to-tr from-pink-150/45 via-purple-50/30 to-sky-100/40 dark:from-slate-950 dark:via-purple-950/10 dark:to-indigo-950/20 relative overflow-hidden select-none p-4 sm:p-6 lg:p-8">
      {/* Background blobs */}
      <div className="absolute top-12 left-12 w-80 h-80 bg-pink-400/15 dark:bg-pink-900/5 rounded-full blur-3xl animate-blob pointer-events-none" />
      <div className="absolute bottom-12 right-12 w-80 h-80 bg-sky-300/15 dark:bg-indigo-900/5 rounded-full blur-3xl animate-blob-slow pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-purple-300/10 dark:bg-purple-950/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main card */}
      <div className="w-full h-full max-w-[920px] max-h-[680px] flex rounded-[2rem] border border-border bg-card/90 backdrop-blur-2xl shadow-2xl shadow-pink-200/10 dark:shadow-none relative z-10 overflow-hidden">

        {/* ── Sidebar ── */}
        <aside className="w-52 shrink-0 flex flex-col border-r border-border/60 bg-secondary/15 backdrop-blur-sm">
          {/* Sidebar header */}
          <div className="h-16 flex items-center px-4 border-b border-border/60">
            <Link
              to={ROUTES.HOME}
              className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors text-sm font-bold group"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              Back to Chat
            </Link>
          </div>

          {/* User preview */}
          <div className="px-4 py-5 border-b border-border/60">
            <div className="flex flex-col items-center gap-2 text-center select-none">
              <Avatar className="h-14 w-14 rounded-2xl border-2 border-primary/20 shadow-sm">
                <AvatarImage src={displayAvatar} alt="" className="rounded-2xl" />
                <AvatarFallback className="text-lg bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold rounded-2xl">
                  {displayUsername?.charAt(0)?.toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-bold text-foreground truncate max-w-[140px]">
                  {displayUsername}
                </p>
                <p className="text-[10px] text-muted-foreground font-semibold mt-0.5 truncate max-w-[140px]">
                  {bio || "No bio yet 🌸"}
                </p>
              </div>
            </div>
          </div>

          {/* Nav items */}
          <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto scrollbar-thin">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 cursor-pointer group squishy",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-muted-foreground hover:bg-secondary/65 hover:text-foreground"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-primary-foreground"
                        : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                  <span className="flex-1 text-left">{label}</span>
                  {isActive && (
                    <ChevronRight className="h-3.5 w-3.5 text-primary-foreground" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Sign out */}
          <div className="px-2 py-3 border-t border-border/60">
            <button
              onClick={async () => {
                const { error } = await supabase.auth.signOut();
                if (error) {
                  toast.error(error.message);
                } else {
                  toast.success("Signed out successfully");
                }
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-destructive hover:bg-destructive/10 transition-all duration-200 cursor-pointer squishy"
            >
              <Lock className="h-4 w-4 shrink-0" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* ── Content Area ── */}
        <main className="flex-1 flex flex-col min-w-0 bg-transparent">
          {/* Content header */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-border/60 bg-secondary/35 shrink-0 select-none">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <activeNav.icon className="h-3.5 w-3.5 text-primary" />
              </div>
              <h1 className="text-base font-extrabold text-foreground tracking-tight">
                {activeNav.label}
              </h1>
            </div>
            <span className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest">
              Settings
            </span>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
            {/* ─── Profile Tab ─── */}
            {activeTab === "profile" && (
              <div className="space-y-6 max-w-lg animate-fade-in select-none">
                <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                  Update your display name, avatar, and bio status message.
                </p>

                {/* Username */}
                <div className="space-y-2">
                  <Label
                    htmlFor="username"
                    className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest"
                  >
                    Username
                  </Label>
                  <Input
                    id="username"
                    value={displayUsername}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Your display name"
                    className="rounded-2xl"
                  />
                </div>

                {/* Avatar picker */}
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-muted-foreground/85 uppercase tracking-widest">
                    Avatar
                  </Label>
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 bg-secondary/50 rounded-[1.75rem] border border-border/80">
                    {/* Preview */}
                    <Avatar className="h-16 w-16 rounded-2xl border-2 border-primary/20 shadow-sm shrink-0 transition-transform duration-300 hover:scale-105 select-none">
                      <AvatarImage src={displayAvatar} alt="" className="rounded-2xl" />
                      <AvatarFallback className="text-xl bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold rounded-2xl">
                        {displayUsername?.charAt(0)?.toUpperCase() ?? "?"}
                      </AvatarFallback>
                    </Avatar>
                    {/* Seeds */}
                    <div className="flex-1 space-y-2 text-center sm:text-left">
                      <p className="text-[10px] text-muted-foreground font-semibold">
                        Pick a preset or generate a random one
                      </p>
                      <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                        {AVATAR_SEEDS.map((seed) => {
                          const url = DICE_BEAR_BASE + seed;
                          const selected = displayAvatar === url;
                          return (
                            <button
                              key={seed}
                              type="button"
                              onClick={() => setAvatar(url)}
                              className={cn(
                                "w-9 h-9 rounded-xl overflow-hidden border-2 transition-all duration-200 hover:scale-110 cursor-pointer",
                                selected
                                  ? "border-primary ring-2 ring-primary/25 shadow-sm"
                                  : "border-border hover:border-primary/40"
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
                          onClick={pickRandomAvatar}
                          className="border-pink-200 text-pink-500 hover:bg-pink-50 rounded-xl hover:text-pink-600 h-9 w-9 cursor-pointer shadow-sm flex items-center justify-center group"
                          title="Random Avatar"
                        >
                          <RotateCw className="h-3.5 w-3.5 transition-transform group-hover:rotate-180 duration-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <Label
                    htmlFor="bio"
                    className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest"
                  >
                    Bio / Status message
                  </Label>
                  <Textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="A short status or bio..."
                    rows={3}
                    className="rounded-2xl shadow-sm resize-none scrollbar-thin"
                  />
                </div>

                {/* Save button */}
                <div className="pt-1">
                  <Button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="bg-primary hover:bg-primary/95 text-white font-bold h-11 px-8 rounded-2xl squishy shadow-md shadow-pink-200/20 dark:shadow-none cursor-pointer text-xs"
                  >
                    {saving ? (
                      <span className="flex items-center gap-2">
                        <RotateCw className="h-4 w-4 animate-spin" />
                        Saving…
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Update Profile
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* ─── Appearance Tab ─── */}
            {activeTab === "appearance" && (
              <ComingSoonCard
                icon={Palette}
                title="Theme & Appearance"
                description="Sweet pastel theme is currently active. More themes, font sizes and color schemes coming soon."
              />
            )}

            {/* ─── Notifications Tab ─── */}
            {activeTab === "notifications" && (
              <ComingSoonCard
                icon={Bell}
                title="Notification Preferences"
                description="Control toast alerts, sound notifications, and desktop push notifications."
              />
            )}

            {/* ─── Privacy Tab ─── */}
            {activeTab === "privacy" && (
              <ComingSoonCard
                icon={Shield}
                title="Privacy Settings"
                description="Manage who can see your profile, online status, and read receipts."
              />
            )}

            {/* ─── Advanced Tab ─── */}
            {activeTab === "advanced" && (
              <ComingSoonCard
                icon={Cpu}
                title="Advanced Settings"
                description="Debug mode, data export, and developer tools for power users."
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
