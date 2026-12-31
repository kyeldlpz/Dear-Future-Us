"use client";

import React, { useMemo } from "react";
import { useReducedMotion } from "motion/react";

export type OccasionAtmosphereId =
  | "new-year"
  | "barkada"
  | "future-self"
  | "family"
  | "graduation"
  | "christmas"
  | "wedding"
  | "thank-you";

export interface OccasionThemeConfig {
  id: OccasionAtmosphereId;
  stageBg: string;
  textTone: "dark" | "light";
  particleType: "snowflakes" | "confetti" | "hearts" | "organic" | "moons" | "fireworks";
  particleColors: string[];
  hasHills?: boolean;
}

export const OCCASION_THEMES: Record<OccasionAtmosphereId, OccasionThemeConfig> = {
  "new-year": {
    id: "new-year",
    stageBg: "radial-gradient(circle at 38% 30%, #241948 0%, #130F2E 58%, #09061A 100%)",
    textTone: "light",
    particleType: "fireworks",
    particleColors: ["#F2D35B", "#FF5FA2", "#67E8F9", "#B784FF"],
  },
  barkada: {
    id: "barkada",
    stageBg: "linear-gradient(155deg, #96DFE3 0%, #62BEC6 55%, #2A7F9E 100%)",
    textTone: "light",
    particleType: "organic",
    particleColors: ["#F2D35B", "#FFFDF8", "#F08C83", "#C8322B", "#1F2A44"],
  },
  graduation: {
    id: "graduation",
    stageBg: "linear-gradient(155deg, #E2D6FA 0%, #B8A1EE 52%, #7D63C9 100%)",
    textTone: "light",
    particleType: "confetti",
    particleColors: ["#F2D35B", "#C8322B", "#FFFFFF", "#85CED1", "#F08C83"],
  },
  christmas: {
    id: "christmas",
    stageBg: "radial-gradient(circle at 30% 25%, #2D5242 0%, #1B362B 58%, #0D1E17 100%)",
    textTone: "light",
    particleType: "snowflakes",
    particleColors: ["#FFFFFF", "#D8F0F8"],
    hasHills: true,
  },
  wedding: {
    id: "wedding",
    stageBg: "linear-gradient(155deg, #FBE2DE 0%, #F0B4AE 55%, #D9817B 100%)",
    textTone: "light",
    particleType: "hearts",
    particleColors: ["#FFFFFF", "#FFE6EE", "#E84A7F", "#F7EBD8"],
  },
  "future-self": {
    id: "future-self",
    stageBg: "linear-gradient(155deg, #2A7F9E 0%, #1F4E6A 55%, #122138 100%)",
    textTone: "light",
    particleType: "moons",
    particleColors: ["#F2D35B", "#CFE8E2", "#FFFFFF"],
  },
  family: {
    id: "family",
    stageBg: "linear-gradient(155deg, #F2D35B 0%, #E6B555 55%, #C8894B 100%)",
    textTone: "dark",
    particleType: "organic",
    particleColors: ["#FFFDF8", "#C8322B", "#2A7F9E", "#F08C83"],
  },
  "thank-you": {
    id: "thank-you",
    stageBg: "linear-gradient(155deg, #85CED1 0%, #4BA3B5 55%, #2A7F9E 100%)",
    textTone: "light",
    particleType: "hearts",
    particleColors: ["#FFFFFF", "#F2D35B", "#F08C83"],
  },
};

