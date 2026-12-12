"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Player } from "@remotion/player";
import type { WrappedData } from "@/types/wrapped";
import { mockWrapped } from "@/mocks/wrapped.mock";
import { useSessionStore } from "@/lib/session";
import { computeStats } from "@/lib/stats";
import { generateTexts } from "@/lib/api";
import { assemble } from "@/lib/assemble";
import { useTrack } from "@/lib/track";
import { FPS, getDuration, HEIGHT, WIDTH, Wrapped } from "@/remotion/Wrapped";

export function WrappedPlayer() {
  const [data, setData] = useState<WrappedData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const session = useSessionStore.getState();
      // Dacă nu există sesiune (ai intrat direct pe /wrapped), folosim datele de probă
      if (!session.nickname) {
        setData(mockWrapped);
        return;
      }

      // Altfel, construim Wrapped-ul real al utilizatorului
      const stats = computeStats(session, useTrack.getState());
      const texts = await generateTexts(stats);
      if (!cancelled) {
        setData(assemble(session, stats, texts));
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleShare() {
    if (!data) return;

    const shareData = {
      title: `${data.stats.festivalName}-ul lui ${data.user.nickname}`,
      text: `Uite Wrapped-ul meu de la ${data.stats.festivalName} pe CROWDR!`,
      url: window.location.origin,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Utilizatorul a închis fereastra de share
      }
    }

    await navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Ecran de încărcare cât timp AI-ul generează textele
  if (!data) {
    return (
      <div className="flex flex-col items-center gap-3 p-8 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FF5A36] border-t-transparent" />
        <p className="font-display text-xl font-bold text-[#F5F1EA]">
          Îți pregătim Wrapped-ul...
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <Player
        component={Wrapped}
        inputProps={data}
        durationInFrames={getDuration(data)}
        fps={FPS}
        compositionWidth={WIDTH}
        compositionHeight={HEIGHT}
        style={{ width: "min(92vw, 46dvh)", aspectRatio: "9 / 16" }}
        controls
        loop
      />

      <div className="flex w-full max-w-sm gap-3">
        <button
          type="button"
          onClick={handleShare}
          className="flex-1 cursor-pointer bg-[#FF5A36] px-5 py-3 text-center font-display text-lg font-bold text-[#0B0A12] transition hover:opacity-90"
        >
          {copied ? "Link copiat!" : "Share"}
        </button>

        <Link
          href="/"
          className="flex-1 border border-[#F5F1EA]/30 px-5 py-3 text-center font-display text-lg font-bold text-[#F5F1EA] transition hover:bg-[#F5F1EA]/10"
        >
          Înapoi la start
        </Link>
      </div>
    </div>
  );
}
