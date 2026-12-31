"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Users,
  EyeOff,
  Check,
  Sparkles,
  Save,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { TimeCapsuleJar } from "@/components/TimeCapsuleJar";
import {
  CONTRIBUTION_CATEGORIES,
  STATIONERY_THEMES,
  type ContributionCategoryId,
  type StationeryThemeId,
  type VisibilityMode,
} from "@/lib/constants";

export default function WriteContributionPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState<"category" | "prompts" | "preview" | "sealing" | "done">("category");
  const [categoryId, setCategoryId] = useState<ContributionCategoryId>("resolutions");
  const [promptIndex, setPromptIndex] = useState(0);
  const [promptAnswers, setPromptAnswers] = useState<Record<string, string>>({});
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [signature, setSignature] = useState("");
  const [stationery, setStationery] = useState<StationeryThemeId>("parchment");
  const [visibility, setVisibility] = useState<VisibilityMode>("shared");
  const [predictionConsent, setPredictionConsent] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftSavedMsg, setDraftSavedMsg] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");

  useEffect(() => {
    setIdempotencyKey(`note-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
  }, []);

  const category = useMemo(
    () => CONTRIBUTION_CATEGORIES.find((c) => c.id === categoryId) ?? CONTRIBUTION_CATEGORIES[0]!,
    [categoryId]
  );

  const selectedStationery = useMemo(
    () => STATIONERY_THEMES.find((s) => s.id === stationery) ?? STATIONERY_THEMES[0]!,
    [stationery]
  );

  const selectCategory = async (catId: ContributionCategoryId) => {
    const meta = CONTRIBUTION_CATEGORIES.find((c) => c.id === catId)!;
    setCategoryId(catId);
    setVisibility(meta.defaultVisibility);
    setPromptIndex(0);
    setStep("prompts");

    // Attempt draft recovery
    const res = await fetch(`/api/capsules/${params.id}/drafts?category=${catId}`);
    if (res.ok) {
      const json = await res.json();
      const draft = json.drafts?.[0];
      if (draft) {
        setTitle(draft.title || "");
        setBody(draft.body || "");
        setSignature(draft.signature || "");
        setPromptAnswers(draft.prompt_answers || {});
        setStationery(draft.stationery_theme || "parchment");
        setVisibility(draft.visibility || meta.defaultVisibility);
        setDraftSavedMsg("Recovered your saved draft.");
      }
    }
  };

  const saveDraft = async () => {
    setSavingDraft(true);
    setDraftSavedMsg(null);
    const res = await fetch(`/api/capsules/${params.id}/drafts`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: categoryId,
        visibility,
        stationery_theme: stationery,
        title,
        body,
        prompt_answers: promptAnswers,
        signature,
        current_step: promptIndex,
      }),
    });
    setSavingDraft(false);
    if (res.ok) setDraftSavedMsg("Draft saved privately.");
  };

  const compileFullBody = () => {
    const promptLines = Object.entries(promptAnswers)
      .filter(([, ans]) => ans.trim().length > 0)
      .map(([q, ans]) => `${q}\n${ans.trim()}`);
    if (body.trim()) promptLines.push(body.trim());
    return promptLines.join("\n\n").trim();
  };

  const handleSubmitNote = async () => {
    setSubmitError(null);
    const finalBody = compileFullBody();
    if (!finalBody) {
      setSubmitError("Write at least a few words before sealing your note.");
      return;
    }

    setStep("sealing");
    const res = await fetch(`/api/capsules/${params.id}/contributions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: categoryId,
        visibility,
        stationery_theme: stationery,
        title: title.trim() || category.label,
        body: finalBody,
        prompt_answers: promptAnswers,
        signature: signature.trim(),
        idempotency_key: idempotencyKey,
        target_consent_granted: predictionConsent,
      }),
    });

    if (res.status === 401) {
      router.push(`/auth?next=${encodeURIComponent(`/capsules/${params.id}/write`)}`);
      return;
    }

    const json = await res.json();
    if (!res.ok) {
      setSubmitError(json.error || "Could not seal note.");
      setStep("preview");
      return;
    }

    window.setTimeout(() => {
      setStep("done");
    }, prefersReducedMotion ? 100 : 1200);
  };

  const writeAnother = () => {
    setTitle("");
    setBody("");
    setPromptAnswers({});
    setSignature("");
    setPredictionConsent(false);
    setDraftSavedMsg(null);
    setIdempotencyKey(`note-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
    setStep("category");
  };

  const currentPrompt = category.prompts[promptIndex];

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader minimal />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-8 sm:py-12">
        <div className="mb-6">
          <Link
            href={`/capsules/${params.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted hover:text-forest"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to capsule
          </Link>
        </div>

        {/* STEP 1: Category */}
        {step === "category" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="font-hand text-2xl text-rose">Pick a slip of paper</p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest">
                What do you want to save?
              </h1>
              <p className="text-sm text-ink-muted">
                You can write as many notes as you want. Skip any category you don’t feel like answering.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CONTRIBUTION_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategory(cat.id)}
                  style={{ backgroundColor: cat.paperColor }}
                  className="text-left p-5 border border-forest/20 rounded-[3px] hover:border-forest transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: cat.paperAccent }}
                    />
                    <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-forest/70">
                      {cat.defaultVisibility === "private" ? "Private default" : "Shared default"}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-forest">
                    {cat.label}
                  </h2>
                  <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                    {cat.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: One question at a time */}
        {step === "prompts" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-sage">
                {category.label} · Question {promptIndex + 1} of {category.prompts.length + 1}
              </span>
              <button
                type="button"
                onClick={saveDraft}
                disabled={savingDraft}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-sage cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {savingDraft ? "Saving…" : "Save draft"}
              </button>
            </div>

            {draftSavedMsg && (
              <p className="text-xs text-sage font-medium">{draftSavedMsg}</p>
            )}

            <div
              style={{
                backgroundColor: selectedStationery.bg,
                borderColor: selectedStationery.border,
              }}
              className="border p-6 sm:p-8 rounded-[3px] shadow-sm space-y-5 paper-ruled"
            >
              {currentPrompt ? (
                <>
                  <h1 className="font-display text-2xl sm:text-3xl font-medium text-forest leading-snug">
                    {currentPrompt}
                  </h1>
                  <textarea
                    rows={5}
                    value={promptAnswers[currentPrompt] ?? ""}
                    onChange={(e) =>
                      setPromptAnswers((prev) => ({
                        ...prev,
                        [currentPrompt]: e.target.value,
                      }))
                    }
                    placeholder="Write honestly — no one reads this until reveal day..."
                    className="w-full bg-transparent text-base text-forest placeholder:text-ink-muted/60 outline-none resize-none leading-8"
                  />
                </>
              ) : (
                <>
                  <h1 className="font-display text-2xl sm:text-3xl font-medium text-forest">
                    Anything else to add?
                  </h1>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Optional note title"
                    className="w-full pb-2 bg-transparent border-b border-forest/20 font-display text-xl text-forest outline-none"
                  />
                  <textarea
                    rows={5}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Add a freeform message, inside joke, or closing thought..."
                    className="w-full bg-transparent text-base text-forest placeholder:text-ink-muted/60 outline-none resize-none leading-8"
                  />
                  <input
                    type="text"
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                    placeholder="Sign your name (e.g., Love, 2026 Me)"
                    className="w-full pt-2 bg-transparent font-hand text-2xl text-forest outline-none"
                  />
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  if (promptIndex > 0) setPromptIndex((i) => i - 1);
                  else setStep("category");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-3 min-h-[46px] text-sm font-semibold text-forest border border-forest/25 rounded-[3px] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <div className="flex items-center gap-2">
                {currentPrompt && (
                  <button
                    type="button"
                    onClick={() => setPromptIndex((i) => i + 1)}
                    className="px-4 py-3 min-h-[46px] text-sm font-medium text-ink-muted hover:text-forest cursor-pointer"
                  >
                    Skip
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (promptIndex < category.prompts.length) {
                      setPromptIndex((i) => i + 1);
                    } else {
                      setStep("preview");
                    }
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] bg-forest text-parchment-light text-sm font-semibold rounded-[3px] hover:bg-forest-deep cursor-pointer"
                >
                  {promptIndex < category.prompts.length ? "Next" : "Preview Letter"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Preview, Stationery, Visibility */}
        {step === "preview" && (
          <div className="space-y-6">
            <div className="space-y-1">
              <p className="font-hand text-2xl text-sage">Almost sealed</p>
              <h1 className="font-display text-3xl font-semibold text-forest">
                Choose paper &amp; visibility
              </h1>
            </div>

            {/* Stationery picker */}
            <div className="flex flex-wrap gap-2">
              {STATIONERY_THEMES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStationery(s.id)}
                  style={{ backgroundColor: s.bg, borderColor: s.id === stationery ? "#384633" : s.border }}
                  className="px-3.5 py-2 min-h-[40px] text-xs font-semibold text-forest border rounded-[3px] cursor-pointer"
                >
                  {s.name}
                </button>
              ))}
            </div>

            {/* Letter preview */}
            <div
              style={{
                backgroundColor: selectedStationery.bg,
                borderColor: selectedStationery.border,
              }}
              className="border p-6 sm:p-8 rounded-[3px] shadow-sm space-y-4 whitespace-pre-wrap"
            >
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-ink-muted font-bold">
                <span>{category.label}</span>
                <span>2027 Time Capsule</span>
              </div>
              {title && <h2 className="font-display text-2xl font-semibold text-forest">{title}</h2>}
              <p className="text-sm sm:text-base leading-relaxed text-forest">
                {compileFullBody() || "(Your letter is empty — go back to add a thought.)"}
              </p>
              {signature && <p className="font-hand text-2xl text-forest pt-2">— {signature}</p>}
            </div>

            {/* Visibility */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-forest">
                Who can read this after reveal?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: "private" as VisibilityMode, label: "Private", desc: "Only you", icon: Lock },
                  { id: "shared" as VisibilityMode, label: "Shared", desc: "Capsule members", icon: Users },
                  { id: "anonymous" as VisibilityMode, label: "Anonymous", desc: "Shared without name", icon: EyeOff },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = visibility === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setVisibility(opt.id)}
                      className={`p-3.5 text-left border rounded-[3px] transition-colors cursor-pointer ${
                        active ? "border-forest bg-sage-soft/60" : "border-forest/20 bg-parchment-light"
                      }`}
                    >
                      <Icon className="w-4 h-4 text-forest mb-1" />
                      <p className="text-sm font-semibold text-forest">{opt.label}</p>
                      <p className="text-xs text-ink-muted">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {categoryId === "predictions" && (
              <label className="flex items-start gap-2.5 text-xs text-ink-muted bg-parchment-light border border-forest/15 p-3.5 rounded-[3px]">
                <input
                  type="checkbox"
                  checked={predictionConsent}
                  onChange={(e) => setPredictionConsent(e.target.checked)}
                  className="mt-0.5 accent-forest w-4 h-4"
                />
                <span>
                  If this prediction names an individual friend, I confirm they’re okay with being mentioned gently.
                </span>
              </label>
            )}

            {submitError && (
              <p className="text-xs text-[#8C2F24] bg-rose-soft/80 border border-rose/40 p-3 rounded-[3px]">
                {submitError}
              </p>
            )}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep("prompts")}
                className="px-4 py-3 min-h-[48px] text-sm font-semibold text-forest border border-forest/25 rounded-[3px] cursor-pointer"
              >
                Edit Note
              </button>
              <button
                type="button"
                onClick={handleSubmitNote}
                className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[50px] bg-forest text-parchment-light text-sm font-semibold rounded-[3px] hover:bg-forest-deep cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Fold &amp; Seal into Jar
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Folding & dropping animation */}
        {step === "sealing" && (
          <div className="py-10 text-center space-y-6">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-hand text-3xl text-forest"
            >
              Folding your note &amp; sealing it with wax…
            </motion.p>
            <TimeCapsuleJar
              notes={[{ id: "s1", category: "resolutions", placement_seed: 123 }]}
              droppingNoteCategory={categoryId}
              size="md"
            />
          </div>
        )}

        {/* STEP 5: Confirmation */}
        {step === "done" && (
          <div className="py-12 text-center space-y-6 bg-parchment-light border border-forest/20 p-8 rounded-[3px]">
            <div className="w-14 h-14 rounded-full bg-sage-soft text-forest inline-flex items-center justify-center mx-auto">
              <Check className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <p className="font-hand text-2xl text-rose">Safely inside the jar</p>
              <h1 className="font-display text-3xl font-semibold text-forest">
                Your note is sealed.
              </h1>
              <p className="text-sm text-ink-muted max-w-sm mx-auto">
                Nobody can read it until your capsule’s reveal date arrives.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                type="button"
                onClick={writeAnother}
                className="px-6 py-3.5 min-h-[48px] bg-forest text-parchment-light text-sm font-semibold rounded-[3px] cursor-pointer"
              >
                Write Another Note
              </button>
              <Link
                href={`/capsules/${params.id}`}
                className="px-6 py-3.5 min-h-[48px] border border-forest/30 text-forest text-sm font-semibold rounded-[3px]"
              >
                Return to Jar
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
