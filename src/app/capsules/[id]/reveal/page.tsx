"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  ArrowLeft,
  Share2,
  Shuffle,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { TimeCapsuleJar } from "@/components/TimeCapsuleJar";
import {
  CATEGORY_MAP,
  REACTION_EMOJIS,
  REFLECTION_OUTCOMES,
  type ContributionCategoryId,
  type ReflectionOutcome,
} from "@/lib/constants";
import { formatInTimezone } from "@/lib/utils";

interface AttachmentMeta {
  id: string;
  kind: "image" | "audio";
  mime_type: string;
  caption: string;
  duration_seconds: number | null;
}

interface RevealedNote {
  id: string;
  category: string;
  visibility: string;
  placement_seed: number;
  submitted_at: string;
  is_mine: boolean;
  author_label: string;
  title: string;
  body: string;
  signature: string;
  reflection: { outcome: ReflectionOutcome; reflection_text: string; share_in_recap: boolean } | null;
  attachments?: AttachmentMeta[];
  reactions: Record<string, { count: number; reactedByMe: boolean }>;
}

export default function RevealPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [capsuleTitle, setCapsuleTitle] = useState("");
  const [jarTheme, setJarTheme] = useState("heirloom-apothecary");
  const [timezone, setTimezone] = useState("Asia/Manila");
  const [notes, setNotes] = useState<RevealedNote[]>([]);
  const [lidOpen, setLidOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<RevealedNote | null>(null);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [attachmentErrors, setAttachmentErrors] = useState<Record<string, boolean>>({});
  const [loadingAttIds, setLoadingAttIds] = useState<Record<string, boolean>>({});
  const [drawnIds, setDrawnIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [lockedMsg, setLockedMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [reflectionText, setReflectionText] = useState("");
  const [reflectionOutcome, setReflectionOutcome] = useState<ReflectionOutcome>("did_it");
  const [shareInRecap, setShareInRecap] = useState(false);

  const loadReveal = useCallback(async () => {
    const res = await fetch(`/api/capsules/${params.id}/reveal`);
    if (res.status === 401) {
      router.push(`/auth?next=${encodeURIComponent(`/capsules/${params.id}/reveal`)}`);
      return;
    }
    const json = await res.json();
    if (!res.ok) {
      setLockedMsg(json.error || "This capsule is still sealed.");
      setLoading(false);
      return;
    }
    const freshNotes = (json.notes ?? []) as RevealedNote[];
    setCapsuleTitle(json.capsule.title);
    setJarTheme(json.capsule.jar_theme || "heirloom-apothecary");
    setTimezone(json.capsule.timezone);
    setNotes(freshNotes);
    setSelectedNote((prev) =>
      prev ? freshNotes.find((n) => n.id === prev.id) ?? prev : null
    );
    if (json.capsule.effective_status === "opened") setLidOpen(true);
    setLoading(false);
  }, [params.id, router]);

  useEffect(() => {
    loadReveal();
  }, [loadReveal]);

  const openNoteModal = useCallback(
    async (note: RevealedNote) => {
      setActionMsg(null);
      setSelectedNote(note);
      setReflectionOutcome(note.reflection?.outcome ?? "did_it");
      setReflectionText(note.reflection?.reflection_text ?? "");
      setShareInRecap(note.reflection?.share_in_recap ?? false);
      setDrawnIds((prev) => (prev.includes(note.id) ? prev : [...prev, note.id]));

      // Fetch short-lived (60s) signed URLs for any attached Polaroids or voice notes
      const atts = note.attachments ?? [];
      for (const att of atts) {
        setLoadingAttIds((prev) => ({ ...prev, [att.id]: true }));
        setAttachmentErrors((prev) => ({ ...prev, [att.id]: false }));
        try {
          const res = await fetch(
            `/api/capsules/${params.id}/attachments/signed-url?attachmentId=${att.id}`
          );
          if (res.ok) {
            const json = await res.json();
            if (json.url) {
              setSignedUrls((prev) => ({ ...prev, [att.id]: json.url }));
            } else {
              setAttachmentErrors((prev) => ({ ...prev, [att.id]: true }));
            }
          } else {
            setAttachmentErrors((prev) => ({ ...prev, [att.id]: true }));
          }
        } catch {
          setAttachmentErrors((prev) => ({ ...prev, [att.id]: true }));
        } finally {
          setLoadingAttIds((prev) => ({ ...prev, [att.id]: false }));
        }
      }
    },
    [params.id]
  );

  // Pass the Mic — draw one random unseen ticket at a time!
  const drawRandomTicket = () => {
    if (notes.length === 0) return;
    const unseen = notes.filter((n) => !drawnIds.includes(n.id));
    const pool = unseen.length > 0 ? unseen : notes;
    const pick = pool[Math.floor(Math.random() * pool.length)]!;
    if (unseen.length === 0) setDrawnIds([]);
    void openNoteModal(pick);
  };

  const handleOpenJar = async () => {
    setActionMsg(null);
    const res = await fetch(`/api/capsules/${params.id}/open`, { method: "POST" });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setActionMsg({ tone: "error", text: json.error || "Could not open the capsule right now." });
      return;
    }
    setLidOpen(true);
  };

  const toggleReaction = async (noteId: string, emoji: string) => {
    setActionMsg(null);
    const res = await fetch(`/api/capsules/${params.id}/reflections`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contribution_id: noteId, emoji }),
    });
    if (!res.ok) {
      setActionMsg({ tone: "error", text: "Could not save your reaction. Please try again." });
      return;
    }
    await loadReveal();
  };

  const saveReflection = async (noteId: string) => {
    setActionMsg(null);
    const res = await fetch(`/api/capsules/${params.id}/reflections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contribution_id: noteId,
        outcome: reflectionOutcome,
        reflection_text: reflectionText,
        share_in_recap: shareInRecap,
      }),
    });
    if (!res.ok) {
      setActionMsg({ tone: "error", text: "Could not save reflection. Please try again." });
      return;
    }
    setActionMsg({ tone: "ok", text: "Reflection saved!" });
    await loadReveal();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F7EBD8]">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center text-sm font-bold text-[#1F2A44]/70">
          Checking capsule seal…
        </div>
      </div>
    );
  }

  if (lockedMsg) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F7EBD8]">
        <SiteHeader />
        <main className="mx-auto max-w-md px-4 py-16 text-center space-y-5">
          <Lock className="w-10 h-10 text-[#2A7F9E] mx-auto" />
          <h1 className="font-display text-3xl font-bold text-[#1F2A44]">Still sealed</h1>
          <p className="text-sm text-[#1F2A44]/75">{lockedMsg}</p>
          <Link
            href={`/capsules/${params.id}`}
            className="inline-block px-6 py-3 bg-[#1F2A44] text-[#F2D35B] border-2 border-[#1F2A44] text-xs font-extrabold uppercase rounded-full"
          >
            Back to countdown
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EBD8] text-[#1F2A44]">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/capsules/${params.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] shadow-[2px_2px_0_#1F2A44]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Capsule
          </Link>
          <Link
            href={`/capsules/${params.id}/recap`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2D35B] border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] shadow-[2px_2px_0_#1F2A44]"
          >
            <Share2 className="w-3.5 h-3.5" />
            Recap Card
          </Link>
        </div>

        <div className="text-center space-y-4">
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#1F2A44]">
            {capsuleTitle}
          </h1>
          <TimeCapsuleJar
            notes={notes.map((n) => ({
              id: n.id,
              category: n.category,
              placement_seed: n.placement_seed,
              is_mine: n.is_mine,
              label: (CATEGORY_MAP[n.category as ContributionCategoryId] ?? CATEGORY_MAP.custom).shortLabel,
            }))}
            jarTheme={jarTheme}
            lidOpen={lidOpen}
            size="md"
            onNoteClick={(item) => {
              const found = notes.find((n) => n.id === item.id);
              if (found && lidOpen) void openNoteModal(found);
            }}
          />

          {!lidOpen ? (
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleOpenJar}
                className="inline-flex items-center gap-2 px-8 py-4 min-h-[54px] bg-[#C8322B] text-[#F7EBD8] border-2 border-[#1F2A44] font-extrabold uppercase tracking-[0.06em] text-sm rounded-full shadow-[4px_4px_0_#1F2A44] cursor-pointer hover:-translate-y-0.5 transition-transform"
              >
                Open Our Capsule
              </button>
              {actionMsg?.tone === "error" && (
                <p className="text-xs font-bold text-[#C8322B]">{actionMsg.text}</p>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={drawRandomTicket}
                disabled={notes.length === 0}
                className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[50px] bg-[#F2D35B] text-[#1F2A44] border-2 border-[#1F2A44] rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-[0.06em] shadow-[4px_4px_0_#1F2A44] hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-50"
              >
                <Shuffle className="w-4 h-4" />
                Pass the Mic · Draw Random
              </button>
              <span className="px-3.5 py-2 rounded-full bg-white border-2 border-[#1F2A44] text-xs font-bold tabular-nums-expressive">
                {drawnIds.length} / {notes.length} drawn
              </span>
              {drawnIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDrawnIds([])}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border-2 border-[#1F2A44]/40 text-xs font-bold text-[#1F2A44] hover:border-[#1F2A44] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          )}
        </div>

        {lidOpen && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map((note) => {
              const meta =
                CATEGORY_MAP[note.category as ContributionCategoryId] ?? CATEGORY_MAP.custom;
              const isDrawn = drawnIds.includes(note.id);
              const hasAudio = (note.attachments ?? []).some((a) => a.kind === "audio");
              const hasPhoto = (note.attachments ?? []).some((a) => a.kind === "image");

              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => void openNoteModal(note)}
                  style={{ backgroundColor: meta.paperColor }}
                  className={`text-left p-5 border-2 border-[#1F2A44] rounded-[20px] shadow-[4px_4px_0_#1F2A44] hover:-translate-y-0.5 transition-all cursor-pointer space-y-2 ${
                    isDrawn ? "opacity-80" : ""
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#1F2A44]/75">
                    <span>{meta.shortLabel}</span>
                    <span>
                      {isDrawn ? "Opened ✓ · " : ""}
                      {note.visibility === "private" ? "Private" : note.author_label}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#1F2A44] line-clamp-1">
                    {note.title || meta.label}
                  </h2>
                  <p className="text-xs text-[#1F2A44]/80 line-clamp-3 leading-relaxed">
                    {note.body}
                  </p>
                  {(hasPhoto || hasAudio) && (
                    <div className="flex gap-1.5 pt-1 text-[10px] font-bold">
                      {hasPhoto && (
                        <span className="px-2 py-0.5 rounded-full bg-white border border-[#1F2A44]">
                          📸 Polaroid
                        </span>
                      )}
                      {hasAudio && (
                        <span className="px-2 py-0.5 rounded-full bg-[#F08C83] border border-[#1F2A44] inline-flex items-center gap-1">
                          <Volume2 className="w-3 h-3" /> Voice
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </main>

      {/* Interactive letter modal */}
      {selectedNote && (
        <div className="fixed inset-0 z-50 bg-[#1F2A44]/60 backdrop-blur-[2px] flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-xl max-h-[calc(100svh-1.5rem)] overflow-y-auto bg-[#FFFDF8] border-2 border-[#1F2A44] p-5 sm:p-8 rounded-[24px] sm:rounded-[28px] shadow-[6px_6px_0_#1F2A44] sm:shadow-[8px_8px_0_#1F2A44] space-y-5 my-auto">
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#1F2A44]/15 pb-4">
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#2A7F9E] break-words">
                  {selectedNote.author_label} · {formatInTimezone(selectedNote.submitted_at, timezone, { month: "short", day: "numeric", year: "numeric" })}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2A44] mt-1 break-words">
                  {selectedNote.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNote(null)}
                className="shrink-0 px-3.5 py-2 rounded-full border-2 border-[#1F2A44] text-xs font-extrabold uppercase cursor-pointer hover:bg-[#F2D35B]"
              >
                Close
              </button>
            </div>

            {/* Attached Polaroids */}
            {(selectedNote.attachments ?? [])
              .filter((a) => a.kind === "image")
              .map((att) =>
                signedUrls[att.id] ? (
                  <div
                    key={att.id}
                    className="mx-auto max-w-[280px] bg-white border-2 border-[#1F2A44] p-3 pb-4 rounded-[6px] shadow-[4px_4px_0_#1F2A44] -rotate-1 space-y-2"
                  >
                    <img
                      src={signedUrls[att.id]}
                      alt={att.caption || "Polaroid memory"}
                      className="w-full max-h-64 object-cover rounded-[2px]"
                    />
                    {att.caption && (
                      <p className="font-hand text-xl text-center text-[#1F2A44]">
                        {att.caption}
                      </p>
                    )}
                  </div>
                ) : loadingAttIds[att.id] ? (
                  <div
                    key={att.id}
                    className="p-4 text-center text-xs font-bold text-[#1F2A44]/60 bg-[#F7EBD8] border-2 border-dashed border-[#1F2A44]/25 rounded-[14px]"
                  >
                    Developing Polaroid…
                  </div>
                ) : attachmentErrors[att.id] ? (
                  <div
                    key={att.id}
                    className="p-3 text-center text-xs font-bold text-[#C8322B] bg-[#F9D9D6] border border-[#C8322B]/40 rounded-[12px]"
                  >
                    Could not load attached photo.
                  </div>
                ) : null
              )}

            {/* Attached Voice Notes */}
            {(selectedNote.attachments ?? [])
              .filter((a) => a.kind === "audio")
              .map((att) =>
                signedUrls[att.id] ? (
                  <div
                    key={att.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3.5 bg-[#CFE8E2] border-2 border-[#1F2A44] rounded-[16px]"
                  >
                    <span className="inline-flex items-center self-start sm:self-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#1F2A44] text-[11px] font-extrabold text-[#1F2A44] shrink-0 tabular-nums-expressive">
                      <Volume2 className="w-3.5 h-3.5" />
                      {att.duration_seconds ? `${att.duration_seconds}s` : "Voice"}
                    </span>
                    <audio controls src={signedUrls[att.id]} className="w-full sm:flex-1 h-9 min-w-0" />
                  </div>
                ) : loadingAttIds[att.id] ? (
                  <div
                    key={att.id}
                    className="p-3 text-center text-xs font-bold text-[#1F2A44]/60 bg-[#CFE8E2]/60 border-2 border-dashed border-[#1F2A44]/25 rounded-[14px]"
                  >
                    Loading voice note…
                  </div>
                ) : attachmentErrors[att.id] ? (
                  <div
                    key={att.id}
                    className="p-3 text-center text-xs font-bold text-[#C8322B] bg-[#F9D9D6] border border-[#C8322B]/40 rounded-[12px]"
                  >
                    Could not load voice note.
                  </div>
                ) : null
              )}

            <div className="text-sm sm:text-base leading-relaxed text-[#1F2A44] whitespace-pre-wrap">
              {selectedNote.body}
            </div>
            {selectedNote.signature && (
              <p className="font-hand text-2xl text-[#1F2A44]">— {selectedNote.signature}</p>
            )}

            {/* Reactions */}
            <div className="flex flex-wrap gap-2 pt-3 border-t-2 border-[#1F2A44]/10">
              {REACTION_EMOJIS.map((emoji) => {
                const entry = selectedNote.reactions[emoji];
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => toggleReaction(selectedNote.id, emoji)}
                    className={`px-3 py-1.5 rounded-full border-2 text-xs font-bold cursor-pointer ${
                      entry?.reactedByMe
                        ? "border-[#1F2A44] bg-[#F2D35B] text-[#1F2A44]"
                        : "border-[#1F2A44]/20 bg-[#F7EBD8] text-[#1F2A44]/80"
                    }`}
                  >
                    {emoji} {entry?.count ?? 0}
                  </button>
                );
              })}
            </div>

            {/* Gentle reflection for author */}
            {selectedNote.is_mine && (
              <div className="pt-4 border-t-2 border-[#1F2A44]/15 space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2A44]">
                  How did this turn out?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {REFLECTION_OUTCOMES.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setReflectionOutcome(o.id)}
                      className={`p-2.5 text-left border-2 rounded-[12px] text-xs cursor-pointer ${
                        reflectionOutcome === o.id
                          ? "border-[#1F2A44] bg-[#CFE8E2] font-bold text-[#1F2A44]"
                          : "border-[#1F2A44]/20 bg-[#F7EBD8] text-[#1F2A44]/80"
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={reflectionText}
                  onChange={(e) => setReflectionText(e.target.value)}
                  placeholder="Write a gentle reflection..."
                  className="w-full p-3 bg-[#F7EBD8] border-2 border-[#1F2A44]/20 rounded-[12px] text-xs text-[#1F2A44]"
                />
                <label className="flex items-center gap-2 text-xs font-medium text-[#1F2A44]/80">
                  <input
                    type="checkbox"
                    checked={shareInRecap}
                    onChange={(e) => setShareInRecap(e.target.checked)}
                    className="accent-[#1F2A44]"
                  />
                  Include in shareable recap
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => saveReflection(selectedNote.id)}
                    className="px-5 py-2.5 bg-[#1F2A44] text-[#F2D35B] border-2 border-[#1F2A44] text-xs font-extrabold uppercase rounded-full cursor-pointer"
                  >
                    Save Reflection
                  </button>
                  {actionMsg && (
                    <span
                      className={`text-xs font-bold ${
                        actionMsg.tone === "ok" ? "text-[#2A7F9E]" : "text-[#C8322B]"
                      }`}
                    >
                      {actionMsg.text}
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={drawRandomTicket}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full bg-[#F2D35B] border-2 border-[#1F2A44] text-xs font-extrabold uppercase cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Draw Next Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
