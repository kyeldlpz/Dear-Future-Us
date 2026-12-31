"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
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

const INITIAL_DEMO_NOTES: JarNoteItem[] = [
  { id: "d1", category: "resolutions", placement_seed: 10123, label: "Resolutions" },
  { id: "d2", category: "future_self", placement_seed: 20481, label: "Future Self" },
  { id: "d3", category: "career", placement_seed: 33912, label: "Career Claim" },
  { id: "d4", category: "delulu", placement_seed: 44107, label: "Delulu Dream" },
  { id: "d5", category: "predictions", placement_seed: 51209, label: "2027 Bet" },
  { id: "d6", category: "barkada_message", placement_seed: 67813, label: "For Barkada" },
];

export default function HomePage() {
  const [heroTheme, setHeroTheme] = useState("heirloom-apothecary");
  const [notes, setNotes] = useState<JarNoteItem[]>(INITIAL_DEMO_NOTES);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const palette = getJarPalette(heroTheme);

  const handleDropSticker = (category: ContributionCategoryId, label: string) => {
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
    window.setTimeout(() => setJustAdded(null), 1500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EBD8] text-[#1F2A44]">
      <SiteHeader />

      <main className="flex-1 px-3 sm:px-6 lg:px-8 pt-5 pb-16 space-y-6 max-w-7xl mx-auto w-full">
        {/* FRAMED STICKER-CLUB HERO CARD (Zero overlap! Clean varied-size vinyl stickers!) */}
        <section
          className="rounded-[28px] border-2 border-[#1F2A44] p-6 sm:p-10 lg:p-12 transition-colors duration-500 overflow-hidden"
          style={{ backgroundColor: palette.stageBg === "#F7EBD8" ? "#85CED1" : "#CFE8E2" }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* LEFT: Clean sticker row ABOVE bold white-outlined headline */}
            <div className="lg:col-span-6 space-y-6 text-left">
              {/* Planetoño-inspired playful pop-in & gentle float sticker cluster */}
              <div className="flex items-end gap-2 sm:gap-3 flex-wrap">
                {[
                  { id: "resolutions" as ContributionCategoryId, label: "Resolutions", cls: "w-16 h-16 sm:w-20 sm:h-20 -rotate-6", delay: 0.05 },
                  { id: "future_self" as ContributionCategoryId, label: "Future Self", cls: "w-12 h-12 sm:w-14 sm:h-14 rotate-6 mb-1", delay: 0.14 },
                  { id: "delulu" as ContributionCategoryId, label: "Delulu", cls: "w-20 h-20 sm:w-24 sm:h-24 rotate-3", delay: 0.22 },
                  { id: "predictions" as ContributionCategoryId, label: "Predictions", cls: "w-14 h-14 sm:w-16 sm:h-16 -rotate-12 mb-2", delay: 0.3 },
                ].map((s) => (
                  <motion.button
                    key={s.id}
                    type="button"
                    onClick={() => handleDropSticker(s.id, s.label)}
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.4, y: -32, rotate: -18 }}
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1, scale: 1 }
                        : { opacity: 1, scale: 1, y: [0, -7, 0], rotate: 0 }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.1 }
                        : {
                            opacity: { duration: 0.35, delay: s.delay },
                            scale: { type: "spring", stiffness: 260, damping: 14, delay: s.delay },
                            y: { repeat: Infinity, duration: 3.4 + s.delay * 2, ease: "easeInOut", delay: s.delay + 0.4 },
                          }
                    }
                    whileHover={{ scale: 1.16, rotate: 6 }}
                    whileTap={{ scale: 0.92 }}
                    className={`${s.cls} cursor-pointer`}
                    aria-label={`Drop ${s.label} ticket`}
                  >
                    <StickerArt id={s.id} />
                  </motion.button>
                ))}
              </div>

              {/* Bold white-outlined die-cut headline matching reference sticker club vibe */}
              <h1
                className="font-display text-[clamp(2.8rem,6.5vw,4.9rem)] font-bold leading-[0.96] tracking-[-0.04em] text-[#1F2A44]"
                style={{
                  paintOrder: "stroke fill",
                  WebkitTextStroke: "10px #FFFFFF",
                  filter: "drop-shadow(0 6px 0 rgba(31,42,68,0.12))",
                }}
              >
                Seal it for
                <br />
                tomorrow.
              </h1>

              <p className="text-sm sm:text-base font-medium leading-relaxed text-[#1F2A44] max-w-[40ch]">
                A little piece of today, saved for tomorrow. Collect your barkada’s memories inside one real 3D glass jar.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/create"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[50px] rounded-full bg-[#1F2A44] text-[#F7EBD8] border-2 border-[#1F2A44] text-sm font-extrabold hover:bg-[#C8322B] transition-colors shadow-sm"
                >
                  Create a Jar
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/join"
                  className="inline-flex items-center justify-center px-7 py-3.5 min-h-[50px] rounded-full bg-white text-[#1F2A44] border-2 border-[#1F2A44] text-sm font-bold hover:bg-[#F2D35B] transition-colors"
                >
                  Join with Invite
                </Link>
              </div>
            </div>

            {/* RIGHT: Real 3D Glass Jar with playful bouncy drop-in on load */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -48, scale: 0.86 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.12 }}
              className="lg:col-span-6 flex flex-col items-center"
            >
              <TimeCapsuleJar
                notes={notes}
                jarTheme={heroTheme}
                size="lg"
                interactive3D
                showCountTag={false}
                label="2027"
              />

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 bg-white border-2 border-[#1F2A44] px-4 py-2 rounded-full shadow-[3px_3px_0_#1F2A44]">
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
                <span className="pl-2 border-l-2 border-[#1F2A44]/15 text-[11px] font-extrabold uppercase tracking-[0.06em] tabular-nums-expressive">
                  {justAdded ? `+ ${justAdded}!` : `${notes.length} notes · drag to spin`}
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* YELLOW STICKER PICKER SECTION (Directly matching 2nd reference image bottom block!) */}
        <section
          id="stickers"
          className="rounded-[28px] border-2 border-[#1F2A44] bg-[#F2D35B] p-6 sm:p-10 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#1F2A44]/75">
                Pick &amp; Drop
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-[#1F2A44]">
                Pick one, pick all ten, don’t pick favourites.
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-[#1F2A44]/80 max-w-[30ch]">
              Tap any sticker to drop a matching ticket into the 3D jar above.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {STICKER_PACK.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  handleDropSticker(item.id, item.label);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="group bg-[#FFFDF8] border-2 border-[#1F2A44] rounded-[20px] p-4 flex flex-col items-center gap-2 hover:-translate-y-1 hover:shadow-[4px_4px_0_#1F2A44] transition-all cursor-pointer"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 group-hover:scale-105 group-hover:rotate-3 transition-transform">
                  <StickerArt id={item.id} />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-[0.05em] text-[#1F2A44]">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          {[
            { tag: "01 · WHO", title: "Pick your people", desc: "Choose an occasion — New Year, Barkada, Future Self, Graduation, or Christmas — and name the tag.", bg: "#CFE8E2", text: "#1F2A44" },
            { tag: "02 · WHEN", title: "Set your unlock date", desc: "Pick a preset or enter any custom close and reveal date/time manually in Manila time.", bg: "#FFFDF8", text: "#1F2A44" },
            { tag: "03 · LOOK", title: "Customize your 3D jar", desc: "Spin the glass jar in 360°, choose your glass tint, toggle the bow, and share your invite link.", bg: "#2A7F9E", text: "#F7EBD8" },
          ].map((item) => (
            <div
              key={item.tag}
              style={{ backgroundColor: item.bg, color: item.text }}
              className="border-2 border-[#1F2A44] rounded-[24px] p-7 shadow-[5px_5px_0_#1F2A44] space-y-2.5"
            >
              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] opacity-85">{item.tag}</p>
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
