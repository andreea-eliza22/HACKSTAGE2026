import { AbsoluteFill, Img, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { body, display } from "../fonts";

export function Outro({ user, stats, texts, media }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 6, fps, config: { damping: 14 } });

  const allPhotos = [...media.archive, ...media.personal]
    .filter((m) => m.kind === "photo")
    .slice(0, 6);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0A12" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gridTemplateRows: "repeat(3, 1fr)",
          width: "100%",
          height: "100%",
          opacity: 0.28,
        }}
      >
        {allPhotos.map((p, i) => (
          <Img key={i} src={p.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ))}
      </div>

      <AbsoluteFill
        style={{
          justifyContent: "space-between",
          padding: 80,
          color: "#F5F1EA",
          opacity: enter,
        }}
      >
        <div style={{ fontFamily: display, fontWeight: 800, fontSize: 64, letterSpacing: 4, color: "#FF5A36" }}>
          CROWDR
        </div>

        <div>
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 108, lineHeight: 1 }}>
            {stats.festivalName} × {user.nickname}
          </div>
          <div style={{ fontFamily: body, fontSize: 44, marginTop: 40, lineHeight: 1.5 }}>
            <div>• {cu(stats.archiveMatches, "apariție în arhivă", "apariții în arhivă")}</div>
            <div>• {cu(stats.setsAttended.length, "moment prins", "momente prinse")}</div>
            <div>• {cu(stats.groupPhotos, "poză de grup", "poze de grup")}</div>
            <div>• Artistul tău: {texts.persona.artist}</div>
          </div>
        </div>

        <div style={{ fontFamily: body, fontSize: 32, opacity: 0.7 }}>
          {stats.simulated ? "Date de locație simulate · " : ""}Made with AI
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
