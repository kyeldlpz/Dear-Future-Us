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

export function LandingJarShowcase() {
  const [notes, setNotes] = useState<JarNoteItem[]>(INITIAL_DEMO_NOTES);
  const [jarTheme, setJarTheme] = useState("heirloom-apothecary");
  const [dropping, setDropping] = useState<ContributionCategoryId | null>(null);

  const handleDropSample = () => {
    if (dropping) return;
    const nextCat =
      CONTRIBUTION_CATEGORIES[notes.length % CONTRIBUTION_CATEGORIES.length]!;
    setDropping(nextCat.id);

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
    }, 660);
  };

  return (
    <div className="flex flex-col items-center">
      <TimeCapsuleJar
        notes={notes}
        jarTheme={jarTheme}
        droppingNoteCategory={dropping}
        size="lg"
        interactive3D
        showCountTag
        label="2027"
        tagTitle="Our 2027 Time Capsule"
        tagSubtitle="For our barkada"
        tagDate="Dec 31, 2027"
      />

      {/* Interactive palette swatches & drop button right under the jar */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 bg-white/80 backdrop-blur-sm border border-forest/10 px-4 py-2.5 rounded-full shadow-xs">
        <div className="flex items-center gap-1.5 pr-2 border-r border-forest/12">
          {JAR_PALETTES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setJarTheme(p.id)}
              aria-label={`Preview ${p.name} jar`}
              className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                jarTheme === p.id ? "ring-2 ring-forest-deep ring-offset-1 scale-110" : "opacity-80 hover:opacity-100"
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
          disabled={Boolean(dropping)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-deep hover:text-sage transition-colors cursor-pointer disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" />
          Drop a note
        </button>
      </div>
    </div>
  );
}
