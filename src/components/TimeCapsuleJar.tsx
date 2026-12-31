"use client";

import React, { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  CATEGORY_MAP,
  JAR_THEMES,
  type ContributionCategoryId,
  type JarThemeId,
} from "@/lib/constants";
import { seededRandom, cn } from "@/lib/utils";

export interface JarNoteItem {
  id: string;
  category: ContributionCategoryId | string;
  placement_seed: number;
  is_mine?: boolean;
  label?: string;
}

interface TimeCapsuleJarProps {
  notes: JarNoteItem[];
  jarTheme?: JarThemeId | string;
  lidOpen?: boolean;
  droppingNoteCategory?: ContributionCategoryId | string | null;
  onNoteClick?: (note: JarNoteItem) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
  showCountTag?: boolean;
  label?: string;
}

const MAX_RENDERED_NOTES = 48;

export function TimeCapsuleJar({
  notes,
  jarTheme = "heirloom-apothecary",
  lidOpen = false,
  droppingNoteCategory = null,
  onNoteClick,
  size = "lg",
  className,
  showCountTag = false,
  label = "2027",
}: TimeCapsuleJarProps) {
  const prefersReducedMotion = useReducedMotion();
  const theme = useMemo(
    () => JAR_THEMES.find((t) => t.id === jarTheme) ?? JAR_THEMES[0]!,
    [jarTheme]
  );

  // For large counts, visually aggregate into a representative layered jar stack
  const visibleNotes = useMemo(() => {
    const slice = notes.slice(-MAX_RENDERED_NOTES);
    return slice.map((note, idx) => {
      const rand = seededRandom(note.placement_seed || idx * 7919 + 42);
      const total = Math.max(slice.length, 1);
      // Stack from bottom upward deterministically
      const row = Math.floor(idx / 5);
      const colSlot = idx % 5;
      const baseY = 344 - row * 24 + (rand() - 0.5) * 10;
      const y = Math.max(142, Math.min(350, baseY));
      // Keep inside jar silhouette width
      const xSpread = 152;
      const baseX = 96 + (colSlot + 0.5) * (xSpread / 5) + (rand() - 0.5) * 26;
      const x = Math.max(82, Math.min(258, baseX));
      const rotate = (rand() - 0.5) * 58;
      const scale = 0.88 + rand() * 0.24;
      const catMeta =
        CATEGORY_MAP[note.category as ContributionCategoryId] ?? CATEGORY_MAP.custom;

      return {
        note,
        x,
        y,
        rotate,
        scale,
        paperColor: catMeta.paperColor,
        paperAccent: catMeta.paperAccent,
        zIndex: idx,
        total,
      };
    });
  }, [notes]);

  const sizeClass =
    size === "sm"
      ? "w-[220px] max-w-full"
      : size === "md"
        ? "w-[280px] sm:w-[320px] max-w-full"
        : "w-[290px] sm:w-[350px] md:w-[390px] max-w-full";

  const overflowCount = Math.max(0, notes.length - MAX_RENDERED_NOTES);
  const droppingMeta = droppingNoteCategory
    ? CATEGORY_MAP[droppingNoteCategory as ContributionCategoryId] ?? CATEGORY_MAP.custom
    : null;

  return (
    <div className={cn("relative mx-auto flex flex-col items-center", sizeClass, className)}>
      <svg
        viewBox="0 0 340 430"
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label={`Time capsule jar holding ${notes.length} sealed ${notes.length === 1 ? "note" : "notes"}`}
      >
        <defs>
          <clipPath id="jar-interior-clip">
            <path d="M98 118 Q62 130 58 176 L58 340 Q58 386 108 388 L232 388 Q282 386 282 340 L282 176 Q278 130 242 118 Z" />
          </clipPath>
          <linearGradient id="glass-shine-left" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <linearGradient id="glass-shine-right" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <radialGradient id="jar-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(56,70,51,0.22)" />
            <stop offset="100%" stopColor="rgba(56,70,51,0)" />
          </radialGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="170" cy="402" rx="112" ry="14" fill="url(#jar-shadow)" />

        {/* Back glass body */}
        <path
          d="M98 118 Q62 130 58 176 L58 340 Q58 386 108 388 L232 388 Q282 386 282 340 L282 176 Q278 130 242 118 Z"
          fill={theme.glassTint}
          stroke="#384633"
          strokeOpacity="0.28"
          strokeWidth="2"
        />

        {/* Folded notes inside jar */}
        <g clipPath="url(#jar-interior-clip)">
          {/* Subtle inner base pool when many notes exist */}
          {overflowCount > 0 && (
            <rect
              x="58"
              y="260"
              width="224"
              height="130"
              fill="#EFE4CA"
              opacity="0.65"
            />
          )}

          {visibleNotes.map(({ note, x, y, rotate, scale, paperColor, paperAccent }) => {
            const interactive = Boolean(onNoteClick);
            return (
              <g
                key={note.id}
                transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}
                onClick={interactive ? () => onNoteClick?.(note) : undefined}
                className={interactive ? "cursor-pointer transition-transform hover:opacity-95" : undefined}
                role={interactive ? "button" : undefined}
                aria-label={interactive ? `Open ${note.category} note` : undefined}
              >
                {/* Folded note shadow */}
                <rect x="-24" y="-12" width="48" height="28" rx="2" fill="rgba(56,70,51,0.12)" transform="translate(1.5, 2.5)" />
                {/* Folded paper body */}
                <rect
                  x="-24"
                  y="-14"
                  width="48"
                  height="28"
                  rx="2"
                  fill={paperColor}
                  stroke="#384633"
                  strokeOpacity="0.26"
                  strokeWidth="1"
                />
                {/* Envelope flap crease */}
                <path
                  d="M-24 -14 L0 3 L24 -14"
                  fill="none"
                  stroke="#384633"
                  strokeOpacity="0.2"
                  strokeWidth="1"
                />
                {/* Category wax dot */}
                <circle cx="0" cy="3" r="4" fill={paperAccent} stroke="rgba(255,255,255,0.65)" strokeWidth="0.8" />
                {note.is_mine && (
                  <circle cx="17" cy="-8" r="2.2" fill="#384633" />
                )}
              </g>
            );
          })}

          {/* Dropping folded note animation */}
          {droppingMeta && (
            <motion.g
              initial={
                prefersReducedMotion
                  ? { opacity: 1, x: 170, y: 200 }
                  : { opacity: 0, x: 170, y: -35, rotate: -18, scale: 1.3 }
              }
              animate={{ opacity: 1, x: 170, y: 225, rotate: 8, scale: 1 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            >
              <rect
                x="-26"
                y="-15"
                width="52"
                height="30"
                rx="2"
                fill={droppingMeta.paperColor}
                stroke="#384633"
                strokeWidth="1.2"
              />
              <path
                d="M-26 -15 L0 4 L26 -15"
                fill="none"
                stroke="#384633"
                strokeOpacity="0.35"
                strokeWidth="1"
              />
              <circle cx="0" cy="4" r="4.5" fill={droppingMeta.paperAccent} />
            </motion.g>
          )}
        </g>

        {/* Glass thickness highlights & reflections */}
        <path
          d="M84 146 Q74 160 74 188 L74 334 Q74 358 88 370"
          fill="none"
          stroke="url(#glass-shine-left)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M262 174 L262 328"
          fill="none"
          stroke="url(#glass-shine-right)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {/* Outer jar contour crisp line */}
        <path
          d="M98 118 Q62 130 58 176 L58 340 Q58 386 108 388 L232 388 Q282 386 282 340 L282 176 Q278 130 242 118"
          fill="none"
          stroke="#384633"
          strokeOpacity="0.45"
          strokeWidth="2"
        />

        {/* Twine ribbon around jar neck */}
        <path
          d="M94 114 Q170 128 246 114"
          fill="none"
          stroke={theme.ribbonColor}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M96 121 Q170 135 244 121"
          fill="none"
          stroke={theme.ribbonColor}
          strokeOpacity="0.7"
          strokeWidth="2"
        />

        {/* Hanging paper tag on neck */}
        <g transform="translate(232, 128) rotate(12)">
          <line x1="0" y1="-8" x2="4" y2="12" stroke="#384633" strokeOpacity="0.4" strokeWidth="1" />
          <rect
            x="-20"
            y="10"
            width="46"
            height="28"
            rx="2"
            fill="#FCF9F2"
            stroke="#384633"
            strokeOpacity="0.32"
            strokeWidth="1"
          />
          <circle cx="3" cy="14" r="1.8" fill={theme.ribbonColor} />
          <text
            x="3"
            y="30"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#384633"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {label}
          </text>
        </g>

        {/* Glass neck rim */}
        <rect
          x="96"
          y="96"
          width="148"
          height="20"
          rx="6"
          fill="#FCF9F2"
          fillOpacity="0.55"
          stroke="#384633"
          strokeOpacity="0.42"
          strokeWidth="1.6"
        />

        {/* Animated Lid */}
        <motion.g
          animate={
            lidOpen
              ? prefersReducedMotion
                ? { opacity: 0.4, y: -24 }
                : { y: -62, rotate: -22, x: -24 }
              : { y: 0, rotate: 0, x: 0 }
          }
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: "100px 92px" }}
        >
          {/* Cork / lid body */}
          <rect
            x="104"
            y="64"
            width="132"
            height="34"
            rx="5"
            fill={theme.lidColor}
            stroke="#242E20"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          {/* Lid top lip */}
          <rect
            x="92"
            y="54"
            width="156"
            height="14"
            rx="6"
            fill={theme.lidColor}
            stroke="#242E20"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          {/* Brass clasp / highlight */}
          <rect
            x="106"
            y="57"
            width="128"
            height="3"
            rx="1.5"
            fill="rgba(255,255,255,0.28)"
          />
          {/* Small wax seal stamp on lid front */}
          <circle cx="170" cy="82" r="9" fill={theme.ribbonColor} stroke="rgba(247,241,229,0.55)" strokeWidth="1" />
        </motion.g>
      </svg>

      {showCountTag && (
        <div className="mt-1 flex items-center gap-2 text-xs font-medium text-ink-muted tabular-nums-expressive">
          <span className="inline-block w-2 h-2 rounded-full bg-sage" />
          <span>
            <strong className="text-forest font-bold">{notes.length}</strong>{" "}
            {notes.length === 1 ? "folded note" : "folded notes"} sealed inside
          </span>
          {overflowCount > 0 && (
            <span className="text-[11px] opacity-75">(showing latest {MAX_RENDERED_NOTES})</span>
          )}
        </div>
      )}
    </div>
  );
}
