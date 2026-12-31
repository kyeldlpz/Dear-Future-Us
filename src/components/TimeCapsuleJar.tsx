"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  CATEGORY_MAP,
  type ContributionCategoryId,
} from "@/lib/constants";
import { seededRandom, cn } from "@/lib/utils";

export interface JarNoteItem {
  id: string;
  category: ContributionCategoryId | string;
  placement_seed: number;
  is_mine?: boolean;
  label?: string;
}

export interface JarPalette {
  id: string;
  name: string;
  glassStart: string;
  glassMid: string;
  glassEnd: string;
  rimColor: string;
  lidBase: string;
  lidShade: string;
  bowColor: string;
  knobColor: string;
  charmColor: string;
  auraBg: string;
}

export const JAR_PALETTES: JarPalette[] = [
  {
    id: "heirloom-apothecary",
    name: "Dusty Rose",
    glassStart: "#F4ACA0",
    glassMid: "#E58B80",
    glassEnd: "#CF6E64",
    rimColor: "#F8BEB4",
    lidBase: "#3A3F52",
    lidShade: "#232634",
    bowColor: "#4E4D6B",
    knobColor: "#E5AE3C",
    charmColor: "#FDF6E9",
    auraBg: "radial-gradient(circle at 38% 35%, #FCECE8 0%, #EAF3EC 48%, #DCEBE9 100%)",
  },
  {
    id: "meadow-canister",
    name: "Matcha Sage",
    glassStart: "#B5CCA7",
    glassMid: "#87A479",
    glassEnd: "#5E7953",
    rimColor: "#CBE0BE",
    lidBase: "#344230",
    lidShade: "#1F281C",
    bowColor: "#C58B7C",
    knobColor: "#E0B65E",
    charmColor: "#FCF8EE",
    auraBg: "radial-gradient(circle at 35% 35%, #EEF5E7 0%, #F7F1E5 55%, #E6EFE3 100%)",
  },
  {
    id: "ball-mason",
    name: "Honey Gold",
    glassStart: "#F2DAA0",
    glassMid: "#DFB86B",
    glassEnd: "#BF9344",
    rimColor: "#F8E6BD",
    lidBase: "#4A3E32",
    lidShade: "#2E251D",
    bowColor: "#64785A",
    knobColor: "#F3C86A",
    charmColor: "#FFFDF6",
    auraBg: "radial-gradient(circle at 38% 32%, #FDF5E2 0%, #F5EFE3 52%, #EAE6DC 100%)",
  },
  {
    id: "amber-keepsake",
    name: "Warm Sand",
    glassStart: "#E8D2BE",
    glassMid: "#CFAF93",
    glassEnd: "#AA8567",
    rimColor: "#F2E1D1",
    lidBase: "#3B312B",
    lidShade: "#241D19",
    bowColor: "#C58B7C",
    knobColor: "#D9AC54",
    charmColor: "#FCF7EE",
    auraBg: "radial-gradient(circle at 40% 34%, #F9EFE6 0%, #EFE8DF 55%, #E5E8E3 100%)",
  },
];

export function getJarPalette(id?: string): JarPalette {
  return JAR_PALETTES.find((p) => p.id === id) ?? JAR_PALETTES[0]!;
}

interface TimeCapsuleJarProps {
  notes: JarNoteItem[];
  jarTheme?: string;
  lidOpen?: boolean;
  droppingNoteCategory?: ContributionCategoryId | string | null;
  onNoteClick?: (note: JarNoteItem) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
  showCountTag?: boolean;
  interactive3D?: boolean;
  showBow?: boolean;
  label?: string;
  tagTitle?: string;
  tagSubtitle?: string;
  tagDate?: string;
}

const MAX_RENDERED_NOTES = 44;

