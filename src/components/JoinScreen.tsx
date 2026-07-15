import React, { useState, FormEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DICE_BEAR_BASE = "https://api.dicebear.com/7.x/avataaars/svg?seed=";
const AVATAR_SEEDS = ["John", "Mike", "Anna", "Sarah", "Alex", "Jane", "Bob", "Emma", "Leo", "Mia"];

export interface JoinPayload {
  username: string;
  avatar: string;
}

interface JoinScreenProps {
  onJoin: (payload: JoinPayload) => void;
}

/**
 * Join Chat screen: username + avatar selector. Uses shadcn Card, Input, Button.
 */
export default function JoinScreen({ onJoin }: JoinScreenProps) {
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState(() => DICE_BEAR_BASE + AVATAR_SEEDS[0]);

  const pickRandom = () => {
    const seed = AVATAR_SEEDS[Math.floor(Math.random() * AVATAR_SEEDS.length)];
    setAvatar(DICE_BEAR_BASE + seed);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (trimmed) onJoin({ username: trimmed, avatar: avatar.trim() });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-slate-700 bg-slate-800 shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl text-white">Join Chat</CardTitle>
          <CardDescription>Choose your avatar and enter your name</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-3">Avatar</label>
              <div className="flex items-center gap-4">
                <div className="shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 border-slate-600 bg-slate-700">
                  <img src={avatar} alt="Your avatar" className="w-full h-full object-cover" />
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
                            "aspect-square rounded-lg overflow-hidden border-2 transition",
                            selected
                              ? "border-indigo-500 ring-2 ring-indigo-500/50"
                              : "border-transparent hover:border-slate-500"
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
                    className="mt-2 text-indigo-400 hover:text-indigo-300 p-0 h-auto"
                    onClick={pickRandom}
                  >
                    Random avatar
                  </Button>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">Username</label>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Your name"
                maxLength={32}
                className="h-11"
                autoFocus
              />
            </div>
            <Button type="submit" className="w-full h-11">
              Join Chat
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
