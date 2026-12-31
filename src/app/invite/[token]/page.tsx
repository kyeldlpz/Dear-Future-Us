"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Lock, AlertCircle } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { TimeCapsuleJar } from "@/components/TimeCapsuleJar";
import { SpecimenTag } from "@/components/StationeryBadges";
import { formatInTimezone } from "@/lib/utils";

interface PublicCapsulePreview {
  id: string;
  title: string;
  description: string;
  year: number;
  jar_theme: string;
  closes_at: string;
  reveals_at: string;
  timezone: string;
}

export default function InvitePage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [capsule, setCapsule] = useState<PublicCapsulePreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [hideIdentity, setHideIdentity] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/invitations/${params.token}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "This invitation link is no longer valid.");
          return null;
        }
        return data.capsule;
      })
      .then((cap) => {
        if (cap) setCapsule(cap);
      })
      .catch(() => setError("Could not load invitation."))
      .finally(() => setLoading(false));
  }, [params.token]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoining(true);
    setJoinError(null);

    const res = await fetch(`/api/invitations/${params.token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        display_name: displayName.trim(),
        hide_identity: hideIdentity,
      }),
    });

    if (res.status === 401) {
      router.push(`/auth?next=${encodeURIComponent(`/invite/${params.token}`)}`);
      return;
    }

    const data = await res.json();
    if (!res.ok) {
      setJoinError(data.error || "Could not join capsule.");
      setJoining(false);
      return;
    }

    router.push(`/capsules/${data.capsule_id}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader minimal />
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-10 sm:py-16">
        {loading && (
          <div className="py-20 text-center text-sm text-ink-muted">
            Unfolding your invitation…
          </div>
        )}

        {!loading && error && (
          <div className="mx-auto max-w-md bg-parchment-light border border-forest/20 p-8 rounded-[3px] text-center space-y-4">
            <AlertCircle className="w-8 h-8 text-rose mx-auto" />
            <h1 className="font-display text-2xl font-semibold text-forest">
              Invitation unavailable
            </h1>
            <p className="text-sm text-ink-muted">{error}</p>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-5 py-3 bg-forest text-parchment-light text-sm font-semibold rounded-[3px]"
            >
              Back home
            </Link>
          </div>
        )}

        {!loading && capsule && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5">
              <TimeCapsuleJar
                notes={[
                  { id: "i1", category: "resolutions", placement_seed: 101 },
                  { id: "i2", category: "future_self", placement_seed: 202 },
                  { id: "i3", category: "barkada_message", placement_seed: 303 },
                ]}
                jarTheme={capsule.jar_theme}
                size="md"
                label={String(capsule.year)}
              />
            </div>

            <div className="md:col-span-7 bg-parchment-light border border-forest/20 p-6 sm:p-9 rounded-[3px] space-y-6">
              <div className="space-y-3">
                <SpecimenTag label="You’re invited" value={String(capsule.year)} accent="rose" />
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                  {capsule.title}
                </h1>
                {capsule.description && (
                  <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                    {capsule.description}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-y border-forest/12 py-4">
                <div>
                  <p className="uppercase tracking-[0.08em] text-ink-muted font-bold">
                    Submissions close
                  </p>
                  <p className="font-semibold text-forest mt-0.5 tabular-nums-expressive">
                    {formatInTimezone(capsule.closes_at, capsule.timezone)}
                  </p>
                </div>
                <div>
                  <p className="uppercase tracking-[0.08em] text-ink-muted font-bold">
                    Reveals on
                  </p>
                  <p className="font-semibold text-forest mt-0.5 tabular-nums-expressive">
                    {formatInTimezone(capsule.reveals_at, capsule.timezone)}
                  </p>
                </div>
              </div>

              <form onSubmit={handleJoin} className="space-y-4">
                <div>
                  <label htmlFor="displayName" className="block text-xs font-bold uppercase tracking-[0.08em] text-forest mb-1.5">
                    Your name in this capsule
                  </label>
                  <input
                    id="displayName"
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g., Bea, Miguel, Ate Joy"
                    className="w-full min-h-[48px] px-4 bg-parchment border border-forest/25 rounded-[3px] text-sm text-forest focus:border-forest outline-none"
                  />
                </div>

                <label className="flex items-start gap-3 text-xs text-ink-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hideIdentity}
                    onChange={(e) => setHideIdentity(e.target.checked)}
                    className="mt-0.5 accent-forest w-4 h-4"
                  />
                  <span>
                    Hide my identity on the participant list (you can still choose per-note visibility when writing).
                  </span>
                </label>

                {joinError && (
                  <p className="text-xs text-[#8C2F24] bg-rose-soft/80 border border-rose/40 p-3 rounded-[3px]">
                    {joinError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={joining}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] bg-forest text-parchment-light font-semibold text-sm rounded-[3px] hover:bg-forest-deep transition-colors cursor-pointer disabled:opacity-60"
                >
                  {joining ? "Joining…" : "Accept Invite & Join Capsule"}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-[11px] text-ink-muted flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  Sign-in is required before submitting or reading protected notes.
                </p>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
