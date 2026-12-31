"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { Plus, RotateCcw } from "lucide-react";
import { TimeCapsuleJar, type JarNoteItem } from "./TimeCapsuleJar";
import { WaxSealBadge } from "./StationeryBadges";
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
    <div className="relative flex flex-col items-center">
      {/* Playful Allo-inspired floating stamp accents */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -top-2 right-2 sm:right-6 z-20 rotate-12"
      >
        <WaxSealBadge tone="rose" className="w-[74px] h-[74px] sm:w-[86px] sm:h-[86px]">
          <div className="flex flex-col items-center">
            <span className="text-[9px] uppercase tracking-[0.14em] opacity-85">Opens</span>
            <span className="text-base sm:text-lg font-extrabold tabular-nums-expressive">2027</span>
            <span className="text-[8px] uppercase tracking-[0.1em] opacity-80">Dec 31</span>
          </div>
        </WaxSealBadge>
      </motion.div>

      <div className="absolute top-16 -left-2 sm:left-2 z-20 -rotate-6 hidden sm:block">
        <div className="bg-parchment-light border border-forest/20 px-3 py-1.5 rounded-[3px] shadow-sm">
          <p className="font-hand text-xl text-forest leading-none">
            fold &amp; seal
          </p>
        </div>
      </div>

      <TimeCapsuleJar
        notes={notes}
        jarTheme="heirloom-apothecary"
        droppingNoteCategory={dropping}
        size="lg"
        showCountTag
        label="2027"
      />

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleDropSample}
          disabled={Boolean(dropping)}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-bold uppercase tracking-[0.08em] bg-parchment-light text-forest border border-forest/25 rounded-[3px] hover:border-forest hover:-translate-y-0.5 transition-all disabled:opacity-60 cursor-pointer"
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
        <p className="mt-2 font-hand text-lg text-sage" role="status">
          Folded a “{lastCategory}” note into the jar!
        </p>
      )}
    </div>
  );
}
