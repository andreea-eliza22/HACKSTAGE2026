"use client";

import { useState } from "react";
import Link from "next/link";
import { Player } from "@remotion/player";
import type { WrappedData } from "@/types/wrapped";
import { mockWrapped } from "@/mocks/wrapped.mock";
import { FPS, getDuration, HEIGHT, WIDTH, Wrapped } from "@/remotion/Wrapped";

export function WrappedPlayer({ data = mockWrapped }: { data?: WrappedData }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const shareData = {
      title: `${data.stats.festivalName}-ul lui ${data.user.nickname}`,
      text: `Uite Wrapped-ul meu de la ${data.stats.festivalName} pe CROWDR!`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Utilizatorul a închis fereastra de share
      }
    }

    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
