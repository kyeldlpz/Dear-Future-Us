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
    <div className="min-h-screen flex flex-col bg-[#F7EBD8] text-[#1F2A44]">
      <SiteHeader />

      <main className="flex-1">
        {/* AQUA SPLASH, POOLSIDE 3D HERO */}
        <section
          className="w-full border-b-2 border-[#1F2A44] transition-colors duration-500"
          style={{ backgroundColor: palette.stageBg }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 order-1">
              <LandingJarShowcase
                jarTheme={heroTheme}
                onThemeChange={setHeroTheme}
              />
            </div>

            <div className="lg:col-span-5 order-2">
              <div className="bg-[#F7EBD8] border-2 border-[#1F2A44] rounded-[28px] p-7 sm:p-9 shadow-[6px_6px_0_#1F2A44] space-y-6">
                <div className="border-b-2 border-[#1F2A44] pb-4 space-y-1.5">
                  <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[0.98] text-[#1F2A44]">
                    DEAR FUTURE US
                  </h1>
                  <p className="text-sm font-semibold text-[#C8322B]">
                    A little piece of today, saved for tomorrow.
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#1F2A44]/85">
                  Collect your barkada’s resolutions, delulu manifestations, predictions,
                  and honest letters inside one real 3D glass jar. Sealed on the server
                  until the reveal date you pick.
                </p>

                <div className="space-y-2.5">
                  <Link
                    href="/create"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[54px] bg-[#F2D35B] text-[#1F2A44] border-2 border-[#1F2A44] rounded-full text-sm font-extrabold uppercase tracking-[0.06em] hover:bg-[#1F2A44] hover:text-[#F2D35B] transition-colors"
                  >
                    Create a Jar
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/join"
                    className="w-full inline-flex items-center justify-center min-h-[50px] bg-white text-[#1F2A44] border-2 border-[#1F2A44] rounded-full text-sm font-bold uppercase tracking-[0.06em] hover:bg-[#CFE8E2] transition-colors"
                  >
                    Join with Invite
                  </Link>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1F2A44]/15 text-[11px] font-bold uppercase tracking-[0.05em] text-[#1F2A44]/75">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#2A7F9E]" />
                    Custom reveal date
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#C8322B]" />
                    Invite-only link
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS — Poolside color blocks */}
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

        {/* CATEGORIES */}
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

        {/* FINAL CTA — Tactile glossy pill button inspired by reference */}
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
