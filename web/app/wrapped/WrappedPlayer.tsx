"use client";

import { Player } from "@remotion/player";
import { mockWrapped } from "@/mocks/wrapped.mock";
import { DURATION, FPS, HEIGHT, WIDTH, Wrapped } from "@/remotion/Wrapped";

export function WrappedPlayer() {
  return (
    <Player
      component={Wrapped}
      inputProps={mockWrapped}
      durationInFrames={DURATION}
      fps={FPS}
      compositionWidth={WIDTH}
      compositionHeight={HEIGHT}
      style={{ width: "min(100vw, calc(var(--app-height) * 9 / 16))", aspectRatio: "9 / 16" }}
      controls
      loop
    />
  );
}
