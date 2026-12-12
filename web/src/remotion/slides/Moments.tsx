import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { body, display } from "../fonts";

export function Moments({ stats, texts, media }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.12]);
  const enter = spring({ frame: frame - 8, fps, config: { damping: 12 } });

  const photo =
    media.personal.find((m) => m.category === "stage" && m.kind === "photo") ??
    media.archive.find((m) => m.kind === "photo");
  const topMoments = stats.setsAttended.map((s) => s.artist).slice(0, 3);

  return (
    <AbsoluteFill style={{ backgroundColor: "#140E29" }}>
      {photo && (
        <Img
          src={photo.src}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
      )}

      <AbsoluteFill style={{ justifyContent: "flex-end", padding: 72 }}>
        <div
          style={{
            background: "#6C4BFF",
            color: "#F5F1EA",
            padding: "52px 56px",
            opacity: Math.min(1, enter * 2),
            transform: `translateY(${(1 - enter) * 350}px)`,
          }}
        >
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 118, lineHeight: 0.95 }}>
            Ai prins {cu(stats.setsAttended.length, "moment", "momente")}
          </div>
          {topMoments.length > 0 && (
            <div style={{ fontFamily: body, fontWeight: 700, fontSize: 42, marginTop: 28 }}>
              {topMoments.join(" · ")}
            </div>
          )}
          {texts.captions.moments && (
            <div style={{ fontFamily: body, fontWeight: 400, fontSize: 40, marginTop: 20, opacity: 0.9 }}>
              {texts.captions.moments}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
