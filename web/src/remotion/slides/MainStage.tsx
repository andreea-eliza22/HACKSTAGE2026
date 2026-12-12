import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { WrappedData } from "@/types/wrapped";
import { body, display } from "../fonts";

function formatMinutes(total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

export function MainStage({ stats, texts, media }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.12]);
  const enter = spring({ frame: frame - 8, fps, config: { damping: 12 } });

  const stageZone = stats.zones.find((z) => z.kind === "stage") ?? stats.zones[0];
  const bg =
    media.archive.find((m) => m.kind === "video") ??
    media.archive.find((m) => m.kind === "photo");

  return (
    <AbsoluteFill style={{ backgroundColor: "#1A0B18" }}>
      {bg?.kind === "video" ? (
        <OffthreadVideo
          src={bg.src}
          startFrom={Math.round((bg.startSec ?? 0) * fps)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : bg ? (
        <Img
          src={bg.src}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
      ) : null}

      <AbsoluteFill style={{ justifyContent: "flex-end", padding: 72 }}>
        <div
          style={{
            background: "#FF3D8B",
            color: "#0B0A12",
            padding: "52px 56px",
            opacity: Math.min(1, enter * 2),
            transform: `translateY(${(1 - enter) * 350}px)`,
          }}
        >
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 118, lineHeight: 0.95 }}>
            {formatMinutes(stageZone?.minutes ?? 0)} la {stageZone?.name ?? "Main Stage"}
          </div>
          {(texts.captions.mainStage || texts.captions.stage) && (
            <div style={{ fontFamily: body, fontWeight: 500, fontSize: 44, marginTop: 28 }}>
              {texts.captions.mainStage ?? texts.captions.stage}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
