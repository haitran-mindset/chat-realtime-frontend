import React, { useState, FormEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";

export default function LoginScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        // Sign In
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (error) throw error;
        toast.success("Successfully logged in!");
      } else {
        // Sign Up
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
        });

        if (error) throw error;

        // If email confirmation is enabled in Supabase, user needs to verify email first
        if (data.session) {
          toast.success("Registration successful and logged in!");
        } else {
          setSignUpSuccess(true);
          toast.success("Sign up successful! Please check your email for confirmation link.");
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authentication failed";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-tr from-pink-100 via-purple-50 to-sky-100 dark:from-slate-950 dark:via-purple-950/20 dark:to-indigo-950/30 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative gradient glowing circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-400/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-300/20 rounded-full blur-3xl" />

      <Card className="w-full max-w-md border-pink-100/30 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl shadow-xl shadow-pink-100/20 dark:shadow-none rounded-3xl relative z-10 p-2">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-3xl font-extrabold bg-linear-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent tracking-tight">
            WeHeyChat
          </CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400 font-semibold mt-2">
            {isLogin
              ? "Connect and chat with rooms and friends 🌸"
              : "Join our cute chat community ✨"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {signUpSuccess ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-pink-500/10 text-pink-500 rounded-full flex items-center justify-center mx-auto border border-pink-500/20 text-2xl font-bold">
                ✓
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Check your email</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
                We've sent a verification link to <span className="font-bold text-pink-500">{email}</span>. Please confirm to log in.
              </p>
              <Button
                variant="outline"
                className="mt-4 border-pink-200 text-pink-500 hover:bg-pink-50/50 rounded-2xl"
                onClick={() => {
                  setSignUpSuccess(false);
                  setIsLogin(true);
                  setPassword("");
                }}
              >
                Back to Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Tab Selector */}
              <div className="grid grid-cols-2 bg-slate-100 dark:bg-slate-950 p-1.5 rounded-2xl border border-pink-100/10 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsLogin(true)}
                  className={cn(
                    "py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition squishy",
                    isLogin
                      ? "bg-linear-to-r from-pink-400 to-rose-400 text-white shadow-sm"
                      : "text-slate-400 dark:text-slate-500 hover:text-pink-400"
                  )}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setIsLogin(false)}
                  className={cn(
                    "py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition squishy",
                    !isLogin
                      ? "bg-linear-to-r from-pink-400 to-rose-400 text-white shadow-sm"
                      : "text-slate-400 dark:text-slate-500 hover:text-pink-400"
                  )}
                >
                  Register
                </button>
              </div>

              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider">Email Address</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="bg-white/80 dark:bg-slate-950/80 border-pink-100 dark:border-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus-visible:ring-pink-400/50 rounded-2xl h-11"
                  required
                  autoFocus
                />
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bg-white/80 dark:bg-slate-950/80 border-pink-100 dark:border-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus-visible:ring-pink-400/50 rounded-2xl h-11 pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-450 hover:text-pink-500 dark:text-slate-500 dark:hover:text-pink-350 transition-colors cursor-pointer focus:outline-none flex items-center justify-center h-8 w-8 rounded-full"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4.5 w-4.5" />
                    ) : (
                      <Eye className="h-4.5 w-4.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-linear-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold h-11 transition rounded-2xl squishy shadow-md shadow-pink-200/50 dark:shadow-none"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {isLogin ? "Signing in..." : "Registering..."}
                  </span>
                ) : isLogin ? (
                  "Sign In"
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
