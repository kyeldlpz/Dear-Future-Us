import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Lock, Users } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { LandingJarShowcase } from "@/components/LandingJarShowcase";
import { CONTRIBUTION_CATEGORIES } from "@/lib/constants";

export default function HomePage() {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background:
          "radial-gradient(circle at 72% 24%, #FCECE8 0%, #EAF3EC 42%, #F7F1E5 82%)",
      }}
    >
      <SiteHeader />

      <main className="flex-1">
        {/* HERO — Luminous 3D Time Jar Stage */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-14 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 border border-forest/10 text-xs font-bold text-forest shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-rose" />
                Our 2027 Time Capsule
              </span>

              <h1 className="font-display text-[clamp(2.8rem,7vw,5rem)] font-semibold leading-[1.0] tracking-[-0.035em] text-forest-deep">
                Dear Future Us,{" "}
                <span className="font-normal italic text-rose">keep today.</span>
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-ink-muted max-w-[44ch] mx-auto lg:mx-0">
                A little piece of today, saved for tomorrow. Collect your barkada’s
                resolutions, delulu manifestations, predictions, and letters inside
                one sealed 3D jar until New Year’s Eve 2027.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  href="/create"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 min-h-[54px] bg-forest-deep text-white font-semibold text-sm sm:text-base rounded-full hover:bg-forest transition-all shadow-[0_12px_28px_rgba(36,46,32,0.22)] hover:-translate-y-0.5"
                >
                  Create a Jar
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/join"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 min-h-[54px] bg-white/85 border border-forest/15 text-forest-deep font-semibold text-sm sm:text-base rounded-full hover:bg-white transition-colors shadow-xs"
                >
                  Join a Jar
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs font-medium text-ink-muted pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-sage" />
                  Sealed until Dec 31, 2027
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-rose" />
                  Private invite-only link
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <LandingJarShowcase />
            </div>
          </div>
        </section>

        {/* HOW IT WORKS — Simple 3-step Who / When / Look ribbon */}
        <section
          id="how-it-works"
          className="bg-white/75 backdrop-blur-sm border-y border-forest/8 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center space-y-2 max-w-xl mx-auto">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-forest-deep tracking-tight">
                Effortless to start. Magical to open.
              </h2>
              <p className="text-sm sm:text-base text-ink-muted">
                Set up your barkada’s 2027 capsule in three quick taps.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  badge: "Who",
                  title: "Pick your people",
                  body: "Choose an occasion — New Year 2027, your barkada, future self, or family — and add who the jar is for.",
                  bg: "bg-rose-soft/60",
                },
                {
                  badge: "When",
                  title: "Lock the reveal date",
                  body: "Default is December 31, 2027 at 8:00 PM Manila time. Notes stay sealed server-side until then.",
                  bg: "bg-sage-soft/65",
                },
                {
                  badge: "Look",
                  title: "Customize the 3D jar",
                  body: "Choose your glass tint, toggle the ribbon bow, drop your invite link in the group chat, and watch notes fill up.",
                  bg: "bg-gold-soft/60",
                },
              ].map((step) => (
                <div
                  key={step.badge}
                  className={`${step.bg} rounded-[24px] p-7 space-y-3 border border-white`}
                >
                  <span className="inline-block px-3 py-1 rounded-full bg-white text-[11px] font-bold uppercase tracking-[0.1em] text-forest-deep shadow-xs">
                    {step.badge}
                  </span>
                  <h3 className="font-display text-2xl font-semibold text-forest-deep">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CATEGORIES — Rounded friendly chips */}
        <section id="categories" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-forest-deep tracking-tight">
              Write whatever feels true today.
            </h2>
            <p className="text-sm sm:text-base text-ink-muted">
              Personal letters and financial goals default to private — only you can read them after reveal.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {CONTRIBUTION_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="bg-white/85 border border-forest/8 rounded-[20px] p-4 sm:p-5 space-y-2 shadow-xs hover:-translate-y-0.5 transition-transform"
              >
                <span
                  className="inline-block w-3.5 h-3.5 rounded-full"
                  style={{ backgroundColor: cat.paperAccent }}
                />
                <h3 className="font-display text-base sm:text-lg font-semibold leading-snug text-forest-deep">
                  {cat.shortLabel}
                </h3>
                <p className="text-xs leading-relaxed text-ink-muted line-clamp-2">
                  {cat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-4xl px-4 sm:px-6 pb-20 sm:pb-24">
          <div className="bg-forest-deep text-white rounded-[32px] p-10 sm:p-14 text-center space-y-5 shadow-[0_24px_60px_rgba(36,46,32,0.2)]">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight">
              Start your 2027 jar today.
            </h2>
            <p className="text-sm sm:text-base text-white/75 max-w-md mx-auto">
              Sealed in PostgreSQL with honest privacy controls — application-level sealing, never fake countdowns.
            </p>
            <div className="pt-2">
              <Link
                href="/create"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 min-h-[54px] bg-white text-forest-deep font-semibold text-sm rounded-full hover:bg-parchment transition-colors"
              >
                Create Our Jar
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 text-center text-xs text-ink-muted">
        Dear Future Us · Our 2027 Time Capsule
      </footer>
    </div>
  );
}
