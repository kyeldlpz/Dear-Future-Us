"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Share2,
  Lock,
  Sparkles,
  Copy,
  Check,
  Users,
  X,
  Trash2,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { TimeCapsuleJar, type JarNoteItem } from "@/components/TimeCapsuleJar";
import { SpecimenTag } from "@/components/StationeryBadges";
import { getLifecycleLabel, type LifecycleStatus } from "@/lib/lifecycle";
import { formatInTimezone, getCountdownParts, isSupabaseConfigured } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

interface CapsulePayload {
  capsule: {
    id: string;
    title: string;
    description: string;
    year: number;
    jar_theme: string;
    closes_at: string;
    reveals_at: string;
    timezone: string;
    effective_status: LifecycleStatus;
  };
  my_membership: { role: string; display_name: string; hide_identity: boolean };
  members: Array<{ id: string; display_name: string; role: string; is_me: boolean }>;
  participant_count: number;
  contribution_count: number;
  notes: JarNoteItem[];
}

export default function SharedCapsulePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<CapsulePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(Date.now());

  const [inviteOpen, setInviteOpen] = useState(false);
  const [newInviteUrl, setNewInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [invitations, setInvitations] = useState<
    Array<{ id: string; label: string; token_hint: string; uses_count: number; revoked_at: string | null }>
  >([]);
  const [closingConfirm, setClosingConfirm] = useState(false);

  const loadCapsule = useCallback(async () => {
    const res = await fetch(`/api/capsules/${params.id}`);
    if (res.status === 401) {
      router.push(`/auth?next=${encodeURIComponent(`/capsules/${params.id}`)}`);
      return;
    }
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Could not load capsule.");
      setLoading(false);
      return;
    }
    setData(json);
    setLoading(false);
  }, [params.id, router]);

  useEffect(() => {
    loadCapsule();
  }, [loadCapsule]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Realtime updates for newly sealed notes
  useEffect(() => {
    if (!isSupabaseConfigured() || !params.id) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`capsule-${params.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "contributions",
          filter: `capsule_id=eq.${params.id}`,
        },
        () => {
          loadCapsule();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [params.id, loadCapsule]);

  const openInviteModal = async () => {
    setInviteOpen(true);
    const res = await fetch(`/api/capsules/${params.id}/invitations`);
    if (res.ok) {
      const json = await res.json();
      setInvitations(json.invitations ?? []);
    }
  };

  const generateInvite = async () => {
    const res = await fetch(`/api/capsules/${params.id}/invitations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: "Barkada Link" }),
    });
    const json = await res.json();
    if (res.ok) {
      setNewInviteUrl(json.invite_url);
      setInvitations((prev) => [json.invitation, ...prev]);
    }
  };

  const revokeInvite = async (invitationId: string) => {
    await fetch(`/api/capsules/${params.id}/invitations?invitationId=${invitationId}`, {
      method: "DELETE",
    });
    setInvitations((prev) =>
      prev.map((inv) =>
        inv.id === invitationId ? { ...inv, revoked_at: new Date().toISOString() } : inv
      )
    );
  };

  const closeEarly = async () => {
    const res = await fetch(`/api/capsules/${params.id}/close`, { method: "POST" });
    if (res.ok) {
      setClosingConfirm(false);
      loadCapsule();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center text-sm text-ink-muted">
          Opening capsule shelf…
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
          <h1 className="font-display text-2xl text-forest">Couldn’t open capsule</h1>
          <p className="text-sm text-ink-muted">{error}</p>
          <Link href="/dashboard" className="inline-block px-5 py-3 bg-forest text-parchment-light text-sm font-semibold rounded-[3px]">
            Back to My Capsules
          </Link>
        </main>
      </div>
    );
  }

  const { capsule, members, my_membership, participant_count, contribution_count, notes } = data;
  const countdown = getCountdownParts(capsule.reveals_at, nowMs);
  const status = capsule.effective_status;
  const isAdmin = my_membership.role === "creator" || my_membership.role === "admin";
  const canWrite = status === "accepting";
  const canReveal = status === "ready_to_open" || status === "opened" || status === "archived";

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Jar column */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center">
            <TimeCapsuleJar
              notes={notes}
              jarTheme={capsule.jar_theme}
              lidOpen={status === "opened"}
              size="lg"
              showCountTag
              label={String(capsule.year)}
            />
          </div>

          {/* Info column */}
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <SpecimenTag
                label={String(capsule.year)}
                value={getLifecycleLabel(status)}
                accent={canReveal ? "gold" : "sage"}
              />
              <SpecimenTag
                label="Notes"
                value={String(contribution_count)}
                accent="sand"
              />
              <SpecimenTag
                label="Friends"
                value={String(participant_count)}
                accent="rose"
              />
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-[clamp(2.2rem,5vw,3.4rem)] font-semibold leading-[1.06] text-forest">
                {capsule.title}
              </h1>
              {capsule.description && (
                <p className="text-base text-ink-muted leading-relaxed">
                  {capsule.description}
                </p>
              )}
            </div>

            {/* Countdown ticket */}
            <div className="bg-parchment-light border border-forest/20 p-5 rounded-[3px] space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                {canReveal ? "It’s time!" : "Countdown to reveal"}
              </p>
              {canReveal ? (
                <p className="font-display text-2xl font-semibold text-forest">
                  The seal is ready to be broken.
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-2 sm:gap-4 tabular-nums-expressive">
                  {[
                    { v: countdown.days, l: "Days" },
                    { v: countdown.hours, l: "Hours" },
                    { v: countdown.minutes, l: "Min" },
                    { v: countdown.seconds, l: "Sec" },
                  ].map((part) => (
                    <div key={part.l} className="bg-parchment border border-forest/15 py-2.5 text-center rounded-[2px]">
                      <div className="font-display text-2xl sm:text-3xl font-semibold text-forest">
                        {String(part.v).padStart(2, "0")}
                      </div>
                      <div className="text-[10px] uppercase tracking-[0.1em] text-ink-muted font-bold">
                        {part.l}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="text-xs text-ink-muted flex flex-wrap justify-between gap-2 pt-1">
                <span>
                  Deadline: {formatInTimezone(capsule.closes_at, capsule.timezone, { month: "short", day: "numeric", year: "numeric" })}
                </span>
                <span>
                  Reveal: {formatInTimezone(capsule.reveals_at, capsule.timezone)}
                </span>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              {canWrite && (
                <Link
                  href={`/capsules/${capsule.id}/write`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 min-h-[52px] bg-forest text-parchment-light font-semibold text-sm rounded-[3px] hover:bg-forest-deep transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add a Note
                </Link>
              )}

              {canReveal && (
                <Link
                  href={`/capsules/${capsule.id}/reveal`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 min-h-[52px] bg-forest text-parchment-light font-semibold text-sm rounded-[3px] hover:bg-forest-deep transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Open Our Capsule
                </Link>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={openInviteModal}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 min-h-[52px] border border-forest/30 bg-parchment-light text-forest font-semibold text-sm rounded-[3px] hover:border-forest transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  Invite Friends
                </button>
              )}
            </div>

            {/* Participants */}
            <div className="pt-4 border-t border-forest/15 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-ink-muted">
                <Users className="w-3.5 h-3.5" />
                In this capsule ({participant_count})
              </div>
              <div className="flex flex-wrap gap-2">
                {members.map((m) => (
                  <span
                    key={m.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-parchment-light border border-forest/15 rounded-full text-xs font-medium text-forest"
                  >
                    <span className="w-2 h-2 rounded-full bg-sage" />
                    {m.display_name}
                    {m.is_me && <span className="opacity-55">(you)</span>}
                  </span>
                ))}
              </div>
            </div>

            {/* Admin early close */}
            {isAdmin && canWrite && (
              <div className="pt-4 border-t border-forest/10">
                {!closingConfirm ? (
                  <button
                    type="button"
                    onClick={() => setClosingConfirm(true)}
                    className="text-xs font-semibold text-ink-muted underline underline-offset-4 hover:text-rose cursor-pointer"
                  >
                    Close submissions early
                  </button>
                ) : (
                  <div className="p-4 bg-rose-soft/70 border border-rose/40 rounded-[3px] space-y-3 text-xs text-[#5B352C]">
                    <p className="font-semibold">
                      Seal submissions now? Friends won’t be able to add more notes, and sealed notes remain locked until{" "}
                      {formatInTimezone(capsule.reveals_at, capsule.timezone)}.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={closeEarly}
                        className="px-4 py-2 bg-[#7A352A] text-white font-semibold rounded-[3px] cursor-pointer"
                      >
                        Yes, Seal Now
                      </button>
                      <button
                        type="button"
                        onClick={() => setClosingConfirm(false)}
                        className="px-4 py-2 border border-forest/25 rounded-[3px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <p className="text-[11px] text-ink-muted flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              Sealed note contents are protected server-side and never sent to browsers until reveal.
            </p>
          </div>
        </div>
      </main>

      {/* Invite Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 bg-forest-deep/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-parchment-light border border-forest/25 p-6 rounded-[3px] shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-forest">
                Invite Friends
              </h2>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-[3px] text-ink-muted hover:text-forest cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={generateInvite}
              className="w-full min-h-[46px] bg-forest text-parchment-light text-sm font-semibold rounded-[3px] cursor-pointer"
            >
              Generate New Invite Link
            </button>

            {newInviteUrl && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-sage">Copy this new link now (shown once):</p>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={newInviteUrl}
                    className="flex-1 min-h-[42px] px-3 bg-parchment border border-forest/25 rounded-[3px] text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(newInviteUrl);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    }}
                    className="px-3 bg-forest text-parchment-light rounded-[3px] cursor-pointer"
                    aria-label="Copy link"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {invitations.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between p-3 bg-parchment border border-forest/15 rounded-[3px] text-xs"
                >
                  <div>
                    <p className="font-semibold text-forest">{inv.label}</p>
                    <p className="text-ink-muted">
                      ···{inv.token_hint} · {inv.uses_count} joined
                      {inv.revoked_at && " · Revoked"}
                    </p>
                  </div>
                  {!inv.revoked_at && (
                    <button
                      type="button"
                      onClick={() => revokeInvite(inv.id)}
                      className="text-rose hover:text-[#7A352A] p-2 cursor-pointer"
                      aria-label="Revoke invitation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
