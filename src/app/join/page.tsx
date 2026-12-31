"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Link2 } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";

export default function JoinPage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = input.trim();
    if (!trimmed) {
      setError("Paste your invitation link or token.");
      return;
    }

    // Extract token if full URL was pasted
    const match = trimmed.match(/\/invite\/([A-Za-z0-9_-]+)/);
    const token = match ? match[1] : trimmed;
    if (!token || token.length < 6) {
      setError("That doesn’t look like a valid invite link.");
      return;
    }
    router.push(`/invite/${token}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-lg w-full px-4 py-12 sm:py-20 space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] text-[#1F2A44] hover:bg-[#F2D35B] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back Home
        </Link>
        <div className="bg-parchment-light border-2 border-[#1F2A44] p-6 sm:p-10 rounded-[24px] shadow-[5px_5px_0_#1F2A44] space-y-6">
          <div className="space-y-2">
            <p className="font-hand text-2xl text-sage">Got an invite?</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest">
              Join a Capsule
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              Paste the private invitation link your friend shared in the group chat.
              You’ll preview the capsule first before signing in.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="invite" className="text-xs font-bold uppercase tracking-[0.08em] text-forest">
                Invitation link or code
              </label>
              <div className="relative">
                <Link2 className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="invite"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="https://.../invite/abc123..."
                  className="w-full min-h-[48px] pl-10 pr-4 bg-parchment border border-forest/25 rounded-[3px] text-sm text-forest focus:border-forest outline-none"
                />
              </div>
            </div>
            {error && <p className="text-xs text-[#8C2F24]">{error}</p>}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] bg-forest text-parchment-light font-semibold text-sm rounded-[3px] hover:bg-forest-deep transition-colors cursor-pointer"
            >
              Preview Capsule
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
