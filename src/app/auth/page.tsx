"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";

function AuthFormInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawNext = searchParams.get("next") || "/dashboard";
  const next =
    rawNext.startsWith("/") && !rawNext.startsWith("//") && !rawNext.startsWith("/\\")
      ? rawNext
      : "/dashboard";
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"magic" | "password">("password");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") ? "Sign-in did not complete. Please try again." : null
  );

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
      if (err) {
        setError(
          /rate limit/i.test(err.message)
            ? "Email limit reached for now. Switch to password sign-in below to get in right away."
            : err.message
        );
      } else {
        setMessage("Check your inbox! We sent a sign-in link to your email.");
      }
    } else if (isSignUp) {
      const { data: signUpData, error: err } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (err) {
        setError(
          /rate limit/i.test(err.message)
            ? "Email confirmation limit reached. Wait a bit or ask the host to turn off Confirm Email in Supabase."
            : err.message
        );
      } else if (signUpData.session) {
        // Confirm Email is OFF in Supabase — sign right in immediately!
        router.push(next);
        router.refresh();
      } else {
        setMessage("Account created! Check your email to verify, or sign in.");
      }
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) setError(err.message);
      else {
        router.push(next);
        router.refresh();
      }
    }
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16 space-y-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] text-[#1F2A44] hover:bg-[#F2D35B] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back Home
      </Link>
      <div className="bg-parchment-light border-2 border-[#1F2A44] p-6 sm:p-9 rounded-[24px] shadow-[5px_5px_0_#1F2A44] space-y-6">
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
