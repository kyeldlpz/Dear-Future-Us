"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { ContributionCategoryId } from "@/lib/constants";

/**
 * Thick-outlined illustrated die-cut vinyl SVG stickers in the Aqua Splash,
 * Poolside palette — bold black ink strokes, crisp white vinyl backing halo,
 * zero tiny generic emoji pills.
 */
export function StickerArt({
  id,
  className,
}: {
  id: ContributionCategoryId;
  className?: string;
}) {
  const wrap = cn(
    "w-full h-full drop-shadow-[0_6px_12px_rgba(31,42,68,0.18)]",
    className
  );

  switch (id) {
    case "resolutions":
      return (
        <svg viewBox="0 0 110 110" className={wrap} aria-hidden="true">
          <rect x="14" y="20" width="82" height="76" rx="14" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" />
          <rect x="18" y="24" width="74" height="68" rx="10" fill="#F7EBD8" stroke="#1F2A44" strokeWidth="4" />
          <path d="M18 34 C18 28 22 24 28 24 L82 24 C88 24 92 28 92 34 L92 46 L18 46 Z" fill="#C8322B" stroke="#1F2A44" strokeWidth="4" />
          <rect x="33" y="14" width="9" height="18" rx="4.5" fill="#F2D35B" stroke="#1F2A44" strokeWidth="3.5" />
          <rect x="68" y="14" width="9" height="18" rx="4.5" fill="#F2D35B" stroke="#1F2A44" strokeWidth="3.5" />
          <text x="55" y="79" textAnchor="middle" fontSize="34" fontWeight="900" fill="#1F2A44">31</text>
        </svg>
      );

    case "future_self":
      return (
        <svg viewBox="0 0 110 110" className={wrap} aria-hidden="true">
          <rect x="12" y="24" width="86" height="62" rx="12" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" />
          <rect x="16" y="28" width="78" height="54" rx="8" fill="#F08C83" stroke="#1F2A44" strokeWidth="4" />
          <path d="M18 30 L55 60 L92 30" fill="#F7EBD8" stroke="#1F2A44" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="55" cy="59" r="11" fill="#C8322B" stroke="#1F2A44" strokeWidth="3.5" />
          <path d="M55 64 C49 59 49 53 53 53 C54.5 53 55 54.5 55 54.5 C55 54.5 55.5 53 57 53 C61 53 61 59 55 64 Z" fill="#FFFDF8" />
        </svg>
      );

    case "career":
      return (
        <svg viewBox="0 0 110 110" className={wrap} aria-hidden="true">
          <path d="M55 12 C72 28 76 58 70 82 L40 82 C34 58 38 28 55 12 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="12" strokeLinejoin="round" />
          <path d="M40 70 L24 88 L42 82 Z" fill="#F2D35B" stroke="#1F2A44" strokeWidth="4" strokeLinejoin="round" />
          <path d="M70 70 L86 88 L68 82 Z" fill="#F2D35B" stroke="#1F2A44" strokeWidth="4" strokeLinejoin="round" />
          <path d="M55 14 C71 30 75 56 69 78 L41 78 C35 56 39 30 55 14 Z" fill="#2A7F9E" stroke="#1F2A44" strokeWidth="4" />
          <circle cx="55" cy="46" r="11" fill="#CFE8E2" stroke="#1F2A44" strokeWidth="4" />
          <path d="M47 80 L55 98 L63 80 Z" fill="#C8322B" stroke="#1F2A44" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case "financial":
      return (
        <svg viewBox="0 0 110 110" className={wrap} aria-hidden="true">
          <circle cx="55" cy="55" r="40" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" />
          <circle cx="55" cy="55" r="36" fill="#F2D35B" stroke="#1F2A44" strokeWidth="4" />
          <circle cx="55" cy="55" r="27" fill="none" stroke="#1F2A44" strokeWidth="3" strokeDasharray="5 4" />
          <text x="55" y="67" textAnchor="middle" fontSize="36" fontWeight="900" fill="#1F2A44">₱</text>
        </svg>
      );

    case "delulu":
      return (
        <svg viewBox="0 0 110 110" className={wrap} aria-hidden="true">
          <ellipse cx="55" cy="55" rx="44" ry="15" transform="rotate(-18 55 55)" fill="none" stroke="#FFFFFF" strokeWidth="14" />
          <circle cx="55" cy="55" r="28" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" />
          <circle cx="55" cy="55" r="24" fill="#EBA7C0" stroke="#1F2A44" strokeWidth="4" />
          <ellipse cx="55" cy="55" rx="42" ry="12" transform="rotate(-18 55 55)" fill="none" stroke="#F2D35B" strokeWidth="8" />
          <ellipse cx="55" cy="55" rx="42" ry="12" transform="rotate(-18 55 55)" fill="none" stroke="#1F2A44" strokeWidth="3" />
          <circle cx="48" cy="52" r="3" fill="#1F2A44" />
          <circle cx="62" cy="50" r="3" fill="#1F2A44" />
          <path d="M50 61 Q56 65 62 60" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case "predictions":
      return (
        <svg viewBox="0 0 110 110" className={wrap} aria-hidden="true">
          <circle cx="55" cy="48" r="33" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" />
          <rect x="27" y="76" width="56" height="16" rx="7" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" />
          <circle cx="55" cy="48" r="30" fill="#85CED1" stroke="#1F2A44" strokeWidth="4" />
          <path d="M38 38 Q48 26 62 31" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          <circle cx="55" cy="50" r="7" fill="#F2D35B" stroke="#1F2A44" strokeWidth="3" />
          <rect x="30" y="76" width="50" height="16" rx="6" fill="#1F2A44" stroke="#1F2A44" strokeWidth="3" />
          <path d="M40 84 L70 84" stroke="#F2D35B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case "barkada_message":
      return (
        <svg viewBox="0 0 110 110" className={wrap} aria-hidden="true">
          <path d="M22 24 H88 A12 12 0 0 1 100 36 V66 A12 12 0 0 1 88 78 H46 L26 94 V78 H22 A12 12 0 0 1 10 66 V36 A12 12 0 0 1 22 24 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="8" strokeLinejoin="round" />
          <path d="M22 26 H88 A10 10 0 0 1 98 36 V66 A10 10 0 0 1 88 76 H46 L28 90 V76 H22 A10 10 0 0 1 12 66 V36 A10 10 0 0 1 22 26 Z" fill="#C8322B" stroke="#1F2A44" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="38" cy="51" r="6" fill="#F2D35B" />
          <circle cx="55" cy="51" r="6" fill="#F7EBD8" />
          <circle cx="72" cy="51" r="6" fill="#85CED1" />
        </svg>
      );

    case "personal_growth":
      return (
        <svg viewBox="0 0 110 110" className={wrap} aria-hidden="true">
          <path d="M24 62 Q55 56 86 62 L78 92 H32 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" strokeLinejoin="round" />
          <path d="M55 62 V38" stroke="#1F2A44" strokeWidth="6" strokeLinecap="round" />
          <path d="M55 46 C34 46 26 30 34 22 C46 18 55 32 55 46 Z" fill="#2A7F9E" stroke="#1F2A44" strokeWidth="4" />
          <path d="M55 42 C76 42 84 26 76 18 C64 14 55 28 55 42 Z" fill="#85CED1" stroke="#1F2A44" strokeWidth="4" />
          <path d="M26 62 H84 L77 90 H33 Z" fill="#F08C83" stroke="#1F2A44" strokeWidth="4" strokeLinejoin="round" />
        </svg>
      );

    case "photos_memories":
      return (
        <svg viewBox="0 0 110 110" className={wrap} aria-hidden="true">
          <rect x="20" y="14" width="70" height="82" rx="8" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" />
          <rect x="24" y="18" width="62" height="74" rx="6" fill="#FFFDF8" stroke="#1F2A44" strokeWidth="4" />
          <rect x="31" y="25" width="48" height="44" rx="3" fill="#CFE8E2" stroke="#1F2A44" strokeWidth="3.5" />
          <circle cx="64" cy="40" r="8" fill="#F2D35B" stroke="#1F2A44" strokeWidth="2.5" />
          <path d="M32 68 L48 50 L62 64 L78 48 L78 69 Z" fill="#2A7F9E" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 110 110" className={wrap} aria-hidden="true">
          <rect x="18" y="22" width="74" height="66" rx="12" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" />
          <rect x="22" y="26" width="66" height="58" rx="8" fill="#F7EBD8" stroke="#1F2A44" strokeWidth="4" />
          <path d="M32 42 H76 M32 56 H70 M32 70 H58" stroke="#2A7F9E" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export const STICKER_PACK: Array<{
  id: ContributionCategoryId;
  label: string;
  bg: string;
}> = [
  { id: "resolutions", label: "Resolutions", bg: "#FFFDF8" },
  { id: "future_self", label: "Future Self", bg: "#FFFDF8" },
  { id: "career", label: "Career", bg: "#FFFDF8" },
  { id: "financial", label: "Money", bg: "#FFFDF8" },
  { id: "delulu", label: "Delulu", bg: "#FFFDF8" },
  { id: "predictions", label: "Predictions", bg: "#FFFDF8" },
  { id: "barkada_message", label: "Barkada", bg: "#FFFDF8" },
  { id: "personal_growth", label: "Growth", bg: "#FFFDF8" },
  { id: "photos_memories", label: "Polaroid", bg: "#FFFDF8" },
  { id: "custom", label: "Freeform", bg: "#FFFDF8" },
];
