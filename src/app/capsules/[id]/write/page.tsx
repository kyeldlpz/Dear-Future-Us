"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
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
  Save,
  Camera,
  Mic,
  Square,
  Trash2,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { TimeCapsuleJar } from "@/components/TimeCapsuleJar";
import { StickerArt } from "@/components/IllustratedStickers";
import {
  CONTRIBUTION_CATEGORIES,
  STATIONERY_THEMES,
  type ContributionCategoryId,
  type StationeryThemeId,
  type VisibilityMode,
} from "@/lib/constants";

const MAX_AUDIO_SECONDS = 60;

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
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");

  // Optional Photo Polaroid state
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoCaption, setPhotoCaption] = useState("");

  // Optional 60s Voice Note state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioMimeType, setAudioMimeType] = useState("audio/webm");
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState(0);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setIdempotencyKey(`note-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  useEffect(() => {
    return () => {
      if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    };
  }, [audioPreviewUrl]);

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
    setDraftSavedMsg(null);
    setSubmitError(null);
    setMediaError(null);
    setStep("prompts");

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

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMediaError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setMediaError("Please pick a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setMediaError("Please keep Polaroid photos under 10 MB.");
      return;
    }
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const removePhoto = () => {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setPhotoCaption("");
  };

  const startRecording = async () => {
    setMediaError(null);
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMediaError("Voice recording isn’t supported on this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime =
        typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function"
          ? MediaRecorder.isTypeSupported("audio/webm")
            ? "audio/webm"
            : MediaRecorder.isTypeSupported("audio/mp4")
              ? "audio/mp4"
              : MediaRecorder.isTypeSupported("audio/ogg")
                ? "audio/ogg"
                : ""
          : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      const resolvedMime = (recorder.mimeType || preferredMime || "audio/webm").split(";")[0]!;
      const chunks: BlobPart[] = [];
      let elapsed = 0;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: resolvedMime });
        if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
        setAudioBlob(blob);
        setAudioMimeType(resolvedMime);
        setAudioDuration(Math.max(1, elapsed));
        setAudioPreviewUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);

      timerRef.current = window.setInterval(() => {
        elapsed += 1;
        setRecordSeconds(elapsed);
        if (elapsed >= MAX_AUDIO_SECONDS) {
          stopRecording();
        }
      }, 1000);
    } catch {
      setMediaError("Microphone access denied. Allow mic permission to record a voice note.");
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const removeAudio = () => {
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioBlob(null);
    setAudioPreviewUrl(null);
    setAudioDuration(0);
    setRecordSeconds(0);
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
    else setDraftSavedMsg("Could not save draft right now. Please try again.");
  };

  const compileFullBody = () => {
    const promptLines = Object.entries(promptAnswers)
      .filter(([, ans]) => ans.trim().length > 0)
      .map(([q, ans]) => `${q}\n${ans.trim()}`);
    if (body.trim()) promptLines.push(body.trim());
    const text = promptLines.join("\n\n").trim();
    if (!text && (photoFile || audioBlob)) {
      return photoFile ? photoCaption.trim() || "Attached a Polaroid memory." : "Attached a voice note.";
    }
    return text;
  };

  const uploadAttachment = async (
    contributionId: string,
    kind: "image" | "audio",
    blob: Blob,
    mimeType: string,
    caption: string,
    durationSeconds?: number
  ) => {
    const prepRes = await fetch(`/api/capsules/${params.id}/attachments/upload-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contribution_id: contributionId,
        kind,
        mime_type: mimeType,
        size_bytes: blob.size,
      }),
    });
    if (!prepRes.ok) {
      throw new Error(`Could not prepare ${kind} upload.`);
    }
    const prep = await prepRes.json();

    const putRes = await fetch(prep.signed_url, {
      method: "PUT",
      headers: { "Content-Type": mimeType },
      body: blob,
    });
    if (!putRes.ok) {
      throw new Error(`Could not upload ${kind} file.`);
    }

    const regRes = await fetch(`/api/capsules/${params.id}/attachments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contribution_id: contributionId,
        storage_path: prep.storage_path,
        kind,
        mime_type: mimeType,
        size_bytes: blob.size,
        caption,
        duration_seconds: durationSeconds ?? null,
      }),
    });
    if (!regRes.ok) {
      throw new Error(`Could not save ${kind} attachment.`);
    }
  };

  const handleSubmitNote = async () => {
    setSubmitError(null);
    const finalBody = compileFullBody();
    if (!finalBody) {
      setSubmitError("Write at least a few words (or add a Polaroid / voice note) before sealing.");
      return;
    }

    const sealStartedAt = Date.now();
    setStep("sealing");
    setUploadStatus("Opening the jar…");

    const phaseTimer1 = window.setTimeout(() => {
      setUploadStatus((cur) =>
        cur === "Opening the jar…" ? "Dropping your ticket inside…" : cur
      );
    }, 650);
    const phaseTimer2 = window.setTimeout(() => {
      setUploadStatus((cur) =>
        cur === "Dropping your ticket inside…" ? "Closing & sealing the lid…" : cur
      );
    }, 1650);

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
      window.clearTimeout(phaseTimer1);
      window.clearTimeout(phaseTimer2);
      router.push(`/auth?next=${encodeURIComponent(`/capsules/${params.id}/write`)}`);
      return;
    }

    const json = await res.json();
    if (!res.ok) {
      window.clearTimeout(phaseTimer1);
      window.clearTimeout(phaseTimer2);
      setSubmitError(json.error || "Could not seal note.");
      setStep("preview");
      return;
    }

    try {
      const contributionId = json.contribution_id as string;
      if (photoFile) {
        setUploadStatus("Tucking your Polaroid inside…");
        await uploadAttachment(
          contributionId,
          "image",
          photoFile,
          photoFile.type,
          photoCaption.trim()
        );
      }
      if (audioBlob) {
        setUploadStatus("Saving your voice note…");
        await uploadAttachment(
          contributionId,
          "audio",
          audioBlob,
          audioMimeType,
          "",
          audioDuration
        );
      }
    } catch (err) {
      window.clearTimeout(phaseTimer1);
      window.clearTimeout(phaseTimer2);
      setUploadStatus(null);
      setSubmitError(
        err instanceof Error
          ? `Your text note is sealed! Attachment failed: ${err.message}`
          : "Your text note is sealed, but the attachment could not upload."
      );
      setStep("done");
      return;
    }

    // Wait so the full open → ticket drop → lid close animation finishes visibly
    const minDurationMs = prefersReducedMotion ? 200 : 2850;
    const remainingMs = Math.max(0, minDurationMs - (Date.now() - sealStartedAt));
    window.setTimeout(() => {
      window.clearTimeout(phaseTimer1);
      window.clearTimeout(phaseTimer2);
      setUploadStatus(null);
      setStep("done");
    }, remainingMs);
  };

  const writeAnother = () => {
    setTitle("");
    setBody("");
    setPromptAnswers({});
    setSignature("");
    setPredictionConsent(false);
    setDraftSavedMsg(null);
    setSubmitError(null);
    removePhoto();
    removeAudio();
    setIdempotencyKey(`note-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
    setStep("category");
  };

  const currentPrompt = category.prompts[promptIndex];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EBD8] text-[#1F2A44]">
      <SiteHeader minimal />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-8 sm:py-10">
        <div className="mb-6">
          <Link
            href={`/capsules/${params.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] text-[#1F2A44] hover:bg-[#F2D35B] shadow-[2px_2px_0_#1F2A44]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to capsule
          </Link>
        </div>

        {/* STEP 1: Category stickers */}
        {step === "category" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2A44]">
                What do you want to save?
              </h1>
              <p className="text-sm font-medium text-[#1F2A44]/75">
                Pick a sticker to drop a ticket, optional Polaroid photo, or 60-second voice note inside.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CONTRIBUTION_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategory(cat.id)}
                  className="group text-left p-4 bg-[#FFFDF8] border-2 border-[#1F2A44] rounded-[20px] shadow-[4px_4px_0_#1F2A44] hover:-translate-y-0.5 hover:bg-[#CFE8E2] transition-all cursor-pointer flex items-center gap-4"
                >
                  <div className="w-14 h-14 shrink-0 group-hover:scale-105 group-hover:rotate-3 transition-transform">
                    <StickerArt id={cat.id} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-[#1F2A44] leading-tight">
                        {cat.shortLabel}
                      </h2>
                      {cat.defaultVisibility === "private" && (
                        <span className="px-2 py-0.5 rounded-full bg-[#F2D35B] text-[9px] font-extrabold uppercase tracking-[0.06em] border border-[#1F2A44]">
                          Private
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#1F2A44]/80 mt-1 leading-relaxed break-words">
                      {cat.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Prompts + Optional Polaroid & Voice Note */}
        {step === "prompts" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <span className="px-3 py-1 rounded-full bg-[#F2D35B] border-2 border-[#1F2A44] text-[11px] font-extrabold uppercase tracking-[0.08em]">
                {category.shortLabel} · {promptIndex + 1}/{category.prompts.length + 1}
              </span>
              <button
                type="button"
                onClick={saveDraft}
                disabled={savingDraft}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-2 border-[#1F2A44] text-xs font-bold text-[#1F2A44] hover:bg-[#CFE8E2] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {savingDraft ? "Saving…" : "Save draft"}
              </button>
            </div>

            {draftSavedMsg && (
              <p className="text-xs sm:text-sm font-bold text-[#1F2A44] bg-[#CFE8E2] border-2 border-[#1F2A44] px-3.5 py-2 rounded-[12px] break-words leading-snug">
                {draftSavedMsg}
              </p>
            )}

            <div
              style={{ backgroundColor: selectedStationery.bg }}
              className="border-2 border-[#1F2A44] p-6 sm:p-8 rounded-[24px] shadow-[5px_5px_0_#1F2A44] space-y-5 paper-ruled"
            >
              {currentPrompt ? (
                <>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2A44] leading-snug">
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
                    className="w-full bg-transparent text-base text-[#1F2A44] placeholder:text-[#1F2A44]/45 rounded-[12px] p-2 resize-none leading-8"
                  />
                </>
              ) : (
                <>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2A44]">
                    Add a photo, voice note, or final thought
                  </h1>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Optional note title"
                    className="w-full px-3.5 py-2.5 bg-white border-2 border-[#1F2A44]/20 rounded-[12px] font-display text-lg text-[#1F2A44]"
                  />
                  <textarea
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Add a freeform message, inside joke, or closing thought..."
                    className="w-full p-3 bg-white border-2 border-[#1F2A44]/20 rounded-[12px] text-sm text-[#1F2A44] resize-none leading-relaxed"
                  />
                  <input
                    type="text"
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                    placeholder="Sign your name (e.g., Love, 2026 Me)"
                    className="w-full px-3.5 py-2 bg-white border-2 border-[#1F2A44]/20 rounded-[12px] font-hand text-2xl text-[#1F2A44]"
                  />

                  {/* Optional Polaroid + 60s Voice Note controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <label className="flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full bg-[#CFE8E2] border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] cursor-pointer hover:bg-[#85CED1] transition-colors">
                      <Camera className="w-4 h-4" />
                      {photoFile ? "Change Polaroid" : "Add Polaroid Photo"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handlePhotoSelect}
                        className="hidden"
                      />
                    </label>

                    {!isRecording ? (
                      <button
                        type="button"
                        onClick={startRecording}
                        className="flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full bg-[#F08C83] border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] cursor-pointer hover:bg-[#C8322B] hover:text-white transition-colors"
                      >
                        <Mic className="w-4 h-4" />
                        {audioBlob ? "Re-record Voice" : "Record Voice (60s)"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full bg-[#C8322B] text-white border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] cursor-pointer animate-pulse"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                        Stop ({recordSeconds}s / 60s)
                      </button>
                    )}
                  </div>

                  {mediaError && (
                    <p className="text-xs font-semibold text-[#C8322B] bg-[#F9D9D6] border border-[#C8322B]/40 p-3 rounded-[12px]">
                      {mediaError}
                    </p>
                  )}

                  {/* Polaroid Preview */}
                  {photoPreviewUrl && (
                    <div className="mx-auto max-w-[240px] bg-white border-2 border-[#1F2A44] p-3 pb-4 rounded-[6px] shadow-[4px_4px_0_#1F2A44] -rotate-2 space-y-2 relative">
                      <button
                        type="button"
                        onClick={removePhoto}
                        aria-label="Remove photo"
                        className="absolute -top-3 -right-3 w-7 h-7 rounded-full bg-[#C8322B] text-white border-2 border-[#1F2A44] inline-flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <img
                        src={photoPreviewUrl}
                        alt="Polaroid preview"
                        className="w-full h-44 object-cover rounded-[2px] border border-[#1F2A44]/15"
                      />
                      <input
                        type="text"
                        maxLength={200}
                        value={photoCaption}
                        onChange={(e) => setPhotoCaption(e.target.value)}
                        placeholder="Write a Polaroid caption..."
                        className="w-full bg-transparent text-center font-hand text-xl text-[#1F2A44] px-1"
                      />
                    </div>
                  )}

                  {/* Audio Preview */}
                  {audioPreviewUrl && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 bg-white border-2 border-[#1F2A44] rounded-[16px] shadow-[3px_3px_0_#1F2A44]">
                      <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F08C83] border-2 border-[#1F2A44] text-[11px] font-extrabold text-[#1F2A44] tabular-nums-expressive">
                          <Mic className="w-3.5 h-3.5" />
                          {audioDuration}s
                        </span>
                        <button
                          type="button"
                          onClick={removeAudio}
                          aria-label="Remove voice note"
                          className="sm:hidden text-[#C8322B] p-1.5 rounded-full hover:bg-[#F9D9D6] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <audio controls src={audioPreviewUrl} className="w-full sm:flex-1 h-9 min-w-0" />
                      <button
                        type="button"
                        onClick={removeAudio}
                        aria-label="Remove voice note"
                        className="hidden sm:inline-flex text-[#C8322B] p-1.5 rounded-full hover:bg-[#F9D9D6] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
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
                className="inline-flex items-center gap-1.5 px-5 py-3 min-h-[46px] text-xs font-extrabold uppercase tracking-[0.06em] text-[#1F2A44] bg-white border-2 border-[#1F2A44] rounded-full cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <div className="flex items-center gap-2">
                {currentPrompt && (
                  <button
                    type="button"
                    onClick={() => setPromptIndex((i) => i + 1)}
                    className="px-4 py-3 min-h-[46px] text-xs font-bold uppercase tracking-[0.06em] text-[#1F2A44]/70 hover:text-[#1F2A44] cursor-pointer"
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
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] bg-[#1F2A44] text-[#F2D35B] border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] rounded-full shadow-[3px_3px_0_#1F2A44] cursor-pointer"
                >
                  {promptIndex < category.prompts.length ? "Next" : "Preview Ticket"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Preview, Stationery, Visibility */}
        {step === "preview" && (
          <div className="space-y-6">
            <h1 className="font-display text-3xl font-bold text-[#1F2A44]">
              Choose paper &amp; visibility
            </h1>

            <div className="flex flex-wrap gap-2">
              {STATIONERY_THEMES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStationery(s.id)}
                  style={{ backgroundColor: s.bg }}
                  className={`px-3.5 py-2 min-h-[40px] text-xs font-bold text-[#1F2A44] border-2 rounded-full cursor-pointer ${
                    s.id === stationery ? "border-[#1F2A44] shadow-[2px_2px_0_#1F2A44]" : "border-[#1F2A44]/25"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div
              style={{ backgroundColor: selectedStationery.bg }}
              className="border-2 border-[#1F2A44] p-6 sm:p-8 rounded-[24px] shadow-[5px_5px_0_#1F2A44] space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.1em] text-[#1F2A44]/75 font-extrabold border-b border-[#1F2A44]/15 pb-3">
                <span className="break-words">{category.label}</span>
                <span className="shrink-0">Time Capsule</span>
              </div>

              {title && (
                <h2 className="font-display text-2xl font-bold text-[#1F2A44] break-words">
                  {title}
                </h2>
              )}

              <p className="text-sm sm:text-base leading-relaxed text-[#1F2A44] whitespace-pre-wrap break-words">
                {compileFullBody() || "(Your letter is empty — go back to add a thought.)"}
              </p>

              {(photoPreviewUrl || audioPreviewUrl) && (
                <div className="flex flex-col gap-4 pt-2">
                  {photoPreviewUrl && (
                    <div className="w-full max-w-[240px] bg-white border-2 border-[#1F2A44] p-2.5 pb-4 rounded-[6px] shadow-[4px_4px_0_#1F2A44] -rotate-1 self-start">
                      <img
                        src={photoPreviewUrl}
                        alt="Attached Polaroid"
                        className="w-full aspect-[4/3] object-cover rounded-[2px] border border-[#1F2A44]/15"
                      />
                      {photoCaption && (
                        <p className="font-hand text-xl text-center text-[#1F2A44] mt-2 leading-tight break-words">
                          {photoCaption}
                        </p>
                      )}
                    </div>
                  )}

                  {audioPreviewUrl && (
                    <div className="w-full flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 bg-white border-2 border-[#1F2A44] rounded-[16px] shadow-[3px_3px_0_#1F2A44]">
                      <span className="inline-flex items-center self-start sm:self-center gap-1.5 px-3 py-1 rounded-full bg-[#F08C83] border-2 border-[#1F2A44] text-[11px] font-extrabold text-[#1F2A44] shrink-0 tabular-nums-expressive">
                        <Mic className="w-3.5 h-3.5" />
                        Voice note · {audioDuration}s
                      </span>
                      <audio controls src={audioPreviewUrl} className="w-full sm:flex-1 h-9 min-w-0" />
                    </div>
                  )}
                </div>
              )}

              {signature && (
                <p className="font-hand text-2xl sm:text-3xl text-[#1F2A44] pt-3 border-t border-[#1F2A44]/15 break-words">
                  — {signature}
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2A44]">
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
                      className={`p-3.5 text-left border-2 rounded-[16px] transition-all cursor-pointer ${
                        active
                          ? "border-[#1F2A44] bg-[#F2D35B] shadow-[3px_3px_0_#1F2A44]"
                          : "border-[#1F2A44]/20 bg-white"
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#1F2A44] mb-1" />
                      <p className="text-sm font-bold text-[#1F2A44]">{opt.label}</p>
                      <p className="text-xs text-[#1F2A44]/75">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {categoryId === "predictions" && (
              <label className="flex items-start gap-2.5 text-xs text-[#1F2A44]/80 bg-white border-2 border-[#1F2A44]/20 p-3.5 rounded-[14px]">
                <input
                  type="checkbox"
                  checked={predictionConsent}
                  onChange={(e) => setPredictionConsent(e.target.checked)}
                  className="mt-0.5 accent-[#1F2A44] w-4 h-4"
                />
                <span>
                  If this prediction names an individual friend, I confirm they’re okay with being mentioned gently.
                </span>
              </label>
            )}

            {submitError && (
              <p role="alert" className="text-xs sm:text-sm font-semibold text-[#7A1D18] bg-[#FCE7E4] border-2 border-[#C8322B] p-3.5 rounded-[14px] break-words leading-snug">
                {submitError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep("prompts")}
                className="px-5 py-3 min-h-[48px] text-xs font-extrabold uppercase bg-white border-2 border-[#1F2A44] rounded-full cursor-pointer"
              >
                Edit Note
              </button>
              <button
                type="button"
                onClick={handleSubmitNote}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[52px] bg-[#1F2A44] text-[#F2D35B] border-2 border-[#1F2A44] text-xs sm:text-sm font-extrabold uppercase tracking-[0.05em] rounded-full shadow-[4px_4px_0_#C8322B] cursor-pointer flex-1 sm:flex-none"
              >
                Seal into Jar
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Sealing animation */}
        {step === "sealing" && (
          <div className="py-10 text-center space-y-6">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-display text-2xl font-bold text-[#1F2A44]"
            >
              {uploadStatus || "Sealing your ticket inside the jar…"}
            </motion.p>
            <TimeCapsuleJar
              notes={[{ id: "s1", category: categoryId, placement_seed: 123, label: category.shortLabel }]}
              size="md"
              sealSequence
            />
          </div>
        )}

        {/* STEP 5: Done */}
        {step === "done" && (
          <div className="py-12 text-center space-y-6 bg-white border-2 border-[#1F2A44] p-8 rounded-[28px] shadow-[6px_6px_0_#1F2A44]">
            <div className="w-14 h-14 rounded-full bg-[#CFE8E2] border-2 border-[#1F2A44] text-[#1F2A44] inline-flex items-center justify-center mx-auto">
              <Check className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-3xl font-bold text-[#1F2A44]">
                Your ticket is sealed!
              </h1>
              <p className="text-sm text-[#1F2A44]/75 max-w-sm mx-auto">
                Nobody can peek until your capsule’s reveal date arrives.
              </p>
              {submitError && (
                <p role="alert" className="text-xs sm:text-sm font-semibold text-[#7A1D18] bg-[#FCE7E4] border-2 border-[#C8322B] p-3 rounded-[12px] mt-3 break-words leading-snug">
                  {submitError}
                </p>
              )}
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                type="button"
                onClick={writeAnother}
                className="inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] bg-[#F2D35B] text-[#1F2A44] border-2 border-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] rounded-full shadow-[3px_3px_0_#1F2A44] cursor-pointer"
              >
                Write Another Note
              </button>
              <Link
                href={`/capsules/${params.id}`}
                className="inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] bg-white border-2 border-[#1F2A44] text-[#1F2A44] text-xs font-extrabold uppercase tracking-[0.06em] rounded-full"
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
