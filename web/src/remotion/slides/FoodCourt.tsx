import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { body, display } from "../fonts";

export function FoodCourt({ stats, texts, media }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.12]);
  const enter = spring({ frame: frame - 8, fps, config: { damping: 12 } });

  const foodZone = stats.zones.find((z) => z.kind === "food");
  const photo =
    media.personal.find((m) => m.category === "food" && m.kind === "photo") ??
    media.archive.find((m) => m.kind === "photo");

  return (
    <AbsoluteFill style={{ backgroundColor: "#1F160A" }}>
      {photo && (
        <Img
          src={photo.src}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
      )}

      <AbsoluteFill style={{ justifyContent: "flex-end", padding: 72 }}>
        <div
          style={{
            background: "#FFB23F",
            color: "#0B0A12",
            padding: "52px 56px",
            opacity: Math.min(1, enter * 2),
            transform: `translateY(${(1 - enter) * 350}px)`,
          }}
        >
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 118, lineHeight: 0.95 }}>
            {cu(foodZone?.minutes ?? 0, "minut", "minute")} la {foodZone?.name ?? "Food Court"}
          </div>
          {(texts.captions.foodCourt || texts.captions.food) && (
            <div style={{ fontFamily: body, fontWeight: 500, fontSize: 44, marginTop: 28 }}>
              {texts.captions.foodCourt ?? texts.captions.food}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
