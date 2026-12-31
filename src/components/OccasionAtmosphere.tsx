"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Real 60fps HTML5 Canvas fireworks simulation with ascending rockets,
 * realistic gravity droop, glittering trailing sparks, and soft sky glow.
 */
function RealFireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let h = (canvas.height = canvas.offsetHeight || window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = canvas.offsetWidth || window.innerWidth;
      h = canvas.height = canvas.offsetHeight || window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const palette = ["#FFE27D", "#FF7AA8", "#7CF0FF", "#C9A0FF", "#FFFFFF", "#FFB26B"];

    interface Rocket {
      x: number;
      y: number;
      vx: number;
      vy: number;
      targetY: number;
      color: string;
      trail: Array<{ x: number; y: number }>;
    }
    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      decay: number;
      color: string;
      size: number;
      prevX: number;
      prevY: number;
    }

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const launchRocket = () => {
      // Spread launches across the entire dynamic screen width
      const x = w * (0.06 + Math.random() * 0.88);
      const targetY = h * (0.1 + Math.random() * 0.42);
      rockets.push({
        x,
        y: h + 10,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(8.2 + Math.random() * 3.4),
        targetY,
        color: palette[Math.floor(Math.random() * palette.length)]!,
        trail: [],
      });
    };

    const explode = (r: Rocket) => {
      const count = 62 + Math.floor(Math.random() * 26);
      const ringColor = r.color;
      const altColor = Math.random() > 0.4 ? "#FFFFFF" : palette[Math.floor(Math.random() * palette.length)]!;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = 1.6 + Math.pow(Math.random(), 0.7) * 4.8;
        sparks.push({
          x: r.x,
          y: r.y,
          prevX: r.x,
          prevY: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.009 + Math.random() * 0.011,
          color: i % 4 === 0 ? altColor : ringColor,
          size: 1.4 + Math.random() * 1.8,
        });
      }
      // Bright center flash glow
      const grad = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 70);
      grad.addColorStop(0, "rgba(255,255,255,0.45)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 70, 0, Math.PI * 2);
      ctx.fill();
    };

    // Immediate opening salvo so sky is gorgeous on frame 1
    launchRocket();
    setTimeout(launchRocket, 350);

    let rafId = 0;
    let lastLaunch = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);

      // Soft translucent clear creates genuine long-exposure spark trails
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = "lighter";

      if (now - lastLaunch > 950 + Math.random() * 850) {
        launchRocket();
        if (Math.random() > 0.65) launchRocket();
        lastLaunch = now;
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]!;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.988;

        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        r.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.2) {
          explode(r);
          rockets.splice(i, 1);
        }
      }

      // Update exploding sparks with gravity droop & drag
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]!;
        s.prevX = s.x;
        s.prevY = s.y;
        s.vx *= 0.968;
        s.vy *= 0.968;
        s.vy += 0.068; // realistic gravity droop
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Subtle hot white sparkle tip
        if (s.alpha > 0.35 && Math.random() > 0.85) {
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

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
    const count =
      theme.particleType === "snowflakes"
        ? 34
        : theme.particleType === "confetti"
          ? 36
          : 28;
    // Golden-ratio distribution spreads motifs uniformly across any screen aspect ratio
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${((i * 38.1966) % 98) + 1}%`,
      top: `${((i * 61.8034) % 96) + 2}%`,
      size:
        theme.particleType === "snowflakes"
          ? 20 + (i % 4) * 10
          : theme.particleType === "organic"
            ? 28 + (i % 4) * 14
            : theme.particleType === "hearts"
              ? 20 + (i % 4) * 10
              : 14 + (i % 4) * 8,
      color: theme.particleColors[i % theme.particleColors.length] ?? "#FFFFFF",
      delay: `-${(i * 0.85) % 14}s`,
      duration: `${7 + (i % 6) * 1.4}s`,
      rot: (i * 47) % 360,
    }));
  }, [theme, prefersReducedMotion]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Real physics canvas fireworks for New Year 2027 */}
      {theme.particleType === "fireworks" && !prefersReducedMotion && (
        <>
          <RealFireworksCanvas />
          {/* Subtle twinkling distant stars */}
          {items.map((p) => (
            <span
              key={`st-${p.id}`}
              className="absolute block rounded-full bg-white animate-pulse"
              style={{
                left: p.left,
                top: p.top,
                width: `${2 + (p.id % 2) * 1.5}px`,
                height: `${2 + (p.id % 2) * 1.5}px`,
                opacity: 0.55,
                animationDelay: p.delay,
              }}
            />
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

      {/* Crescent moons & stars distributed across the full dynamic viewport */}
      {theme.particleType === "moons" &&
        items.map((p) => (
          <div
            key={p.id}
            className={`absolute ${p.id % 2 === 0 ? "animate-drift-across" : "animate-float-up"}`}
            style={{
              left: p.id % 2 === 0 ? 0 : p.left,
              top: p.id % 2 === 0 ? p.top : 0,
              animationDelay: p.delay,
              animationDuration: `${11 + (p.id % 5) * 2.2}s`,
              opacity: 0.86,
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
              animationDelay: `-${(p.id * 0.7) % 10}s`,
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
