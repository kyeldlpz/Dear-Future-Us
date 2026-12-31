import React from "react";
import Link from "next/link";
import { ArrowRight, Lock, MailOpen, Users, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { LandingJarShowcase } from "@/components/LandingJarShowcase";
import { BotanicalSprig, SpecimenTag } from "@/components/StationeryBadges";
import { CONTRIBUTION_CATEGORIES } from "@/lib/constants";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* HERO — Asymmetric editorial spotlight centered around the illustrated jar */}
        <section className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24 lg:pt-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <SpecimenTag label="Capsule" value="2027" accent="sage" />
                <SpecimenTag label="Reveal" value="DEC 31 · 8PM PHT" accent="gold" />
              </div>

              <div className="space-y-3">
                <p className="font-hand text-2xl sm:text-3xl text-rose font-semibold leading-tight">
                  Our 2027 Time Capsule
                </p>
                <h1 className="font-display text-[clamp(3rem,8vw,5.6rem)] font-medium leading-[0.95] tracking-[-0.04em] text-forest">
                  Dear Future{" "}
                  <span className="italic font-normal text-sage">Us,</span>
                </h1>
                <p className="font-display text-[clamp(1.5rem,3.4vw,2.2rem)] font-light leading-[1.15] tracking-[-0.02em] text-forest-deep/85">
                  A little piece of today, saved for tomorrow.
                </p>
              </div>

              <p className="text-base sm:text-lg leading-relaxed text-ink-muted max-w-[46ch]">
                Gather your barkada’s resolutions, delulu manifestations, career claims,
                honest letters, and Polaroid memories inside one sealed glass jar.
                Nobody peeks until New Year’s Eve 2027.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href="/create"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 min-h-[52px] bg-forest text-parchment-light font-semibold text-sm sm:text-base rounded-[3px] hover:bg-forest-deep transition-all hover:-translate-y-0.5 shadow-sm"
                >
                  Create a Capsule
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/join"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 min-h-[52px] border border-forest/30 bg-parchment-light/80 text-forest font-semibold text-sm sm:text-base rounded-[3px] hover:border-forest transition-colors"
                >
                  Join a Capsule
                </Link>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-sage" />
                  Server-sealed until reveal date
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-rose" />
                  Private invite-only barkada link
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <LandingJarShowcase />
            </div>
          </div>
        </section>

        {/* HOW IT WORKS — Editorial numbered ribbon, warm tone shift */}
        <section
          id="how-it-works"
          className="border-y border-forest/12 bg-parchment-deep/65 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div className="space-y-2 max-w-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-sage">
                  The Ritual
                </p>
                <h2 className="font-display text-[clamp(2rem,4vw,3.1rem)] font-medium tracking-[-0.02em] text-forest leading-[1.1]">
                  From midnight chats to a sealed heirloom.
                </h2>
              </div>
              <BotanicalSprig className="w-28 h-14 hidden md:block" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-10">
              {[
                {
                  num: "01",
                  title: "Set up your barkada’s jar",
                  body: "Pick a jar theme, choose what categories your friends can write about, and set your submission deadline and Manila reveal date.",
                  accent: "text-sage",
                },
                {
                  num: "02",
                  title: "Share one private invite link",
                  body: "Drop the revocable link in your group chat. Friends open it on their phone, pick a name (or hide it), and join in seconds.",
                  accent: "text-rose",
                },
                {
                  num: "03",
                  title: "Write, fold, and watch it drop",
                  body: "Answer playful one-question-at-a-time prompts — skip anything, save drafts, choose stationery, then watch your folded note land inside.",
                  accent: "text-gold",
                },
                {
                  num: "04",
                  title: "Unseal together on New Year’s Eve",
                  body: "When December 31, 2027 hits, the lid opens. Read authorized letters asynchronously, react, reflect gently, and export your recap.",
                  accent: "text-forest",
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="flex gap-5 pt-6 border-t border-forest/15 items-start"
                >
                  <span
                    className={`font-display text-4xl sm:text-5xl font-light tabular-nums-expressive leading-none shrink-0 ${step.accent}`}
                  >
                    {step.num}
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-xl font-semibold text-forest">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SAMPLE CONTRIBUTION TYPES — Tactile stationery slips, uneven organic layout */}
        <section id="categories" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose">
              Ten Ways to Remember
            </p>
            <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-medium tracking-[-0.02em] text-forest leading-[1.1]">
              Write as much — or as little — as you feel.
            </h2>
            <p className="text-base text-ink-muted">
              Every category gets its own paper color inside the jar. Personal letters and
              financial goals default to private, so only you can read them after reveal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {CONTRIBUTION_CATEGORIES.map((cat, idx) => (
              <div
                key={cat.id}
                style={{ backgroundColor: cat.paperColor }}
                className="p-5 border border-forest/15 rounded-[2px] flex flex-col justify-between min-h-[156px] transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: cat.paperAccent }}
                    />
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-forest/65 tabular-nums-expressive">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold leading-snug text-forest">
                    {cat.label}
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {cat.description}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-forest/10 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-forest/70">
                    {cat.defaultVisibility === "private" ? "Private default" : "Shared default"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PRIVACY EXPLANATION — Honest editorial note on dark forest canvas */}
        <section
          id="privacy"
          className="bg-forest text-parchment py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-gold">
                <MailOpen className="w-4 h-4" />
                Honest Privacy Promise
              </div>
              <h2 className="font-display text-[clamp(2rem,4vw,2.9rem)] font-light leading-[1.1] text-parchment-light">
                Sealed in PostgreSQL, never hidden behind CSS.
              </h2>
              <p className="font-hand text-2xl text-sand leading-snug">
                No peeking — not even from the capsule host.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm leading-relaxed text-parchment/85">
              <div className="border-t border-parchment/20 pt-4 space-y-1.5">
                <h3 className="font-semibold text-parchment-light text-base">
                  Separated sealed content
                </h3>
                <p>
                  Note text lives in its own protected table locked by Supabase Row Level
                  Security. Clients only receive metadata needed to render folded papers.
                </p>
              </div>
              <div className="border-t border-parchment/20 pt-4 space-y-1.5">
                <h3 className="font-semibold text-parchment-light text-base">
                  Authoritative server time
                </h3>
                <p>
                  Submission deadlines and reveal dates are enforced by the database clock.
                  Admins cannot silently open the jar before its configured reveal timestamp.
                </p>
              </div>
              <div className="border-t border-parchment/20 pt-4 space-y-1.5">
                <h3 className="font-semibold text-parchment-light text-base">
                  Private &amp; anonymous modes
                </h3>
                <p>
                  Private notes are visible only to their author. Anonymous shared notes strip
                  author identity server-side before ever leaving our API.
                </p>
              </div>
              <div className="border-t border-parchment/20 pt-4 space-y-1.5">
                <h3 className="font-semibold text-parchment-light text-base">
                  Clear encryption honesty
                </h3>
                <p>
                  Application-level sealing is strong access control,{" "}
                  <strong className="text-parchment-light">not end-to-end encryption.</strong>{" "}
                  Do not store passwords or highly sensitive legal secrets in a capsule.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-sage">
            <Sparkles className="w-3.5 h-3.5" />
            A tradition worth repeating
          </div>
          <h2 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] font-medium tracking-[-0.02em] text-forest leading-[1.08]">
            Ready to fill your 2027 jar?
          </h2>
          <p className="text-base sm:text-lg text-ink-muted max-w-lg mx-auto">
            Create a private capsule in under two minutes and send the link to the people
            who made 2026 worth surviving.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/create"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 min-h-[52px] bg-forest text-parchment-light font-semibold rounded-[3px] hover:bg-forest-deep transition-all"
            >
              Start Our 2027 Capsule
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/join"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 min-h-[52px] border border-forest/30 text-forest font-semibold rounded-[3px] hover:border-forest transition-colors"
            >
              I have an invite link
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-forest/12 bg-parchment-deep/50 py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-base font-semibold text-forest">
              Dear Future Us
            </span>
            <span>· Our 2027 Time Capsule</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-forest transition-colors">
              My Capsules
            </Link>
            <Link href="/create" className="hover:text-forest transition-colors">
              Create
            </Link>
            <Link href="/join" className="hover:text-forest transition-colors">
              Join
            </Link>
            <Link href="/auth" className="hover:text-forest transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
