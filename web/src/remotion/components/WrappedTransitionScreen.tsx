// Pagina de așteptare dintre două slide-uri: rămân luminile, care o iau la fugă, și „...” în mijloc.
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { INK } from "../theme";

const DOTS = [INK.green, INK.pink, INK.magenta];

export function WrappedTransitionScreen() {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = frame / (durationInFrames - 1);

  return (
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 64 }}>
      {DOTS.map((color, i) => {
        const size = interpolate(progress, [i * 0.07, 0.16 + i * 0.07, 0.8, 0.94], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const hop = Math.max(0, Math.sin(progress * Math.PI * 4 - i * 0.8));
        return (
          <div
            key={color}
            style={{
              width: 84,
              height: 84,
              borderRadius: "50%",
              background: color,
              transform: `translateY(${-70 * hop}%) scale(${size})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
}
