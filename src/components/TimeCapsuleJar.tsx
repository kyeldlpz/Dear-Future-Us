"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CATEGORY_MAP, type ContributionCategoryId } from "@/lib/constants";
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

interface SimBody {
  id: string;
  category: string;
  is_mine?: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  z: number; // -1 back, 0 mid, 1 front
  scale: number;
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
// Elliptical interior cavity of the rounded jar
const JAR_CX = 180;
const JAR_CY = 272;
const JAR_RX = 104;
const JAR_RY = 94;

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
  const palette = useMemo(() => getJarPalette(jarTheme), [jarTheme]);

  // Persistent physics state in refs for 60fps smooth tumbling
  const bodiesRef = useRef<SimBody[]>([]);
  const jarMotionRef = useRef({
    rotY: 0,
    rotX: 0,
    vRotY: 0,
    vRotX: 0,
    tagAngle: 4,
    tagVel: 0,
    dragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
  });

  const [frameState, setFrameState] = useState<{
    bodies: SimBody[];
    rotX: number;
    rotY: number;
    tagAngle: number;
  }>({ bodies: [], rotX: 0, rotY: 0, tagAngle: 4 });

  // Sync incoming notes into physics bodies without resetting existing ones
  useEffect(() => {
    const slice = notes.slice(-MAX_RENDERED_NOTES);
    const existingMap = new Map(bodiesRef.current.map((b) => [b.id, b]));
    const next: SimBody[] = [];

    slice.forEach((n, idx) => {
      const existing = existingMap.get(n.id);
      if (existing) {
        next.push(existing);
        return;
      }
      const rand = seededRandom(n.placement_seed || idx * 7919 + 42);
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const isNew = bodiesRef.current.length > 0;
      next.push({
        id: n.id,
        category: n.category,
        is_mine: n.is_mine,
        x: isNew ? JAR_CX + (rand() - 0.5) * 40 : 122 + col * 38 + (rand() - 0.5) * 20,
        y: isNew ? 168 : Math.max(200, Math.min(344, 338 - row * 24 + (rand() - 0.5) * 14)),
        vx: (rand() - 0.5) * (isNew ? 3.5 : 0.4),
        vy: isNew ? 2.2 : 0,
        angle: (rand() - 0.5) * 60,
        vAngle: (rand() - 0.5) * (isNew ? 8 : 0),
        z: idx % 3 === 0 ? -1 : idx % 3 === 1 ? 0 : 1,
        scale: 0.88 + rand() * 0.22,
      });
    });

    bodiesRef.current = next;
    setFrameState((prev) => ({ ...prev, bodies: next.map((b) => ({ ...b })) }));
  }, [notes]);

  // Real-time gravity, wall-bounce, and drag-inertia animation loop
  useEffect(() => {
    if (prefersReducedMotion) return;
    let rafId = 0;

    const tick = () => {
      const m = jarMotionRef.current;

      // Spring-damp jar rotation back softly when released (after spinning freely)
      if (!m.dragging) {
        m.rotY += m.vRotY;
        m.rotX += m.vRotX;
        m.vRotY *= 0.92;
        m.vRotX *= 0.92;
        // Soft spring back toward front
        m.vRotY += -m.rotY * 0.012;
        m.vRotX += -m.rotX * 0.02;
        m.rotY = Math.max(-42, Math.min(42, m.rotY));
        m.rotX = Math.max(-22, Math.min(22, m.rotX));
      }

      // Pendulum physics for the hanging tag
      m.tagVel += -(m.tagAngle - 4) * 0.085 - m.vRotY * 0.25;
      m.tagVel *= 0.88;
      m.tagAngle += m.tagVel;
      m.tagAngle = Math.max(-28, Math.min(32, m.tagAngle));

      const bodies = bodiesRef.current;
      const lateralForce = m.vRotY * 0.34;
      const verticalShake = m.vRotX * -0.22;

      // Update each note inside the rounded glass cavity
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i]!;
        // Gravity + jar shake forces (depth affects how strongly notes shift!)
        const depthFactor = b.z === -1 ? 0.72 : b.z === 1 ? 1.25 : 1;
        b.vx += lateralForce * depthFactor;
        b.vy += 0.38 + verticalShake * depthFactor;
        // Air drag
        b.vx *= 0.96;
        b.vy *= 0.97;
        b.vAngle *= 0.93;

        // Tumble angle subtly with horizontal speed
        b.vAngle += b.vx * 0.35;

        b.x += b.vx;
        b.y += b.vy;
        b.angle += b.vAngle;

        // Elliptical jar interior collision
        const dx = (b.x - JAR_CX) / JAR_RX;
        const dy = (b.y - JAR_CY) / JAR_RY;
        const distSq = dx * dx + dy * dy;
        if (distSq > 1) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          b.x = JAR_CX + nx * JAR_RX;
          b.y = JAR_CY + ny * JAR_RY;

          // Reflect velocity gently with paper damping
          const dot = b.vx * nx + b.vy * ny;
          if (dot > 0) {
            b.vx -= 1.32 * dot * nx;
            b.vy -= 1.32 * dot * ny;
            b.vx *= 0.82;
            b.vy *= 0.72;
          }
          // Floor friction settles notes nicely
          if (ny > 0.5) {
            b.vx *= 0.86;
            b.vAngle *= 0.78;
          }
        }
      }

