"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * Hand-cut white-bordered editorial collage stickers inspired by printed zines
 * and New Year's resolution posters — zero generic UI cards.
 */
export function CutoutToastSticker({ className }: { className?: string }) {
  return (
    <div className={cn("select-none pointer-events-none", className)}>
      <svg viewBox="0 0 150 150" className="w-full h-full drop-shadow-[0_10px_18px_rgba(42,49,38,0.18)]">
        <defs>
          <path id="toast-arc" d="M22,74 A54,54 0 0,1 124,52" />
        </defs>
        {/* Die-cut white sticker backing */}
        <path
          d="M42,36 C64,20 100,26 112,48 C122,68 106,86 90,94 L94,126 C95,134 62,138 58,128 L64,96 C46,90 26,56 42,36 Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinejoin="round"
        />
        {/* Illustrated coupe glass */}
        <path d="M46,56 C46,84 102,84 102,56 Z" fill="#C58B7C" opacity="0.9" />
        <ellipse cx="74" cy="56" rx="28" ry="8" fill="#E3B3A5" stroke="#384633" strokeOpacity="0.25" strokeWidth="1" />
        {/* Stem & base */}
        <line x1="74" y1="80" x2="74" y2="120" stroke="#D9BCA3" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="74" cy="122" rx="18" ry="5" fill="#E9D9C8" stroke="#384633" strokeOpacity="0.25" strokeWidth="1" />
        {/* Sparkle garnish */}
        <circle cx="94" cy="48" r="3" fill="#C6A66B" />
        <circle cx="56" cy="58" r="2" fill="#FFFFFF" opacity="0.8" />
        <text fontSize="8.5" fontWeight="700" fill="#384633" letterSpacing="1.2">
          <textPath href="#toast-arc" startOffset="12%">
            TOAST TO 2027
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export function CutoutPolaroidSticker({ className }: { className?: string }) {
  return (
    <div className={cn("select-none pointer-events-none", className)}>
      <svg viewBox="0 0 155 155" className="w-full h-full drop-shadow-[0_12px_20px_rgba(42,49,38,0.18)]">
        <defs>
          <path id="polaroid-arc" d="M26,130 L126,120" />
        </defs>
        {/* White die-cut backing */}
        <rect x="26" y="20" width="102" height="118" rx="4" fill="#FFFFFF" transform="rotate(-7 77 79)" />
        {/* Photo frame */}
        <g transform="rotate(-7 77 79)">
          <rect x="34" y="28" width="86" height="78" fill="#64785A" opacity="0.25" />
          {/* Warm sunset horizon */}
          <rect x="34" y="28" width="86" height="44" fill="#E9D9C8" />
          <circle cx="92" cy="54" r="12" fill="#C58B7C" opacity="0.8" />
          <path d="M34 80 Q62 60 88 76 T120 74 L120 106 L34 106 Z" fill="#64785A" opacity="0.85" />
          <path d="M34 92 Q74 80 120 96 L120 106 L34 106 Z" fill="#384633" />
          {/* Paperclip accent */}
          <path
            d="M104 20 C104 12, 114 12, 114 20 L114 44 C114 48, 108 48, 108 44 L108 26"
            fill="none"
            stroke="#5C6255"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <text
            x="77"
            y="124"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#384633"
            fontFamily="var(--font-caveat), cursive"
          >
            midnight barkada
          </text>
        </g>
      </svg>
    </div>
  );
}

export function CutoutGoldSealSticker({ className }: { className?: string }) {
  return (
    <div className={cn("select-none pointer-events-none", className)}>
      <svg viewBox="0 0 130 130" className="w-full h-full drop-shadow-[0_10px_18px_rgba(42,49,38,0.16)]">
        <defs>
          <path id="seal-arc" d="M22,74 A46,46 0 0,1 108,74" />
        </defs>
        <circle cx="65" cy="70" r="38" fill="#FFFFFF" />
        <circle cx="65" cy="70" r="31" fill="#C6A66B" />
        <circle cx="65" cy="70" r="24" fill="none" stroke="#FCF9F2" strokeWidth="1.5" strokeDasharray="3 3" />
        <text
          x="65"
          y="67"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#FCF9F2"
          letterSpacing="1.4"
        >
          OPENS
        </text>
        <text
          x="65"
          y="82"
          textAnchor="middle"
          fontSize="15"
          fontWeight="800"
          fill="#FCF9F2"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          2027
        </text>
        <text fontSize="8" fontWeight="700" fill="#384633" letterSpacing="1.1">
          <textPath href="#seal-arc" startOffset="16%">
            NO PEEKING UNTIL NYE
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export function HandDrawnArrow({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 80 70"
      fill="none"
      className={cn(
        "text-forest/75 pointer-events-none select-none",
        flip && "-scale-x-100",
        className
      )}
      aria-hidden="true"
    >
      <path
        d="M16 58 C10 34, 24 14, 58 14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M49 7 L60 14 L50 22"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
