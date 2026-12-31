"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toPng } from "html-to-image";
import { ArrowLeft, Download } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { WaxSealBadge } from "@/components/StationeryBadges";

interface RecapData {
  capsule_title: string;
  year: number;
  contribution_count: number;
  participant_count: number;
  completed_resolutions: number;
  selected_messages: Array<{
    id: string;
    category: string;
    title: string;
    excerpt: string;
    signature: string;
  }>;
  closing_message: string;
}

export default function RecapPage() {
  const params = useParams<{ id: string }>();
  const cardRef = useRef<HTMLDivElement>(null);
  const [recap, setRecap] = useState<RecapData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/capsules/${params.id}/recap`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) setError(json.error || "Recap is not available yet.");
        else setRecap(json);
      })
      .catch(() => setError("Could not load recap."));
  }, [params.id]);

  const exportImage = async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `dear-future-us-${recap?.year ?? 2027}-recap.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setError("Could not export PNG in this browser. Try taking a screenshot instead.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href={`/capsules/${params.id}/reveal`}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-ink-muted hover:text-forest"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to reveal
          </Link>
          {recap && (
            <button
              type="button"
              onClick={exportImage}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-forest text-parchment-light text-xs font-semibold rounded-[3px] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export PNG
            </button>
          )}
        </div>

        {error && (
          <div className="bg-parchment-light border border-forest/20 p-8 rounded-[3px] text-center text-sm text-ink-muted">
            {error}
          </div>
        )}

        {recap && (
          <div
            ref={cardRef}
            className="bg-parchment border-2 border-forest/25 p-8 sm:p-10 rounded-[3px] space-y-8 shadow-md"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-hand text-2xl text-rose">Dear Future Us</p>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest">
                  {recap.capsule_title}
                </h1>
              </div>
              <WaxSealBadge tone="sage" className="w-16 h-16">
                <span className="text-sm font-extrabold">{recap.year}</span>
              </WaxSealBadge>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center tabular-nums-expressive border-y border-forest/15 py-5">
              <div>
                <p className="font-display text-3xl font-semibold text-forest">
                  {recap.contribution_count}
                </p>
                <p className="text-[10px] uppercase tracking-[0.1em] text-ink-muted font-bold">
                  Notes sealed
                </p>
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-sage">
                  {recap.participant_count}
                </p>
                <p className="text-[10px] uppercase tracking-[0.1em] text-ink-muted font-bold">
                  Friends
                </p>
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-rose">
                  {recap.completed_resolutions}
                </p>
                <p className="text-[10px] uppercase tracking-[0.1em] text-ink-muted font-bold">
                  Goals achieved
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {recap.selected_messages.slice(0, 4).map((msg) => (
                <div key={msg.id} className="bg-parchment-light border border-forest/15 p-4 rounded-[2px]">
                  <p className="text-sm text-forest leading-relaxed">“{msg.excerpt}”</p>
                  {msg.signature && (
                    <p className="font-hand text-lg text-ink-muted mt-1">— {msg.signature}</p>
                  )}
                </div>
              ))}
            </div>

            <p className="font-hand text-2xl text-forest text-center pt-2">
              {recap.closing_message}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
