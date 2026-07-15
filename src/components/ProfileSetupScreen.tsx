import React, { useState, FormEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DICE_BEAR_BASE = "https://api.dicebear.com/7.x/avataaars/svg?seed=";
const AVATAR_SEEDS = ["John", "Mike", "Anna", "Sarah", "Alex", "Jane", "Bob", "Emma", "Leo", "Mia"];

interface ProfileSetupScreenProps {
  email: string;
  onComplete: (username: string, avatar: string) => void;
}

export default function ProfileSetupScreen({ email, onComplete }: ProfileSetupScreenProps) {
  // Default username to prefix of email (e.g. "john" from "john@domain.com")
  const [username, setUsername] = useState(() => {
    const parts = email.split("@");
    return parts[0] || "";
  });
  const [avatar, setAvatar] = useState(() => DICE_BEAR_BASE + AVATAR_SEEDS[Math.floor(Math.random() * AVATAR_SEEDS.length)]);

  const pickRandom = () => {
    const seed = AVATAR_SEEDS[Math.floor(Math.random() * AVATAR_SEEDS.length)] + Math.floor(Math.random() * 100);
    setAvatar(DICE_BEAR_BASE + seed);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (trimmed) {
      onComplete(trimmed, avatar.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-pink-100 via-purple-50 to-sky-100 dark:from-slate-950 dark:via-purple-950/20 dark:to-indigo-950/30 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative gradient glowing circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-400/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-300/20 rounded-full blur-3xl" />

      <Card className="w-full max-w-md border-pink-100/30 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl shadow-xl shadow-pink-100/20 dark:shadow-none rounded-3xl relative z-10 p-2">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-3xl font-extrabold bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent tracking-tight">
            Create Profile
          </CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400 font-semibold mt-2">
            Choose your public display name and avatar 🌸
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider mb-3">Choose Avatar</label>
              <div className="flex items-center gap-4">
                <div className="shrink-0 w-20 h-20 rounded-2xl overflow-hidden border-2 border-pink-200 bg-pink-50 shadow-sm transition-transform duration-300 hover:scale-105">
                  <img src={avatar} alt="Your avatar overlay" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <div className="grid grid-cols-5 gap-2">
                    {AVATAR_SEEDS.map((seed) => {
                      const url = DICE_BEAR_BASE + seed;
                      const selected = avatar === url;
                      return (
                        <button
                          key={seed}
                          type="button"
                          onClick={() => setAvatar(url)}
                          className={cn(
                            "aspect-square rounded-xl overflow-hidden border-2 transition hover:scale-105 active:scale-95",
                            selected
                              ? "border-pink-400 ring-2 ring-pink-400/30"
                              : "border-transparent hover:border-pink-200"
                          )}
                        >
                          <img src={url} alt={seed} className="w-full h-full object-cover" />
                        </button>
                      );
                    })}
                  </div>
                  <Button
                    type="button"
                    variant="link"
                    className="mt-2 text-pink-500 hover:text-pink-600 font-bold p-0 h-auto text-xs"
                    onClick={pickRandom}
                  >
                    Random avatar 🎲
                  </Button>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider">Display Name</label>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a display name"
                maxLength={32}
                className="bg-white/80 dark:bg-slate-950/80 border-pink-100 dark:border-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus-visible:ring-pink-400/50 rounded-2xl h-11"
                required
                autoFocus
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold h-11 transition rounded-2xl squishy shadow-md shadow-pink-200/50 dark:shadow-none"
            >
              Finish Setup 🚀
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
