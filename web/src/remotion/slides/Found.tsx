// Proprietar: P3.
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { BigText } from "../components/BigText";
import { Photo } from "../components/Photo";
import { Note, Slide } from "../components/Slide";
import { packRows, useRatios } from "../layout";
import { INK } from "../theme";

const GAP = 24;
const AREA = { left: 76, top: 960, width: 928, height: 720 };

export function Found({ stats, texts, media }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const photos = media.archive.filter((m) => m.kind === "photo").slice(0, 6);
  const boxes = packRows(useRatios(photos.map((m) => m.src)), AREA, GAP);
  const times = stats.archiveMatches === 1 ? "o dată" : `de ${cu(stats.archiveMatches, "", "ori")}`;

  return (
    <Slide
      align="top"
      behind={photos.map((photo, i) => {
        const pop = spring({ frame: frame - 26 - i * 5, fps, config: { damping: 14 } });
        return (
          <div
            key={photo.id}
            style={{
              position: "absolute",
              ...boxes[i],
              overflow: "hidden",
              borderRadius: 30,
              opacity: Math.min(1, pop * 2),
              transform: `scale(${0.7 + 0.3 * pop})`,
            }}
          >
            <Photo src={photo.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        );
      })}
    >
      <BigText text="Fotografii te-au surprins" size={108} />
      <BigText text={times} size={250} delay={18} color={INK.green} />
      <Note delay={40} style={{ marginTop: 4 }}>
        {texts.captions.found}
      </Note>
    </Slide>
  );
}
