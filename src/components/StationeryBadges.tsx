"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * Allo-inspired scalloped wax seal badge rendered in our warm stationery palette.
 */
export function WaxSealBadge({
  children,
  tone = "rose",
  className,
}: {
  children: React.ReactNode;
  tone?: "rose" | "sage" | "gold" | "forest";
  className?: string;
}) {
  const fills: Record<string, string> = {
    rose: "#C58B7C",
    sage: "#64785A",
    gold: "#C6A66B",
    forest: "#384633",
  };
  const fill = fills[tone];

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center w-20 h-20 select-none shrink-0",
        className
      )}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full drop-shadow-sm"
        aria-hidden="true"
      >
        <path
          fill={fill}
          d="M50,3 L56.5,8.5 L64.8,5.8 L69.5,13 L78.2,12.8 L80.5,21.2 L88.8,23.5 L88.6,32.2 L95.8,36.9 L93.1,45.2 L98.6,51.7 L93.1,58.2 L95.8,66.5 L88.6,71.2 L88.8,79.9 L80.5,82.2 L78.2,90.6 L69.5,90.4 L64.8,97.6 L56.5,94.9 L50,100.4 L43.5,94.9 L35.2,97.6 L30.5,90.4 L21.8,90.6 L19.5,82.2 L11.2,79.9 L11.4,71.2 L4.2,66.5 L6.9,58.2 L1.4,51.7 L6.9,45.2 L4.2,36.9 L11.4,32.2 L11.2,23.5 L19.5,21.2 L21.8,12.8 L30.5,13 L35.2,5.8 L43.5,8.5 Z"
          transform="scale(0.96) translate(2, 0)"
        />
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="none"
          stroke="rgba(247,241,229,0.5)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
      </svg>
      <div className="relative z-10 text-parchment-light text-center font-bold leading-none tracking-tight">
        {children}
      </div>
    </div>
  );
}

/**
 * Ticket/specimen tag inspired by Allo's playful tabular label cards.
 */
export function SpecimenTag({
  label,
  value,
  accent = "sage",
  className,
}: {
  label: string;
  value: string;
  accent?: "sage" | "rose" | "gold" | "sand";
  className?: string;
}) {
  const styles: Record<string, string> = {
    sage: "bg-sage-soft/80 text-forest border-sage/35",
    rose: "bg-rose-soft/90 text-[#5B352C] border-rose/40",
    gold: "bg-gold-soft/90 text-[#544423] border-gold/45",
    sand: "bg-sand-soft/90 text-forest border-sand",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 border px-2.5 py-1 rounded-[3px] text-[11px] uppercase tracking-[0.09em] font-semibold",
        styles[accent],
        className
      )}
    >
      <span className="opacity-70">{label}</span>
      <span className="w-1 h-1 rounded-full bg-current opacity-40" />
      <span className="font-bold tabular-nums-expressive">{value}</span>
    </span>
  );
}

/**
 * Subtle hand-drawn botanical sprig SVG for editorial stationery accents.
 */
export function BotanicalSprig({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 60"
      fill="none"
      className={cn("text-sage/45 pointer-events-none select-none", className)}
      aria-hidden="true"
    >
      <path
        d="M8 52 C34 40, 66 26, 112 10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M28 42 C24 30, 32 22, 42 26 C38 35, 34 39, 28 42 Z" fill="currentColor" opacity="0.35" />
      <path d="M48 34 C48 21, 58 14, 66 20 C62 28, 56 32, 48 34 Z" fill="currentColor" opacity="0.45" />
      <path d="M70 25 C72 13, 82 8, 89 14 C84 21, 78 24, 70 25 Z" fill="currentColor" opacity="0.35" />
      <path d="M36 40 C44 48, 55 48, 59 38 C51 35, 43 36, 36 40 Z" fill="currentColor" opacity="0.28" />
      <path d="M62 30 C70 38, 81 36, 84 26 C77 24, 69 26, 62 30 Z" fill="currentColor" opacity="0.38" />
    </svg>
  );
}
