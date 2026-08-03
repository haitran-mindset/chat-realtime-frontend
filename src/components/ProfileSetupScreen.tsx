import React, { useState, FormEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RotateCw, User } from "lucide-react";

const DICE_BEAR_BASE = "https://api.dicebear.com/7.x/avataaars/svg?seed=";
const AVATAR_SEEDS = ["John", "Mike", "Anna", "Sarah", "Alex", "Jane", "Bob", "Emma", "Leo", "Mia"];

interface ProfileSetupScreenProps {
  email: string;
  onComplete: (username: string, avatar: string) => void;
}

export default function ProfileSetupScreen({ email, onComplete }: ProfileSetupScreenProps) {
  // Default username to prefix of email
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
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <Card className="w-full max-w-[460px] border border-border bg-card/60 backdrop-blur-xl shadow-xl rounded-2xl relative z-10 p-2 animate-fade-in">
        <CardHeader className="text-center pt-8 pb-4">
          <CardTitle className="text-2xl font-extrabold tracking-tight font-heading">
            Setup Your Profile
          </CardTitle>
          <CardDescription className="text-muted-foreground text-xs mt-1.5 font-medium">
            Customize how other users will see you in rooms and chats
          </CardDescription>
        </CardHeader>
        
        <CardContent className="px-6 pb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Choose Avatar</label>
              
              <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-secondary/30 rounded-xl border border-border/60">
                {/* Avatar Preview */}
                <div className="shrink-0 w-16 h-16 rounded-xl border border-border bg-card shadow-sm overflow-hidden p-0.5">
                  <img src={avatar} alt="Profile preview" className="rounded-lg w-full h-full object-cover" />
                </div>
                
                <div className="flex-1 space-y-2.5 text-center sm:text-left min-w-0">
                  <p className="text-[10px] text-muted-foreground font-semibold">
                    Select a seed preset or trigger a random generation
                  </p>
                  
                  {/* Preset avatar grid */}
                  <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
                    {AVATAR_SEEDS.map((seed) => {
                      const url = DICE_BEAR_BASE + seed;
                      const selected = avatar === url;
                      return (
                        <button
                          key={seed}
                          type="button"
                          onClick={() => setAvatar(url)}
                          className={cn(
                            "w-8 h-8 rounded-lg overflow-hidden border-2 transition-all cursor-pointer bg-card",
                            selected
                              ? "border-primary shadow-sm"
                              : "border-border hover:border-primary/50"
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
                      className="border-border text-foreground hover:bg-secondary rounded-lg h-8 w-8 cursor-pointer flex items-center justify-center group"
                      title="Random Avatar"
                    >
                      <RotateCw className="h-3.5 w-3.5 transition-transform group-hover:rotate-180 duration-500" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Display Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a display name"
                  maxLength={32}
                  className="pl-10 rounded-xl"
                  required
                  autoFocus
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full premium-btn-gradient hover:opacity-95 text-white font-bold h-11 transition rounded-xl shadow-md cursor-pointer mt-2"
            >
              Get Started
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
