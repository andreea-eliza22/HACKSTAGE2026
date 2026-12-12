import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { WrappedData } from "@/types/wrapped";
import { body, display } from "../fonts";

export function Persona({ stats, texts }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame: frame - 18, fps, config: { damping: 12 } });
  const glow = interpolate(frame, [0, 120], [0.85, 1.15]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, #FF3D8B 0%, #6C4BFF 55%, #0B0A12 100%)`,
        justifyContent: "center",
        padding: 80,
        color: "#F5F1EA",
      }}
    >
      <div
        style={{
          fontFamily: body,
          fontWeight: 600,
          fontSize: 48,
          opacity: 0.9,
          marginBottom: 24,
        }}
      >
        Dacă ai fi un artist, ai fi...
      </div>

      <div
        style={{
          fontFamily: display,
          fontWeight: 800,
          fontSize: 136,
          lineHeight: 0.95,
          opacity: reveal,
          transform: `scale(${0.85 + reveal * 0.15 * glow})`,
        }}
      >
        {texts.persona.artist}
      </div>

      <div
        style={{
          fontFamily: body,
          fontWeight: 500,
          fontSize: 46,
          marginTop: 48,
          lineHeight: 1.3,
          opacity: reveal,
        }}
      >
        {texts.persona.reason}
      </div>

      <div
        style={{
          marginTop: 64,
          display: "inline-block",
          alignSelf: "flex-start",
          background: "#0B0A12",
          color: "#FFB23F",
          padding: "20px 36px",
          fontFamily: display,
          fontWeight: 700,
          fontSize: 42,
        }}
      >
        Genul tău: {stats.topGenre}
      </div>
    </AbsoluteFill>
  );
}
