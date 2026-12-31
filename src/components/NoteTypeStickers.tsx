"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { ContributionCategoryId } from "@/lib/constants";

interface StickerDef {
  id: ContributionCategoryId;
  label: string;
  emoji: string;
  bg: string;
  ink: string;
  scaleClass: string;
  shape: "pill" | "circle" | "card" | "ticket" | "bubble" | "square";
  rotate: string;
  desktopPos: string;
}

/**
 * Varied-scale die-cut vinyl stickers inspired by playful sticker-club layouts:
 * big chunky statement pieces mixed with medium badges and small accent pills.
 * Positioned strictly clear of the jar's bottom tagline so nothing overlaps.
 */
const HERO_STICKERS: StickerDef[] = [
  // BIG anchor stickers
  {
    id: "resolutions",
    label: "Resolutions",
    emoji: "🗓️",
    bg: "#F2D35B",
    ink: "#1F2A44",
    scaleClass: "px-5 py-3 text-sm",
    shape: "card",
    rotate: "-8deg",
    desktopPos: "lg:top-[2%] lg:-left-[6%]",
  },
  {
    id: "future_self",
    label: "Future Self",
    emoji: "💌",
    bg: "#F08C83",
    ink: "#1F2A44",
    scaleClass: "px-5 py-3 text-sm",
    shape: "pill",
    rotate: "6deg",
    desktopPos: "lg:top-[1%] lg:-right-[5%]",
  },
  // MEDIUM varied shapes
  {
    id: "delulu",
    label: "Delulu",
    emoji: "✨",
    bg: "#C8322B",
    ink: "#F7EBD8",
    scaleClass: "px-4 py-2.5 text-[15px]",
    shape: "circle",
    rotate: "-10deg",
    desktopPos: "lg:top-[26%] lg:-left-[10%]",
  },
  {
    id: "money" as ContributionCategoryId,
    label: "Money",
    emoji: "💰",
    bg: "#1F2A44",
    ink: "#F2D35B",
    scaleClass: "px-4 py-2 text-xs",
    shape: "ticket",
    rotate: "8deg",
    desktopPos: "lg:top-[24%] lg:-right-[8%]",
  },
  {
    id: "barkada_message",
    label: "Barkada",
    emoji: "🫶",
    bg: "#EBA7C0",
    ink: "#1F2A44",
    scaleClass: "px-5 py-2.5 text-sm",
    shape: "bubble",
    rotate: "5deg",
    desktopPos: "lg:top-[50%] lg:-left-[12%]",
  },
  {
    id: "predictions",
    label: "Predictions",
    emoji: "🔮",
    bg: "#85CED1",
    ink: "#1F2A44",
    scaleClass: "px-4 py-2.5 text-xs",
    shape: "pill",
    rotate: "-6deg",
    desktopPos: "lg:top-[48%] lg:-right-[11%]",
  },
  // SMALL accent stickers tucked neatly beside base (ABOVE tagline!)
  {
    id: "career",
    label: "Career",
    emoji: "🚀",
    bg: "#2A7F9E",
    ink: "#F7EBD8",
    scaleClass: "px-3 py-1.5 text-[11px]",
    shape: "pill",
    rotate: "-4deg",
    desktopPos: "lg:top-[71%] lg:-left-[4%]",
  },
  {
    id: "personal_growth",
    label: "Growth",
    emoji: "🌱",
    bg: "#CFE8E2",
    ink: "#1F2A44",
    scaleClass: "px-3 py-1.5 text-[11px]",
    shape: "pill",
    rotate: "5deg",
    desktopPos: "lg:top-[71%] lg:-right-[3%]",
  },
  {
    id: "photos_memories",
    label: "Polaroid",
    emoji: "📸",
    bg: "#FFFDF8",
    ink: "#1F2A44",
    scaleClass: "px-3.5 py-2 text-xs",
    shape: "square",
    rotate: "-6deg",
    desktopPos: "lg:top-[15%] lg:left-[8%]",
  },
  {
    id: "custom",
    label: "Freeform",
    emoji: "✏️",
    bg: "#F7EBD8",
    ink: "#1F2A44",
    scaleClass: "px-3 py-1.5 text-[11px]",
    shape: "ticket",
    rotate: "4deg",
    desktopPos: "lg:top-[62%] lg:right-[3%]",
  },
];

// Ensure ID matches exact schema enum
const FIXED_STICKERS = HERO_STICKERS.map((s) =>
  (s.id as string) === "money" ? { ...s, id: "financial" as ContributionCategoryId } : s
);

function shapeClasses(shape: StickerDef["shape"]) {
  switch (shape) {
    case "circle":
      return "rounded-[26px]";
    case "card":
      return "rounded-[16px]";
    case "ticket":
      return "rounded-[6px] border-dashed";
    case "bubble":
      return "rounded-[20px] rounded-bl-[4px]";
    case "square":
      return "rounded-[10px]";
    default:
      return "rounded-full";
  }
}

export function NoteTypeStickers({
  onSelect,
  mode = "orbit",
}: {
  onSelect: (category: ContributionCategoryId, label: string) => void;
  mode?: "orbit" | "strip";
}) {
  if (mode === "strip") {
    return (
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
        {FIXED_STICKERS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelect(s.id, s.label)}
            style={{
              backgroundColor: s.bg,
              color: s.ink,
              transform: `rotate(${s.rotate})`,
            }}
            className={cn(
              "inline-flex items-center gap-1.5 font-extrabold uppercase tracking-[0.03em] leading-none border-2 border-[#1F2A44] ring-[4px] ring-white shadow-[0_6px_14px_rgba(31,42,68,0.18)] cursor-pointer transition-transform active:scale-95 hover:scale-105 min-h-[38px]",
              s.scaleClass,
              shapeClasses(s.shape)
            )}
          >
            <span className="text-base leading-none">{s.emoji}</span>
            <span className="whitespace-nowrap">{s.label}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <>
      {FIXED_STICKERS.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onSelect(s.id, s.label)}
          title={`Drop a ${s.label} ticket into the jar`}
          style={{
            backgroundColor: s.bg,
            color: s.ink,
            transform: `rotate(${s.rotate})`,
          }}
          className={cn(
            "hidden lg:inline-flex absolute z-20 items-center gap-1.5 font-extrabold uppercase tracking-[0.03em] leading-none border-2 border-[#1F2A44] ring-[5px] ring-white shadow-[0_12px_24px_rgba(31,42,68,0.2)] cursor-pointer transition-transform duration-200 hover:scale-110 hover:z-30 active:scale-95",
            s.scaleClass,
            shapeClasses(s.shape),
            s.desktopPos
          )}
        >
          <span className="text-[1.15em] leading-none">{s.emoji}</span>
          <span className="whitespace-nowrap">{s.label}</span>
        </button>
      ))}
    </>
  );
}
