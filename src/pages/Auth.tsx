import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Loader2, LogIn } from 'lucide-react';

export default function AuthPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate('/', { replace: true });
  }, [user, loading, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/` },
        });
        if (error) throw error;
        toast.success('Check your email to verify your account');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success('Signed in');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const demo = async () => {
    setBusy(true);
    const demoEmail = 'demo@gensetfleet.app';
    const demoPassword = 'demo-fleet-2026';
    try {
      let { error } = await supabase.auth.signInWithPassword({ email: demoEmail, password: demoPassword });
      if (error) {
        const { error: suErr } = await supabase.auth.signUp({
          email: demoEmail,
          password: demoPassword,
          options: { emailRedirectTo: `${window.location.origin}/` },
        });
        if (suErr && !/registered/i.test(suErr.message)) throw suErr;
        ({ error } = await supabase.auth.signInWithPassword({ email: demoEmail, password: demoPassword }));
        if (error) throw error;
      }
      toast.success('Signed in as demo user');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    });
    if (error) { toast.error(error.message); setBusy(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md card-surface p-8 rounded-xl">
        <h1 className="text-2xl font-bold text-foreground mb-1">Genset Fleet</h1>
        <p className="text-sm text-muted-foreground mb-6">
          {mode === 'signin' ? 'Sign in to your account' : 'Create your account'}
        </p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-lg bg-secondary/40 border border-border text-sm text-foreground outline-none focus:border-primary/40" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Password</label>
            <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-lg bg-secondary/40 border border-border text-sm text-foreground outline-none focus:border-primary/40" />
          </div>
          <button type="submit" disabled={busy}
            className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition disabled:opacity-50">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <LogIn size={14} />}
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
          <div className="flex-1 h-px bg-border" /> or <div className="flex-1 h-px bg-border" />
        </div>

        <button onClick={demo} disabled={busy}
          className="w-full mb-2 py-2.5 rounded-lg bg-accent text-accent-foreground text-sm font-semibold hover:bg-accent/90 transition disabled:opacity-50">
          🚀 Try Demo (instant access)
        </button>

        <button onClick={google} disabled={busy}
          className="w-full py-2.5 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary/30 transition disabled:opacity-50">
          Continue with Google
        </button>

        <button onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
          className="w-full mt-4 text-xs text-muted-foreground hover:text-foreground transition">
          {mode === 'signin' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}
