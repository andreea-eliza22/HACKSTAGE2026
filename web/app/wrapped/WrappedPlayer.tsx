"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Player, type PlayerRef } from "@remotion/player";
import { DotField } from "@/components/scena/DotField";
import type { WrappedData } from "@/types/wrapped";
import { mockWrapped } from "@/mocks/wrapped.mock";
import { useSessionStore } from "@/lib/session";
import { computeStats } from "@/lib/stats";
import { generateTexts } from "@/lib/api";
import { logEvent } from "@/lib/events";
import { assemble } from "@/lib/assemble";
import { download, exportVideo } from "@/lib/exportVideo";
import { useTrack } from "@/lib/track";
import { FPS, getDuration, HEIGHT, WIDTH, Wrapped } from "@/remotion/Wrapped";

export function WrappedPlayer() {
  const [data, setData] = useState<WrappedData | null>(null);
  const [progress, setProgress] = useState<number | null>(null); // cât din video e gata, de la 0 la 1
  const [failed, setFailed] = useState(false);
  const player = useRef<PlayerRef>(null);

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
    if (!data || progress !== null) return;
    setFailed(false);
    setProgress(0);
    player.current?.pause(); // altfel se bat pe procesor și durează mult mai mult
    try {
      download(await exportVideo(data, setProgress), "CROWDR.mp4");
      logEvent("shared");
    } catch (e) {
      console.error("Video-ul nu s-a putut face", e);
      setFailed(true);
    } finally {
      setProgress(null);
    }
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
          ref={player}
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
        <button type="button" onClick={handleShare} disabled={progress !== null} className="flex-1 btn-main">
          {progress === null ? "Distribuie" : `Pregătim video-ul: ${Math.round(progress * 100)}%`}
        </button>
      </div>
      {failed && (
        <p role="alert" className="text-sm font-bold text-rosu">
          Video-ul nu s-a putut descărca. Încearcă din nou, în Chrome.
        </p>
      )}
      {/* Cerut de regulament, Art. 9.2. Stă pe pagină, nu în video. */}
      <p className="text-sm text-hartie/70">Făcut cu AI</p>
    </main>
  );
}
