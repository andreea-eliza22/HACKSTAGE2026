// Proprietar: P3.
import { cu } from "@/lib/fallbackTexts";
import type { AttendedSet, WrappedData } from "@/types/wrapped";
import { BigText, fitLine } from "../components/BigText";
import { MediaFade, Note, Slide } from "../components/Slide";
import { INK } from "../theme";

/** Cât a stat, sau de unde știm că a fost. */
function howLong({ minutes, basis }: AttendedSet): string {
  if (basis === "confirmed") return "confirmat din poze";
  return basis === "measured" ? `${minutes} min` : `cam ${minutes} min`;
}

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

  const count = cu(stats.setsAttended.length, "concert", "concerte");

  return (
    <Slide align="top" behind={<MediaFade item={item} />}>
      <BigText text="Ai prins" size={120} />
      <BigText text={count} size={fitLine(count, 240)} delay={8} color={INK.green} />
      <div style={{ marginTop: 14 }}>
        {stats.setsAttended.slice(0, 3).map((set, i) => (
          <Note key={set.artist} delay={24 + i * 6} size={52} style={{ marginTop: 8 }}>
            {set.artist}, <span style={{ color: INK.pink }}>{howLong(set)}</span>
          </Note>
        ))}
      </div>
      <Note delay={46} size={44} style={{ marginTop: 26 }}>
        {texts.captions.moments}
      </Note>
    </Slide>
  );
}
