"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export function SiteHeader({
  minimal = false,
}: {
  minimal?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="w-full border-b border-forest/10 bg-parchment/90 backdrop-blur-sm sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-baseline gap-2 group shrink-0"
        >
          <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-forest group-hover:text-sage transition-colors">
            Dear Future Us
          </span>
          <span className="hidden sm:inline-block font-hand text-lg text-rose font-semibold -rotate-2">
            ’27
          </span>
        </Link>

        {!minimal && (
          <>
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted">
              <Link href="/#how-it-works" className="hover:text-forest transition-colors">
                How it works
              </Link>
              <Link href="/#categories" className="hover:text-forest transition-colors">
                What to write
              </Link>
              <Link href="/#privacy" className="hover:text-forest transition-colors">
                Privacy
              </Link>
              <Link href="/dashboard" className="hover:text-forest transition-colors">
                My Capsules
              </Link>
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/join"
                className="px-4 py-2 text-sm font-semibold text-forest border border-forest/25 rounded-[3px] hover:border-forest hover:bg-parchment-light transition-colors"
              >
                Join a Capsule
              </Link>
              <Link
                href="/create"
                className="px-4 py-2 text-sm font-semibold text-parchment-light bg-forest rounded-[3px] hover:bg-forest-deep transition-colors"
              >
                Create a Capsule
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[3px] border border-forest/20 text-forest"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </>
        )}
      </div>

      {!minimal && open && (
        <div className="md:hidden border-t border-forest/10 bg-parchment-light px-4 py-5 space-y-4">
          <div className="flex flex-col space-y-1 text-base font-medium text-forest">
            <Link href="/#how-it-works" onClick={() => setOpen(false)} className="py-2.5 border-b border-forest/10">
              How it works
            </Link>
            <Link href="/#categories" onClick={() => setOpen(false)} className="py-2.5 border-b border-forest/10">
              What to write
            </Link>
            <Link href="/#privacy" onClick={() => setOpen(false)} className="py-2.5 border-b border-forest/10">
              Privacy
            </Link>
            <Link href="/dashboard" onClick={() => setOpen(false)} className="py-2.5">
              My Capsules
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-2.5 pt-2">
            <Link
              href="/create"
              onClick={() => setOpen(false)}
              className="w-full text-center py-3 text-sm font-semibold text-parchment-light bg-forest rounded-[3px]"
            >
              Create a Capsule
            </Link>
            <Link
              href="/join"
              onClick={() => setOpen(false)}
              className="w-full text-center py-3 text-sm font-semibold text-forest border border-forest/30 rounded-[3px]"
            >
              Join a Capsule
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