      // Soft note-to-note separation so they pile organically instead of overlapping identically
      const minDist = 34;
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i]!;
          const b = bodies[j]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dSq = dx * dx + dy * dy;
          if (dSq > 0.01 && dSq < minDist * minDist) {
            const d = Math.sqrt(dSq);
            const push = (minDist - d) * 0.04;
            const ux = dx / d;
            const uy = dy / d;
            a.x -= ux * push;
            a.y -= uy * push;
            b.x += ux * push;
            b.y += uy * push;
          }
        }
      }

      setFrameState({
        bodies: bodies.map((b) => ({ ...b })),
        rotX: m.rotX,
        rotY: m.rotY,
        tagAngle: m.tagAngle,
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  // Global window drag listeners so dragging never gets stuck or drops outside SVG
  const endDrag = useCallback(() => {
    jarMotionRef.current.dragging = false;
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const m = jarMotionRef.current;
      if (!m.dragging) return;
      const dx = e.clientX - m.lastPointerX;
      const dy = e.clientY - m.lastPointerY;
      m.lastPointerX = e.clientX;
      m.lastPointerY = e.clientY;

      // Impart direct spin & shake velocity!
      m.vRotY = Math.max(-14, Math.min(14, dx * 0.48));
      m.vRotX = Math.max(-10, Math.min(10, -dy * 0.36));
      m.rotY = Math.max(-42, Math.min(42, m.rotY + dx * 0.34));
      m.rotX = Math.max(-22, Math.min(22, m.rotX - dy * 0.24));

      // Extra lively impulse to notes when shaking quickly
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        for (const b of bodiesRef.current) {
          b.vx += dx * 0.28 * (b.z === 1 ? 1.2 : 0.85);
          b.vy += dy * 0.22 - Math.abs(dx) * 0.08;
          b.vAngle += dx * 0.4;
        }
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [endDrag]);

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive3D || prefersReducedMotion) return;
    // Allow clicking individual notes in reveal mode without starting drag
    if ((e.target as HTMLElement)?.closest("[data-note-btn='true']")) return;
    const m = jarMotionRef.current;
    m.dragging = true;
    m.lastPointerX = e.clientX;
    m.lastPointerY = e.clientY;
  };

  const sizeClass =
    size === "sm"
      ? "w-[220px] max-w-full"
      : size === "md"
        ? "w-[280px] sm:w-[330px] max-w-full"
        : "w-[300px] sm:w-[370px] md:w-[410px] max-w-full";

  const { rotX, rotY, tagAngle, bodies } = frameState;
  const pxFront = rotY * 0.42;
  const pyShift = rotX * -0.3;
  const droppingMeta = droppingNoteCategory
    ? CATEGORY_MAP[droppingNoteCategory as ContributionCategoryId] ?? CATEGORY_MAP.custom
    : null;

  return (
    <div
      className={cn("relative mx-auto flex flex-col items-center select-none", sizeClass, className)}
      style={{ perspective: "1200px" }}
    >
      <div
        onPointerDown={startDrag}
        className="w-full touch-none cursor-grab active:cursor-grabbing relative"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          willChange: "transform",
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

          {/* Ground contact shadow drifting with 3D spin */}
          <ellipse
            cx={180 - rotY * 1.4}
            cy="404"
            rx="104"
            ry="15"
            fill="url(#jar-ground-shadow)"
          />

          {/* Sculpted rounded bow */}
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
              <path
                d="M174 88 C142 32, 84 42, 88 92 C90 112, 134 108, 174 96 Z"
                fill={palette.bowColor}
              />
              <path
                d="M158 88 C136 52, 102 58, 104 86 C106 96, 132 96, 158 92 Z"
                fill="rgba(255,255,255,0.22)"
              />
              <path
                d="M186 88 C218 32, 276 42, 272 92 C270 112, 226 108, 186 96 Z"
                fill={palette.bowColor}
              />
              <path
                d="M202 88 C224 52, 258 58, 256 86 C254 96, 228 96, 202 92 Z"
                fill="rgba(0,0,0,0.14)"
              />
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
          <rect x="134" y="124" width="12" height="24" rx="6" fill="rgba(255,255,255,0.55)" />

          {/* Main sculpted rounded glass body */}
          <path
            d="M126 146 C62 152, 46 212, 48 272 C50 342, 82 392, 180 392 C278 392, 310 342, 312 272 C314 212, 298 152, 234 146 Z"
            fill={`url(#body-${palette.id})`}
          />

          {/* Physics-simulated notes tumbling inside the jar */}
          <g clipPath={`url(#jar-clip-${palette.id})`}>
            {bodies.map((b) => {
              const catMeta =
                CATEGORY_MAP[b.category as ContributionCategoryId] ?? CATEGORY_MAP.custom;
              const interactive = Boolean(onNoteClick);

              return (
                <g
                  key={b.id}
                  data-note-btn={interactive ? "true" : undefined}
                  transform={`translate(${b.x}, ${b.y}) rotate(${b.angle}) scale(${b.scale})`}
                  onClick={
                    interactive
                      ? () =>
                          onNoteClick?.({
                            id: b.id,
                            category: b.category,
                            placement_seed: 0,
                            is_mine: b.is_mine,
                          })
                      : undefined
                  }
                  className={interactive ? "cursor-pointer" : undefined}
                >
                  <rect
                    x="-28"
                    y="-18"
                    width="56"
                    height="36"
                    rx="4"
                    fill="rgba(42,49,38,0.14)"
                    transform="translate(2, 3)"
                  />
                  <rect
                    x="-28"
                    y="-18"
                    width="56"
                    height="36"
                    rx="4"
                    fill={catMeta.paperColor}
                    fillOpacity="0.92"
                    stroke="rgba(255,255,255,0.65)"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M-28 -18 L0 4 L28 -18"
                    fill="none"
                    stroke="rgba(56,70,51,0.2)"
                    strokeWidth="1.3"
                  />
                  <circle cx="0" cy="4" r="3.5" fill={catMeta.paperAccent} opacity="0.9" />
                </g>
              );
            })}

            {/* Soft floating heart centerpiece drifting gently with jar tilt */}
            <g transform={`translate(${180 + pxFront * 0.65}, ${252 + pyShift * 0.7})`}>
              <path
                d="M0 30 C-40 5, -46 -30, -15 -34 C-4 -36, 0 -21, 0 -21 C0 -21, 4 -36, 15 -34 C46 -30, 40 5, 0 30 Z"
                fill={palette.charmColor}
                fillOpacity="0.92"
              />
            </g>

            {droppingMeta && (
              <motion.g
                initial={{ opacity: 1, x: 180, y: 120, rotate: -18 }}
                animate={{ opacity: 0, x: 180, y: 220, rotate: 12 }}
                transition={{ duration: 0.45 }}
              >
                <rect x="-26" y="-16" width="52" height="32" rx="4" fill={droppingMeta.paperColor} />
              </motion.g>
            )}
          </g>

          {/* Glossy curved glass highlights */}
          <path
            d="M92 192 C72 222, 68 268, 78 308"
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="15"
            strokeLinecap="round"
            filter="url(#soft-blur)"
            transform={`translate(${pxFront * 0.4}, 0)`}
          />
          <circle cx={110 + pxFront * 0.45} cy="176" r="6" fill="rgba(255,255,255,0.8)" />
          <path
            d="M274 218 C286 248, 286 286, 276 318"
            fill="none"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M112 362 Q180 384 248 362"
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Dotted string leading to swinging tag */}
          {tagTitle && (
            <line
              x1={202 + pxFront * 0.5}
              y1={266 + pyShift * 0.5}
              x2={232 + tagAngle * 0.9}
              y2="342"
              stroke="rgba(42,49,38,0.38)"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
          )}
        </svg>

        {/* Pendulum-swinging HTML gift tag */}
        {tagTitle && (
          <div
            className="absolute -bottom-1 -right-2 sm:-right-6 z-20 bg-white/95 border border-forest/10 rounded-[14px] px-3.5 py-2.5 shadow-[0_10px_28px_rgba(42,49,38,0.14)] max-w-[185px] sm:max-w-[215px] pointer-events-none"
            style={{
              transform: `rotate(${tagAngle}deg)`,
              transformOrigin: "top left",
            }}
          >
            <div className="flex items-start gap-2">
              <span className="mt-1 w-2.5 h-2.5 rounded-full border border-forest/25 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-[13px] font-bold text-forest leading-tight truncate">
                  {tagTitle}
                </p>
                {tagSubtitle && (
                  <p className="text-[11px] text-ink-muted truncate mt-0.5">{tagSubtitle}</p>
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
            <span>Drag &amp; shake the Jar · </span>
          ) : null}
          <strong className="text-forest font-bold tabular-nums-expressive">{notes.length}</strong>{" "}
          {notes.length === 1 ? "note" : "notes"} inside · {label}
        </p>
      )}
    </div>
  );
}
