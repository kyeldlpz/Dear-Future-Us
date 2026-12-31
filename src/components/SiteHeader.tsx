"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export function SiteHeader({ minimal = false }: { minimal?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="w-full sticky top-0 z-40 bg-white/65 backdrop-blur-md border-b border-forest/8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center gap-2.5 group shrink-0">
          {/* Mini sculpted jar mark */}
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-rose text-white font-display font-bold text-sm shadow-sm">
            ♥
          </span>
          <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-forest">
            Dear Future Us
          </span>
        </Link>

        {!minimal && (
          <>
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted">
              <Link href="/#how-it-works" className="hover:text-forest transition-colors">
                How it works
              </Link>
              <Link href="/#categories" className="hover:text-forest transition-colors">
                Prompts
              </Link>
              <Link href="/dashboard" className="hover:text-forest transition-colors">
                My Jars
              </Link>
            </nav>

            <div className="hidden md:flex items-center gap-2.5">
              <Link
                href="/join"
                className="px-4 py-2 text-sm font-semibold text-forest bg-white/80 border border-forest/15 rounded-full hover:bg-white transition-colors shadow-xs"
              >
                Join a Jar
              </Link>
              <Link
                href="/create"
                className="px-5 py-2 text-sm font-semibold text-white bg-forest-deep rounded-full hover:bg-forest transition-colors shadow-sm"
              >
                Create a Jar
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/85 border border-forest/15 text-forest"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </>
        )}
      </div>

      {!minimal && open && (
        <div className="md:hidden border-t border-forest/10 bg-white/95 backdrop-blur-md px-4 py-5 space-y-4">
          <div className="flex flex-col space-y-1 text-base font-medium text-forest">
            <Link href="/#how-it-works" onClick={() => setOpen(false)} className="py-2.5 border-b border-forest/10">
              How it works
            </Link>
            <Link href="/#categories" onClick={() => setOpen(false)} className="py-2.5 border-b border-forest/10">
              Prompts
            </Link>
            <Link href="/dashboard" onClick={() => setOpen(false)} className="py-2.5">
              My Jars
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-2.5 pt-2">
            <Link
              href="/create"
              onClick={() => setOpen(false)}
              className="w-full text-center py-3.5 text-sm font-semibold text-white bg-forest-deep rounded-full"
            >
              Create a Jar
            </Link>
            <Link
              href="/join"
              onClick={() => setOpen(false)}
              className="w-full text-center py-3.5 text-sm font-semibold text-forest border border-forest/20 rounded-full"
            >
              Join a Jar
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
