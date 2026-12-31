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
  particleType: "snow" | "confetti" | "petals" | "sparkle" | "bubbles";
  particleColors: string[];
  hasHills?: boolean;
  hillColor?: string;
}

export const OCCASION_THEMES: Record<OccasionAtmosphereId, OccasionThemeConfig> = {
  "new-year": {
    id: "new-year",
    stageBg: "radial-gradient(circle at 32% 26%, #283D66 0%, #16223B 56%, #0D1426 100%)",
    textTone: "light",
    particleType: "sparkle",
    particleColors: ["#F2D35B", "#85CED1", "#FFFDF6", "#F08C83"],
  },
  barkada: {
    id: "barkada",
    stageBg: "linear-gradient(155deg, #9CE0E3 0%, #64BDC4 55%, #2A7F9E 100%)",
    textTone: "light",
    particleType: "bubbles",
    particleColors: ["rgba(255,255,255,0.65)", "#F2D35B", "rgba(255,255,255,0.45)"],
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
    stageBg: "radial-gradient(circle at 30% 25%, #2D5242 0%, #1C362C 58%, #0E1F19 100%)",
    textTone: "light",
    particleType: "snow",
    particleColors: ["#FFFFFF", "#E2F4F0"],
    hasHills: true,
    hillColor: "rgba(255, 255, 255, 0.14)",
  },
  wedding: {
    id: "wedding",
    stageBg: "linear-gradient(155deg, #F6CFC9 0%, #E79B94 55%, #C96D68 100%)",
    textTone: "light",
    particleType: "petals",
    particleColors: ["#FFFDF8", "#F7EBD8", "#F2D35B", "#FADAD5"],
  },
  "future-self": {
    id: "future-self",
    stageBg: "linear-gradient(155deg, #85CED1 0%, #2A7F9E 55%, #1F2A44 100%)",
    textTone: "light",
    particleType: "bubbles",
    particleColors: ["rgba(255,255,255,0.55)", "#F2D35B", "#CFE8E2"],
  },
  family: {
    id: "family",
    stageBg: "linear-gradient(155deg, #F2D35B 0%, #E6B555 55%, #C8894B 100%)",
    textTone: "dark",
    particleType: "sparkle",
    particleColors: ["#FFFDF8", "#C8322B", "#FFFFFF"],
  },
  "thank-you": {
    id: "thank-you",
    stageBg: "linear-gradient(155deg, #85CED1 0%, #4BA3B5 55%, #2A7F9E 100%)",
    textTone: "light",
    particleType: "sparkle",
    particleColors: ["#F2D35B", "#FFFFFF", "#F08C83"],
  },
};

export function OccasionAtmosphere({
  occasionId,
}: {
  occasionId: OccasionAtmosphereId;
}) {
  const prefersReducedMotion = useReducedMotion();
  const theme = OCCASION_THEMES[occasionId] ?? OCCASION_THEMES.barkada;

  const particles = useMemo(() => {
    if (prefersReducedMotion) return [];
    const count = theme.particleType === "snow" ? 36 : 28;
    return Array.from({ length: count }).map((_, i) => {
      const left = `${(i * 31 + 7) % 98}%`;
      const top = `${(i * 23 + 5) % 94}%`;
      const color = theme.particleColors[i % theme.particleColors.length] ?? "#FFFFFF";
      const delay = `${(i * 0.37) % 7}s`;
      const duration = `${theme.particleType === "snow" ? 6 + (i % 5) : 5 + (i % 4)}s`;
      const size =
        theme.particleType === "snow"
          ? 5 + (i % 4) * 3
          : theme.particleType === "confetti"
            ? 9 + (i % 3) * 4
            : theme.particleType === "petals"
              ? 12 + (i % 3) * 5
              : theme.particleType === "bubbles"
                ? 10 + (i % 4) * 7
                : 8 + (i % 3) * 4;
      return { id: i, left, top, color, delay, duration, size, rot: (i * 47) % 360 };
    });
  }, [theme, prefersReducedMotion]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
      {particles.map((p) => {
        if (theme.particleType === "sparkle") {
          return (
            <svg
              key={p.id}
              viewBox="0 0 24 24"
              className="absolute animate-float-slow"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                fill: p.color,
                animationDelay: p.delay,
                animationDuration: p.duration,
                opacity: 0.9,
              }}
            >
              <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
            </svg>
          );
        }

        if (theme.particleType === "petals") {
          return (
            <span
              key={p.id}
              className="absolute block rounded-[50%_0_50%_50%] animate-snow-fall"
              style={{
                left: p.left,
                top: "-16px",
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                transform: `rotate(${p.rot}deg)`,
                animationDelay: p.delay,
                animationDuration: p.duration,
                opacity: 0.85,
              }}
            />
          );
        }

        if (theme.particleType === "confetti") {
          return (
            <span
              key={p.id}
              className="absolute block rounded-[2px] animate-snow-fall"
              style={{
                left: p.left,
                top: "-14px",
                width: `${p.size}px`,
                height: `${p.size * 0.45}px`,
                backgroundColor: p.color,
                transform: `rotate(${p.rot}deg)`,
                animationDelay: p.delay,
                animationDuration: p.duration,
                opacity: 0.9,
              }}
            />
          );
        }

        if (theme.particleType === "bubbles") {
          return (
            <span
              key={p.id}
              className="absolute block rounded-full border-2 border-white/60 animate-float-slow"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                animationDelay: p.delay,
                animationDuration: p.duration,
                opacity: 0.72,
              }}
            />
          );
        }

        return (
          <span
            key={p.id}
            className="absolute block rounded-full animate-snow-fall shadow-[0_0_8px_rgba(255,255,255,0.6)]"
            style={{
              left: p.left,
              top: "-12px",
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              animationDelay: p.delay,
              animationDuration: p.duration,
              opacity: 0.9,
            }}
          />
        );
      })}

      {/* Soft rolling winter horizon hills for Christmas theme */}
      {theme.hasHills && (
        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-32 sm:h-44"
        >
          <path
            d="M0 110 Q320 40 720 100 T1440 80 L1440 200 L0 200 Z"
            fill={theme.hillColor}
          />
          <path
            d="M0 145 Q400 85 880 140 T1440 120 L1440 200 L0 200 Z"
            fill="rgba(255,255,255,0.1)"
          />
        </svg>
      )}
    </div>
  );
}
