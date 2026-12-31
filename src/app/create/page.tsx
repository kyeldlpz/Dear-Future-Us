"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  GraduationCap,
  Calendar,
  Users,
  Heart,
  Briefcase,
  PartyPopper,
  Gift,
} from "lucide-react";
import {
  TimeCapsuleJar,
  JAR_PALETTES,
  getJarPalette,
} from "@/components/TimeCapsuleJar";
import {
  OccasionAtmosphere,
  OCCASION_THEMES,
  type OccasionAtmosphereId,
} from "@/components/OccasionAtmosphere";
import {
  CONTRIBUTION_CATEGORIES,
  DEFAULT_TIMEZONE,
  type ContributionCategoryId,
} from "@/lib/constants";
import { formatInTimezone } from "@/lib/utils";

type WizardStep = "who" | "when" | "look";

const OCCASIONS: Array<{
  id: OccasionAtmosphereId;
  label: string;
  defaultFor: string;
  recommendedCategories: ContributionCategoryId[];
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "new-year",
    label: "New Year",
    defaultFor: "Our Barkada",
    recommendedCategories: ["resolutions", "future_self", "delulu", "predictions", "barkada_message"],
    icon: PartyPopper,
  },
  {
    id: "barkada",
    label: "Barkada Circle",
    defaultFor: "The Group Chat",
    recommendedCategories: ["barkada_message", "predictions", "delulu", "photos_memories", "custom"],
    icon: Users,
  },
  {
    id: "graduation",
    label: "Graduation",
    defaultFor: "Class of 2027",
    recommendedCategories: ["career", "future_self", "predictions", "photos_memories", "barkada_message"],
    icon: GraduationCap,
  },
  {
    id: "christmas",
    label: "Christmas",
    defaultFor: "Our Family",
    recommendedCategories: ["barkada_message", "photos_memories", "future_self", "custom"],
    icon: Gift,
  },
  {
    id: "wedding",
    label: "Wedding",
    defaultFor: "The Newlyweds",
    recommendedCategories: ["future_self", "barkada_message", "photos_memories", "custom"],
    icon: Heart,
  },
  {
    id: "future-self",
    label: "Future Self",
    defaultFor: "Future Me",
    recommendedCategories: ["future_self", "resolutions", "career", "financial", "personal_growth"],
    icon: Briefcase,
  },
];

const REVEAL_PRESETS = [
  {
    id: "nye-2027",
    label: "New Year’s Eve 2027",
    sub: "Dec 31, 2027 · 8:00 PM PHT",
    closesAt: "2027-01-31T23:59",
    revealsAt: "2027-12-31T20:00",
  },
  {
    id: "midyear-2027",
    label: "Mid-Year Check-in",
    sub: "Jun 30, 2027 · 8:00 PM PHT",
    closesAt: "2027-01-15T23:59",
    revealsAt: "2027-06-30T20:00",
  },
  {
    id: "jan-2028",
    label: "First Day of 2028",
    sub: "Jan 1, 2028 · 12:00 AM PHT",
    closesAt: "2027-02-14T23:59",
    revealsAt: "2028-01-01T00:00",
  },
];

const PREVIEW_CATEGORIES = [
  "resolutions",
  "future_self",
  "career",
  "financial",
  "delulu",
  "predictions",
  "barkada_message",
  "personal_growth",
  "photos_memories",
  "custom",
] as const;

const PREVIEW_LABELS: Record<string, string> = {
  resolutions: "Resolutions",
  future_self: "Future Self",
  career: "Career Claim",
  financial: "Money Goal",
  delulu: "Delulu Dream",
  predictions: "2027 Bet",
  barkada_message: "For Barkada",
  personal_growth: "Growth",
  photos_memories: "Polaroid",
  custom: "Freeform",
};

// Interleaved rounds so vibrant distinct colors show across every depth layer!
const PREVIEW_NOTES = [0, 1, 2].flatMap((round) =>
  PREVIEW_CATEGORIES.map((category, catIdx) => ({
    id: `p-${round}-${catIdx}`,
    category,
    placement_seed: (round * 10 + catIdx + 1) * 19381,
    label: PREVIEW_LABELS[category] ?? "2027 Note",
  }))
);