export function TimeCapsuleJar({
  notes,
  jarTheme = "heirloom-apothecary",
  lidOpen = false,
  droppingNoteCategory = null,
  onNoteClick,
  size = "lg",
  className,
  showCountTag = false,
  interactive3D = true,
  showBow = true,
  label = "2027",
  tagTitle,
  tagSubtitle,
  tagDate,
}: TimeCapsuleJarProps) {
  const prefersReducedMotion = useReducedMotion();
  const dragStart = useRef<{ x: number; y: number; rotX: number; rotY: number } | null>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const palette = useMemo(() => getJarPalette(jarTheme), [jarTheme]);

  const visibleNotes = useMemo(() => {
    const slice = notes.slice(-MAX_RENDERED_NOTES);
    return slice.map((note, idx) => {
      const rand = seededRandom(note.placement_seed || idx * 7919 + 42);
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const x = 112 + col * 38 + (rand() - 0.5) * 28;
      const y = Math.max(198, Math.min(342, 326 - row * 24 + (rand() - 0.5) * 18));
      const rotate = (rand() - 0.5) * 64;
      const scale = 0.85 + rand() * 0.25;
      const depth = idx % 3 === 0 ? -1 : idx % 3 === 1 ? 0 : 1;
      const catMeta =
        CATEGORY_MAP[note.category as ContributionCategoryId] ?? CATEGORY_MAP.custom;

      return { note, x, y, rotate, scale, depth, catMeta };
    });
  }, [notes]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive3D || prefersReducedMotion) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      rotX: rotation.x,
      rotY: rotation.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive3D || prefersReducedMotion || !dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setRotation({
      y: Math.max(-34, Math.min(34, dragStart.current.rotY + dx * 0.28)),
      x: Math.max(-18, Math.min(18, dragStart.current.rotX - dy * 0.2)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStart.current = null;
  };

  const sizeClass =
    size === "sm"
      ? "w-[220px] max-w-full"
      : size === "md"
        ? "w-[280px] sm:w-[330px] max-w-full"
        : "w-[300px] sm:w-[370px] md:w-[410px] max-w-full";

  const pxBack = rotation.y * -0.42;
  const pxFront = rotation.y * 0.48;
  const pyShift = rotation.x * -0.35;
  const droppingMeta = droppingNoteCategory
    ? CATEGORY_MAP[droppingNoteCategory as ContributionCategoryId] ?? CATEGORY_MAP.custom
    : null;

  return (
    <div
      className={cn("relative mx-auto flex flex-col items-center select-none", sizeClass, className)}
      style={{ perspective: "1200px" }}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full touch-pan-y cursor-grab active:cursor-grabbing relative"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transition: isDragging
            ? "none"
            : "transform 600ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <svg
          viewBox="0 0 360 440"
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={`Interactive 3D time capsule jar holding ${notes.length} sealed notes`}
        >
          <defs>
            <radialGradient id={`body-${palette.id}`} cx="36%" cy="32%" r="72%">
              <stop offset="0%" stopColor={palette.glassStart} stopOpacity="0.92" />
              <stop offset="56%" stopColor={palette.glassMid} stopOpacity="0.9" />
              <stop offset="100%" stopColor={palette.glassEnd} stopOpacity="0.96" />
            </radialGradient>
            <linearGradient id={`lid-${palette.id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={palette.lidShade} />
              <stop offset="28%" stopColor={palette.lidBase} />
              <stop offset="52%" stopColor="#6B7288" stopOpacity="0.65" />
              <stop offset="78%" stopColor={palette.lidBase} />
              <stop offset="100%" stopColor={palette.lidShade} />
            </linearGradient>
            <radialGradient id={`knob-${palette.id}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFF2B8" />
              <stop offset="45%" stopColor={palette.knobColor} />
              <stop offset="100%" stopColor="#946818" />
            </radialGradient>
            <radialGradient id="jar-ground-shadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(42,49,38,0.28)" />
              <stop offset="65%" stopColor="rgba(42,49,38,0.08)" />
              <stop offset="100%" stopColor="rgba(42,49,38,0)" />
            </radialGradient>
            <clipPath id={`jar-clip-${palette.id}`}>
              <path d="M126 146 C62 152, 46 212, 48 272 C50 342, 82 392, 180 392 C278 392, 310 342, 312 272 C314 212, 298 152, 234 146 Z" />
            </clipPath>
            <filter id="soft-blur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" />
            </filter>
          </defs>

          {/* Ground contact shadow drifting with 3D tilt */}
          <ellipse
            cx={180 - rotation.y * 1.4}
            cy="404"
            rx="104"
            ry="15"
            fill="url(#jar-ground-shadow)"
          />

          {/* Sculpted rounded bow behind/above lid */}
          {showBow && (
            <motion.g
              animate={
                lidOpen
                  ? prefersReducedMotion
                    ? { opacity: 0.3, y: -30 }
                    : { y: -74, rotate: -18, x: -20 }
                  : { y: 0, rotate: 0, x: 0 }
              }
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: "180px 104px" }}
            >
              {/* Left loop */}
              <path
                d="M174 88 C142 32, 84 42, 88 92 C90 112, 134 108, 174 96 Z"
                fill={palette.bowColor}
              />
              <path
                d="M158 88 C136 52, 102 58, 104 86 C106 96, 132 96, 158 92 Z"
                fill="rgba(255,255,255,0.22)"
              />
              {/* Right loop */}
              <path
                d="M186 88 C218 32, 276 42, 272 92 C270 112, 226 108, 186 96 Z"
                fill={palette.bowColor}
              />
              <path
                d="M202 88 C224 52, 258 58, 256 86 C254 96, 228 96, 202 92 Z"
                fill="rgba(0,0,0,0.14)"
              />
              {/* Metallic gold center knob */}
              <circle cx="180" cy="88" r="15" fill={`url(#knob-${palette.id})`} />
              <ellipse cx="175" cy="82" rx="4.5" ry="3" fill="rgba(255,255,255,0.75)" transform="rotate(-20 175 82)" />
            </motion.g>
          )}

          {/* Ribbed cylindrical lid */}
          <motion.g
            animate={
              lidOpen
                ? prefersReducedMotion
                  ? { opacity: 0.3, y: -30 }
                  : { y: -74, rotate: -18, x: -20 }
                : { y: 0, rotate: 0, x: 0 }
            }
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "180px 104px" }}
          >
            <rect x="108" y="92" width="144" height="34" rx="8" fill={`url(#lid-${palette.id})`} />
            {/* Lid vertical ribs for tactile 3D feel */}
            {Array.from({ length: 17 }).map((_, i) => (
              <line
                key={i}
                x1={118 + i * 7.75}
                y1="96"
                x2={118 + i * 7.75}
                y2="122"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
            <ellipse cx="180" cy="92" rx="70" ry="7" fill={palette.lidBase} />
            <ellipse cx="180" cy="126" rx="70" ry="6" fill={palette.lidShade} />
          </motion.g>

          {/* Glass neck */}
          <rect
            x="122"
            y="120"
            width="116"
            height="34"
            rx="10"
            fill={palette.rimColor}
            fillOpacity="0.88"
          />
          <rect
            x="134"
            y="124"
            width="12"
            height="24"
            rx="6"
            fill="rgba(255,255,255,0.55)"
          />

          {/* Main sculpted rounded glass jar body */}
          <path
            d="M126 146 C62 152, 46 212, 48 272 C50 342, 82 392, 180 392 C278 392, 310 342, 312 272 C314 212, 298 152, 234 146 Z"
            fill={`url(#body-${palette.id})`}
          />

          {/* Interior notes & heart/seal centerpiece */}
          <g clipPath={`url(#jar-clip-${palette.id})`}>
            {/* Folded floating notes at depth layers */}
            {visibleNotes.map(({ note, x, y, rotate, scale, depth, catMeta }) => {
              const interactive = Boolean(onNoteClick);
              const tx = depth === -1 ? pxBack : depth === 1 ? pxFront : 0;
              return (
                <g
                  key={note.id}
                  transform={`translate(${x + tx}, ${y + pyShift}) rotate(${rotate}) scale(${scale})`}
                  onClick={interactive ? () => onNoteClick?.(note) : undefined}
                  className={interactive ? "cursor-pointer" : undefined}
                >
                  <rect
                    x="-28"
                    y="-18"
                    width="56"
                    height="36"
                    rx="4"
                    fill={catMeta.paperColor}
                    fillOpacity="0.72"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="1"
                  />
                  <path
                    d="M-28 -18 L0 4 L28 -18"
                    fill="none"
                    stroke="rgba(56,70,51,0.16)"
                    strokeWidth="1.2"
                  />
                </g>
              );
            })}

            {/* Iconic soft floating heart emblem inside jar */}
            <g
              transform={`translate(${180 + pxFront * 0.65}, ${262 + pyShift * 0.7}) scale(${1.05})`}
            >
              <path
                d="M0 32 C-42 6, -48 -32, -16 -36 C-4 -38, 0 -22, 0 -22 C0 -22, 4 -38, 16 -36 C48 -32, 42 6, 0 32 Z"
                fill={palette.charmColor}
                fillOpacity="0.94"
              />
            </g>

            {/* Dropping note animation */}
            {droppingMeta && (
              <motion.g
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, x: 180, y: 220 }
                    : { opacity: 0, x: 180, y: -30, rotate: -20, scale: 1.3 }
                }
                animate={{ opacity: 1, x: 180, y: 250, rotate: 10, scale: 1 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                <rect
                  x="-28"
                  y="-18"
                  width="56"
                  height="36"
                  rx="4"
                  fill={droppingMeta.paperColor}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <circle cx="0" cy="0" r="5" fill={droppingMeta.paperAccent} />
              </motion.g>
            )}
          </g>

          {/* Glossy curved specular highlights */}
          <path
            d="M92 192 C72 222, 68 268, 78 308"
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="15"
            strokeLinecap="round"
            filter="url(#soft-blur)"
            transform={`translate(${pxFront * 0.4}, 0)`}
          />
          <circle
            cx={110 + pxFront * 0.45}
            cy="176"
            r="6"
            fill="rgba(255,255,255,0.8)"
          />
          <path
            d="M274 218 C286 248, 286 286, 276 318"
            fill="none"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Subtle inner rim bounce light */}
          <path
            d="M112 362 Q180 384 248 362"
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Tiny floating sparkle glints */}
          <circle cx="112" cy="186" r="2" fill="rgba(255,255,255,0.9)" />
          <circle cx="242" cy="212" r="2.2" fill="rgba(255,255,255,0.85)" />
          <circle cx="212" cy="342" r="1.8" fill="rgba(255,255,255,0.75)" />

          {/* Dotted string leading to floating gift tag */}
          {tagTitle && (
            <line
              x1={202 + pxFront * 0.5}
              y1={270 + pyShift * 0.5}
              x2="232"
              y2="342"
              stroke="rgba(42,49,38,0.4)"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
          )}
        </svg>

        {/* Live floating HTML gift tag (crisp text at any viewport size) */}
        {tagTitle && (
          <div className="absolute -bottom-1 -right-2 sm:-right-6 z-20 rotate-[4deg] bg-white/95 border border-forest/10 rounded-[14px] px-3.5 py-2.5 shadow-[0_10px_28px_rgba(42,49,38,0.14)] max-w-[185px] sm:max-w-[215px]">
            <div className="flex items-start gap-2">
              <span className="mt-1 w-2.5 h-2.5 rounded-full border border-forest/25 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-[13px] font-bold text-forest leading-tight truncate">
                  {tagTitle}
                </p>
                {tagSubtitle && (
                  <p className="text-[11px] text-ink-muted truncate mt-0.5">
                    {tagSubtitle}
                  </p>
                )}
                {tagDate && (
                  <p className="text-[10px] font-semibold text-rose mt-1 tabular-nums-expressive truncate">
                    Opens {tagDate}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {showCountTag && (
        <p className="mt-4 text-xs font-medium text-ink-muted/90 text-center">
          {interactive3D && !prefersReducedMotion ? (
            <span>Drag the Jar to spin it · </span>
          ) : null}
          <strong className="text-forest font-bold tabular-nums-expressive">{notes.length}</strong>{" "}
          {notes.length === 1 ? "note" : "notes"} inside · {label}
        </p>
      )}
    </div>
  );
}
