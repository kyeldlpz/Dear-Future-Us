"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Share2,
  Lock,
  Copy,
  Check,
  Users,
  X,
  Trash2,
  FileEdit,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { TimeCapsuleJar, getJarPalette, type JarNoteItem } from "@/components/TimeCapsuleJar";
import { getLifecycleLabel, type LifecycleStatus } from "@/lib/lifecycle";
import { CATEGORY_MAP, type ContributionCategoryId } from "@/lib/constants";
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
  my_draft_count?: number;
  notes: Array<
    JarNoteItem & {
      visibility?: string;
      submitted_at?: string;
      author_label?: string;
    }
  >;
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
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [closingConfirm, setClosingConfirm] = useState(false);
  const [closeError, setCloseError] = useState<string | null>(null);

  const [manageNotesOpen, setManageNotesOpen] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [manageError, setManageError] = useState<string | null>(null);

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
    setInviteError(null);
    setInviteOpen(true);
    const res = await fetch(`/api/capsules/${params.id}/invitations`);
    if (res.ok) {
      const json = await res.json();
      setInvitations(json.invitations ?? []);
    } else {
      setInviteError("Could not load invitations.");
    }
  };

  const generateInvite = async () => {
    setInviteError(null);
    const res = await fetch(`/api/capsules/${params.id}/invitations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: "Barkada Link" }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      setNewInviteUrl(json.invite_url);
      setInvitations((prev) => [json.invitation, ...prev]);
    } else {
      setInviteError(json.error || "Could not generate invite link.");
    }
  };

  const revokeInvite = async (invitationId: string) => {
    setInviteError(null);
    const res = await fetch(`/api/capsules/${params.id}/invitations?invitationId=${invitationId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setInviteError("Could not revoke invitation.");
      return;
    }
    setInvitations((prev) =>
      prev.map((inv) =>
        inv.id === invitationId ? { ...inv, revoked_at: new Date().toISOString() } : inv
      )
    );
  };

  const closeEarly = async () => {
    setCloseError(null);
    const res = await fetch(`/api/capsules/${params.id}/close`, { method: "POST" });
    if (res.ok) {
      setClosingConfirm(false);
      loadCapsule();
    } else {
      const json = await res.json().catch(() => ({}));
      setCloseError(json.error || "Could not close submissions right now.");
    }
  };

  const removeSubmission = async (contributionId: string) => {
    setManageError(null);
    setRemovingId(contributionId);
    try {
      const res = await fetch(
        `/api/capsules/${params.id}/contributions/${contributionId}`,
        { method: "DELETE" }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setManageError(json.error || "Could not remove submission.");
        return;
      }
      setConfirmRemoveId(null);
      await loadCapsule();
    } catch {
      setManageError("Network error while removing submission.");
    } finally {
      setRemovingId(null);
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

  const { capsule, members, my_membership, participant_count, contribution_count, my_draft_count = 0, notes } = data;
  const countdown = getCountdownParts(capsule.reveals_at, nowMs);
  const status = capsule.effective_status;
  const isAdmin = my_membership.role === "creator" || my_membership.role === "admin";
  const canWrite = status === "accepting";
  const canReveal = status === "ready_to_open" || status === "opened" || status === "archived";
  const palette = getJarPalette(capsule.jar_theme);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EBD8] text-[#1F2A44]">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] text-[#1F2A44] hover:bg-[#F2D35B] transition-colors shadow-[2px_2px_0_#1F2A44]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            My Jars
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#CFE8E2] border-2 border-[#1F2A44] ring-[3px] ring-white -rotate-2 text-[11px] font-extrabold uppercase tracking-[0.06em] shadow-sm">
              {capsule.year} · {getLifecycleLabel(status)}
            </span>
            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-[#F2D35B] border-2 border-[#1F2A44] ring-[3px] ring-white rotate-2 text-[11px] font-extrabold uppercase tracking-[0.06em] tabular-nums-expressive shadow-sm">
              {contribution_count} {contribution_count === 1 ? "Note" : "Notes"}
            </span>
            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-[#F08C83] border-2 border-[#1F2A44] ring-[3px] ring-white -rotate-1 text-[11px] font-extrabold uppercase tracking-[0.06em] tabular-nums-expressive shadow-sm">
              {participant_count} {participant_count === 1 ? "Friend" : "Friends"}
            </span>
          </div>
        </div>

        {/* Framed Sticker-Club Main Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT: Bold info + countdown sticker panel */}
          <div className="lg:col-span-6 order-2 lg:order-1 bg-white border-2 border-[#1F2A44] rounded-[28px] p-6 sm:p-8 shadow-[6px_6px_0_#1F2A44] flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 sm:hidden">
                <span className="px-3 py-1 rounded-full bg-[#F2D35B] border-2 border-[#1F2A44] text-[11px] font-extrabold uppercase tabular-nums-expressive">
                  {contribution_count} Notes
                </span>
                <span className="px-3 py-1 rounded-full bg-[#F08C83] border-2 border-[#1F2A44] text-[11px] font-extrabold uppercase tabular-nums-expressive">
                  {participant_count} Friends
                </span>
              </div>

              <div className="space-y-2">
                <h1 className="font-display text-[clamp(2rem,4.5vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#1F2A44]">
                  {capsule.title}
                </h1>
                {capsule.description && (
                  <p className="text-sm sm:text-base font-medium text-[#1F2A44]/75 leading-relaxed">
                    {capsule.description}
                  </p>
                )}
              </div>

              {/* Sticker Countdown Block */}
              <div className="bg-[#F7EBD8] border-2 border-[#1F2A44] rounded-[20px] p-4 sm:p-5 space-y-3">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#1F2A44]/70">
                  {canReveal ? "It’s time to unseal!" : "Countdown to reveal"}
                </p>
                {canReveal ? (
                  <p className="font-display text-2xl font-bold text-[#1F2A44]">
                    The seal is ready to break!
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-2 sm:gap-3 tabular-nums-expressive">
                    {[
                      { v: countdown.days, l: "Days", bg: "#CFE8E2" },
                      { v: countdown.hours, l: "Hours", bg: "#F2D35B" },
                      { v: countdown.minutes, l: "Min", bg: "#F08C83" },
                      { v: countdown.seconds, l: "Sec", bg: "#85CED1" },
                    ].map((part) => (
                      <div
                        key={part.l}
                        style={{ backgroundColor: part.bg }}
                        className="border-2 border-[#1F2A44] py-2.5 text-center rounded-[14px] shadow-[2px_2px_0_#1F2A44]"
                      >
                        <div className="font-display text-xl sm:text-3xl font-bold text-[#1F2A44] leading-none px-0.5">
                          {String(part.v).padStart(2, "0")}
                        </div>
                        <div className="text-[9px] uppercase tracking-[0.1em] text-[#1F2A44]/75 font-extrabold mt-1">
                          {part.l}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="text-[11px] font-semibold text-[#1F2A44]/75 flex flex-wrap justify-between gap-2 pt-1">
                  <span>
                    Deadline: {formatInTimezone(capsule.closes_at, capsule.timezone, { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                  <span>
                    Reveal: {formatInTimezone(capsule.reveals_at, capsule.timezone)}
                  </span>
                </div>
              </div>

              {/* Primary CTAs */}
              {canWrite && my_draft_count > 0 && (
                <Link
                  href={`/capsules/${capsule.id}/write`}
                  className="inline-flex items-center gap-2 self-start px-3.5 py-2 rounded-full bg-[#CFE8E2] border-2 border-[#1F2A44] ring-[3px] ring-white -rotate-1 text-xs font-extrabold text-[#1F2A44] shadow-[2px_2px_0_#1F2A44] hover:rotate-0 hover:bg-[#85CED1] transition-all"
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  Resume your {my_draft_count === 1 ? "draft" : `${my_draft_count} drafts`} →
                </Link>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                {canWrite && (
                  <Link
                    href={`/capsules/${capsule.id}/write`}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[52px] bg-[#F2D35B] text-[#1F2A44] border-2 border-[#1F2A44] font-extrabold uppercase tracking-[0.05em] text-xs sm:text-sm rounded-full shadow-[3px_3px_0_#1F2A44] hover:-translate-y-0.5 hover:bg-[#1F2A44] hover:text-[#F2D35B] transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    Add a Note
                  </Link>
                )}

                {canReveal && (
                  <Link
                    href={`/capsules/${capsule.id}/reveal`}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[52px] bg-[#C8322B] text-[#F7EBD8] border-2 border-[#1F2A44] font-extrabold uppercase tracking-[0.05em] text-xs sm:text-sm rounded-full shadow-[3px_3px_0_#1F2A44] hover:-translate-y-0.5 transition-all"
                  >
                    Open Our Capsule
                  </Link>
                )}

                {isAdmin && (
                  <button
                    type="button"
                    onClick={openInviteModal}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[52px] bg-white text-[#1F2A44] border-2 border-[#1F2A44] font-extrabold uppercase tracking-[0.05em] text-xs sm:text-sm rounded-full shadow-[3px_3px_0_#1F2A44] hover:-translate-y-0.5 hover:bg-[#CFE8E2] transition-all cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    Invite Friends
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t-2 border-[#1F2A44]/10">
              {/* Participants */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#1F2A44]/70">
                  <Users className="w-3.5 h-3.5" />
                  In this capsule ({participant_count})
                </div>
                <div className="flex flex-wrap gap-2">
                  {members.map((m) => (
                    <span
                      key={m.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFFDF8] border-2 border-[#1F2A44] rounded-full text-xs font-bold text-[#1F2A44] shadow-[2px_2px_0_#1F2A44]"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#2A7F9E]" />
                      {m.display_name}
                      {m.is_me && <span className="opacity-55">(you)</span>}
                    </span>
                  ))}
                </div>
              </div>

              {/* Admin controls */}
              {isAdmin && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setManageError(null);
                        setConfirmRemoveId(null);
                        setManageNotesOpen(true);
                      }}
                      className="text-xs font-bold text-[#1F2A44] underline underline-offset-4 hover:text-[#2A7F9E] cursor-pointer"
                    >
                      Manage submissions ({contribution_count})
                    </button>

                    {canWrite && !closingConfirm && (
                      <button
                        type="button"
                        onClick={() => setClosingConfirm(true)}
                        className="text-xs font-bold text-[#C8322B] underline underline-offset-4 hover:opacity-75 cursor-pointer"
                      >
                        Close submissions early
                      </button>
                    )}
                  </div>

                  {canWrite && closingConfirm && (
                    <div className="p-4 bg-[#F9D9D6] border-2 border-[#1F2A44] rounded-[16px] space-y-3 text-xs text-[#1F2A44]">
                      <p className="font-semibold">
                        Seal submissions now? Friends won’t be able to add more notes, and sealed notes remain locked until{" "}
                        {formatInTimezone(capsule.reveals_at, capsule.timezone)}.
                      </p>
                      {closeError && (
                        <p className="text-xs font-bold text-[#C8322B]">{closeError}</p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={closeEarly}
                          className="px-4 py-2 bg-[#C8322B] text-white border-2 border-[#1F2A44] font-bold rounded-full cursor-pointer"
                        >
                          Yes, Seal Now
                        </button>
                        <button
                          type="button"
                          onClick={() => setClosingConfirm(false)}
                          className="px-4 py-2 bg-white border-2 border-[#1F2A44] font-bold rounded-full cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <p className="text-[11px] font-medium text-[#1F2A44]/65 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                Sealed note contents are protected server-side until reveal.
              </p>
            </div>
          </div>

          {/* RIGHT: Framed Colored 3D Sticker Jar Stage */}
          <div
            className="lg:col-span-6 order-1 lg:order-2 rounded-[28px] border-2 border-[#1F2A44] shadow-[6px_6px_0_#1F2A44] p-6 sm:p-8 flex flex-col items-center justify-center relative overflow-hidden"
            style={{
              background: `radial-gradient(circle at 50% 42%, #FFFDF8 0%, ${
                palette.stageBg === "#F7EBD8" ? "#85CED1" : palette.stageBg
              } 92%)`,
            }}
          >
            <TimeCapsuleJar
              notes={notes}
              jarTheme={capsule.jar_theme}
              lidOpen={status === "opened"}
              size="lg"
              showCountTag
              label={String(capsule.year)}
            />
          </div>
        </div>
      </main>

      {/* Invite Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 bg-[#1F2A44]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-md max-h-[calc(100svh-1.5rem)] overflow-y-auto bg-[#FFFDF8] border-2 border-[#1F2A44] p-5 sm:p-6 rounded-[24px] shadow-[6px_6px_0_#1F2A44] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-[#1F2A44] min-w-0">
                Invite Friends
              </h2>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full border-2 border-[#1F2A44]/20 text-[#1F2A44] hover:bg-[#F7EBD8] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={generateInvite}
              className="w-full min-h-[48px] bg-[#F2D35B] text-[#1F2A44] border-2 border-[#1F2A44] text-xs sm:text-sm font-extrabold uppercase tracking-[0.05em] rounded-full shadow-[3px_3px_0_#1F2A44] cursor-pointer"
            >
              Generate New Invite Link
            </button>

            {inviteError && (
              <p className="text-xs font-bold text-[#C8322B]">{inviteError}</p>
            )}

            {newInviteUrl && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#2A7F9E]">Copy this new link now (shown once):</p>
                <div className="flex items-stretch gap-2 w-full">
                  <input
                    readOnly
                    value={newInviteUrl}
                    className="flex-1 min-w-0 min-h-[44px] px-3 bg-[#F7EBD8] border-2 border-[#1F2A44]/25 rounded-[12px] text-xs font-mono truncate"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(newInviteUrl);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1800);
                      } catch {
                        setInviteError("Copy failed — select and copy the link manually.");
                      }
                    }}
                    className="shrink-0 px-3.5 min-w-[44px] bg-[#1F2A44] text-[#F2D35B] rounded-[12px] inline-flex items-center justify-center cursor-pointer"
                    aria-label="Copy link"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2 max-h-52 overflow-y-auto pr-0.5">
              {invitations.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between gap-2 p-3 bg-[#F7EBD8] border-2 border-[#1F2A44]/20 rounded-[14px] text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#1F2A44] truncate">{inv.label}</p>
                    <p className="text-[#1F2A44]/70 break-words">
                      ···{inv.token_hint} · {inv.uses_count} joined
                      {inv.revoked_at && " · Revoked"}
                    </p>
                  </div>
                  {!inv.revoked_at && (
                    <button
                      type="button"
                      onClick={() => revokeInvite(inv.id)}
                      className="shrink-0 text-[#C8322B] hover:opacity-75 p-2 cursor-pointer"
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
      {/* Manage Submissions Modal (creators/admins — metadata only, never exposes sealed contents) */}
      {manageNotesOpen && (
        <div className="fixed inset-0 z-50 bg-[#1F2A44]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-md max-h-[calc(100svh-1.5rem)] overflow-y-auto bg-[#FFFDF8] border-2 border-[#1F2A44] p-5 sm:p-6 rounded-[24px] shadow-[6px_6px_0_#1F2A44] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-[#1F2A44] min-w-0">
                Manage Submissions
              </h2>
              <button
                type="button"
                onClick={() => {
                  setManageNotesOpen(false);
                  setConfirmRemoveId(null);
                }}
                className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full border-2 border-[#1F2A44]/20 text-[#1F2A44] hover:bg-[#F7EBD8] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs font-medium text-[#1F2A44]/70 leading-relaxed">
              Sealed message contents stay hidden. Removing a submission permanently deletes it and any attached Polaroid or voice note.
            </p>

            {manageError && (
              <p className="text-xs font-bold text-[#C8322B] bg-[#F9D9D6] border border-[#C8322B]/40 p-2.5 rounded-[10px]">
                {manageError}
              </p>
            )}

            <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
              {notes.length === 0 ? (
                <p className="text-xs text-[#1F2A44]/60 text-center py-6">
                  No submissions in this jar yet.
                </p>
              ) : (
                notes.map((n) => {
                  const meta =
                    CATEGORY_MAP[n.category as ContributionCategoryId] ?? CATEGORY_MAP.custom;
                  const confirming = confirmRemoveId === n.id;
                  const busy = removingId === n.id;
                  return (
                    <div
                      key={n.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#F7EBD8] border-2 border-[#1F2A44]/20 rounded-[14px] text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[#1F2A44] truncate">
                          {meta.shortLabel}
                          {n.visibility === "private" ? " · Private" : n.visibility === "anonymous" ? " · Anonymous" : ""}
                        </p>
                        <p className="text-[#1F2A44]/70 break-words">
                          {n.author_label || "Member"}
                          {n.submitted_at
                            ? ` · ${formatInTimezone(n.submitted_at, capsule.timezone, {
                                month: "short",
                                day: "numeric",
                              })}`
                            : ""}
                        </p>
                      </div>

                      {!confirming ? (
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(n.id)}
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-[#C8322B]/50 text-[#C8322B] font-bold hover:bg-[#C8322B] hover:text-white transition-colors cursor-pointer"
                          aria-label={`Remove ${meta.shortLabel} submission`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => removeSubmission(n.id)}
                            className="px-3 py-1.5 rounded-full bg-[#C8322B] text-white border border-[#1F2A44] font-bold disabled:opacity-50 cursor-pointer"
                          >
                            {busy ? "Removing…" : "Yes"}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmRemoveId(null)}
                            className="px-2.5 py-1.5 rounded-full bg-white border border-[#1F2A44]/30 text-[#1F2A44] font-bold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
