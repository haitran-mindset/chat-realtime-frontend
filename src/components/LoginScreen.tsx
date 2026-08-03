import React, { useState, FormEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, Lock, Mail, CheckCircle } from "lucide-react";
import logoImg from "@/assets/logo.jpg";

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
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (error) throw error;
        toast.success("Successfully logged in!");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
        });

        if (error) throw error;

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
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative premium dark glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <Card className="w-full max-w-[440px] border border-border bg-card/60 backdrop-blur-xl shadow-xl rounded-2xl relative z-10 p-2">
        <CardHeader className="text-center pt-8 pb-6 border-b-0">
          <div className="mx-auto w-12 h-12 rounded-xl overflow-hidden mb-4 border border-border shadow-xs">
            <img src={logoImg} alt="WeHeyChat Logo" className="w-full h-full object-cover" />
          </div>
          <CardTitle className="text-2xl font-extrabold tracking-tight font-heading">
            WeHeyChat
          </CardTitle>
          <CardDescription className="text-muted-foreground text-xs mt-1.5 font-medium">
            {isLogin
              ? "Sign in to access your secure chat portal"
              : "Create an account to join the communication hub"}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="px-6 pb-8">
          {signUpSuccess ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground">Verify your email</h3>
              <p className="text-xs text-muted-foreground max-w-[280px] mx-auto leading-relaxed">
                We've sent a verification link to <span className="font-semibold text-primary">{email}</span>. Please click the link to confirm.
              </p>
              <Button
                variant="outline"
                className="mt-4 border-border text-foreground hover:bg-secondary rounded-xl cursor-pointer w-full"
                onClick={() => {
                  setSignUpSuccess(false);
                  setIsLogin(true);
                  setPassword("");
                }}
              >
                Return to login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Custom Segmented Tab Control */}
              <div className="flex bg-secondary p-1 rounded-xl border border-border/40 select-none">
                <button
                  type="button"
                  onClick={() => setIsLogin(true)}
                  className={cn(
                    "flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer",
                    isLogin
                      ? "bg-card text-foreground shadow-sm font-bold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setIsLogin(false)}
                  className={cn(
                    "flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer",
                    !isLogin
                      ? "bg-card text-foreground shadow-sm font-bold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Register
                </button>
              </div>

              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="pl-10 rounded-xl"
                    required
                    autoFocus
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 pr-11 rounded-xl"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors cursor-pointer focus:outline-none flex items-center justify-center h-8 w-8 rounded-lg"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full premium-btn-gradient hover:opacity-95 text-white font-bold h-11 transition rounded-xl shadow-md cursor-pointer mt-2"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2 text-xs">
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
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
