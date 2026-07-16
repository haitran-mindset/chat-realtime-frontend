import React, { useState, FormEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RotateCw } from "lucide-react";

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
    <div className="min-h-screen bg-linear-to-tr from-pink-150/40 via-purple-50/30 to-sky-100/40 dark:from-slate-950 dark:via-purple-950/10 dark:to-indigo-950/20 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative gradient glowing circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-400/15 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-300/15 rounded-full blur-3xl" />

      <Card className="w-full max-w-md border-border/80 bg-card/90 backdrop-blur-xl shadow-2xl shadow-pink-100/15 dark:shadow-none rounded-[2rem] relative z-10 p-3">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-3xl font-extrabold bg-linear-to-r from-pink-500 via-purple-400 to-rose-500 bg-clip-text text-transparent tracking-tight font-heading">
            Create Profile 🌸
          </CardTitle>
          <CardDescription className="text-muted-foreground font-semibold mt-2">
            Choose your public display name and avatar ✨
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] font-bold text-muted-foreground/85 uppercase tracking-wider mb-3">Choose Avatar</label>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 bg-secondary/50 rounded-2xl border border-border/60">
                <div className="shrink-0 w-16 h-16 rounded-2xl border-2 border-primary/45 shadow-md transition-transform duration-350 hover:scale-105">
                  <img src={avatar} alt="Your avatar overlay" className="rounded-2xl w-full h-full object-cover" />
                </div>
                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <p className="text-[10px] text-muted-foreground font-semibold">
                    Pick a preset avatar or generate a random one
                  </p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    {AVATAR_SEEDS.map((seed) => {
                      const url = DICE_BEAR_BASE + seed;
                      const selected = avatar === url;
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
                          <img src={url} alt={seed} className="w-full h-full object-cover" />
                        </button>
                      );
                    })}
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={pickRandom}
                      className="border-pink-200 text-pink-500 hover:bg-pink-50 rounded-xl hover:text-pink-600 h-9 w-9 cursor-pointer shadow-sm flex items-center justify-center group"
                      title="Random Avatar"
                    >
                      <RotateCw className="h-3.5 w-3.5 transition-transform group-hover:rotate-180 duration-500" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-muted-foreground/85 uppercase tracking-wider">Display Name</label>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a display name"
                maxLength={32}
                className="rounded-2xl"
                required
                autoFocus
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/95 text-white font-bold h-11 transition rounded-2xl squishy shadow-md shadow-pink-200/30 dark:shadow-none cursor-pointer"
            >
              Finish Setup 🚀
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
