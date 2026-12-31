"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import {
  TimeCapsuleJar,
  JAR_PALETTES,
  getJarPalette,
  type JarNoteItem,
} from "@/components/TimeCapsuleJar";
import { CONTRIBUTION_CATEGORIES } from "@/lib/constants";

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
  const palette = getJarPalette(heroTheme);

  const handleDropNote = () => {
    const nextCat =
      CONTRIBUTION_CATEGORIES[notes.length % CONTRIBUTION_CATEGORIES.length]!;
    setNotes((prev) => [
      ...prev,
      {
        id: `demo-${prev.length + 1}`,
        category: nextCat.id,
        placement_seed: (prev.length + 1) * 19381 + 77,
      },
    ]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EBD8] text-[#1F2A44]">
      <SiteHeader />

      <main className="flex-1">
        {/* STUDIO-CENTERED 3D HERO (Left copy · Center 3D Jar · Right year & swatches) */}
        <section
          className="relative w-full border-b-2 border-[#1F2A44] transition-colors duration-700"
          style={{
            background: `radial-gradient(circle at 50% 42%, #FFFDF8 0%, ${palette.stageBg} 90%)`,
          }}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center min-h-[calc(100svh-7rem)]">
            {/* LEFT RAIL */}
            <div className="lg:col-span-3 space-y-5 order-2 lg:order-1 text-center lg:text-left">
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-[#1F2A44]">
                Dear Future Us
              </h1>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#1F2A44]/75 max-w-[30ch] mx-auto lg:mx-0">
                Save resolutions, inside jokes, predictions, and letters in one shared 3D glass jar until your chosen reveal date.
              </p>
              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-start gap-2.5 pt-1">
                <Link
                  href="/create"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-full bg-[#1F2A44] text-[#F7EBD8] text-xs font-extrabold uppercase tracking-[0.08em] hover:bg-[#C8322B] transition-colors"
                >
                  Create a Jar
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/join"
                  className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full border border-[#1F2A44]/30 text-[#1F2A44] text-xs font-bold uppercase tracking-[0.08em] hover:border-[#1F2A44] transition-colors"
                >
                  Join with Invite
                </Link>
              </div>
            </div>

            {/* CENTER STAGE: Floating 3D Jar */}
            <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center">
              <TimeCapsuleJar
                notes={notes}
                jarTheme={heroTheme}
                size="lg"
                interactive3D
                showCountTag={false}
                label="2027"
              />
              <p className="mt-2 font-display italic text-base sm:text-lg text-[#1F2A44]/80 text-center">
                A little piece of today, saved for tomorrow.
              </p>
            </div>

            {/* RIGHT RAIL: Year + Glass Swatch Circles + Drop Note */}
            <div className="lg:col-span-3 order-3 flex flex-col items-center lg:items-end space-y-5 text-center lg:text-right">
              <div>
                <p className="font-display text-5xl sm:text-6xl font-bold tracking-[-0.04em] text-[#1F2A44] tabular-nums-expressive leading-none">
                  2027
                </p>
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#1F2A44]/60 mt-1.5 tabular-nums-expressive">
                  {notes.length} {notes.length === 1 ? "note" : "notes"} sealed inside
                </p>
              </div>

              <div className="space-y-2.5 flex flex-col items-center lg:items-end">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#1F2A44]/65">
                  Choose your glass
                </p>
                <div className="flex items-center gap-2.5">
                  {JAR_PALETTES.map((p) => {
                    const active = heroTheme === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setHeroTheme(p.id)}
                        aria-label={`Select ${p.name}`}
                        className={`w-9 h-9 rounded-full border-2 transition-all cursor-pointer ${
                          active
                            ? "border-[#1F2A44] scale-110 ring-2 ring-[#F2D35B] ring-offset-2"
                            : "border-[#1F2A44]/25 hover:border-[#1F2A44]"
                        }`}
                        style={{
                          background: `radial-gradient(circle at 35% 30%, ${p.glassStart}, ${p.glassEnd})`,
                        }}
                      />
                    );
                  })}
                </div>
                <p className="text-xs font-semibold text-[#1F2A44]/80">{palette.name}</p>
              </div>

              <button
                type="button"
                onClick={handleDropNote}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/85 border border-[#1F2A44]/25 text-xs font-bold uppercase tracking-[0.06em] text-[#1F2A44] hover:border-[#1F2A44] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Drop a sample note
              </button>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#1F2A44] mb-10">
            THREE STEPS. ZERO FRICTION.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { tag: "01 · WHO", title: "Pick your people", desc: "Choose an occasion — New Year, Barkada, Future Self, Family, or Work Team — and name the tag.", bg: "#CFE8E2", text: "#1F2A44" },
              { tag: "02 · WHEN", title: "Set your unlock date", desc: "Pick a preset or enter any custom close and reveal date/time manually in Manila time.", bg: "#F2D35B", text: "#1F2A44" },
              { tag: "03 · LOOK", title: "Customize your 3D jar", desc: "Spin the glass jar in 360°, pick your poolside tint, toggle the bow, and share your invite link.", bg: "#2A7F9E", text: "#F7EBD8" },
            ].map((item) => (
              <div
                key={item.tag}
                style={{ backgroundColor: item.bg, color: item.text }}
                className="border-2 border-[#1F2A44] rounded-[24px] p-7 shadow-[5px_5px_0_#1F2A44] space-y-3"
              >
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] opacity-85">{item.tag}</p>
                <h3 className="font-display text-2xl font-bold tracking-tight">{item.title}</h3>
                <p className="text-sm font-medium leading-relaxed opacity-90">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* NOTE TYPES */}
        <section id="categories" className="bg-[#CFE8E2] border-y-2 border-[#1F2A44] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#1F2A44] mb-10">
              TEN NOTE TYPES.
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {CONTRIBUTION_CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  style={{ backgroundColor: cat.paperColor }}
                  className="border-2 border-[#1F2A44] rounded-[18px] p-4 space-y-1.5"
                >
                  <span
                    className="inline-block w-3 h-3 rounded-full border border-[#1F2A44]"
                    style={{ backgroundColor: cat.paperAccent }}
                  />
                  <h3 className="font-display text-base font-bold leading-snug text-[#1F2A44]">
                    {cat.shortLabel}
                  </h3>
                  <p className="text-[11px] font-medium leading-relaxed text-[#1F2A44]/75 line-clamp-2">
                    {cat.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-3xl px-4 sm:px-6 py-20 text-center space-y-6">
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.04em] text-[#1F2A44]">
            READY TO SEAL 2027?
          </h2>
          <Link
            href="/create"
            className="group relative mx-auto flex items-center justify-between gap-4 max-w-xl w-full pl-5 pr-4 py-4 sm:py-5 rounded-[28px] border-2 border-[#1F2A44] text-left shadow-[0_12px_28px_rgba(31,42,68,0.18)] hover:-translate-y-0.5 transition-all"
            style={{
              background: "linear-gradient(135deg, #F8ACA3 0%, #F08C83 55%, #C8322B 100%)",
            }}
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-14 sm:w-14 sm:h-16 rounded-[18px] bg-white/30 backdrop-blur-sm border border-white/60 flex items-center justify-center shrink-0 shadow-inner">
                <span className="text-2xl leading-none text-white drop-shadow-sm">♥</span>
              </div>
              <div className="min-w-0">
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#1F2A44] leading-tight">
                  Create a Jar
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#1F2A44]/85 truncate">
                  Free, and ready to share in a minute.
                </p>
              </div>
            </div>
            <span className="w-11 h-11 rounded-full bg-white/55 border border-white/80 inline-flex items-center justify-center text-[#1F2A44] shrink-0 group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="w-5 h-5" />
            </span>
          </Link>
        </section>
      </main>

      <footer className="bg-[#1F2A44] text-[#F7EBD8]/80 py-8 text-center text-xs font-bold uppercase tracking-[0.1em]">
        Dear Future Us
      </footer>
    </div>
  );
}
