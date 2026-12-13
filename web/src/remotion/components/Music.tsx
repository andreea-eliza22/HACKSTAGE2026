// Muzica de pe tot video-ul. Piesa e compusă din cod, vezi docs/muzica.mjs.
import { createContext, useContext, type ReactNode } from "react";
import { Html5Audio, interpolate, staticFile, useVideoConfig } from "remotion";

type Volume = (frame: number) => number;

/** Cu ce se redă muzica la descărcare, unde Html5Audio nu merge. Vezi lib/exportVideo.tsx. */
export const ExportMusic = createContext<((src: string, volume: Volume) => ReactNode) | null>(null);

export function Music() {
  const { durationInFrames: end } = useVideoConfig();
  const renderForExport = useContext(ExportMusic);
  const src = staticFile("music/crowdr.mp3");
  // Se stinge treptat la final.
  const volume: Volume = (frame) =>
    interpolate(frame, [end - 50, end - 1], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return renderForExport?.(src, volume) ?? <Html5Audio src={src} volume={volume} />;
}
