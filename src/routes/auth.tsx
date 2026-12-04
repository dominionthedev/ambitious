import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/platform/AuthProvider";
import { Shell } from "@/components/platform/Shell";
import { BrandMark } from "@/components/ambitious/BrandMark";
import { Button } from "@/components/ui/button";
import { meta } from "@/lib/prism";

export const Route = createFileRoute("/auth")({ head: () => meta("Begin your Atelier", "Sign in or create your Ambitious account."), component: AuthPage });

function AuthPage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (user) nav({ to: "/atelier" }); }, [user, nav]);

  return <Shell><main className="auth-page">
    <div className="auth-story"><BrandMark className="amb-logo auth-mark" /><p className="eyebrow text-primary mt-10">FOR MAKERS</p><h1>Good work needs<br /><em>a place to live.</em></h1><p className="text-muted-foreground mt-6 max-w-sm">Claim your Atelier, make it yours, and share every Pursuit as it grows.</p></div>
    <form className="auth-form" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setError(""); setMessage("");
      try {
        if (mode === "reset") { const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` }); if (error) throw error; setMessage("Check your email for a reset link."); }
        else if (mode === "signup") { const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth` } }); if (error) throw error; if (!data.session) setMessage("Check your email to confirm your account, then sign in."); else nav({ to: "/atelier" }); }
        else { const { error } = await supabase.auth.signInWithPassword({ email, password }); if (error) throw error; nav({ to: "/atelier" }); }
      } catch (err) { setError(err instanceof Error ? err.message : "Please try again."); } finally { setBusy(false); }
    }}>
      <p className="eyebrow text-primary">AMBITIOUS / ACCOUNT</p>
      <h2 className="font-display text-4xl mt-3 mb-8">{mode === "login" ? "Welcome back." : mode === "signup" ? "Make room for your work." : "Reset your password."}</h2>
      <label className="field-label">Email<input className="prism-input" aria-label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      {mode !== "reset" && <label className="field-label mt-5">Password<input aria-label="Password" className="prism-input" type="password" required minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} /></label>}
      {error && <p role="alert" className="text-destructive text-sm mt-4">{error}</p>}
      {message && <p role="status" className="text-primary text-sm mt-4 flex gap-2"><Mail size={18} />{message}</p>}
      <Button className="w-full mt-7" size="lg" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}<ArrowUpRight /></Button>
      <div className="flex justify-between mt-5"><Button type="button" variant="link" className="px-0" onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setMessage(""); setError(""); }}>{mode === "signup" ? "Already have an account?" : "Create an account"}</Button>{mode === "login" && <Button type="button" variant="link" className="px-0 text-muted-foreground" onClick={() => setMode("reset")}>Forgot password?</Button>}</div>
      <Link to="/explore" className="text-xs text-muted-foreground block mt-8">Just looking? Explore Pursuits →</Link>
    </form>
  </main></Shell>;
}
