// Proprietar: P3.
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { BigText } from "../components/BigText";
import { MediaFade, Note, Slide } from "../components/Slide";
import { INK } from "../theme";

export function Moments({ stats, texts, media }: WrappedData) {
  // Altă imagine decât la MainStage, dacă avem de unde alege.
  const clips = media.archive.filter((m) => m.kind === "video");
  const photos = media.archive.filter((m) => m.kind === "photo");
  const item =
    media.personal.find((m) => m.category === "stage" && m.kind === "photo") ??
    clips[1] ??
    (clips.length > 0 ? photos[0] : photos[1]) ??
    clips[0] ??
    photos[0];
  const artists = stats.setsAttended.map((s) => s.artist).slice(0, 3);

  return (
    <Slide align="top" behind={<MediaFade item={item} />}>
      <BigText text="Ai prins" size={112} />
      <BigText text={cu(stats.setsAttended.length, "moment", "momente")} size={186} delay={8} color={INK.blue} />
      {artists.length > 0 && (
        <Note delay={26} size={56} color={INK.sodium} style={{ marginTop: 30 }}>
          {artists.join(", ")}
        </Note>
      )}
      <Note delay={36} style={{ marginTop: 22 }}>
        {texts.captions.moments}
      </Note>
    </Slide>
  );
}
