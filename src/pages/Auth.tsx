import { useState, useEffect } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, ShieldCheck, Activity, Globe2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import brandLogo from "@/assets/brand-logo.jpg";

type Mode = "signin" | "signup";

const Auth = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname || "/";

  const [mode, setMode] = useState<Mode>("signin");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // SEO
  useEffect(() => {
    const title = mode === "signin" ? "Sign in · Global Tracking" : "Create account · Global Tracking";
    document.title = title;
    const desc = "Secure access to the Global Tracking fleet management platform.";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", desc);
  }, [mode]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }
  if (user) return <Navigate to={from} replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "signup") {
        if (username.trim().length < 3) {
          toast.error("Username must be at least 3 characters.");
          setSubmitting(false);
          return;
        }
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: { username: username.trim(), display_name: username.trim() },
          },
        });
        if (error) throw error;
        toast.success("Account created. You're signed in.");
        navigate(from, { replace: true });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back.");
        navigate(from, { replace: true });
      }
    } catch (err: any) {
      const msg = err?.message || "Something went wrong.";
      if (msg.toLowerCase().includes("invalid login")) {
        toast.error("Invalid email or password.");
      } else if (msg.toLowerCase().includes("already registered")) {
        toast.error("That email is already registered. Try signing in.");
      } else {
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Brand panel */}
      <aside
        className="relative hidden lg:flex flex-col justify-between p-12 text-primary-foreground overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--brand-deep-blue)) 0%, hsl(var(--brand-indigo)) 50%, hsl(var(--brand-violet)) 100%)",
        }}
        aria-hidden="false"
      >
        {/* Decorative glow */}
        <div
          className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-30 blur-3xl"
          style={{ background: "hsl(var(--primary))" }}
        />
        <div
          className="absolute -bottom-40 -left-20 w-[28rem] h-[28rem] rounded-full opacity-20 blur-3xl"
          style={{ background: "hsl(var(--success))" }}
        />

        <header className="relative z-10 flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center overflow-hidden">
            <img src={brandLogo} alt="Global Tracking logo" className="h-9 w-9 object-contain" />
          </div>
          <div className="leading-tight">
            <div className="text-[11px] uppercase tracking-[0.18em] text-white/60">Global</div>
            <div className="text-base font-semibold">Tracking</div>
          </div>
        </header>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            Command your fleet with{" "}
            <span style={{ color: "hsl(var(--success))" }}>real-time clarity.</span>
          </h1>
          <p className="mt-5 text-white/70 text-[15px] leading-relaxed">
            Monitor every genset, dispatch remote commands safely, and stay ahead of every alarm —
            all from a single, secure platform.
          </p>

          <ul className="mt-8 space-y-3 text-[14px] text-white/85">
            {[
              { icon: Activity, label: "Live telemetry across the entire fleet" },
              { icon: ShieldCheck, label: "PIN-gated remote control with audit trail" },
              { icon: Globe2, label: "Multi-tenant, multi-site visibility" },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3">
                <span className="h-8 w-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center">
                  <Icon size={15} />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <footer className="relative z-10 text-[12px] text-white/50">
          © {new Date().getFullYear()} Global Tracking. All rights reserved.
        </footer>
      </aside>

      {/* Form panel */}
      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-lg overflow-hidden border border-border">
              <img src={brandLogo} alt="Global Tracking logo" className="h-full w-full object-contain" />
            </div>
            <div className="font-semibold tracking-tight">Global Tracking</div>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-[14px] text-muted-foreground mt-1.5">
            {mode === "signin"
              ? "Sign in to access your fleet dashboard."
              : "Set up your account to start monitoring your fleet."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="janedoe"
                  required
                  minLength={3}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {mode === "signup" && (
                <p className="text-[11px] text-muted-foreground">Use at least 6 characters.</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-11 mt-2"
              style={{
                background:
                  "linear-gradient(135deg, hsl(var(--brand-deep-blue)), hsl(var(--primary)))",
              }}
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="mt-6 text-center text-[13px] text-muted-foreground">
            {mode === "signin" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  onClick={() => setMode("signup")}
                  className="text-primary font-medium hover:underline"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  onClick={() => setMode("signin")}
                  className="text-primary font-medium hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </div>

          <p className="mt-8 text-[11px] text-muted-foreground/70 text-center">
            By continuing you agree to the Global Tracking{" "}
            <Link to="#" className="underline hover:text-foreground">Terms</Link> and{" "}
            <Link to="#" className="underline hover:text-foreground">Privacy Policy</Link>.
          </p>
        </div>
      </section>
    </main>
  );
};

export default Auth;
