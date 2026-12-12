import { AbsoluteFill, Img, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { body, display } from "../fonts";

export function Found({ stats, texts, media }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 10, fps, config: { damping: 12 } });
  const photos = media.archive.filter((m) => m.kind === "photo").slice(0, 9);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0A12" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gridTemplateRows: "repeat(3, 1fr)",
          gap: 12,
          padding: 24,
          width: "100%",
          height: "100%",
        }}
      >
        {Array.from({ length: 9 }).map((_, i) => {
          const item = photos[i];
          const pop = spring({ frame: frame - i * 3, fps, config: { damping: 14 } });
          return (
            <div
              key={i}
              style={{
                overflow: "hidden",
                borderRadius: 16,
                backgroundColor: "#1B1929",
                transform: `scale(${pop})`,
                opacity: pop,
              }}
            >
              {item && (
                <Img
                  src={item.src}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              )}
            </div>
          );
        })}
      </div>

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
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 112, lineHeight: 0.95 }}>
            Fotografii te-au prins {stats.archiveMatches === 1 ? "o dată" : `de ${cu(stats.archiveMatches, "", "ori")}`}
          </div>
          {texts.captions.found && (
            <div style={{ fontFamily: body, fontWeight: 500, fontSize: 44, marginTop: 28 }}>
              {texts.captions.found}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
