"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, X } from "lucide-react";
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
  const [errorPopup, setErrorPopup] = useState<string | null>(
    searchParams.get("error") ? "Sign-in did not complete. Please try again." : null
  );

  const showValidationError = (msg: string) => {
    setErrorPopup(msg);
  };

  const passwordCriteria = [
    { id: "len", label: "At least 8 characters", met: password.length >= 8 },
    { id: "upper", label: "One uppercase letter (A–Z)", met: /[A-Z]/.test(password) },
    { id: "lower", label: "One lowercase letter (a–z)", met: /[a-z]/.test(password) },
    { id: "num", label: "One number (0–9)", met: /\d/.test(password) },
    { id: "sym", label: "One symbol (e.g. !@#$%)", met: /[^A-Za-z0-9\s]/.test(password) },
  ];
  const metCount = passwordCriteria.filter((c) => c.met).length;
  const unmetCriteria = passwordCriteria.filter((c) => !c.met);
  const strengthMeta =
    metCount <= 1
      ? { label: "Weak", color: "#C8322B" }
      : metCount <= 2
        ? { label: "Fair", color: "#F08C83" }
        : metCount <= 3
          ? { label: "Getting there", color: "#F2D35B" }
          : metCount === 4
            ? { label: "Almost there", color: "#85CED1" }
            : { label: "Strong", color: "#2A7F9E" };

  const validateAuthFields = (): string | null => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      return "Please enter your email address.";
    }
    if (/\s/.test(trimmedEmail)) {
      return "Email addresses cannot contain spaces.";
    }
    // Strict basic email format check (local@domain.tld, no disallowed control/invalid chars)
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(trimmedEmail)) {
      return "Please enter a valid email address (for example, name@gmail.com).";
    }
    if (mode === "password") {
      if (!password) {
        return "Please enter your password.";
      }
      if (isSignUp && unmetCriteria.length > 0) {
        return `Password still needs: ${unmetCriteria.map((c) => c.label.toLowerCase()).join(", ")}.`;
      }
      if (!isSignUp && password.trim().length < 6) {
        return "Password must be at least 6 characters long (not just spaces).";
      }
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setErrorPopup(null);

    const validationMsg = validateAuthFields();
    if (validationMsg) {
      showValidationError(validationMsg);
      return;
    }

    if (!configured) {
      showValidationError("Connect your Supabase project in .env.local to sign in.");
      return;
    }

    setLoading(true);
    const trimmedEmail = email.trim();
    const supabase = createClient();

    if (mode === "magic") {
      const { error: err } = await supabase.auth.signInWithOtp({
        email: trimmedEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (err) {
        showValidationError(
          /rate limit/i.test(err.message)
            ? "Email limit reached for now. Switch to password sign-in below to get in right away."
            : err.message
        );
      } else {
        setMessage("Check your inbox! We sent a sign-in link to your email.");
      }
    } else if (isSignUp) {
      const { data: signUpData, error: err } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (err) {
        showValidationError(
          /rate limit/i.test(err.message)
            ? "Email confirmation limit reached. Wait a bit or ask the host to turn off Confirm Email in Supabase."
            : /invalid.*email|unable to validate email/i.test(err.message)
              ? "That email address looks invalid. Please double-check for typos."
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
      const { error: err } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });
      if (err) {
        showValidationError(
          /invalid login credentials/i.test(err.message)
            ? "Incorrect email or password. Please check and try again."
            : err.message
        );
      } else {
        router.push(next);
        router.refresh();
      }
    }
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16 space-y-4">
      {/* Dismissible validation / auth error popup */}
      {errorPopup && (
        <div
          role="alert"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md bg-[#FCE7E4] border-2 border-[#C8322B] rounded-[18px] p-4 shadow-[4px_4px_0_#1F2A44] flex items-start gap-3 text-[#7A1D18]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#C8322B]" />
          <p className="text-sm font-semibold leading-snug flex-1 break-words">{errorPopup}</p>
          <button
            type="button"
            onClick={() => setErrorPopup(null)}
            aria-label="Dismiss error"
            className="shrink-0 p-1 rounded-full hover:bg-[#C8322B]/15 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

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

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
            <div className="space-y-2.5">
              <div className="space-y-1.5">
                <label htmlFor="password" className="block text-xs font-bold uppercase tracking-[0.08em] text-forest">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={isSignUp ? 8 : 6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignUp ? "Create a strong password" : "Enter your password"}
                  className="w-full min-h-[48px] px-3.5 bg-parchment border border-forest/25 rounded-[3px] text-sm text-forest focus:border-forest outline-none"
                />
              </div>

              {isSignUp && password.length > 0 && (
                <div className="p-3 bg-[#FFFDF8] border-2 border-[#1F2A44]/20 rounded-[12px] space-y-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#1F2A44]">
                      <span>Password strength</span>
                      <span style={{ color: strengthMeta.color === "#F2D35B" ? "#8A6D0B" : strengthMeta.color }}>
                        {strengthMeta.label} ({metCount}/5)
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {[0, 1, 2, 3, 4].map((idx) => (
                        <span
                          key={idx}
                          className="h-1.5 rounded-full transition-colors duration-200"
                          style={{
                            backgroundColor: idx < metCount ? strengthMeta.color : "rgba(31,42,68,0.12)",
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {unmetCriteria.length > 0 ? (
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold text-[#1F2A44]/70">Still needed:</p>
                      <ul className="space-y-1">
                        {unmetCriteria.map((c) => (
                          <li
                            key={c.id}
                            className="flex items-center gap-1.5 text-xs font-medium text-[#7A1D18]"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C8322B] shrink-0" />
                            <span>{c.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#2A7F9E]">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      All password criteria met!
                    </p>
                  )}
                </div>
              )}
            </div>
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
