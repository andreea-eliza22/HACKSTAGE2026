// Proprietar: P3. Slide de exemplu: zoom lent pe fundal + caseta care intră cu un mic salt.
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { WrappedData } from "@/types/wrapped";
import { body, display } from "../fonts";

export function Intro({ user, stats, texts, media }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.12]);
  const enter = spring({ frame: frame - 8, fps, config: { damping: 12 } });
  const photo = media.archive.find((m) => m.kind === "photo");

  return (
    <AbsoluteFill>
      {photo && (
        <Img
          src={photo.src}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
      )}
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: 72 }}>
        <div
          style={{
            background: "#FF5A36",
            color: "#0B0A12",
            padding: "56px 60px",
            opacity: Math.min(1, enter * 2),
            transform: `translateY(${(1 - enter) * 400}px)`,
          }}
        >
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 132, lineHeight: 0.95 }}>
            {stats.festivalName}-ul lui {user.nickname}
          </div>
          <div style={{ fontFamily: body, fontWeight: 500, fontSize: 48, marginTop: 32 }}>
            {texts.captions.intro}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