function SnowflakeSvg({ variant, size, color }: { variant: number; size: number; color: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      {variant % 3 === 0 ? (
        // Classic 6-point branched crystal
        Array.from({ length: 6 }).map((_, i) => (
          <g key={i} transform={`rotate(${i * 60} 32 32)`}>
            <line x1="32" y1="32" x2="32" y2="6" />
            <polyline points="24,14 32,20 40,14" />
            <polyline points="26,23 32,27 38,23" />
          </g>
        ))
      ) : variant % 3 === 1 ? (
        // Hollow star 8-point crystal
        <>
          <circle cx="32" cy="32" r="5" />
          {Array.from({ length: 8 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 45} 32 32)`}>
              <line x1="32" y1="26" x2="32" y2="8" />
              <polyline points="26,16 32,10 38,16" />
            </g>
          ))}
        </>
      ) : (
        // Geometric diamond snowflake
        <>
          <polygon points="32,8 37,22 51,14 42,27 56,32 42,37 51,50 37,42 32,56 27,42 13,50 22,37 8,32 22,27 13,14 27,22" fill={color} fillOpacity="0.25" />
        </>
      )}
    </svg>
  );
}

function OrganicShapeSvg({ variant, size, color }: { variant: number; size: number; color: string }) {
  const paths = [
    // Bold rounded asterisk flower
    "M32 6 C38 6 40 16 40 20 C44 17 52 12 56 18 C60 24 50 28 47 32 C50 36 60 40 56 46 C52 52 44 47 40 44 C40 48 38 58 32 58 C26 58 24 48 24 44 C20 47 12 52 8 46 C4 40 14 36 17 32 C14 28 4 24 8 18 C12 12 20 17 24 20 C24 16 26 6 32 6 Z",
    // Chunky cloud blob
    "M18 46 C9 46 6 38 11 32 C8 22 18 16 26 20 C31 11 45 13 47 23 C56 23 60 32 54 39 C58 45 50 48 44 46 Z",
    // Organic bumpy star
    "M32 8 L40 20 L55 21 L47 34 L52 49 L37 46 L27 56 L22 42 L8 39 L17 27 L15 12 L29 17 Z",
    // Rounded chunky heart
    "M32 54 C12 40 6 24 17 15 C24 10 30 16 32 20 C34 16 40 10 47 15 C58 24 52 40 32 54 Z",
  ];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      <path d={paths[variant % paths.length]} fill={color} />
    </svg>
  );
}

function HeartSvg({ variant, size, color }: { variant: number; size: number; color: string }) {
  const heart = "M32 53 C13 40 7 25 18 15 C25 9 31 15 32 19 C33 15 39 9 46 15 C57 25 51 40 32 53 Z";
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {variant % 3 === 0 ? (
        <path d={heart} fill="none" stroke={color} strokeWidth="4.5" strokeLinejoin="round" />
      ) : variant % 3 === 1 ? (
        <>
          <path d={heart} fill={color} fillOpacity="0.92" />
          <path d="M21 20 C24 16 28 18 28 22" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </>
      ) : (
        <path d={heart} fill="#FFFFFF" fillOpacity="0.4" stroke={color} strokeWidth="4" />
      )}
    </svg>
  );
}

export function OccasionAtmosphere({
  occasionId,
}: {
  occasionId: OccasionAtmosphereId;
}) {
  const prefersReducedMotion = useReducedMotion();
  const theme = OCCASION_THEMES[occasionId] ?? OCCASION_THEMES.barkada;

  const items = useMemo(() => {
    if (prefersReducedMotion) return [];
    const count = theme.particleType === "snowflakes" ? 20 : 18;
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${(i * 29 + 6) % 94}%`,
      top: `${(i * 31 + 7) % 90}%`,
      size:
        theme.particleType === "snowflakes"
          ? 24 + (i % 3) * 14
          : theme.particleType === "organic"
            ? 32 + (i % 3) * 20
            : theme.particleType === "hearts"
              ? 22 + (i % 3) * 14
              : 14 + (i % 3) * 10,
      color: theme.particleColors[i % theme.particleColors.length] ?? "#FFFFFF",
      delay: `${(i * 0.42) % 6}s`,
      duration: `${6 + (i % 5)}s`,
      rot: (i * 41) % 360,
    }));
  }, [theme, prefersReducedMotion]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Real glowing multi-ray chrysanthemum fireworks for New Year 2027 */}
      {theme.particleType === "fireworks" && !prefersReducedMotion && (
        <>
          {[
            { left: "4%", top: "6%", size: 220, color: "#B784FF", delay: "0s", dur: "3.8s" },
            { left: "42%", top: "2%", size: 250, color: "#F2D35B", delay: "1.0s", dur: "4.2s" },
            { left: "26%", top: "38%", size: 175, color: "#FF5FA2", delay: "2.1s", dur: "3.6s" },
            { left: "5%", top: "54%", size: 200, color: "#67E8F9", delay: "1.5s", dur: "4.0s" },
            { left: "50%", top: "52%", size: 190, color: "#FF5FA2", delay: "0.4s", dur: "3.9s" },
          ].map((fw, idx) => (
            <div
              key={`fw-${idx}`}
              className="absolute"
              style={{ left: fw.left, top: fw.top, width: fw.size, height: fw.size }}
            >
              {/* Dotted rising rocket trail */}
              <div
                className="w-px border-l-2 border-dotted absolute left-1/2 -translate-x-1/2"
                style={{
                  top: "50%",
                  height: "140px",
                  borderColor: `${fw.color}66`,
                }}
              />
              <svg
                viewBox="0 0 200 200"
                className="w-full h-full animate-firework-burst"
                style={{
                  animationDelay: fw.delay,
                  animationDuration: fw.dur,
                  filter: `drop-shadow(0 0 8px ${fw.color})`,
                }}
              >
                {Array.from({ length: 24 }).map((_, ray) => {
                  const a = (ray / 24) * Math.PI * 2;
                  const inner = 16;
                  const outer = ray % 2 === 0 ? 86 : 68;
                  const x1 = 100 + Math.cos(a) * inner;
                  const y1 = 100 + Math.sin(a) * inner;
                  const x2 = 100 + Math.cos(a) * outer;
                  const y2 = 100 + Math.sin(a) * outer;
                  return (
                    <g key={ray}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={fw.color}
                        strokeWidth={ray % 2 === 0 ? "2.8" : "2"}
                        strokeLinecap="round"
                      />
                      <circle cx={x2} cy={y2} r={ray % 2 === 0 ? "3.4" : "2.4"} fill="#FFFFFF" />
                    </g>
                  );
                })}
                <circle cx="100" cy="100" r="14" fill="#18122E" fillOpacity="0.85" />
              </svg>
            </div>
          ))}
          {/* Twinkling distant stars */}
          {items.map((p) => (
            <svg
              key={`st-${p.id}`}
              viewBox="0 0 24 24"
              className="absolute animate-pulse"
              style={{
                left: p.left,
                top: p.top,
                width: `${6 + (p.id % 3) * 5}px`,
                height: `${6 + (p.id % 3) * 5}px`,
                fill: p.id % 3 === 0 ? "#F2D35B" : "#FFFFFF",
                animationDelay: p.delay,
              }}
            >
              <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
            </svg>
          ))}
        </>
      )}

      {/* Detailed geometric crystal snowflakes */}
      {theme.particleType === "snowflakes" &&
        items.map((p) => (
          <div
            key={p.id}
            className="absolute animate-snow-fall"
            style={{
              left: p.left,
              top: "-42px",
              animationDelay: `-${(p.id * 0.9) % 10}s`,
              animationDuration: `${7 + (p.id % 5)}s`,
              opacity: 0.88,
            }}
          >
            <SnowflakeSvg variant={p.id} size={p.size} color={p.color} />
          </div>
        ))}

      {/* Mixed line/solid/stickie hearts entering from below and floating off top */}
      {theme.particleType === "hearts" &&
        items.map((p) => (
          <div
            key={p.id}
            className="absolute top-0 animate-float-up"
            style={{
              left: p.left,
              animationDelay: `-${(p.id * 1.1) % 11}s`,
              animationDuration: `${9 + (p.id % 5) * 1.4}s`,
              opacity: 0.88,
            }}
          >
            <HeartSvg variant={p.id} size={p.size} color={p.color} />
          </div>
        ))}

      {/* Bold playful organic shapes entering off-left and drifting off-right */}
      {theme.particleType === "organic" &&
        items.map((p) => (
          <div
            key={p.id}
            className="absolute left-0 animate-drift-across"
            style={{
              top: p.top,
              animationDelay: `-${(p.id * 1.3) % 16}s`,
              animationDuration: `${13 + (p.id % 5) * 2.2}s`,
              opacity: 0.88,
            }}
          >
            <OrganicShapeSvg variant={p.id} size={p.size} color={p.color} />
          </div>
        ))}

      {/* Crescent moons & stars gliding diagonally across the screen */}
      {theme.particleType === "moons" &&
        items.map((p) => (
          <div
            key={p.id}
            className="absolute left-0 top-0 animate-glide-diagonal"
            style={{
              animationDelay: `-${(p.id * 1.2) % 15}s`,
              animationDuration: `${12 + (p.id % 5) * 2}s`,
              opacity: 0.85,
            }}
          >
            {p.id % 3 === 0 ? (
              <svg viewBox="0 0 24 24" width={p.size + 8} height={p.size + 8} fill="#F2D35B">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width={p.size} height={p.size} fill={p.color}>
                <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
              </svg>
            )}
          </div>
        ))}

      {/* Graduation confetti */}
      {theme.particleType === "confetti" &&
        items.map((p) => (
          <span
            key={p.id}
            className="absolute block rounded-[3px] animate-snow-fall"
            style={{
              left: p.left,
              top: "-16px",
              width: `${p.size}px`,
              height: `${p.size * 0.45}px`,
              backgroundColor: p.color,
              transform: `rotate(${p.rot}deg)`,
              animationDelay: p.delay,
              animationDuration: p.duration,
              opacity: 0.92,
            }}
          />
        ))}

      {theme.hasHills && (
        <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="absolute bottom-0 left-0 w-full h-32 sm:h-44">
          <path d="M0 110 Q320 40 720 100 T1440 80 L1440 200 L0 200 Z" fill="rgba(255,255,255,0.16)" />
          <path d="M0 145 Q400 85 880 140 T1440 120 L1440 200 L0 200 Z" fill="rgba(255,255,255,0.1)" />
        </svg>
      )}
    </div>
  );
}
