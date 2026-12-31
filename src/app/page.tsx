"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import {
  TimeCapsuleJar,
  JAR_PALETTES,
  getJarPalette,
  type JarNoteItem,
} from "@/components/TimeCapsuleJar";
import { StickerArt, STICKER_PACK } from "@/components/IllustratedStickers";
import type { ContributionCategoryId } from "@/lib/constants";

const NOTE_CATEGORY_LIST = [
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

const NOTE_LABEL_MAP: Record<string, string> = {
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

// Interleaved rounds so EVERY front-layer Z-plane mixes vibrant distinct colors!
const INITIAL_DEMO_NOTES: JarNoteItem[] = [0, 1, 2].flatMap((round) =>
  NOTE_CATEGORY_LIST.map((category, catIdx) => ({
    id: `d-${round}-${catIdx}`,
    category,
    placement_seed: (round * 10 + catIdx + 1) * 19381,
    label: NOTE_LABEL_MAP[category] ?? "2027 Note",
  }))
);

export default function HomePage() {
  const [heroTheme, setHeroTheme] = useState("heirloom-apothecary");
  const [notes, setNotes] = useState<JarNoteItem[]>(INITIAL_DEMO_NOTES);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [activePulse, setActivePulse] = useState<{ id: ContributionCategoryId; key: number } | null>(null);
  const jarStageRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const dropTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const palette = getJarPalette(heroTheme);

  const handleDropSticker = (
    category: ContributionCategoryId,
    label: string,
    scrollToJar = false
  ) => {
    setActivePulse({ id: category, key: Date.now() });
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => setActivePulse(null), 650);

    const appendNote = () => {
      setNotes((prev) => [
        ...prev,
        {
          id: `demo-${Date.now()}-${prev.length}`,
          category,
          placement_seed: (prev.length + 1) * 19381 + 77,
          label,
        },
      ]);
      setJustAdded(label);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setJustAdded(null), 2200);
    };

    const el = jarStageRef.current;
    const isOffscreen =
      el != null &&
      (() => {
        const rect = el.getBoundingClientRect();
        return rect.top < 40 || rect.bottom > window.innerHeight - 24;
      })();

    if (scrollToJar && el && isOffscreen) {
      el.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      });
      if (dropTimerRef.current) window.clearTimeout(dropTimerRef.current);
      // Drop right as the scroll lands on the jar so the user watches it enter!
      dropTimerRef.current = window.setTimeout(
        appendNote,
        prefersReducedMotion ? 50 : 380
      );
      return;
    }

    appendNote();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EBD8] text-[#1F2A44]">
      <SiteHeader />

      <main className="flex-1 px-3 sm:px-6 lg:px-8 pt-5 pb-16 space-y-6 max-w-[1440px] mx-auto w-full">
        {/* SIDE-BY-SIDE ABOVE-THE-FOLD: Hero + 3D Jar (Left) & Sticker Picker (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT: Framed Aqua Hero Card with 3D Jar */}
          <section
            className="lg:col-span-8 xl:col-span-9 rounded-[28px] border-2 border-[#1F2A44] p-6 sm:p-9 lg:p-10 transition-colors duration-500 overflow-hidden flex flex-col justify-center"
            style={{ backgroundColor: palette.stageBg === "#F7EBD8" ? "#85CED1" : "#CFE8E2" }}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-6 space-y-5 text-center md:text-left flex flex-col items-center md:items-start">
                {/* Floating spring-animated sticker accent cluster */}
                <div className="flex items-end justify-center md:justify-start gap-2 sm:gap-2.5 flex-wrap">
                  {[
                    { id: "resolutions" as ContributionCategoryId, label: "Resolutions", cls: "w-14 h-14 sm:w-16 sm:h-16 -rotate-6", delay: 0.05 },
                    { id: "future_self" as ContributionCategoryId, label: "Future Self", cls: "w-11 h-11 sm:w-12 sm:h-12 rotate-6 mb-1", delay: 0.14 },
                    { id: "delulu" as ContributionCategoryId, label: "Delulu", cls: "w-16 h-16 sm:w-20 sm:h-20 rotate-3", delay: 0.22 },
                    { id: "predictions" as ContributionCategoryId, label: "Predictions", cls: "w-12 h-12 sm:w-14 sm:h-14 -rotate-12 mb-1", delay: 0.3 },
                  ].map((s) => {
                    const isHeroPulsing = activePulse?.id === s.id;
                    return (
                      <motion.button
                        key={s.id}
                        type="button"
                        onClick={() => handleDropSticker(s.id, s.label)}
                        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.4, y: -28, rotate: -18 }}
                        animate={
                          prefersReducedMotion
                            ? { opacity: 1, scale: isHeroPulsing ? 1.2 : 1 }
                            : isHeroPulsing
                              ? { opacity: 1, scale: [1, 1.38, 0.96, 1.1, 1], y: [0, -14, 0], rotate: [0, -10, 8, 0] }
                              : { opacity: 1, scale: 1, y: [0, -6, 0], rotate: 0 }
                        }
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.12 }
                            : isHeroPulsing
                              ? { duration: 0.48, ease: [0.16, 1, 0.3, 1] }
                              : {
                                  opacity: { duration: 0.35, delay: s.delay },
                                  scale: { type: "spring", stiffness: 260, damping: 14, delay: s.delay },
                                  y: { repeat: Infinity, duration: 3.4 + s.delay * 2, ease: "easeInOut", delay: s.delay + 0.4 },
                                }
                        }
                        whileHover={prefersReducedMotion ? undefined : { scale: 1.22, rotate: 6 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 1.28, y: -8, rotate: -4 }}
                        className={`${s.cls} relative cursor-pointer touch-manipulation`}
                        aria-label={`Drop ${s.label} ticket`}
                      >
                        <AnimatePresence>
                          {isHeroPulsing && (
                            <motion.span
                              key={activePulse.key}
                              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 2, scale: 0.6 }}
                              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: [0, 1, 1, 0], y: -24, scale: [0.6, 1.2, 1] }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.55 }}
                              className="pointer-events-none absolute -top-2 -right-1 z-20 px-1.5 py-0.5 rounded-full bg-[#C8322B] text-[#F7EBD8] border border-[#1F2A44] text-[10px] font-extrabold leading-none shadow-sm"
                            >
                              +1
                            </motion.span>
                          )}
                        </AnimatePresence>
                        <StickerArt id={s.id} />
                      </motion.button>
                    );
                  })}
                </div>

                <h1
                  className="font-display text-[clamp(2.5rem,5.2vw,4.3rem)] font-bold leading-[0.98] tracking-[-0.035em] text-[#1F2A44]"
                  style={{
                    textShadow: "0 3px 0 rgba(255,255,255,0.7)",
                  }}
                >
                  Seal it for
                  <br />
                  tomorrow.
                </h1>

                <p className="text-sm sm:text-[15px] font-medium leading-relaxed text-[#1F2A44] max-w-[38ch]">
                  A little piece of today, saved for tomorrow. Collect your barkada’s memories inside one real 3D glass jar.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-2.5 pt-1 w-full sm:w-auto">
                  <Link
                    href="/create"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-full bg-[#1F2A44] text-[#F7EBD8] border-2 border-[#1F2A44] text-sm font-extrabold hover:bg-[#C8322B] transition-colors shadow-sm"
                  >
                    Create a Jar
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/join"
                    className="inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] rounded-full bg-white text-[#1F2A44] border-2 border-[#1F2A44] text-sm font-bold hover:bg-[#F2D35B] transition-colors"
                  >
                    Join with Invite
                  </Link>
                </div>
              </div>

              <div ref={jarStageRef} className="md:col-span-6 flex flex-col items-center relative scroll-mt-24">
                <AnimatePresence>
                  {justAdded && (
                    <motion.div
                      key={justAdded}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -14, scale: 0.85 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 320, damping: 20 }}
                      className="absolute -top-2 z-20 pointer-events-none px-3.5 py-1.5 rounded-full bg-[#F2D35B] border-2 border-[#1F2A44] ring-[3px] ring-white shadow-[3px_3px_0_#1F2A44] text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#1F2A44] whitespace-nowrap"
                    >
                      Dropped: {justAdded}
                    </motion.div>
                  )}
                </AnimatePresence>

                <TimeCapsuleJar
                  notes={notes}
                  jarTheme={heroTheme}
                  size="md"
                  interactive3D
                  introSequence
                  showCountTag={false}
                  label="2027"
                />

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 bg-white border-2 border-[#1F2A44] px-3.5 py-2 rounded-full shadow-[3px_3px_0_#1F2A44]">
                  {JAR_PALETTES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setHeroTheme(p.id)}
                      aria-label={`Select ${p.name}`}
                      className={`w-6 h-6 rounded-full border-2 border-[#1F2A44] transition-transform cursor-pointer ${
                        heroTheme === p.id ? "scale-115 ring-2 ring-[#F2D35B]" : "opacity-80 hover:opacity-100"
                      }`}
                      style={{
                        background: `radial-gradient(circle at 35% 30%, ${p.glassStart}, ${p.glassEnd})`,
                      }}
                    />
                  ))}
                  <span className="pl-2 border-l-2 border-[#1F2A44]/15 text-[11px] font-extrabold uppercase tracking-[0.06em] tabular-nums-expressive whitespace-nowrap">
                    {justAdded ? `+ ${justAdded}!` : `${notes.length} notes · spin`}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT: Compact Pool Noodle Yellow Sticker Picker (always visible next to jar!) */}
          <aside
            id="stickers"
            className="lg:col-span-4 xl:col-span-3 rounded-[28px] border-2 border-[#1F2A44] bg-[#F2D35B] p-4 sm:p-5 flex flex-col justify-between gap-3"
          >
            <div>
              <h2 className="font-display text-xl xl:text-2xl font-bold tracking-[-0.02em] leading-tight text-[#1F2A44]">
                Tap to drop in jar
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-2 gap-2 flex-1">
              {STICKER_PACK.map((item) => {
                const isPulsing = activePulse?.id === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => handleDropSticker(item.id, item.label, true)}
                    whileHover={prefersReducedMotion ? undefined : { y: -3, rotate: 1.5 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.9, rotate: -3 }}
                    animate={
                      isPulsing && !prefersReducedMotion
                        ? { scale: [1, 1.08, 0.97, 1], backgroundColor: ["#FFFDF8", "#CFE8E2", "#FFFDF8"] }
                        : { scale: 1, backgroundColor: "#FFFDF8" }
                    }
                    transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                    className="group relative border-2 border-[#1F2A44] rounded-[14px] px-2 py-2.5 flex flex-col items-center justify-center gap-1 hover:shadow-[3px_3px_0_#1F2A44] active:shadow-none transition-shadow cursor-pointer overflow-visible"
                  >
                    <AnimatePresence>
                      {isPulsing && (
                        <motion.span
                          key={activePulse.key}
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4, scale: 0.6 }}
                          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: [0, 1, 1, 0], y: -26, scale: [0.6, 1.15, 1] }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.58, ease: "easeOut" }}
                          className="pointer-events-none absolute -top-2 right-1.5 z-20 px-1.5 py-0.5 rounded-full bg-[#C8322B] text-[#F7EBD8] border border-[#1F2A44] text-[10px] font-extrabold leading-none shadow-sm"
                        >
                          +1
                        </motion.span>
                      )}
                    </AnimatePresence>

                    <motion.div
                      key={isPulsing ? `icon-${activePulse.key}` : `icon-${item.id}`}
                      animate={
                        isPulsing && !prefersReducedMotion
                          ? { scale: [1, 1.32, 0.94, 1], y: [0, -8, 0], rotate: [0, -10, 8, 0] }
                          : { scale: 1, y: 0, rotate: 0 }
                      }
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="w-10 h-10 xl:w-11 xl:h-11 group-hover:scale-110 group-hover:rotate-3 transition-transform"
                    >
                      <StickerArt id={item.id} />
                    </motion.div>
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.04em] text-[#1F2A44] leading-none">
                      {item.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </aside>
        </div>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">
          {[
            { num: "01", label: "WHO", title: "Pick your people", desc: "Choose an occasion — New Year, Barkada, Future Self, Graduation, or Christmas — and name the tag.", bg: "#CFE8E2", text: "#1F2A44", stickerBg: "#F08C83", stickerInk: "#1F2A44", rotate: "-rotate-6" },
            { num: "02", label: "WHEN", title: "Set your unlock date", desc: "Pick a preset or enter any custom close and reveal date/time manually in Manila time.", bg: "#FFFDF8", text: "#1F2A44", stickerBg: "#F2D35B", stickerInk: "#1F2A44", rotate: "rotate-3" },
            { num: "03", label: "LOOK", title: "Customize your 3D jar", desc: "Spin the glass jar in 360°, choose your glass tint, toggle the bow, and share your invite link.", bg: "#2A7F9E", text: "#F7EBD8", stickerBg: "#C8322B", stickerInk: "#F7EBD8", rotate: "-rotate-3" },
          ].map((item) => (
            <div
              key={item.label}
              style={{ backgroundColor: item.bg, color: item.text }}
              className="relative border-2 border-[#1F2A44] rounded-[24px] p-7 pt-9 shadow-[5px_5px_0_#1F2A44] space-y-2.5"
            >
              <span
                style={{ backgroundColor: item.stickerBg, color: item.stickerInk }}
                className={`absolute -top-4 right-5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-[#1F2A44] ring-[4px] ring-white shadow-[0_6px_14px_rgba(31,42,68,0.18)] text-xs font-extrabold uppercase tracking-[0.08em] ${item.rotate}`}
              >
                <span className="opacity-70">{item.num}</span>
                <span>{item.label}</span>
              </span>
              <h3 className="font-display text-2xl font-bold tracking-tight">{item.title}</h3>
              <p className="text-sm font-medium leading-relaxed opacity-90">{item.desc}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="bg-[#1F2A44] text-[#F7EBD8]/80 py-8 text-center text-xs font-bold uppercase tracking-[0.1em]">
        Dear Future Us
      </footer>
    </div>
  );
}
