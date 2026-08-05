import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { logoutApi } from "@/lib/auth-api";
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
  Sun,
  Moon,
  Monitor,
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
        <p className="text-sm font-bold text-foreground">{title}</p>
        <p className="text-[11px] text-muted-foreground max-w-xs leading-relaxed">
          {description}
        </p>
      </div>
      <div className="flex items-center gap-1 bg-secondary border border-border rounded-full px-3 py-1 mt-2">
        <Clock className="h-3 w-3 text-muted-foreground" />
        <span className="text-[10px] font-semibold text-muted-foreground">Under Development</span>
      </div>
    </div>
  );
}

export default function SettingsPage({
  currentUserId,
  currentUsername,
  currentAvatar,
  onSignOut,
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

  const previewUsername = storeUsername || currentUsername;
  const previewAvatar = storeAvatar || currentAvatar;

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
    toast.success("Profile updated successfully");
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

  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    setThemeState(newTheme);
    localStorage.setItem("theme", newTheme);
    const root = window.document.documentElement;
    if (newTheme === "dark") {
      root.classList.add("dark");
    } else if (newTheme === "light") {
      root.classList.remove("dark");
    } else {
      // System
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
    <div className="h-screen w-screen flex items-center justify-center bg-background relative overflow-hidden select-none p-4 sm:p-6 lg:p-8 font-sans">
      {/* Visual glowing backgrounds */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Settings Grid Panel */}
      <div className="w-full h-full max-w-[860px] max-h-[600px] flex rounded-xl border border-border bg-card/65 backdrop-blur-xl shadow-xl overflow-hidden relative z-10">
        
        {/* ── Settings Navigation Panel ── */}
        <aside className="w-48 sm:w-52 shrink-0 flex flex-col border-r border-border/80 bg-secondary/10">
          {/* Header back link */}
          <div className="h-14 flex items-center px-4 border-b border-border/85 select-none">
            <Link
              to={ROUTES.HOME}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors group"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              Back to Chat
            </Link>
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
                      ? "bg-primary text-primary-foreground font-bold shadow-xs"
                      : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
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
          <div className="h-14 flex items-center justify-between px-6 border-b border-border/85 bg-secondary/5 shrink-0 select-none">
            <div className="flex items-center gap-2">
              <div className="w-5.5 h-5.5 rounded bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                <activeNav.icon className="h-3.5 w-3.5 text-primary" />
              </div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
                {activeNav.label}
              </h2>
            </div>
            <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest">
              Settings Panel
            </span>
          </div>

          {/* Scrollable content pane */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-6 select-text">
            
            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="space-y-5 max-w-md animate-fade-in">
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Update your personal identity details, status, and seed avatar.
                </p>

                {/* Display name input */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="username"
                    className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider"
                  >
                    Username
                  </Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Display name"
                    className="rounded-lg h-9 text-xs"
                  />
                </div>

                {/* Avatar picker grid */}
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Avatar
                  </Label>
                  <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-secondary/20 rounded-xl border border-border/60">
                    <Avatar className="h-12 w-12 border border-border bg-card shadow-xs shrink-0 select-none">
                      <AvatarImage src={avatar || currentAvatar} alt="" />
                      <AvatarFallback className="text-sm bg-primary/10 text-primary font-bold">
                        {(username || currentUsername)?.charAt(0)?.toUpperCase() ?? "?"}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 space-y-2 text-center sm:text-left min-w-0">
                      <p className="text-[9px] text-muted-foreground">
                        Select a seed preset or trigger random avatar
                      </p>
                      
                      <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
                        {AVATAR_SEEDS.map((seed) => {
                          const url = DICE_BEAR_BASE + seed;
                          const selected = (avatar || currentAvatar) === url;
                          return (
                            <button
                              key={seed}
                              type="button"
                              onClick={() => setAvatar(url)}
                              className={cn(
                                "w-7.5 h-7.5 rounded-lg overflow-hidden border bg-card transition-all cursor-pointer",
                                selected
                                  ? "border-primary shadow-xs"
                                  : "border-border hover:border-primary/50"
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
                          className="border-border text-foreground hover:bg-secondary rounded-lg h-7.5 w-7.5 cursor-pointer flex items-center justify-center group shadow-xs"
                          title="Random Avatar"
                        >
                          <RotateCw className="h-3.5 w-3.5 transition-transform group-hover:rotate-180 duration-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status/Bio textarea */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="bio"
                    className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider"
                  >
                    Bio / Status message
                  </Label>
                  <Textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Enter status updates..."
                    rows={3}
                    className="rounded-lg text-xs resize-none scrollbar-thin"
                  />
                </div>

                {/* Save profile */}
                <div className="pt-2">
                  <Button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="premium-btn-gradient hover:opacity-95 text-white font-bold h-9.5 px-6 rounded-lg shadow-sm cursor-pointer text-xs"
                  >
                    {saving ? (
                      <span className="flex items-center gap-1.5 text-xs">
                        <RotateCw className="h-3.5 w-3.5 animate-spin" />
                        Saving...
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs">
                        <Sparkles className="h-3.5 w-3.5" />
                        Save Changes
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* APPEARANCE TAB */}
            {activeTab === "appearance" && (
              <div className="space-y-6 max-w-lg animate-fade-in">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-foreground">Theme & Appearance</p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Customize the visual style of your workspace application interface.
                  </p>
                </div>

                {/* Grid cards for Theme Selection */}
                <div className="grid grid-cols-3 gap-4 pt-1">
                  {/* Light theme */}
                  <button
                    type="button"
                    onClick={() => handleThemeChange("light")}
                    className={cn(
                      "flex flex-col items-stretch gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer bg-slate-50 border-slate-200 text-slate-800 shadow-xs",
                      theme === "light"
                        ? "ring-2 ring-primary border-primary"
                        : "hover:bg-slate-100/50"
                    )}
                  >
                    {/* Mockup Preview */}
                    <div className="w-full aspect-[16/10] rounded-lg border border-slate-200 bg-slate-50 overflow-hidden p-1.5 flex gap-1.5 select-none shadow-inner">
                      {/* Left Sidebar Mock */}
                      <div className="w-1/4 h-full rounded bg-slate-200/60 flex flex-col gap-1 p-0.5">
                        <div className="w-full h-1 rounded-xs bg-slate-300/80" />
                        <div className="w-2/3 h-0.5 rounded-xs bg-slate-300/50" />
                        <div className="w-3/4 h-0.5 rounded-xs bg-slate-300/50" />
                      </div>
                      {/* Chat Feed Mock */}
                      <div className="flex-1 h-full rounded bg-white flex flex-col justify-between p-1 border border-slate-100">
                        <div className="space-y-1">
                          <div className="flex gap-0.5 items-start">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                            <div className="w-2/3 h-0.5 bg-slate-200 rounded-xs" />
                          </div>
                          <div className="flex gap-0.5 items-start justify-end">
                            <div className="w-1/2 h-0.5 bg-pink-500/20 rounded-xs" />
                            <div className="w-1.5 h-1.5 rounded-full bg-pink-500/40 shrink-0" />
                          </div>
                        </div>
                        <div className="w-full h-1.5 rounded-xs bg-slate-100 border border-slate-200/50" />
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 text-xs font-bold py-0.5">
                      <Sun className="h-3.5 w-3.5 text-amber-500" />
                      <span>Light</span>
                    </div>
                  </button>

                  {/* Dark theme */}
                  <button
                    type="button"
                    onClick={() => handleThemeChange("dark")}
                    className={cn(
                      "flex flex-col items-stretch gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer bg-slate-900 border-slate-800 text-slate-100 shadow-xs",
                      theme === "dark"
                        ? "ring-2 ring-primary border-primary"
                        : "hover:bg-slate-950/50"
                    )}
                  >
                    {/* Mockup Preview */}
                    <div className="w-full aspect-[16/10] rounded-lg border border-slate-800 bg-slate-900 overflow-hidden p-1.5 flex gap-1.5 select-none shadow-inner">
                      {/* Left Sidebar Mock */}
                      <div className="w-1/4 h-full rounded bg-slate-800/60 flex flex-col gap-1 p-0.5">
                        <div className="w-full h-1 rounded-xs bg-slate-700/80" />
                        <div className="w-2/3 h-0.5 rounded-xs bg-slate-700/50" />
                        <div className="w-3/4 h-0.5 rounded-xs bg-slate-700/50" />
                      </div>
                      {/* Chat Feed Mock */}
                      <div className="flex-1 h-full rounded bg-slate-950 flex flex-col justify-between p-1 border border-slate-850">
                        <div className="space-y-1">
                          <div className="flex gap-0.5 items-start">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-700 shrink-0" />
                            <div className="w-2/3 h-0.5 bg-slate-800 rounded-xs" />
                          </div>
                          <div className="flex gap-0.5 items-start justify-end">
                            <div className="w-1/2 h-0.5 bg-pink-500/40 rounded-xs" />
                            <div className="w-1.5 h-1.5 rounded-full bg-pink-500 shrink-0" />
                          </div>
                        </div>
                        <div className="w-full h-1.5 rounded-xs bg-slate-900 border border-slate-800/50" />
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 text-xs font-bold py-0.5">
                      <Moon className="h-3.5 w-3.5 text-pink-400" />
                      <span>Dark</span>
                    </div>
                  </button>

                  {/* System theme */}
                  <button
                    type="button"
                    onClick={() => handleThemeChange("system")}
                    className={cn(
                      "flex flex-col items-stretch gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer bg-slate-100/10 border-border text-foreground shadow-xs",
                      theme === "system"
                        ? "ring-2 ring-primary border-primary"
                        : "hover:bg-secondary/40"
                    )}
                  >
                    {/* Split Mockup Preview */}
                    <div className="w-full aspect-[16/10] rounded-lg border border-border bg-background overflow-hidden flex select-none shadow-inner relative">
                      {/* Light Side (Left Half) */}
                      <div className="absolute left-0 top-0 bottom-0 w-1/2 bg-slate-50 flex p-1 pr-0.5 gap-1 border-r border-slate-200">
                        <div className="w-1/3 h-full rounded bg-slate-200/60 flex flex-col gap-0.5 p-0.5">
                          <div className="w-full h-0.5 bg-slate-300" />
                          <div className="w-1/2 h-0.5 bg-slate-300/50" />
                        </div>
                        <div className="flex-1 h-full rounded bg-white p-0.5 border border-slate-100 flex flex-col justify-between">
                          <div className="w-2/3 h-0.5 bg-slate-200 rounded-xs" />
                          <div className="w-full h-1 bg-slate-100 rounded-xs" />
                        </div>
                      </div>
                      {/* Dark Side (Right Half) */}
                      <div className="absolute right-0 top-0 bottom-0 left-1/2 bg-slate-900 flex p-1 pl-0.5 gap-1">
                        <div className="flex-1 h-full rounded bg-slate-950 p-0.5 border border-slate-850 flex flex-col justify-between">
                          <div className="w-2/3 h-0.5 bg-slate-800 rounded-xs" />
                          <div className="w-full h-1 bg-slate-900 rounded-xs" />
                        </div>
                        <div className="w-1/3 h-full rounded bg-slate-800/60 flex flex-col gap-0.5 p-0.5">
                          <div className="w-full h-0.5 bg-slate-700" />
                          <div className="w-1/2 h-0.5 bg-slate-700/50" />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 text-xs font-bold py-0.5">
                      <Monitor className="h-3.5 w-3.5 text-slate-500" />
                      <span>System</span>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* NOTIFICATIONS TAB */}
            {activeTab === "notifications" && (
              <ComingSoonCard
                icon={Bell}
                title="Notification Settings"
                description="Manage alert sounds, message notifications, and platform push alerts."
              />
            )}

            {/* PRIVACY TAB */}
            {activeTab === "privacy" && (
              <ComingSoonCard
                icon={Shield}
                title="Privacy & Security"
                description="Configure reading receipts, online indicator privacy status, and block lists."
              />
            )}

            {/* ADVANCED TAB */}
            {activeTab === "advanced" && (
              <ComingSoonCard
                icon={Cpu}
                title="System Controls"
                description="Access diagnostic panels, raw socket events debugger, and local settings exports."
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
