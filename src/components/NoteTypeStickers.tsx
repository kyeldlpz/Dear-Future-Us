"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { ContributionCategoryId } from "@/lib/constants";

interface StickerDef {
  id: ContributionCategoryId;
  label: string;
  sub?: string;
  bg: string;
  ink: string;
  shape: "pill" | "ticket" | "burst" | "stamp" | "folder" | "window" | "oval";
  rotate: string;
  desktopPos: string;
}

const HERO_STICKERS: StickerDef[] = [
  {
    id: "resolutions",
    label: "Resolutions",
    bg: "#F2D35B",
    ink: "#1F2A44",
    shape: "ticket",
    rotate: "-7deg",
    desktopPos: "lg:top-[6%] lg:left-[2%]",
  },
  {
    id: "future_self",
    label: "Future Self",
    bg: "#F08C83",
    ink: "#1F2A44",
    shape: "oval",
    rotate: "5deg",
    desktopPos: "lg:top-[4%] lg:right-[3%]",
  },
  {
    id: "career",
    label: "Career",
    sub: "CLAIM IT",
    bg: "#2A7F9E",
    ink: "#F7EBD8",
    shape: "folder",
    rotate: "-4deg",
    desktopPos: "lg:top-[28%] lg:-left-[6%]",
  },
  {
    id: "financial",
    label: "Money",
    sub: "PRIVATE",
    bg: "#1F2A44",
    ink: "#F2D35B",
    shape: "window",
    rotate: "6deg",
    desktopPos: "lg:top-[27%] lg:-right-[5%]",
  },
  {
    id: "delulu",
    label: "Delulu",
    sub: "MANIFEST",
    bg: "#C8322B",
    ink: "#F7EBD8",
    shape: "burst",
    rotate: "-9deg",
    desktopPos: "lg:top-[52%] lg:-left-[4%]",
  },
  {
    id: "predictions",
    label: "Predictions",
    bg: "#85CED1",
    ink: "#1F2A44",
    shape: "stamp",
    rotate: "7deg",
    desktopPos: "lg:top-[50%] lg:-right-[6%]",
  },
  {
    id: "barkada_message",
    label: "Barkada",
    bg: "#EBA7C0",
    ink: "#1F2A44",
    shape: "pill",
    rotate: "4deg",
    desktopPos: "lg:bottom-[17%] lg:left-[0%]",
  },
  {
    id: "personal_growth",
    label: "Growth",
    bg: "#CFE8E2",
    ink: "#1F2A44",
    shape: "pill",
    rotate: "-5deg",
    desktopPos: "lg:bottom-[18%] lg:right-[1%]",
  },
  {
    id: "photos_memories",
    label: "Polaroid",
    bg: "#FFFDF8",
    ink: "#1F2A44",
    shape: "ticket",
    rotate: "3deg",
    desktopPos: "lg:bottom-[2%] lg:left-[12%]",
  },
  {
    id: "custom",
    label: "Freeform",
    bg: "#F7EBD8",
    ink: "#1F2A44",
    shape: "oval",
    rotate: "-3deg",
    desktopPos: "lg:bottom-[2%] lg:right-[12%]",
  },
];

function shapeClasses(shape: StickerDef["shape"]) {
  switch (shape) {
    case "oval":
      return "rounded-[999px] px-4 py-2";
    case "ticket":
      return "rounded-[6px] px-3.5 py-2 border-dashed";
    case "folder":
      return "rounded-t-[10px] rounded-b-[6px] px-3.5 py-2";
    case "window":
      return "rounded-[8px] px-3.5 py-2";
    case "burst":
      return "rounded-[12px] px-3.5 py-2.5";
    case "stamp":
      return "rounded-[4px] px-3.5 py-2";
    default:
      return "rounded-full px-4 py-2";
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
        {HERO_STICKERS.map((s) => (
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
              "inline-flex flex-col items-center justify-center leading-none border-2 border-[#1F2A44] ring-[3px] ring-white shadow-[0_6px_14px_rgba(31,42,68,0.16)] cursor-pointer transition-transform active:scale-95 hover:scale-105 min-h-[38px]",
              shapeClasses(s.shape)
            )}
          >
            <span className="text-[11px] font-extrabold uppercase tracking-[0.04em] whitespace-nowrap">
              {s.label}
            </span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <>
      {HERO_STICKERS.map((s) => (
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
            "hidden lg:inline-flex absolute z-20 flex-col items-center justify-center leading-none border-2 border-[#1F2A44] ring-[4px] ring-white shadow-[0_10px_20px_rgba(31,42,68,0.18)] cursor-pointer transition-transform duration-200 hover:scale-110 hover:z-30 active:scale-95",
            shapeClasses(s.shape),
            s.desktopPos
          )}
        >
          {s.shape === "window" && (
            <span className="flex gap-1 mb-1 self-start" aria-hidden="true">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8322B]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#F2D35B]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#85CED1]" />
            </span>
          )}
          <span className="text-[12px] font-extrabold uppercase tracking-[0.04em] whitespace-nowrap">
            {s.label}
          </span>
          {s.sub && (
            <span className="text-[8px] font-bold uppercase tracking-[0.12em] opacity-80 mt-0.5">
              {s.sub}
            </span>
          )}
        </button>
      ))}
    </>
  );
}
