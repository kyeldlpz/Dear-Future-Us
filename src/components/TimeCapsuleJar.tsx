"use client";

import React, { useMemo, useRef, useState } from "react";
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
  interactive3D?: boolean;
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
  interactive3D = true,
  label = "2027",
}: TimeCapsuleJarProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const theme = useMemo(
    () => JAR_THEMES.find((t) => t.id === jarTheme) ?? JAR_THEMES[0]!,
    [jarTheme]
  );

  const visibleNotes = useMemo(() => {
    const slice = notes.slice(-MAX_RENDERED_NOTES);
    return slice.map((note, idx) => {
      const rand = seededRandom(note.placement_seed || idx * 7919 + 42);
      const row = Math.floor(idx / 5);
      const colSlot = idx % 5;
      const baseY = 342 - row * 24 + (rand() - 0.5) * 10;
      const y = Math.max(142, Math.min(350, baseY));
      const xSpread = 152;
      const baseX = 96 + (colSlot + 0.5) * (xSpread / 5) + (rand() - 0.5) * 26;
      const x = Math.max(82, Math.min(258, baseX));
      const rotate = (rand() - 0.5) * 58;
      const scale = 0.88 + rand() * 0.24;
      // Depth layer: -1 = back, 0 = mid, 1 = front (for 3D parallax!)
      const depth = idx % 3 === 0 ? -1 : idx % 3 === 1 ? 0 : 1;
      const catMeta =
        CATEGORY_MAP[note.category as ContributionCategoryId] ?? CATEGORY_MAP.custom;

      return {
        note,
        x,
        y,
        rotate,
        scale,
        depth,
        paperColor: catMeta.paperColor,
        paperAccent: catMeta.paperAccent,
      };
    });
  }, [notes]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive3D || prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateY: (px - 0.5) * 22,
      rotateX: (0.5 - py) * 14,
    });
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const sizeClass =
    size === "sm"
      ? "w-[210px] max-w-full"
      : size === "md"
        ? "w-[270px] sm:w-[310px] max-w-full"
        : "w-[285px] sm:w-[345px] md:w-[390px] max-w-full";

  const overflowCount = Math.max(0, notes.length - MAX_RENDERED_NOTES);
  const droppingMeta = droppingNoteCategory
    ? CATEGORY_MAP[droppingNoteCategory as ContributionCategoryId] ?? CATEGORY_MAP.custom
    : null;

  // Parallax shifts based on current 3D tilt angle
  const backShiftX = tilt.rotateY * -0.45;
  const frontShiftX = tilt.rotateY * 0.55;
  const backShiftY = tilt.rotateX * 0.3;
  const frontShiftY = tilt.rotateX * -0.35;

  return (
    <div
      className={cn("relative mx-auto flex flex-col items-center select-none", sizeClass, className)}
      style={{ perspective: "1100px" }}
    >
      <div
        ref={stageRef}
        onPointerEnter={() => setIsHovering(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="w-full touch-pan-y cursor-grab active:cursor-grabbing"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: isHovering
            ? "transform 90ms ease-out"
            : "transform 520ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <svg
          viewBox="0 0 340 435"
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={`Interactive 3D time capsule jar holding ${notes.length} sealed ${notes.length === 1 ? "note" : "notes"}`}
        >
          <defs>
            <clipPath id="jar-interior-clip-3d">
              <path d="M98 118 Q62 130 58 176 L58 340 Q58 386 108 388 L232 388 Q282 386 282 340 L282 176 Q278 130 242 118 Z" />
            </clipPath>
            <linearGradient id="glass-body-3d" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,255,255,0.52)" />
              <stop offset="22%" stopColor={theme.glassTint} />
              <stop offset="50%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="78%" stopColor={theme.glassTint} />
              <stop offset="100%" stopColor="rgba(56,70,51,0.16)" />
            </linearGradient>
            <linearGradient id="glass-shine-left-3d" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
            <linearGradient id="glass-shine-right-3d" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
            <linearGradient id="lid-cylinder-3d" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#242E20" stopOpacity="0.45" />
              <stop offset="25%" stopColor={theme.lidColor} />
              <stop offset="52%" stopColor="#FCF9F2" stopOpacity="0.22" />
              <stop offset="78%" stopColor={theme.lidColor} />
              <stop offset="100%" stopColor="#1B2218" stopOpacity="0.65" />
            </linearGradient>
            <radialGradient id="jar-floor-shadow-3d" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(42,49,38,0.34)" />
              <stop offset="65%" stopColor="rgba(42,49,38,0.12)" />
              <stop offset="100%" stopColor="rgba(42,49,38,0)" />
            </radialGradient>
            <radialGradient id="jar-base-glass-ring" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
              <stop offset="75%" stopColor="rgba(100,120,90,0.18)" />
              <stop offset="100%" stopColor="rgba(56,70,51,0.35)" />
            </radialGradient>
          </defs>

          {/* 3D contact shadow drifting opposite to tilt */}
          <ellipse
            cx={170 - tilt.rotateY * 1.1}
            cy="404"
            rx="116"
            ry="16"
            fill="url(#jar-floor-shadow-3d)"
          />

          {/* Cylindrical glass back body & base refraction ring */}
          <g transform={`translate(${backShiftX * 0.4}, ${backShiftY * 0.4})`}>
            <path
              d="M98 118 Q62 130 58 176 L58 340 Q58 386 108 388 L232 388 Q282 386 282 340 L282 176 Q278 130 242 118 Z"
              fill="url(#glass-body-3d)"
              stroke="#384633"
              strokeOpacity="0.22"
              strokeWidth="1.8"
            />
            <ellipse
              cx="170"
              cy="374"
              rx="96"
              ry="14"
              fill="url(#jar-base-glass-ring)"
            />
          </g>

          {/* Multi-depth parallax folded notes inside jar */}
          <g clipPath="url(#jar-interior-clip-3d)">
            {overflowCount > 0 && (
              <rect
                x="58"
                y="265"
                width="224"
                height="125"
                fill="#EFE4CA"
                opacity="0.72"
              />
            )}

            {visibleNotes.map(({ note, x, y, rotate, scale, depth, paperColor, paperAccent }) => {
              const interactive = Boolean(onNoteClick);
              const px = depth === -1 ? backShiftX : depth === 1 ? frontShiftX : 0;
              const py = depth === -1 ? backShiftY : depth === 1 ? frontShiftY : 0;

              return (
                <g
                  key={note.id}
                  transform={`translate(${x + px}, ${y + py}) rotate(${rotate}) scale(${scale})`}
                  onClick={interactive ? () => onNoteClick?.(note) : undefined}
                  className={interactive ? "cursor-pointer transition-opacity hover:opacity-90" : undefined}
                  role={interactive ? "button" : undefined}
                  aria-label={interactive ? `Open ${note.category} note` : undefined}
                >
                  {/* 3D contact shadow under folded paper */}
                  <rect
                    x="-24"
                    y="-12"
                    width="48"
                    height="28"
                    rx="2"
                    fill="rgba(42,49,38,0.18)"
                    transform="translate(2.5, 3.5)"
                  />
                  {/* Paper slip body */}
                  <rect
                    x="-24"
                    y="-14"
                    width="48"
                    height="28"
                    rx="2"
                    fill={paperColor}
                    stroke="#384633"
                    strokeOpacity="0.28"
                    strokeWidth="1"
                  />
                  {/* Upper flap crease shading */}
                  <path
                    d="M-24 -14 L0 3 L24 -14 Z"
                    fill="rgba(255,255,255,0.34)"
                  />
                  <path
                    d="M-24 -14 L0 3 L24 -14"
                    fill="none"
                    stroke="#384633"
                    strokeOpacity="0.24"
                    strokeWidth="1"
                  />
                  {/* Wax dot with tiny specular glint */}
                  <circle cx="0" cy="3" r="4.2" fill={paperAccent} stroke="rgba(255,255,255,0.75)" strokeWidth="0.9" />
                  <circle cx="-1.3" cy="1.8" r="1" fill="rgba(255,255,255,0.7)" />
                  {note.is_mine && (
                    <circle cx="17" cy="-8" r="2.3" fill="#384633" />
                  )}
                </g>
              );
            })}

            {/* Dropping note animation */}
            {droppingMeta && (
              <motion.g
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, x: 170, y: 210 }
                    : { opacity: 0, x: 170, y: -40, rotate: -22, scale: 1.38 }
                }
                animate={{ opacity: 1, x: 170, y: 222, rotate: 9, scale: 1 }}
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
                  strokeOpacity="0.38"
                  strokeWidth="1"
                />
                <circle cx="0" cy="4" r="4.8" fill={droppingMeta.paperAccent} />
              </motion.g>
            )}
          </g>

          {/* Moving specular glass highlights */}
          <g transform={`translate(${frontShiftX * 0.65}, ${frontShiftY * 0.2})`}>
            <path
              d="M84 146 Q74 160 74 188 L74 334 Q74 358 88 370"
              fill="none"
              stroke="url(#glass-shine-left-3d)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M99 156 L99 300"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M262 174 L262 328"
              fill="none"
              stroke="url(#glass-shine-right-3d)"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </g>

          {/* Thick outer glass silhouette */}
          <path
            d="M98 118 Q62 130 58 176 L58 340 Q58 386 108 388 L232 388 Q282 386 282 340 L282 176 Q278 130 242 118"
            fill="none"
            stroke="#384633"
            strokeOpacity="0.48"
            strokeWidth="2.2"
          />

          {/* Ribbon twine wrap */}
          <path
            d="M94 114 Q170 129 246 114"
            fill="none"
            stroke={theme.ribbonColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M96 121 Q170 136 244 121"
            fill="none"
            stroke={theme.ribbonColor}
            strokeOpacity="0.72"
            strokeWidth="2.2"
          />

          {/* Hanging die-cut paper tag swinging slightly with tilt */}
          <g transform={`translate(${232 + frontShiftX * 0.8}, 128) rotate(${12 - tilt.rotateY * 0.45})`}>
            <line x1="0" y1="-8" x2="4" y2="12" stroke="#384633" strokeOpacity="0.45" strokeWidth="1.2" />
            <rect
              x="-20"
              y="12"
              width="48"
              height="30"
              rx="3"
              fill="rgba(42,49,38,0.12)"
              transform="translate(2, 3)"
            />
            <rect
              x="-20"
              y="10"
              width="48"
              height="30"
              rx="3"
              fill="#FCF9F2"
              stroke="#384633"
              strokeOpacity="0.34"
              strokeWidth="1.2"
            />
            <circle cx="4" cy="15" r="2" fill={theme.ribbonColor} />
            <text
              x="4"
              y="32"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="800"
              fill="#384633"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {label}
            </text>
          </g>

          {/* 3D glass rim neck */}
          <rect
            x="96"
            y="96"
            width="148"
            height="20"
            rx="6"
            fill="#FCF9F2"
            fillOpacity="0.62"
            stroke="#384633"
            strokeOpacity="0.44"
            strokeWidth="1.8"
          />
          <ellipse cx="170" cy="96" rx="72" ry="6" fill="rgba(255,255,255,0.45)" stroke="#384633" strokeOpacity="0.22" strokeWidth="1" />

          {/* Animated 3D Cylindrical Lid */}
          <motion.g
            animate={
              lidOpen
                ? prefersReducedMotion
                  ? { opacity: 0.4, y: -24 }
                  : { y: -68, rotate: -24, x: -28 }
                : { y: 0, rotate: 0, x: 0 }
            }
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "100px 92px" }}
          >
            <rect
              x="104"
              y="64"
              width="132"
              height="34"
              rx="5"
              fill={theme.lidColor}
              stroke="#242E20"
              strokeOpacity="0.48"
              strokeWidth="1.5"
            />
            <rect
              x="104"
              y="64"
              width="132"
              height="34"
              rx="5"
              fill="url(#lid-cylinder-3d)"
            />
            {/* Top cap */}
            <rect
              x="92"
              y="54"
              width="156"
              height="14"
              rx="6"
              fill={theme.lidColor}
              stroke="#242E20"
              strokeOpacity="0.48"
              strokeWidth="1.5"
            />
            <ellipse cx="170" cy="54" rx="74" ry="5" fill="rgba(255,255,255,0.22)" />
            {/* Front wax seal medallion */}
            <circle cx="170" cy="82" r="10" fill={theme.ribbonColor} stroke="rgba(247,241,229,0.75)" strokeWidth="1.2" />
            <circle cx="167" cy="79" r="2.2" fill="rgba(255,255,255,0.45)" />
          </motion.g>
        </svg>
      </div>

      {showCountTag && (
        <div className="mt-2 flex items-center gap-2 text-xs font-medium text-ink-muted tabular-nums-expressive">
          <span className="inline-block w-2 h-2 rounded-full bg-sage" />
          <span>
            <strong className="text-forest font-bold">{notes.length}</strong>{" "}
            {notes.length === 1 ? "folded note" : "folded notes"} sealed inside
          </span>
          {interactive3D && !prefersReducedMotion && (
            <span className="hidden sm:inline text-[11px] opacity-65">· move to tilt 3D</span>
          )}
          {overflowCount > 0 && (
            <span className="text-[11px] opacity-75">(latest {MAX_RENDERED_NOTES})</span>
          )}
        </div>
      )}
    </div>
  );
}
