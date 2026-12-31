"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import {
  TimeCapsuleJar,
  JAR_PALETTES,
  type JarNoteItem,
} from "./TimeCapsuleJar";
import { CONTRIBUTION_CATEGORIES, type ContributionCategoryId } from "@/lib/constants";

const INITIAL_DEMO_NOTES: JarNoteItem[] = [
  { id: "d1", category: "resolutions", placement_seed: 10123 },
  { id: "d2", category: "future_self", placement_seed: 20481 },
  { id: "d3", category: "career", placement_seed: 33912 },
  { id: "d4", category: "delulu", placement_seed: 44107 },
  { id: "d5", category: "predictions", placement_seed: 51209 },
  { id: "d6", category: "barkada_message", placement_seed: 67813 },
];

export function LandingJarShowcase({
  jarTheme,
  onThemeChange,
}: {
  jarTheme?: string;
  onThemeChange?: (id: string) => void;
}) {
  const [notes, setNotes] = useState<JarNoteItem[]>(INITIAL_DEMO_NOTES);
  const [internalTheme, setInternalTheme] = useState("heirloom-apothecary");
  const activeTheme = jarTheme ?? internalTheme;

  const setTheme = (id: string) => {
    setInternalTheme(id);
    onThemeChange?.(id);
  };

  const handleDropSample = () => {
    const nextCat =
      CONTRIBUTION_CATEGORIES[notes.length % CONTRIBUTION_CATEGORIES.length]!;
    setNotes((prev) => [
      ...prev,
      {
        id: `demo-${prev.length + 1}`,
        category: nextCat.id,
        placement_seed: (prev.length + 1) * 19381 + 77,
      },
    ]);
  };

  return (
    <div className="flex flex-col items-center">
      <TimeCapsuleJar
        notes={notes}
        jarTheme={activeTheme}
        size="lg"
        interactive3D
        showCountTag
        label="2027"
      />

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 bg-[#F7EBD8] border-2 border-[#1F2A44] px-4 py-2 rounded-full shadow-[3px_3px_0_#1F2A44]">
        <div className="flex items-center gap-1.5 pr-2.5 border-r-2 border-[#1F2A44]/20">
          {JAR_PALETTES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setTheme(p.id)}
              aria-label={`Select ${p.name}`}
              className={`w-6 h-6 rounded-full border-2 border-[#1F2A44] transition-transform cursor-pointer ${
                activeTheme === p.id ? "scale-115 ring-2 ring-[#F2D35B]" : "opacity-85 hover:opacity-100"
              }`}
              style={{
                background: `radial-gradient(circle at 35% 30%, ${p.glassStart}, ${p.glassEnd})`,
              }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleDropSample}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-[#1F2A44] hover:text-[#C8322B] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Drop Note
        </button>
      </div>
    </div>
  );
}
