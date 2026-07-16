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
    <div className="flex flex-col items-center justify-center gap-4 py-16 px-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 dark:from-pink-900/20 dark:to-purple-900/20 flex items-center justify-center shadow-inner">
        <Icon className="h-8 w-8 text-pink-400 dark:text-pink-300" />
      </div>
      <div className="space-y-1">
        <p className="text-base font-bold text-slate-700 dark:text-slate-200">{title}</p>
        <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs leading-relaxed">
          {description}
        </p>
      </div>
      <div className="flex items-center gap-1.5 bg-pink-50 dark:bg-pink-900/20 border border-pink-100 dark:border-pink-800/30 rounded-full px-4 py-1.5">
        <Clock className="h-3.5 w-3.5 text-pink-400" />
        <span className="text-xs font-semibold text-pink-500 dark:text-pink-300">Coming soon</span>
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
    <div className="h-screen w-screen flex items-center justify-center bg-linear-to-tr from-pink-100/50 via-purple-50/30 to-sky-100/50 dark:from-slate-950 dark:via-purple-950/20 dark:to-indigo-950/30 relative overflow-hidden select-none p-4 sm:p-6 lg:p-8">
      {/* Background blobs */}
      <div className="absolute top-12 left-12 w-80 h-80 bg-pink-400/20 dark:bg-pink-900/10 rounded-full blur-3xl animate-blob pointer-events-none" />
      <div className="absolute bottom-12 right-12 w-80 h-80 bg-sky-300/20 dark:bg-indigo-900/10 rounded-full blur-3xl animate-blob-slow pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-purple-300/10 dark:bg-purple-950/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main card */}
      <div className="w-full h-full max-w-[920px] max-h-[680px] flex rounded-3xl border border-white/60 dark:border-slate-800/50 bg-white/60 dark:bg-slate-900/50 backdrop-blur-2xl shadow-2xl shadow-pink-200/20 dark:shadow-none relative z-10 overflow-hidden">

        {/* ── Sidebar ── */}
        <aside className="w-52 shrink-0 flex flex-col border-r border-pink-100/40 dark:border-slate-800/50 bg-white/30 dark:bg-slate-900/20 backdrop-blur-sm">
          {/* Sidebar header */}
          <div className="h-16 flex items-center px-4 border-b border-pink-100/30 dark:border-slate-800/40">
            <Link
              to={ROUTES.HOME}
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-pink-500 transition-colors text-sm font-bold group"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              Back to Chat
            </Link>
          </div>

          {/* User preview */}
          <div className="px-4 py-5 border-b border-pink-100/30 dark:border-slate-800/40">
            <div className="flex flex-col items-center gap-2 text-center">
              <Avatar className="h-14 w-14 rounded-2xl border-2 border-pink-200 dark:border-slate-700 shadow-sm">
                <AvatarImage src={displayAvatar} alt="" className="rounded-2xl" />
                <AvatarFallback className="text-lg bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold rounded-2xl">
                  {displayUsername?.charAt(0)?.toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-[140px]">
                  {displayUsername}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-0.5">
                  {bio
                    ? bio.slice(0, 28) + (bio.length > 28 ? "…" : "")
                    : "No bio yet"}
                </p>
              </div>
            </div>
          </div>

          {/* Nav items */}
          <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer group",
                    isActive
                      ? "bg-linear-to-r from-pink-400/15 to-rose-400/10 text-pink-600 dark:text-pink-300 shadow-sm"
                      : "text-slate-500 dark:text-slate-400 hover:bg-pink-50/60 dark:hover:bg-slate-800/40 hover:text-slate-700 dark:hover:text-slate-200"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-pink-500 dark:text-pink-300"
                        : "text-slate-400 group-hover:text-slate-500"
                    )}
                  />
                  <span className="flex-1 text-left">{label}</span>
                  {isActive && (
                    <ChevronRight className="h-3.5 w-3.5 text-pink-400 dark:text-pink-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Sign out */}
          <div className="px-2 py-3 border-t border-pink-100/30 dark:border-slate-800/40">
            <button
              onClick={async () => {
                const { error } = await supabase.auth.signOut();
                if (error) {
                  toast.error(error.message);
                } else {
                  toast.success("Signed out successfully");
                }
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:text-rose-500 hover:bg-rose-50/60 dark:hover:bg-rose-950/20 transition-all duration-200 cursor-pointer"
            >
              <Lock className="h-4 w-4 shrink-0" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* ── Content Area ── */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Content header */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-pink-100/30 dark:border-slate-800/40 bg-white/20 dark:bg-slate-900/10 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-pink-400/20 to-rose-400/10 flex items-center justify-center">
                <activeNav.icon className="h-3.5 w-3.5 text-pink-500 dark:text-pink-300" />
              </div>
              <h1 className="text-base font-extrabold text-slate-800 dark:text-white tracking-tight">
                {activeNav.label}
              </h1>
            </div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest">
              Settings
            </span>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-6">

            {/* ─── Profile Tab ─── */}
            {activeTab === "profile" && (
              <div className="space-y-6 max-w-lg">
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium leading-relaxed">
                  Update your display name, avatar, and bio message.
                </p>

                {/* Username */}
                <div className="space-y-2">
                  <Label
                    htmlFor="username"
                    className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest"
                  >
                    Username
                  </Label>
                  <Input
                    id="username"
                    value={displayUsername}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Your display name"
                    className="bg-white/80 dark:bg-slate-950/80 border-pink-100/60 dark:border-slate-800/60 text-slate-800 dark:text-white placeholder-slate-400 focus-visible:ring-pink-400/50 rounded-xl h-11 shadow-sm"
                  />
                </div>

                {/* Avatar picker */}
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    Avatar
                  </Label>
                  <div className="flex items-start gap-4 p-4 bg-white/50 dark:bg-slate-900/30 rounded-2xl border border-pink-100/40 dark:border-slate-800/40">
                    {/* Preview */}
                    <Avatar className="h-16 w-16 rounded-xl border-2 border-pink-200 dark:border-slate-700 shadow-sm shrink-0 transition-transform duration-300 hover:scale-105">
                      <AvatarImage src={displayAvatar} alt="" className="rounded-xl" />
                      <AvatarFallback className="text-xl bg-pink-100 text-pink-700 dark:bg-slate-700 dark:text-white font-bold rounded-xl">
                        {displayUsername?.charAt(0)?.toUpperCase() ?? "?"}
                      </AvatarFallback>
                    </Avatar>
                    {/* Seeds */}
                    <div className="flex-1 space-y-2">
                      <p className="text-[10px] text-slate-400 font-medium">
                        Pick a preset or generate a random one
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {AVATAR_SEEDS.map((seed) => {
                          const url = DICE_BEAR_BASE + seed;
                          const selected = displayAvatar === url;
                          return (
                            <button
                              key={seed}
                              type="button"
                              onClick={() => setAvatar(url)}
                              className={cn(
                                "w-9 h-9 rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-110 cursor-pointer",
                                selected
                                  ? "border-pink-400 ring-2 ring-pink-300/40 shadow-sm"
                                  : "border-pink-50 dark:border-slate-800 hover:border-pink-200"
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
                          className="border-pink-200 text-pink-500 hover:bg-pink-50 rounded-lg hover:text-pink-600 h-9 w-9 cursor-pointer shadow-sm flex items-center justify-center group"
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
                    className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest"
                  >
                    Bio / Status message
                  </Label>
                  <Textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="A short status or bio..."
                    rows={3}
                    className="bg-white/80 dark:bg-slate-950/80 border-pink-100/60 dark:border-slate-800/60 text-slate-800 dark:text-white placeholder-slate-400 focus-visible:ring-pink-400/50 rounded-xl shadow-sm resize-none scrollbar-thin"
                  />
                </div>

                {/* Save button */}
                <div className="pt-1">
                  <Button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold h-11 px-8 rounded-xl squishy shadow-md shadow-pink-200/40 dark:shadow-none cursor-pointer"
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
