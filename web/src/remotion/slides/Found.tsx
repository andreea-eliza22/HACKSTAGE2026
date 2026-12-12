// Proprietar: P3.
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { BigText } from "../components/BigText";
import { Photo } from "../components/Photo";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

const GAP = 24;
const AREA = { left: 76, top: 890, width: 928, height: 800 };

/** Câte coloane, ca pozele să umple frumos locul. */
const columnsFor = (count: number) => (count === 1 ? 1 : count <= 4 ? 2 : 3);

export function Found({ stats, texts, media }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const photos = media.archive.filter((m) => m.kind === "photo").slice(0, 6);
  const columns = columnsFor(photos.length);
  const rows = Math.ceil(photos.length / columns);
  const times = stats.archiveMatches === 1 ? "o dată" : `de ${cu(stats.archiveMatches, "", "ori")}`;

  return (
    <Slide
      align="top"
      behind={
        <div
          style={{
            position: "absolute",
            ...AREA,
            display: "grid",
            gap: GAP,
            gridTemplateColumns: `repeat(${columns}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
          }}
        >
          {photos.map((photo, i) => {
            const pop = spring({ frame: frame - 26 - i * 5, fps, config: { damping: 14 } });
            const alone = photos.length % columns === 1 && i === photos.length - 1; // ultima umple rândul
            return (
              <div
                key={photo.id}
                style={{
                  overflow: "hidden",
                  borderRadius: 36,
                  gridColumn: alone ? "1 / -1" : undefined,
                  minHeight: 0,
                  opacity: Math.min(1, pop * 2),
                  transform: `scale(${0.7 + 0.3 * pop})`,
                }}
              >
                <Photo src={photo.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            );
          })}
        </div>
      }
    >
      <BigText text="Fotografii te-au surprins" size={104} />
      <BigText text={times} size={230} delay={18} color={INK.sodium} style={{ marginTop: 14 }} />
      <Note delay={40} style={{ marginTop: 26 }}>
        {texts.captions.found}
      </Note>
    </Slide>
  );
}
