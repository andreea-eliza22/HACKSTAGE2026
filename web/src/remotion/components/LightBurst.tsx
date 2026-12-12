// Trecerea dintre două slide-uri: reflectoarele din buline de pe fundal vin peste slide-ul vechi, se
// deschid până umplu ecranul, iar după flash se strâng la loc și își continuă mișcarea.
import { useLayoutEffect, useRef } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { drawBurst, smooth } from "@/components/scena/DotField";

/** Cadre înainte și după schimbul de slide-uri. */
export const COVER = 20;
export const REVEAL = 24;

type Props = {
  /** Secunda la care sunt luminile din fundal, ca fasciculele să fie exact peste ele. */
  t: number;
  /** Distanța dintre buline, aceeași ca în fundal. */
  pitch: number;
};

export function LightBurst({ t, pitch }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const k = smooth(
    interpolate(frame, [0, COVER - 1, COVER + 1, COVER + REVEAL - 1], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  useLayoutEffect(() => {
    drawBurst(ref.current!.getContext("2d")!, width, height, t, pitch, k);
  }, [width, height, t, pitch, k]);

  return <canvas ref={ref} width={width} height={height} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
}
