"use client";

import React, { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { TimeCapsuleJar, type JarNoteItem } from "./TimeCapsuleJar";
import {
  CutoutGoldSealSticker,
  CutoutPolaroidSticker,
  CutoutToastSticker,
  HandDrawnArrow,
} from "./CollageStickers";
import { CONTRIBUTION_CATEGORIES, type ContributionCategoryId } from "@/lib/constants";

const INITIAL_DEMO_NOTES: JarNoteItem[] = [
  { id: "d1", category: "resolutions", placement_seed: 10123 },
  { id: "d2", category: "future_self", placement_seed: 20481 },
  { id: "d3", category: "career", placement_seed: 33912 },
  { id: "d4", category: "delulu", placement_seed: 44107 },
  { id: "d5", category: "predictions", placement_seed: 51209 },
  { id: "d6", category: "barkada_message", placement_seed: 67813 },
  { id: "d7", category: "financial", placement_seed: 78122 },
  { id: "d8", category: "personal_growth", placement_seed: 89231 },
  { id: "d9", category: "photos_memories", placement_seed: 91345 },
];

export function LandingJarShowcase() {
  const [notes, setNotes] = useState<JarNoteItem[]>(INITIAL_DEMO_NOTES);
  const [dropping, setDropping] = useState<ContributionCategoryId | null>(null);
  const [lastCategory, setLastCategory] = useState<string | null>(null);

  const handleDropSample = () => {
    if (dropping) return;
    const nextCat =
      CONTRIBUTION_CATEGORIES[notes.length % CONTRIBUTION_CATEGORIES.length]!;
    setDropping(nextCat.id);
    setLastCategory(nextCat.label);

    window.setTimeout(() => {
      setNotes((prev) => [
        ...prev,
        {
          id: `demo-${prev.length + 1}`,
          category: nextCat.id,
          placement_seed: (prev.length + 1) * 19381 + 77,
        },
      ]);
      setDropping(null);
    }, 680);
  };

  const handleReset = () => {
    setNotes(INITIAL_DEMO_NOTES);
    setLastCategory(null);
  };

  return (
    <div className="relative flex flex-col items-center pt-4 pb-2">
      {/* Die-cut zine collage stickers floating around the 3D jar */}
      <CutoutToastSticker className="absolute -top-4 -left-1 sm:left-0 w-[96px] sm:w-[126px] z-20 -rotate-12" />
      <HandDrawnArrow className="absolute top-[74px] left-[76px] sm:left-[104px] w-11 sm:w-14 z-10 rotate-[12deg] hidden sm:block" />

      <CutoutGoldSealSticker className="absolute -top-3 -right-1 sm:right-0 w-[92px] sm:w-[116px] z-20 rotate-12" />
      <HandDrawnArrow
        flip
        className="absolute top-[86px] right-[74px] sm:right-[98px] w-10 sm:w-12 z-10 -rotate-[18deg] hidden sm:block"
      />

      <CutoutPolaroidSticker className="absolute bottom-14 -right-2 sm:-right-4 w-[104px] sm:w-[134px] z-20 rotate-[7deg] hidden sm:block" />

      <TimeCapsuleJar
        notes={notes}
        jarTheme="heirloom-apothecary"
        droppingNoteCategory={dropping}
        size="lg"
        showCountTag
        interactive3D
        label="2027"
      />

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleDropSample}
          disabled={Boolean(dropping)}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-bold uppercase tracking-[0.08em] bg-parchment-light text-forest border border-forest/30 rounded-[3px] shadow-[0_4px_12px_rgba(42,49,38,0.08)] hover:border-forest hover:-translate-y-0.5 transition-all disabled:opacity-60 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Drop a sample note
        </button>
        {notes.length > INITIAL_DEMO_NOTES.length && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] text-xs font-medium text-ink-muted hover:text-forest transition-colors cursor-pointer"
            aria-label="Reset sample jar"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      {lastCategory && (
        <p className="mt-2 font-hand text-xl text-sage" role="status">
          Folded a “{lastCategory}” note into the 3D jar!
        </p>
      )}
    </div>
  );
}
