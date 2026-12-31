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
  particleType: "snow" | "confetti" | "sparkle" | "none";
  particleColors: string[];
}

export const OCCASION_THEMES: Record<OccasionAtmosphereId, OccasionThemeConfig> = {
  "new-year": {
    id: "new-year",
    stageBg: "radial-gradient(circle at 35% 30%, #243852 0%, #162133 65%, #0F1724 100%)",
    textTone: "light",
    particleType: "sparkle",
    particleColors: ["#F2D35B", "#85CED1", "#FFFDF6"],
  },
  barkada: {
    id: "barkada",
    stageBg: "linear-gradient(160deg, #CFE8E2 0%, #85CED1 55%, #5EB4BD 100%)",
    textTone: "dark",
    particleType: "sparkle",
    particleColors: ["#FFFFFF", "#F2D35B", "#F7EBD8"],
  },
  "future-self": {
    id: "future-self",
    stageBg: "linear-gradient(165deg, #EDF6F4 0%, #CFE8E2 60%, #B2DBD2 100%)",
    textTone: "dark",
    particleType: "none",
    particleColors: [],
  },
  family: {
    id: "family",
    stageBg: "linear-gradient(160deg, #FFF9EE 0%, #F7EBD8 60%, #ECD7B9 100%)",
    textTone: "dark",
    particleType: "none",
    particleColors: [],
  },
  graduation: {
    id: "graduation",
    stageBg: "linear-gradient(160deg, #F6F0FF 0%, #FFFFFF 55%, #E7F2F5 100%)",
    textTone: "dark",
    particleType: "confetti",
    particleColors: ["#F2D35B", "#C8322B", "#2A7F9E", "#85CED1", "#EBA7C0"],
  },
  christmas: {
    id: "christmas",
    stageBg: "radial-gradient(circle at 32% 28%, #2E4B3E 0%, #1D3028 60%, #121E19 100%)",
    textTone: "light",
    particleType: "snow",
    particleColors: ["#FFFFFF", "#E6F4F1"],
  },
  wedding: {
    id: "wedding",
    stageBg: "linear-gradient(160deg, #FFF5F2 0%, #FBEAE6 60%, #F7EBD8 100%)",
    textTone: "dark",
    particleType: "confetti",
    particleColors: ["#F08C83", "#EBA7C0", "#F2D35B", "#FFFFFF"],
  },
  "thank-you": {
    id: "thank-you",
    stageBg: "linear-gradient(160deg, #EBF6F5 0%, #F7EBD8 65%, #CFE8E2 100%)",
    textTone: "dark",
    particleType: "sparkle",
    particleColors: ["#F2D35B", "#85CED1", "#FFFFFF"],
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
    if (theme.particleType === "none" || prefersReducedMotion) return [];
    const count = theme.particleType === "snow" ? 28 : 22;
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${(i * 37) % 100}%`,
      size: theme.particleType === "snow" ? 4 + (i % 4) * 2 : 5 + (i % 3) * 3,
      delay: `${(i * 0.45) % 8}s`,
      duration: `${theme.particleType === "snow" ? 7 + (i % 5) : 6 + (i % 4)}s`,
      color: theme.particleColors[i % theme.particleColors.length] ?? "#FFFFFF",
      top: `${(i * 29) % 100}%`,
    }));
  }, [theme, prefersReducedMotion]);

  if (particles.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className={
            theme.particleType === "confetti"
              ? "absolute block rounded-[2px] opacity-80 animate-float-slow"
              : theme.particleType === "snow"
                ? "absolute block rounded-full opacity-80 animate-snow-fall"
                : "absolute block rounded-full opacity-75 animate-pulse"
          }
          style={{
            left: p.left,
            top: theme.particleType === "snow" ? "-10px" : p.top,
            width: `${p.size}px`,
            height: theme.particleType === "confetti" ? `${p.size * 0.55}px` : `${p.size}px`,
            backgroundColor: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}
