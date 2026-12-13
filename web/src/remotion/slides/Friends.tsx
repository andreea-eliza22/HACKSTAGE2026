// Proprietar: P3.
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { BigText } from "../components/BigText";
import { Photo } from "../components/Photo";
import { Note, Slide } from "../components/Slide";
import { contain, useRatios } from "../layout";
import { INK } from "../theme";

const AREA = { left: 110, top: 890, width: 860, height: 760 };
const FRAME = 14; // rama albă
const TILT = [-5, 6, -1]; // ultima poză stă deasupra, aproape dreaptă

export function Friends({ stats, texts, media }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const photos = media.personal.filter((m) => m.category === "friends" && m.kind === "photo").slice(0, 3);
  const ratios = useRatios(photos.map((m) => m.src));
  const tilts = TILT.slice(-photos.length);

  return (
    <Slide
      align="top"
      behind={
        photos.map((photo, i) => {
            const pop = spring({ frame: frame - 18 - i * 8, fps, config: { damping: 13 } });
            const { left, top, width, height } = contain(ratios[i], AREA);
            return (
              <div
                key={photo.id}
                style={{
                  position: "absolute",
                  left: left - FRAME,
                  top: top - FRAME,
                  width: width + 2 * FRAME,
                  height: height + 2 * FRAME,
                  padding: FRAME,
                  boxSizing: "border-box",
                  borderRadius: 40,
                  background: INK.paper,
                  transform: `translateY(${(1 - pop) * 1100}px) rotate(${tilts[i] * pop}deg)`,
                }}
              >
                <Photo src={photo.src} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 26 }} />
              </div>
            );
        })
      }
    >
      <BigText text={cu(stats.groupPhotos, "poză", "poze")} size={230} color={INK.pink} />
      <BigText text="de grup" size={130} delay={10} />
      <Note style={{ marginTop: 14 }}>{texts.captions.friends}</Note>
    </Slide>
  );
}
