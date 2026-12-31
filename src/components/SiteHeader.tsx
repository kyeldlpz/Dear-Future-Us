"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export function SiteHeader({ minimal = false }: { minimal?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="w-full sticky top-0 z-40">
      <div className="bg-[#1F2A44] text-[#F7EBD8] h-14 px-4 sm:px-8 flex items-center justify-between gap-4">
        {!minimal && (
          <nav className="hidden md:flex items-center gap-6 text-[11px] font-bold uppercase tracking-[0.1em]">
            <Link href="/#how-it-works" className="hover:text-[#F2D35B] transition-colors">
              How It Works
            </Link>
            <Link href="/dashboard" className="hover:text-[#F2D35B] transition-colors">
              My Jars
            </Link>
          </nav>
        )}

        <Link
          href="/"
          className="font-display text-xl sm:text-2xl font-bold tracking-[-0.04em] text-[#F7EBD8] mx-auto md:mx-0 shrink-0"
        >
          dear future us
        </Link>

        {!minimal && (
          <>
            <div className="hidden md:flex items-center gap-4 text-[11px] font-bold uppercase tracking-[0.1em]">
              <Link href="/join" className="hover:text-[#F2D35B] transition-colors">
                Join
              </Link>
              <Link
                href="/create"
                className="px-4 py-1.5 rounded-full bg-[#F2D35B] text-[#1F2A44] hover:bg-[#85CED1] transition-colors"
              >
                Create Jar
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#F7EBD8]"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </>
        )}
      </div>

      {!minimal && (
        <div className="marquee-viewport bg-[#F2D35B] text-[#1F2A44] border-b-2 border-[#1F2A44] whitespace-nowrap py-1.5 relative">
          <div className="animate-marquee">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1}
                className={`flex shrink-0 items-center gap-8 pr-8 text-[11px] font-extrabold uppercase tracking-[0.1em] ${
                  dup === 1 ? "marquee-dup" : ""
                }`}
              >
                <span>✦ Sealed Until Your Chosen Date</span>
                <span className="marquee-extra">✦ Real 3D Glass Capsule</span>
                <span className="marquee-extra">✦ Private Invite-Only Barkada Link</span>
                <span className="marquee-extra">✦ No Peeking Allowed</span>
                <span className="marquee-extra">✦ Sealed Until Your Chosen Date</span>
                <span className="marquee-extra">✦ Real 3D Glass Capsule</span>
                <span className="marquee-extra">✦ Private Invite-Only Barkada Link</span>
                <span className="marquee-extra">✦ No Peeking Allowed</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!minimal && open && (
        <div className="md:hidden bg-[#F7EBD8] border-b-2 border-[#1F2A44] px-4 py-5 space-y-4">
          <div className="flex flex-col space-y-2 text-sm font-bold uppercase tracking-[0.06em] text-[#1F2A44]">
            <Link href="/#how-it-works" onClick={() => setOpen(false)} className="py-2 border-b border-[#1F2A44]/15">
              How It Works
            </Link>
            <Link href="/dashboard" onClick={() => setOpen(false)} className="py-2">
              My Jars
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            <Link
              href="/create"
              onClick={() => setOpen(false)}
              className="w-full text-center py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2A44] bg-[#F2D35B] border-2 border-[#1F2A44] rounded-full"
            >
              Create Jar
            </Link>
            <Link
              href="/join"
              onClick={() => setOpen(false)}
              className="w-full text-center py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#1F2A44] border-2 border-[#1F2A44] rounded-full"
            >
              Join a Jar
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