export default function CreateCapsulePage() {
  const router = useRouter();
  const [step, setStep] = useState<WizardStep>("who");
  const [occasionId, setOccasionId] = useState<OccasionAtmosphereId>("barkada");
  const [hasPickedOccasion, setHasPickedOccasion] = useState(false);
  const [recipient, setRecipient] = useState("");
  const [title, setTitle] = useState("");
  const [titleTouched, setTitleTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [jarTheme, setJarTheme] = useState("heirloom-apothecary");
  const [showBow, setShowBow] = useState(true);
  const [revealPreset, setRevealPreset] = useState("nye-2027");
  const [closesAt, setClosesAt] = useState("2027-01-31T23:59");
  const [revealsAt, setRevealsAt] = useState("2027-12-31T20:00");
  const [allowedCategories, setAllowedCategories] = useState<ContributionCategoryId[]>([]);
  const [categoriesTouched, setCategoriesTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<{
    capsuleId: string;
    inviteUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const palette = useMemo(() => getJarPalette(jarTheme), [jarTheme]);
  const occasionTheme = OCCASION_THEMES[occasionId] ?? OCCASION_THEMES.barkada;

  const toManilaIso = (localDateTime: string) => {
    if (localDateTime.endsWith("Z") || localDateTime.includes("+")) return localDateTime;
    return `${localDateTime}:00+08:00`;
  };

  const formattedReveal = useMemo(() => {
    try {
      return formatInTimezone(toManilaIso(revealsAt), DEFAULT_TIMEZONE, {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "Dec 31, 2027";
    }
  }, [revealsAt]);

  const buildSuggestedTitle = (whoText: string, occId: OccasionAtmosphereId, revealIso: string) => {
    const occ = OCCASIONS.find((o) => o.id === occId);
    const year = revealIso.slice(0, 4) || "2027";
    const who = whoText.trim() || occ?.defaultFor || "";
    if (!who) return "";
    const possessive = who.endsWith("s") ? `${who}’` : `${who}’s`;
    return `${possessive} ${occ?.label ?? "Time Capsule"} ${year} Jar`;
  };

  const toggleCategory = (id: ContributionCategoryId) => {
    setCategoriesTouched(true);
    setAllowedCategories((prev) => {
      if (prev.includes(id)) {
        return prev.filter((c) => c !== id);
      }
      return [...prev, id];
    });
  };

  const selectOccasion = (id: OccasionAtmosphereId) => {
    const occ = OCCASIONS.find((o) => o.id === id)!;
    setHasPickedOccasion(true);
    setOccasionId(id);
    if (!recipient.trim()) {
      setRecipient(occ.defaultFor);
    }
    if (!titleTouched) {
      setTitle(buildSuggestedTitle(recipient.trim() || occ.defaultFor, id, revealsAt));
    }
    if (!categoriesTouched) {
      setAllowedCategories(occ.recommendedCategories);
    }
  };

  const applyPreset = (presetId: string) => {
    setRevealPreset(presetId);
    const p = REVEAL_PRESETS.find((r) => r.id === presetId);
    if (p) {
      setClosesAt(p.closesAt);
      setRevealsAt(p.revealsAt);
      if (!titleTouched && (hasPickedOccasion || recipient.trim())) {
        setTitle(buildSuggestedTitle(recipient, occasionId, p.revealsAt));
      }
    }
  };

  const handleCreate = async () => {
    setServerError(null);
    if (!title.trim()) {
      setServerError("Please give your jar a name.");
      return;
    }
    if (allowedCategories.length === 0) {
      setServerError("Pick at least one note type for your jar.");
      return;
    }

    setIsSubmitting(true);
    const opensAt = new Date().toISOString();
    const res = await fetch("/api/capsules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
        year: Number(revealsAt.slice(0, 4)) || 2027,
        jar_theme: jarTheme,
        color_theme: palette.name.toLowerCase().replace(/\s+/g, "-"),
        opens_at: opensAt,
        closes_at: toManilaIso(closesAt),
        reveals_at: toManilaIso(revealsAt),
        timezone: DEFAULT_TIMEZONE,
        allowed_categories: allowedCategories,
        membership_mode: "invite_only",
        allow_anonymous_participation: true,
      }),
    });

    if (res.status === 401) {
      router.push("/auth?next=/create");
      return;
    }

    const data = await res.json();
    setIsSubmitting(false);

    if (!res.ok) {
      setServerError(data.error || "Could not create your jar.");
      return;
    }

    setCreatedResult({
      capsuleId: data.capsule.id,
      inviteUrl: data.invite_url,
    });
  };

  if (createdResult) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-4"
        style={{ backgroundColor: palette.stageBg }}
      >
        <div className="w-full max-w-md bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_20px_60px_rgba(42,49,38,0.12)] border-2 border-[#1F2A44] text-center space-y-6">
          <div className="w-14 h-14 rounded-full bg-sage-soft text-forest inline-flex items-center justify-center mx-auto">
            <Check className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-semibold text-forest">
              Your jar is live!
            </h1>
            <p className="text-sm text-ink-muted">
              Share this private link with your group chat so everyone can drop their folded notes inside.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full">
            <input
              readOnly
              value={createdResult.inviteUrl}
              className="flex-1 min-w-0 min-h-[46px] px-3.5 bg-parchment/70 border border-forest/15 rounded-full text-xs font-mono text-forest truncate"
            />
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(createdResult.inviteUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                } catch {
                  setCopied(false);
                }
              }}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-5 min-h-[46px] bg-forest-deep text-white text-xs font-bold rounded-full cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => router.push(`/capsules/${createdResult.capsuleId}`)}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] border border-forest/20 text-forest font-semibold text-sm rounded-full hover:bg-parchment transition-colors cursor-pointer"
          >
            Open my jar
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen relative overflow-hidden transition-all duration-700 flex flex-col"
      style={{ background: occasionTheme.stageBg }}
    >
      <OccasionAtmosphere occasionId={occasionId} />

      {/* Top crisp bar matching Aqua Splash system */}
      <header className="relative z-20 w-full bg-[#1F2A44] text-[#F7EBD8] px-4 sm:px-8 h-14 flex items-center justify-between">
        <Link href="/" className="font-display text-xl font-bold tracking-[-0.04em] text-[#F7EBD8]">
          dear future us
        </Link>
        <Link
          href="/dashboard"
          className="px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1F2A44] bg-[#F2D35B] rounded-full hover:bg-[#85CED1] transition-colors"
        >
          My Jars
        </Link>
      </header>

      {/* Main Split Studio */}
      <main className="relative z-10 flex-1 mx-auto w-full max-w-7xl px-4 sm:px-8 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* LEFT: Full-bleed Live 3D WebGL Jar Stage */}
        <section className="lg:col-span-7 flex flex-col items-center justify-center relative py-2 lg:py-6">
          <div className={occasionTheme.textTone === "light" ? "[&>div>p:last-child]:text-white/90" : ""}>
            <TimeCapsuleJar
              notes={PREVIEW_NOTES}
              jarTheme={jarTheme}
              showBow={showBow}
              size="lg"
              interactive3D
              introSequence
              showCountTag
              label={revealsAt.slice(0, 4) || "2027"}
              tagTitle={title || "Our 2027 Jar"}
              tagSubtitle={recipient ? `For ${recipient}` : undefined}
              tagDate={formattedReveal}
            />
          </div>
        </section>

        {/* RIGHT: Consistent-Height Crisp White Card (zero jumping between Who / When / Look!) */}
        <aside className="lg:col-span-5 w-full">
          <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_20px_50px_rgba(31,42,68,0.16)] border border-[#1F2A44]/15 flex flex-col lg:h-[660px] gap-5">
            {/* Stepper Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  if (step === "look") setStep("when");
                  else if (step === "when") setStep("who");
                  else router.push("/");
                }}
                className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-parchment/70 text-forest hover:bg-parchment transition-colors cursor-pointer shrink-0"
                aria-label="Go back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              {(
                [
                  { id: "who" as WizardStep, label: "Who" },
                  { id: "when" as WizardStep, label: "When" },
                  { id: "look" as WizardStep, label: "Look" },
                ] as const
              ).map((s, idx) => {
                const order = { who: 0, when: 1, look: 2 };
                const active = step === s.id;
                const done = order[step] > idx;

                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-forest-deep text-white shadow-sm"
                        : done
                          ? "bg-sage-soft/90 text-forest"
                          : "bg-parchment/75 text-ink-muted hover:text-forest"
                    }`}
                  >
                    {done ? (
                      <Check className="w-3.5 h-3.5 text-sage" />
                    ) : null}
                    {s.label}
                  </button>
                );
              })}
            </div>

            {/* STEP 1: WHO */}
            {step === "who" && (
              <div className="flex flex-col flex-1 min-h-0 justify-between gap-5">
                <div className="space-y-5 overflow-y-auto pr-1">
                <div className="space-y-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest tracking-tight">
                    Who is this jar for?
                  </h1>
                  <p className="text-sm text-ink-muted">
                    Pick an occasion — you can tweak everything later.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {OCCASIONS.map((occ) => {
                    const Icon = occ.icon;
                    const active = hasPickedOccasion && occasionId === occ.id;
                    return (
                      <button
                        key={occ.id}
                        type="button"
                        onClick={() => selectOccasion(occ.id)}
                        className={`flex flex-col items-start gap-2 p-3.5 rounded-[16px] border text-left transition-all cursor-pointer ${
                          active
                            ? "border-forest-deep bg-forest-deep text-white shadow-sm"
                            : "border-forest/12 bg-parchment/45 text-forest hover:bg-parchment/80"
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${active ? "text-gold" : "text-rose"}`} />
                        <span className="text-xs sm:text-sm font-semibold leading-tight">
                          {occ.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-forest">
                    Who should appear on the tag?
                  </label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRecipient(val);
                      if (!titleTouched && val.trim()) {
                        setTitle(buildSuggestedTitle(val, occasionId, revealsAt));
                      }
                    }}
                    placeholder="e.g., College Barkada"
                    className="w-full min-h-[48px] px-4 rounded-[14px] border-2 border-[#1F2A44]/20 bg-[#FFFDF8] text-sm font-medium text-[#1F2A44] placeholder:text-[#1F2A44]/40 transition-shadow"
                  />
                </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep("when")}
                  className="w-full shrink-0 inline-flex items-center justify-center gap-2 min-h-[52px] bg-forest-deep text-white font-semibold text-sm rounded-full hover:bg-forest transition-colors cursor-pointer"
                >
                  Next: When it opens
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* STEP 2: WHEN */}
            {step === "when" && (
              <div className="flex flex-col flex-1 min-h-0 justify-between gap-5">
                <div className="space-y-4 overflow-y-auto pr-1">
                <div className="space-y-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest tracking-tight">
                    When should it open?
                  </h1>
                  <p className="text-sm text-ink-muted">
                    Notes stay sealed on our server until this moment (Manila time).
                  </p>
                </div>

                <div className="space-y-2">
                  {REVEAL_PRESETS.map((p) => {
                    const active = revealPreset === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => applyPreset(p.id)}
                        className={`w-full flex items-center justify-between p-4 rounded-[16px] border text-left transition-all cursor-pointer ${
                          active
                            ? "border-forest-deep bg-sage-soft/55"
                            : "border-forest/12 bg-parchment/40 hover:bg-parchment/75"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-forest">{p.label}</p>
                          <p className="text-xs text-ink-muted tabular-nums-expressive">{p.sub}</p>
                        </div>
                        <Calendar className={`w-4 h-4 ${active ? "text-forest" : "text-ink-muted/60"}`} />
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setRevealPreset("custom")}
                    className={`w-full flex items-center justify-between p-4 rounded-[16px] border text-left transition-all cursor-pointer ${
                      revealPreset === "custom"
                        ? "border-forest-deep bg-sage-soft/55"
                        : "border-forest/12 bg-parchment/40 hover:bg-parchment/75"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-forest">Custom date &amp; time</p>
                      <p className="text-xs text-ink-muted">Set your own deadline and reveal manually below</p>
                    </div>
                    <Calendar className={`w-4 h-4 ${revealPreset === "custom" ? "text-forest" : "text-ink-muted/60"}`} />
                  </button>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="w-full p-3.5 rounded-[16px] border border-forest/12 bg-parchment/40 space-y-1.5 overflow-hidden">
                    <label
                      htmlFor="closes-at-input"
                      className="block text-[11px] font-bold text-ink-muted uppercase tracking-[0.06em]"
                    >
                      Close notes
                    </label>
                    <input
                      id="closes-at-input"
                      type="datetime-local"
                      value={closesAt}
                      onChange={(e) => {
                        setRevealPreset("custom");
                        setClosesAt(e.target.value);
                      }}
                      className="block w-full max-w-full min-w-0 box-border min-h-[44px] px-3 py-2 rounded-[12px] border border-forest/15 bg-white text-xs sm:text-sm text-forest text-left appearance-none"
                    />
                  </div>
                  <div className="w-full p-3.5 rounded-[16px] border border-forest/12 bg-parchment/40 space-y-1.5 overflow-hidden">
                    <label
                      htmlFor="reveals-at-input"
                      className="block text-[11px] font-bold text-ink-muted uppercase tracking-[0.06em]"
                    >
                      Reveal date &amp; time
                    </label>
                    <input
                      id="reveals-at-input"
                      type="datetime-local"
                      value={revealsAt}
                      onChange={(e) => {
                        setRevealPreset("custom");
                        setRevealsAt(e.target.value);
                        if (!titleTouched && (hasPickedOccasion || recipient.trim())) {
                          setTitle(buildSuggestedTitle(recipient, occasionId, e.target.value));
                        }
                      }}
                      className="block w-full max-w-full min-w-0 box-border min-h-[44px] px-3 py-2 rounded-[12px] border border-forest/15 bg-white text-xs sm:text-sm text-forest text-left appearance-none"
                    />
                  </div>
                </div>
                {dateError && (
                  <p className="text-xs font-semibold text-[#8C2F24] bg-rose-soft/80 border border-rose/40 p-3 rounded-[12px]">
                    {dateError}
                  </p>
                )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const closeMs = new Date(toManilaIso(closesAt)).getTime();
                    const revealMs = new Date(toManilaIso(revealsAt)).getTime();
                    if (!closesAt || !revealsAt || Number.isNaN(closeMs) || Number.isNaN(revealMs)) {
                      setDateError("Please enter valid close and reveal dates.");
                      return;
                    }
                    if (revealMs < closeMs) {
                      setDateError("Reveal date must be on or after the close date.");
                      return;
                    }
                    setDateError(null);
                    setStep("look");
                  }}
                  className="w-full shrink-0 inline-flex items-center justify-center gap-2 min-h-[52px] bg-forest-deep text-white font-semibold text-sm rounded-full hover:bg-forest transition-colors cursor-pointer"
                >
                  Next: Make it theirs
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* STEP 3: LOOK */}
            {step === "look" && (
              <div className="flex flex-col flex-1 min-h-0 justify-between gap-4">
                <div className="space-y-4 overflow-y-auto pr-1">
                <div className="space-y-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest tracking-tight">
                    Make it theirs
                  </h1>
                  <p className="text-sm text-ink-muted">
                    Watch the live 3D jar update as you customize it.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-forest">Name your Jar</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitleTouched(true);
                      setTitle(e.target.value);
                    }}
                    placeholder="e.g., Barkada’s 2027 Jar"
                    className="w-full min-h-[46px] px-4 rounded-[14px] border-2 border-[#1F2A44]/20 bg-[#FFFDF8] text-sm font-medium text-[#1F2A44] placeholder:text-[#1F2A44]/40 transition-shadow"
                  />
                  {!titleTouched && title && (
                    <p className="text-[11px] font-medium text-ink-muted">
                      Suggested from your Who &amp; When choices — feel free to rename it.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-forest">
                    A few words <span className="font-normal text-ink-muted">(optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Shown under the Jar’s name to everyone you invite."
                    className="w-full p-3.5 rounded-[14px] border-2 border-[#1F2A44]/20 bg-[#FFFDF8] text-sm font-medium text-[#1F2A44] placeholder:text-[#1F2A44]/40 resize-none transition-shadow"
                  />
                </div>

                {/* Glass Color Swatches */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-forest">Glass tint</label>
                    <label className="inline-flex items-center gap-2 text-xs text-ink-muted cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showBow}
                        onChange={(e) => setShowBow(e.target.checked)}
                        className="accent-forest"
                      />
                      Ribbon bow
                    </label>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {JAR_PALETTES.map((p) => {
                      const active = jarTheme === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setJarTheme(p.id)}
                          className={`flex flex-col items-center gap-1.5 p-2 rounded-[14px] border transition-all cursor-pointer ${
                            active ? "border-forest-deep bg-parchment/70" : "border-forest/10 hover:border-forest/30"
                          }`}
                        >
                          <span
                            className="w-8 h-8 rounded-full border-2 border-[#0E0E0E]"
                            style={{ background: `radial-gradient(circle at 35% 30%, ${p.glassStart}, ${p.glassEnd})` }}
                          />
                          <span className="text-[10px] font-semibold text-forest truncate w-full text-center">
                            {p.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Compact Category Chips */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-forest">
                      Note types ({allowedCategories.length})
                    </label>
                    {!categoriesTouched && allowedCategories.length > 0 && (
                      <span className="text-[10px] font-semibold text-ink-muted">
                        Suggested from Who
                      </span>
                    )}
                    {allowedCategories.length === 0 && (
                      <span className="text-[10px] font-semibold text-[#C8322B]">
                        Pick at least one
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CONTRIBUTION_CATEGORIES.map((cat) => {
                      const active = allowedCategories.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategory(cat.id)}
                          className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                            active
                              ? "border-forest-deep bg-forest-deep text-white"
                              : "border-forest/15 bg-parchment/40 text-ink-muted hover:text-forest"
                          }`}
                        >
                          {cat.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {serverError && (
                  <p className="text-xs text-[#8C2F24] bg-rose-soft/80 border border-rose/40 p-3 rounded-[12px]">
                    {serverError}
                  </p>
                )}
                </div>

                <button
                  type="button"
                  onClick={handleCreate}
                  disabled={isSubmitting}
                  className="w-full shrink-0 inline-flex items-center justify-center gap-2 min-h-[54px] bg-forest-deep text-white font-semibold text-sm rounded-full hover:bg-forest transition-all shadow-md cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? "Creating your jar…" : "Create Jar & Get Invite Link"}
                </button>
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
