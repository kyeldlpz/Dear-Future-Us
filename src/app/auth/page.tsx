"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Mail, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";

function AuthFormInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const next = searchParams.get("next") || "/dashboard";
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"magic" | "password">("magic");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") ? "Sign-in did not complete. Please try again." : null
  );

  const handleGoogle = async () => {
    if (!configured) {
      setError("Connect your Supabase project in .env.local to enable Google OAuth.");
      return;
    }
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) {
      setError("Connect your Supabase project in .env.local to sign in.");
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    const supabase = createClient();

    if (mode === "magic") {
      const { error: err } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (err) setError(err.message);
      else setMessage("Check your inbox! We sent a sign-in link to your email.");
    } else if (isSignUp) {
      const { error: err } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (err) setError(err.message);
      else setMessage("Account created! Check your email to verify, or sign in.");
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) setError(err.message);
      else router.push(next);
    }
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-20">
      <div className="bg-parchment-light border border-forest/20 p-6 sm:p-9 rounded-[3px] shadow-sm space-y-6">
        <div className="space-y-2 text-center">
          <p className="font-hand text-2xl text-rose">Welcome back</p>
          <h1 className="font-display text-3xl font-semibold text-forest">
            Open your desk
          </h1>
          <p className="text-sm text-ink-muted">
            Sign in to create a capsule, keep drafts private, and read your sealed notes.
          </p>
        </div>

        {!configured && (
          <div className="p-3.5 bg-gold-soft/70 border border-gold/50 rounded-[3px] text-xs text-[#4F3F1D] flex gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Supabase keys aren’t configured yet. Copy{" "}
              <code className="font-mono font-semibold">.env.example</code> to{" "}
              <code className="font-mono font-semibold">.env.local</code> to enable real auth &amp; persistence.
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2.5 min-h-[48px] px-4 py-3 bg-white border border-forest/25 rounded-[3px] text-sm font-semibold text-forest hover:border-forest transition-colors cursor-pointer disabled:opacity-60"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continue with Google
        </button>

        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
          <div className="h-px flex-1 bg-forest/15" />
          <span>or email</span>
          <div className="h-px flex-1 bg-forest/15" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-xs font-bold uppercase tracking-[0.08em] text-forest">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[48px] px-3.5 bg-parchment border border-forest/25 rounded-[3px] text-sm text-forest placeholder:text-ink-muted/60 focus:border-forest outline-none"
            />
          </div>

          {mode === "password" && (
            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-bold uppercase tracking-[0.08em] text-forest">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full min-h-[48px] px-3.5 bg-parchment border border-forest/25 rounded-[3px] text-sm text-forest focus:border-forest outline-none"
              />
            </div>
          )}

          {error && (
            <p className="text-xs text-[#8C2F24] bg-rose-soft/80 border border-rose/40 p-3 rounded-[3px]">
              {error}
            </p>
          )}
          {message && (
            <p className="text-xs text-forest bg-sage-soft border border-sage/40 p-3 rounded-[3px] flex gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{message}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 min-h-[48px] bg-forest text-parchment-light text-sm font-semibold rounded-[3px] hover:bg-forest-deep transition-colors cursor-pointer disabled:opacity-60"
          >
            <Mail className="w-4 h-4" />
            {mode === "magic"
              ? "Send Magic Link"
              : isSignUp
                ? "Create Account"
                : "Sign In"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-ink-muted pt-1">
          <button
            type="button"
            onClick={() => setMode(mode === "magic" ? "password" : "magic")}
            className="underline underline-offset-4 hover:text-forest cursor-pointer"
          >
            {mode === "magic" ? "Use password instead" : "Use magic link"}
          </button>
          {mode === "password" && (
            <button
              type="button"
              onClick={() => setIsSignUp((v) => !v)}
              className="underline underline-offset-4 hover:text-forest cursor-pointer"
            >
              {isSignUp ? "Have an account?" : "Need an account?"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader minimal />
      <Suspense fallback={<div className="p-12 text-center text-sm text-ink-muted">Loading…</div>}>
        <AuthFormInner />
      </Suspense>
    </div>
  );
}
