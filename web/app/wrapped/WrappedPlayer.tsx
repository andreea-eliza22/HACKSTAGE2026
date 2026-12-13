"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Player } from "@remotion/player";
import { DotField } from "@/components/scena/DotField";
import type { WrappedData } from "@/types/wrapped";
import { mockWrapped } from "@/mocks/wrapped.mock";
import { useSessionStore } from "@/lib/session";
import { computeStats } from "@/lib/stats";
import { generateTexts } from "@/lib/api";
import { logEvent } from "@/lib/events";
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
        logEvent("wrapped", stats);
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
        logEvent("shared");
        return;
      } catch {
        // Utilizatorul a închis fereastra de share
      }
    }

    await navigator.clipboard.writeText(window.location.origin);
    logEvent("shared");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Cât timp se scriu textele: trei puncte care sar.
  if (!data) {
    return (
      <main className="relative isolate flex flex-1 flex-col items-center justify-center gap-8 px-6 text-center">
        <DotField />
        <div aria-hidden className="flex gap-4">
          {["bg-verde", "bg-roz", "bg-magenta"].map((color, i) => (
            <span
              key={color}
              className={`size-6 rounded-full ${color}`}
              style={{ animation: `hop 1.2s ease-in-out ${i * 0.14}s infinite` }}
            />
          ))}
        </div>
        <p role="status" className="font-display text-[2.3rem] leading-tight uppercase">
          Îți pregătim Wrapped-ul
        </p>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-4">
      <div className="overflow-hidden rounded-3xl">
        <Player
          component={Wrapped}
          inputProps={data}
          durationInFrames={getDuration(data)}
          fps={FPS}
          compositionWidth={WIDTH}
          compositionHeight={HEIGHT}
          style={{ width: "min(92vw, 43dvh)", aspectRatio: "9 / 16" }}
          controls
          autoPlay
          loop
        />
      </div>

      <div className="flex w-full max-w-sm gap-3">
        <Link href="/" className="btn-quiet">
          La început
        </Link>
        <button type="button" onClick={handleShare} className="flex-1 btn-main">
          {copied ? "Link copiat!" : "Distribuie"}
        </button>
      </div>
      {/* Cerut de regulament, Art. 9.2. Stă pe pagină, nu în video. */}
      <p className="text-sm text-hartie/70">Făcut cu AI</p>
    </main>
  );
}
