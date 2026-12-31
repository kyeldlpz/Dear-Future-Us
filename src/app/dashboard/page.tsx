"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, ArrowLeft, ArrowRight, Calendar, Sparkles, Settings } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SpecimenTag } from "@/components/StationeryBadges";
import { getLifecycleLabel, type LifecycleStatus } from "@/lib/lifecycle";
import { formatInTimezone } from "@/lib/utils";

interface CapsuleSummary {
  id: string;
  title: string;
  description: string;
  year: number;
  reveals_at: string;
  closes_at: string;
  timezone: string;
  role: string;
  effective_status: LifecycleStatus;
}

export default function DashboardPage() {
  const [capsules, setCapsules] = useState<CapsuleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);

  useEffect(() => {
    fetch("/api/capsules")
      .then(async (res) => {
        if (res.status === 401) {
          setNeedsAuth(true);
          return null;
        }
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not load your capsules.");
          return null;
        }
        return data;
      })
      .then((data) => {
        if (data?.capsules) setCapsules(data.capsules);
      })
      .catch(() => setError("Could not reach the server."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] text-[#1F2A44] hover:bg-[#F2D35B] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back Home
          </Link>
          <Link
            href="/settings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] text-[#1F2A44] hover:bg-[#CFE8E2] transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            Settings
          </Link>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-forest/15 pb-6">
          <div className="space-y-1.5">
            <p className="font-hand text-2xl text-rose">Your shelf</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest">
              My Time Capsules
            </h1>
          </div>
          <Link
            href="/create"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] bg-forest text-parchment-light text-sm font-semibold rounded-[3px] hover:bg-forest-deep transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create a Capsule
          </Link>
        </div>

        {loading && (
          <div className="py-12 text-center text-sm text-ink-muted">
            Dusting off your jars…
          </div>
        )}

        {!loading && needsAuth && (
          <div className="bg-parchment-light border border-forest/20 p-8 rounded-[3px] text-center space-y-4">
            <p className="font-display text-2xl text-forest">Sign in to view your capsules</p>
            <p className="text-sm text-ink-muted max-w-md mx-auto">
              Your private jars, drafts, and sealed notes are kept safe behind your account.
            </p>
            <Link
              href="/auth?next=/dashboard"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] bg-forest text-parchment-light text-sm font-semibold rounded-[3px]"
            >
              Sign in or Create Account
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {!loading && error && (
          <div className="p-5 bg-gold-soft/70 border border-gold/50 rounded-[3px] text-sm text-[#4F3F1D]">
            {error}
          </div>
        )}

        {!loading && !needsAuth && !error && capsules.length === 0 && (
          <div className="bg-parchment-light border border-dashed border-forest/30 p-10 rounded-[3px] text-center space-y-4">
            <Sparkles className="w-8 h-8 text-gold mx-auto" />
            <h2 className="font-display text-2xl text-forest">No jars on your shelf yet</h2>
            <p className="text-sm text-ink-muted max-w-sm mx-auto">
              Start a 2027 capsule for your barkada, or paste an invitation link from a friend.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <Link href="/create" className="px-6 py-3 bg-forest text-parchment-light text-sm font-semibold rounded-[3px]">
                Create a Capsule
              </Link>
              <Link href="/join" className="px-6 py-3 border border-forest/30 text-forest text-sm font-semibold rounded-[3px]">
                Join with Invite
              </Link>
            </div>
          </div>
        )}

        {!loading && capsules.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {capsules.map((cap) => (
              <Link
                key={cap.id}
                href={`/capsules/${cap.id}`}
                className="group bg-parchment-light border border-forest/20 p-6 rounded-[3px] hover:border-forest transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <SpecimenTag
                      label={String(cap.year)}
                      value={getLifecycleLabel(cap.effective_status)}
                      accent={cap.effective_status === "opened" || cap.effective_status === "ready_to_open" ? "gold" : "sage"}
                    />
                    <span className="text-[11px] uppercase tracking-[0.08em] text-ink-muted font-semibold">
                      {cap.role}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-forest group-hover:text-sage transition-colors">
                    {cap.title}
                  </h2>
                  {cap.description && (
                    <p className="text-sm text-ink-muted line-clamp-2">{cap.description}</p>
                  )}
                </div>

                <div className="pt-4 border-t border-forest/10 flex items-center justify-between text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1.5 tabular-nums-expressive">
                    <Calendar className="w-3.5 h-3.5" />
                    Reveals {formatInTimezone(cap.reveals_at, cap.timezone, { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                  <span className="font-semibold text-forest inline-flex items-center gap-1">
                    Open jar <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
