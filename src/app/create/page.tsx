"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, Copy, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { TimeCapsuleJar } from "@/components/TimeCapsuleJar";
import {
  CONTRIBUTION_CATEGORIES,
  DEFAULT_TIMEZONE,
  JAR_THEMES,
  type ContributionCategoryId,
  type JarThemeId,
} from "@/lib/constants";
import { createCapsuleSchema } from "@/lib/validation";
import type { z } from "zod";

type FormValues = z.input<typeof createCapsuleSchema>;

const PREVIEW_NOTES = [
  { id: "p1", category: "resolutions", placement_seed: 1201 },
  { id: "p2", category: "delulu", placement_seed: 2202 },
  { id: "p3", category: "future_self", placement_seed: 3203 },
  { id: "p4", category: "barkada_message", placement_seed: 4204 },
];

export default function CreateCapsulePage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<{
    capsuleId: string;
    inviteUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const defaultOpens = new Date().toISOString().slice(0, 16);
  const defaultCloses = "2027-01-31T23:59";
  const defaultReveals = "2027-12-31T20:00";

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(createCapsuleSchema),
    defaultValues: {
      title: "",
      description: "",
      year: 2027,
      jar_theme: "heirloom-apothecary",
      color_theme: "sage-parchment",
      opens_at: defaultOpens,
      closes_at: defaultCloses,
      reveals_at: defaultReveals,
      timezone: DEFAULT_TIMEZONE,
      allowed_categories: CONTRIBUTION_CATEGORIES.map((c) => c.id),
      membership_mode: "invite_only",
      allow_anonymous_participation: true,
    },
  });

  const selectedJar = watch("jar_theme") as JarThemeId;
  const selectedYear = watch("year");
  const selectedCats = (watch("allowed_categories") ?? []) as ContributionCategoryId[];

  const toggleCategory = (id: ContributionCategoryId) => {
    if (selectedCats.includes(id)) {
      if (selectedCats.length === 1) return;
      setValue("allowed_categories", selectedCats.filter((c) => c !== id));
    } else {
      setValue("allowed_categories", [...selectedCats, id]);
    }
  };

  const toManilaIso = (localDateTime: string) => {
    if (localDateTime.endsWith("Z") || localDateTime.includes("+")) return localDateTime;
    return `${localDateTime}:00+08:00`;
  };

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    const payload = {
      ...values,
      opens_at: toManilaIso(values.opens_at),
      closes_at: toManilaIso(values.closes_at),
      reveals_at: toManilaIso(values.reveals_at),
    };

    const res = await fetch("/api/capsules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.status === 401) {
      router.push("/auth?next=/create");
      return;
    }

    const data = await res.json();
    if (!res.ok) {
      setServerError(data.error || "Could not create capsule.");
      return;
    }

    setCreatedResult({
      capsuleId: data.capsule.id,
      inviteUrl: data.invite_url,
    });
  };

  const copyLink = async () => {
    if (!createdResult) return;
    await navigator.clipboard.writeText(createdResult.inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (createdResult) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1 mx-auto max-w-xl w-full px-4 py-12 sm:py-20">
          <div className="bg-parchment-light border border-forest/20 p-7 sm:p-10 rounded-[3px] text-center space-y-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sage-soft text-forest mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <p className="font-hand text-2xl text-rose">It’s official!</p>
              <h1 className="font-display text-3xl font-semibold text-forest">
                Your 2027 jar is ready
              </h1>
              <p className="text-sm text-ink-muted">
                Copy this private link and drop it in your barkada’s group chat. You can revoke
                or regenerate it anytime inside the capsule.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={createdResult.inviteUrl}
                className="flex-1 min-h-[46px] px-3.5 bg-parchment border border-forest/25 rounded-[3px] text-xs font-mono text-forest"
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center justify-center gap-2 px-4 min-h-[46px] bg-forest text-parchment-light text-xs font-bold uppercase tracking-[0.08em] rounded-[3px] cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <button
              type="button"
              onClick={() => router.push(`/capsules/${createdResult.capsuleId}`)}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] border border-forest text-forest font-semibold text-sm rounded-[3px] hover:bg-forest hover:text-parchment-light transition-colors cursor-pointer"
            >
              Step into our capsule
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-7 space-y-8">
            <div className="space-y-2 border-b border-forest/15 pb-5">
              <p className="font-hand text-2xl text-sage">New heirloom</p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest">
                Create a Time Capsule
              </h1>
              <p className="text-sm text-ink-muted">
                Default reveal is December 31, 2027 at 8:00 PM Manila time (Asia/Manila).
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.08em] text-forest mb-1.5">
                  Capsule name
                </label>
                <input
                  {...register("title")}
                  placeholder="e.g., College Barkada 2027"
                  className="w-full min-h-[48px] px-4 bg-parchment-light border border-forest/25 rounded-[3px] text-base text-forest focus:border-forest outline-none"
                />
                {errors.title && (
                  <p className="text-xs text-[#8C2F24] mt-1">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.08em] text-forest mb-1.5">
                  Introductory note for friends
                </label>
                <textarea
                  {...register("description")}
                  rows={3}
                  placeholder="Drop your goals, chika predictions, and honest notes for our future selves..."
                  className="w-full p-4 bg-parchment-light border border-forest/25 rounded-[3px] text-sm text-forest focus:border-forest outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-[0.08em] text-forest mb-1.5">
                    Year
                  </label>
                  <input
                    type="number"
                    {...register("year")}
                    className="w-full min-h-[48px] px-4 bg-parchment-light border border-forest/25 rounded-[3px] text-sm tabular-nums-expressive text-forest"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-[0.08em] text-forest mb-1.5">
                    Timezone
                  </label>
                  <input
                    {...register("timezone")}
                    className="w-full min-h-[48px] px-4 bg-parchment-light border border-forest/25 rounded-[3px] text-sm text-forest"
                  />
                </div>
              </div>
            </div>

            {/* Jar appearance */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-[0.08em] text-forest">
                Choose your jar style
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {JAR_THEMES.map((t) => {
                  const active = selectedJar === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setValue("jar_theme", t.id)}
                      className={`p-4 text-left border rounded-[3px] transition-all cursor-pointer ${
                        active
                          ? "border-forest bg-sage-soft/55"
                          : "border-forest/20 bg-parchment-light hover:border-forest/50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-4 h-4 rounded-full border border-forest/20 shrink-0"
                          style={{ backgroundColor: t.lidColor }}
                        />
                        <span className="font-semibold text-sm text-forest">{t.name}</span>
                      </div>
                      <p className="text-xs text-ink-muted mt-1">{t.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Schedule */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.08em] text-forest mb-1.5">
                  Opens for notes
                </label>
                <input
                  type="datetime-local"
                  {...register("opens_at")}
                  className="w-full min-h-[46px] px-3 bg-parchment-light border border-forest/25 rounded-[3px] text-xs text-forest"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.08em] text-forest mb-1.5">
                  Submission deadline
                </label>
                <input
                  type="datetime-local"
                  {...register("closes_at")}
                  className="w-full min-h-[46px] px-3 bg-parchment-light border border-forest/25 rounded-[3px] text-xs text-forest"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.08em] text-forest mb-1.5">
                  Reveal date
                </label>
                <input
                  type="datetime-local"
                  {...register("reveals_at")}
                  className="w-full min-h-[46px] px-3 bg-parchment-light border border-forest/25 rounded-[3px] text-xs text-forest"
                />
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-[0.08em] text-forest">
                Allowed note categories ({selectedCats.length} selected)
              </label>
              <div className="flex flex-wrap gap-2">
                {CONTRIBUTION_CATEGORIES.map((cat) => {
                  const active = selectedCats.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`px-3 py-2 min-h-[40px] text-xs font-semibold border rounded-[3px] transition-colors cursor-pointer ${
                        active
                          ? "border-forest bg-forest text-parchment-light"
                          : "border-forest/25 bg-parchment-light text-forest hover:border-forest"
                      }`}
                    >
                      {cat.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {serverError && (
              <p className="p-3.5 text-xs text-[#8C2F24] bg-rose-soft/80 border border-rose/40 rounded-[3px]">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 min-h-[52px] bg-forest text-parchment-light font-semibold text-sm rounded-[3px] hover:bg-forest-deep transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? "Creating capsule…" : "Create Capsule & Generate Invite"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Live preview */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-parchment-deep/55 border border-forest/15 p-6 sm:p-8 rounded-[3px] text-center space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
              Live Jar Preview
            </p>
            <TimeCapsuleJar
              notes={PREVIEW_NOTES}
              jarTheme={selectedJar}
              size="md"
              label={String(selectedYear || 2027)}
            />
            <p className="font-hand text-xl text-forest">
              Sealed notes will settle gently inside.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
