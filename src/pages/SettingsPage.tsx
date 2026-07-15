import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ROUTES } from "@/routes";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSocket } from "@/context/SocketContext";
import { useSettingsStore } from "@/stores/settings-store";
import { cn } from "@/lib/utils";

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

interface SettingsPageProps {
  currentUserId: string;
  currentUsername: string;
  currentAvatar: string;
}

export default function SettingsPage({
  currentUserId,
  currentUsername,
  currentAvatar,
}: SettingsPageProps) {
  const { socket, connected } = useSocket();
  const {
    username,
    avatar,
    bio,
    setUsername,
    setAvatar,
    setBio,
    setProfile,
    hydrateFromServer,
  } = useSettingsStore();
  const displayUsername = username || currentUsername;
  const displayAvatar = avatar || currentAvatar;

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!username && !avatar) {
      hydrateFromServer({
        username: currentUsername,
        avatar: currentAvatar,
        bio: bio || "",
      });
    }
  }, [currentUsername, currentAvatar]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickRandomAvatar = useCallback(() => {
    const seed = AVATAR_SEEDS[Math.floor(Math.random() * AVATAR_SEEDS.length)];
    setAvatar(DICE_BEAR_BASE + seed);
  }, [setAvatar]);

  const handleSaveProfile = useCallback(() => {
    if (!socket?.connected) {
      toast.error("Not connected. Profile will sync when back online.");
      setProfile({
        username: username.trim() || currentUsername,
        avatar: avatar || currentAvatar,
        bio: bio.trim(),
      });
      return;
    }
    setSaving(true);
    const payload = {
      userId: currentUserId,
      username: username.trim() || currentUsername,
      avatar: avatar || currentAvatar,
      bio: bio.trim() || undefined,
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

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="border-b border-slate-700 bg-slate-800/80 sticky top-0 z-10">
        <div className="flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-3 max-w-4xl mx-auto min-w-0">
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition text-sm sm:text-base shrink-0"
          >
            <ArrowLeft className="h-5 w-5 shrink-0" />
            Back to Chat
          </Link>
          <h1 className="text-base sm:text-lg font-semibold text-white truncate">Settings</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-3 sm:p-4 min-w-0">
        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="w-full flex flex-wrap h-auto gap-1">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card className="border-slate-700 bg-slate-800/80">
              <CardHeader>
                <CardTitle className="text-white">Profile</CardTitle>
                <CardDescription className="text-slate-400">
                  Update your username, avatar, and bio.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={displayUsername}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Your display name"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Avatar</Label>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-20 w-20 border-2 border-slate-600">
                      <AvatarImage src={displayAvatar} alt="" />
                      <AvatarFallback className="text-xl bg-slate-600">
                        {displayUsername?.charAt(0)?.toUpperCase() ?? "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <p className="text-xs text-slate-500">
                        Choose predefined or random (DiceBear).
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {AVATAR_SEEDS.map((seed) => {
                          const url = DICE_BEAR_BASE + seed;
                          const selected = displayAvatar === url;
                          return (
                            <button
                              key={seed}
                              type="button"
                              onClick={() => setAvatar(url)}
                              className={cn(
                                "w-10 h-10 rounded-lg overflow-hidden border-2 transition",
                                selected
                                  ? "border-indigo-500 ring-2 ring-indigo-500/50"
                                  : "border-slate-600 hover:border-slate-500"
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
                          size="sm"
                          onClick={pickRandomAvatar}
                          className="border-slate-600"
                        >
                          Random
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio / Status message</Label>
                  <Textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="A short status or bio..."
                    rows={3}
                  />
                </div>

                <Button
                  onClick={handleSaveProfile}
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Update profile"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appearance">
            <Card className="border-slate-700 bg-slate-800/80">
              <CardHeader>
                <CardTitle className="text-white">Appearance</CardTitle>
                <CardDescription className="text-slate-400">
                  Theme and display preferences.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-500">
                  Dark theme is currently applied. More options coming soon.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card className="border-slate-700 bg-slate-800/80">
              <CardHeader>
                <CardTitle className="text-white">Notifications</CardTitle>
                <CardDescription className="text-slate-400">
                  Control toast and sound notifications.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-500">
                  Notification settings coming soon.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="privacy">
            <Card className="border-slate-700 bg-slate-800/80">
              <CardHeader>
                <CardTitle className="text-white">Privacy</CardTitle>
                <CardDescription className="text-slate-400">
                  Who can see your profile and status.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-500">
                  Privacy options coming soon.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="advanced">
            <Card className="border-slate-700 bg-slate-800/80">
              <CardHeader>
                <CardTitle className="text-white">Advanced</CardTitle>
                <CardDescription className="text-slate-400">
                  Debug and data.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-500">
                  Advanced settings coming soon.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
