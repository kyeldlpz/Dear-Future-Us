"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Lock, ArrowLeft, Share2 } from "lucide-react";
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
  reactions: Record<string, { count: number; reactedByMe: boolean }>;
}

export default function RevealPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [capsuleTitle, setCapsuleTitle] = useState("");
  const [timezone, setTimezone] = useState("Asia/Manila");
  const [notes, setNotes] = useState<RevealedNote[]>([]);
  const [lidOpen, setLidOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<RevealedNote | null>(null);
  const [loading, setLoading] = useState(true);
  const [lockedMsg, setLockedMsg] = useState<string | null>(null);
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
    setCapsuleTitle(json.capsule.title);
    setTimezone(json.capsule.timezone);
    setNotes(json.notes ?? []);
    if (json.capsule.effective_status === "opened") setLidOpen(true);
    setLoading(false);
  }, [params.id, router]);

  useEffect(() => {
    loadReveal();
  }, [loadReveal]);

  const handleOpenJar = async () => {
    await fetch(`/api/capsules/${params.id}/open`, { method: "POST" });
    setLidOpen(true);
  };

  const toggleReaction = async (noteId: string, emoji: string) => {
    await fetch(`/api/capsules/${params.id}/reflections`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contribution_id: noteId, emoji }),
    });
    loadReveal();
  };

  const saveReflection = async (noteId: string) => {
    await fetch(`/api/capsules/${params.id}/reflections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contribution_id: noteId,
        outcome: reflectionOutcome,
        reflection_text: reflectionText,
        share_in_recap: shareInRecap,
      }),
    });
    loadReveal();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center text-sm text-ink-muted">
          Checking capsule seal…
        </div>
      </div>
    );
  }

  if (lockedMsg) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="mx-auto max-w-md px-4 py-16 text-center space-y-5">
          <Lock className="w-10 h-10 text-sage mx-auto" />
          <h1 className="font-display text-3xl font-semibold text-forest">Still sealed</h1>
          <p className="text-sm text-ink-muted">{lockedMsg}</p>
          <Link href={`/capsules/${params.id}`} className="inline-block px-6 py-3 bg-forest text-parchment-light text-sm font-semibold rounded-[3px]">
            Back to countdown
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/capsules/${params.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-ink-muted hover:text-forest"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Capsule
          </Link>
          <Link
            href={`/capsules/${params.id}/recap`}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-forest/25 rounded-[3px] text-xs font-semibold text-forest hover:border-forest"
          >
            <Share2 className="w-3.5 h-3.5" />
            2027 Recap
          </Link>
        </div>

        <div className="text-center space-y-4">
          <p className="font-hand text-2xl text-rose">The wait is over</p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-forest">
            {capsuleTitle}
          </h1>
          <TimeCapsuleJar
            notes={notes.map((n) => ({
              id: n.id,
              category: n.category,
              placement_seed: n.placement_seed,
              is_mine: n.is_mine,
            }))}
            lidOpen={lidOpen}
            size="md"
            onNoteClick={(item) => {
              const found = notes.find((n) => n.id === item.id);
              if (found) {
                setSelectedNote(found);
                setReflectionOutcome(found.reflection?.outcome ?? "did_it");
                setReflectionText(found.reflection?.reflection_text ?? "");
                setShareInRecap(found.reflection?.share_in_recap ?? false);
              }
            }}
          />

          {!lidOpen && (
            <button
              type="button"
              onClick={handleOpenJar}
              className="inline-flex items-center gap-2 px-8 py-4 min-h-[52px] bg-forest text-parchment-light font-semibold rounded-[3px] hover:bg-forest-deep cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Open Our Capsule
            </button>
          )}
        </div>

        {lidOpen && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map((note) => {
              const meta =
                CATEGORY_MAP[note.category as ContributionCategoryId] ?? CATEGORY_MAP.custom;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    setSelectedNote(note);
                    setReflectionOutcome(note.reflection?.outcome ?? "did_it");
                    setReflectionText(note.reflection?.reflection_text ?? "");
                    setShareInRecap(note.reflection?.share_in_recap ?? false);
                  }}
                  style={{ backgroundColor: meta.paperColor }}
                  className="text-left p-5 border border-forest/20 rounded-[3px] hover:border-forest transition-all hover:-translate-y-0.5 cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.08em] text-forest/70">
                    <span>{meta.shortLabel}</span>
                    <span>{note.visibility === "private" ? "Private" : note.author_label}</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-forest line-clamp-1">
                    {note.title || meta.label}
                  </h2>
                  <p className="text-xs text-ink-muted line-clamp-3 leading-relaxed">
                    {note.body}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </main>

      {/* Interactive letter modal */}
      {selectedNote && (
        <div className="fixed inset-0 z-50 bg-forest-deep/55 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-parchment-light border border-forest/25 p-6 sm:p-8 rounded-[3px] shadow-xl space-y-5 my-auto">
            <div className="flex items-start justify-between gap-4 border-b border-forest/15 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-sage">
                  {selectedNote.author_label} · {formatInTimezone(selectedNote.submitted_at, timezone, { month: "short", day: "numeric", year: "numeric" })}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest mt-1">
                  {selectedNote.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNote(null)}
                className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted hover:text-forest cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="text-sm sm:text-base leading-relaxed text-forest whitespace-pre-wrap">
              {selectedNote.body}
            </div>
            {selectedNote.signature && (
              <p className="font-hand text-2xl text-forest">— {selectedNote.signature}</p>
            )}

            {/* Reactions */}
            <div className="flex flex-wrap gap-2 pt-3 border-t border-forest/10">
              {REACTION_EMOJIS.map((emoji) => {
                const entry = selectedNote.reactions[emoji];
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => toggleReaction(selectedNote.id, emoji)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold cursor-pointer ${
                      entry?.reactedByMe
                        ? "border-forest bg-sage-soft text-forest"
                        : "border-forest/20 bg-parchment text-ink-muted"
                    }`}
                  >
                    {emoji} {entry?.count ?? 0}
                  </button>
                );
              })}
            </div>

            {/* Gentle reflection for author */}
            {selectedNote.is_mine && (
              <div className="pt-4 border-t border-forest/15 space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-forest">
                  How did this turn out?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {REFLECTION_OUTCOMES.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setReflectionOutcome(o.id)}
                      className={`p-2.5 text-left border rounded-[3px] text-xs cursor-pointer ${
                        reflectionOutcome === o.id
                          ? "border-forest bg-sage-soft/70 font-semibold text-forest"
                          : "border-forest/20 bg-parchment text-ink-muted"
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
                  className="w-full p-3 bg-parchment border border-forest/20 rounded-[3px] text-xs text-forest outline-none"
                />
                <label className="flex items-center gap-2 text-xs text-ink-muted">
                  <input
                    type="checkbox"
                    checked={shareInRecap}
                    onChange={(e) => setShareInRecap(e.target.checked)}
                    className="accent-forest"
                  />
                  Include in shareable 2027 recap
                </label>
                <button
                  type="button"
                  onClick={() => saveReflection(selectedNote.id)}
                  className="px-4 py-2 bg-forest text-parchment-light text-xs font-semibold rounded-[3px] cursor-pointer"
                >
                  Save Reflection
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
