"use client";

import { Player } from "@remotion/player";
import { mockWrapped } from "@/mocks/wrapped.mock";
import { FPS, getDuration, HEIGHT, WIDTH, Wrapped } from "@/remotion/Wrapped";

export function Example() {
  return (
    <figure className="justify-self-center">
      <div className="overflow-hidden rounded-3xl border-2 border-hartie/20">
        <Player
          component={Wrapped}
          inputProps={mockWrapped}
          durationInFrames={getDuration(mockWrapped)}
          fps={FPS}
          compositionWidth={WIDTH}
          compositionHeight={HEIGHT}
          style={{ width: "min(86vw, 44dvh)", aspectRatio: "9 / 16" }}
          controls
          autoPlay
          initiallyMuted
          loop
        />
      </div>
      <figcaption className="pt-3 text-center font-semibold">Exemplu, cu date de probă · Făcut cu AI</figcaption>
    </figure>
  );
}
