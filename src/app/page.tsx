"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, Users } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { LandingJarShowcase } from "@/components/LandingJarShowcase";
import { getJarPalette } from "@/components/TimeCapsuleJar";
import { CONTRIBUTION_CATEGORIES } from "@/lib/constants";

export default function HomePage() {
  const [heroTheme, setHeroTheme] = useState("heirloom-apothecary");
  const palette = getJarPalette(heroTheme);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F1E5] text-[#0E0E0E]">
      <SiteHeader />

      <main className="flex-1">
        {/* BOLD LEMME-INSPIRED COLOR-BLOCKED 3D HERO */}
        <section
          className="w-full border-b-2 border-[#0E0E0E] transition-colors duration-500"
          style={{ backgroundColor: palette.stageBg }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* LEFT: Interactive 3D WebGL Glass Jar */}
            <div className="lg:col-span-7 order-1">
              <LandingJarShowcase
                jarTheme={heroTheme}
                onThemeChange={setHeroTheme}
              />
            </div>

            {/* RIGHT: High-Contrast Crisp Outlined Action Card */}
            <div className="lg:col-span-5 order-2">
              <div className="bg-white border-2 border-[#0E0E0E] rounded-[28px] p-7 sm:p-9 shadow-[6px_6px_0_#0E0E0E] space-y-6">
                <div className="border-b-2 border-[#0E0E0E] pb-4 space-y-1.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#0E0E0E]/65">
                    Collaborative Time Capsule
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[0.98] text-[#0E0E0E]">
                    DEAR FUTURE US
                  </h1>
                  <p className="text-sm font-medium text-[#0E0E0E]/75">
                    A little piece of today, saved for tomorrow.
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#0E0E0E]/80">
                  Collect your barkada’s resolutions, delulu manifestations, predictions,
                  and honest letters inside one real 3D glass jar. Sealed on the server
                  until the reveal date you pick.
                </p>

                <div className="space-y-2.5">
                  <Link
                    href="/create"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[54px] bg-[#D4F56B] text-[#0E0E0E] border-2 border-[#0E0E0E] rounded-full text-sm font-extrabold uppercase tracking-[0.06em] hover:bg-[#0E0E0E] hover:text-[#D4F56B] transition-colors"
                  >
                    Create a Jar
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/join"
                    className="w-full inline-flex items-center justify-center min-h-[50px] bg-white text-[#0E0E0E] border-2 border-[#0E0E0E] rounded-full text-sm font-bold uppercase tracking-[0.06em] hover:bg-[#F7F1E5] transition-colors"
                  >
                    Join with Invite
                  </Link>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0E0E0E]/15 text-[11px] font-bold uppercase tracking-[0.05em] text-[#0E0E0E]/70">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    Custom reveal date
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    Invite-only link
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS — Sharp bold Who / When / Look blocks */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#0E0E0E] mb-10">
            THREE STEPS. ZERO FRICTION.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { tag: "01 · WHO", title: "Pick your people", desc: "Choose an occasion — New Year, Barkada, Future Self, Family, or Work Team — and name the tag.", bg: "#FFFFFF" },
              { tag: "02 · WHEN", title: "Set your unlock date", desc: "Pick a preset or enter any custom close and reveal date/time manually in Manila time.", bg: "#D4F56B" },
              { tag: "03 · LOOK", title: "Customize your 3D jar", desc: "Spin the glass jar in 360°, pick your color tint, toggle the bow, and share your invite link.", bg: "#7AD7DE" },
            ].map((item) => (
              <div
                key={item.tag}
                style={{ backgroundColor: item.bg }}
                className="border-2 border-[#0E0E0E] rounded-[24px] p-7 shadow-[5px_5px_0_#0E0E0E] space-y-3"
              >
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em]">{item.tag}</p>
                <h3 className="font-display text-2xl font-bold tracking-tight">{item.title}</h3>
                <p className="text-sm font-medium leading-relaxed text-[#0E0E0E]/80">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CATEGORIES — Compact bold grid */}
        <section id="categories" className="bg-white border-y-2 border-[#0E0E0E] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] mb-10">
              TEN NOTE TYPES.
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {CONTRIBUTION_CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  style={{ backgroundColor: cat.paperColor }}
                  className="border-2 border-[#0E0E0E] rounded-[18px] p-4 space-y-1.5"
                >
                  <span
                    className="inline-block w-3 h-3 rounded-full border border-[#0E0E0E]"
                    style={{ backgroundColor: cat.paperAccent }}
                  />
                  <h3 className="font-display text-base font-bold leading-snug">{cat.shortLabel}</h3>
                  <p className="text-[11px] font-medium leading-relaxed text-[#0E0E0E]/75 line-clamp-2">
                    {cat.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-5xl px-4 sm:px-6 py-20 text-center space-y-6">
          <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.04em]">
            READY TO SEAL 2027?
          </h2>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 px-10 py-4 min-h-[56px] bg-[#0E0E0E] text-[#D4F56B] border-2 border-[#0E0E0E] rounded-full text-sm font-extrabold uppercase tracking-[0.08em] hover:bg-[#D4F56B] hover:text-[#0E0E0E] transition-colors"
          >
            Create Your Jar
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>

      <footer className="bg-[#0E0E0E] text-white/75 py-8 text-center text-xs font-bold uppercase tracking-[0.1em]">
        Dear Future Us · Collaborative 3D Time Capsule
      </footer>
    </div>
  );
}
