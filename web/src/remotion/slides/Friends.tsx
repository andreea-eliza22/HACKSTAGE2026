// Proprietar: P3.
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DotSymbol } from "@/components/scena/DotSymbol";
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { BigText } from "../components/BigText";
import { Photo } from "../components/Photo";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

const TILT = [-5, 6, -1]; // ultima poză stă deasupra, aproape dreaptă

export function Friends({ stats, texts, media }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const photos = media.personal.filter((m) => m.category === "friends" && m.kind === "photo").slice(0, 3);
  const tilts = TILT.slice(-photos.length);

  return (
    <Slide
      align="top"
      behind={
        photos.length > 0 ? (
          photos.map((photo, i) => {
            const pop = spring({ frame: frame - 18 - i * 8, fps, config: { damping: 13 } });
            return (
              <div
                key={photo.id}
                style={{
                  position: "absolute",
                  left: 190,
                  top: 870,
                  width: 700,
                  height: 780,
                  overflow: "hidden",
                  borderRadius: 40,
                  border: `14px solid ${INK.paper}`,
                  background: INK.paper,
                  transform: `translateY(${(1 - pop) * 1100}px) rotate(${tilts[i] * pop}deg)`,
                }}
              >
                <Photo src={photo.src} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 26 }} />
              </div>
            );
          })
        ) : (
          <DotSymbol
            name="smile"
            color={INK.sodium}
            lit={interpolate(frame, [12, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            style={{ position: "absolute", left: 270, top: 980, width: 540 }}
          />
        )
      }
    >
      <BigText text={cu(stats.groupPhotos, "poză", "poze")} size={220} color={INK.pink} />
      <BigText text="de grup" size={130} delay={10} />
      <Note style={{ marginTop: 34 }}>{texts.captions.friends}</Note>
    </Slide>
  );
}
