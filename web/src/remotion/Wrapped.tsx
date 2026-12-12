// Proprietar: P3. Compoziția principală: 1080 × 1920, 30 fps.
// Fundalul din puncte stă pe loc tot video-ul; slide-urile vin și pleacă peste el.
import type { ComponentType } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { DotField } from "@/components/scena/DotField";
import { COVER, LightBurst, REVEAL } from "./components/LightBurst";
import type { SlideId, WrappedData, WrappedStats, ZoneStat } from "@/types/wrapped";
import { useRatios } from "./layout";
import { Intro } from "./slides/Intro";
import { Found } from "./slides/Found";
import { MainStage } from "./slides/MainStage";
import { FoodCourt } from "./slides/FoodCourt";
import { Moments } from "./slides/Moments";
import { Friends } from "./slides/Friends";
import { Persona } from "./slides/Persona";
import { Soundtrack } from "./slides/Soundtrack";
import { Outro } from "./slides/Outro";
import { INK } from "./theme";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

type SlideDef = {
  id: SlideId;
  Slide: ComponentType<WrappedData>;
  seconds: number;
  /** Un slide fără date nu apare, în loc să arate zero. */
  when?: (stats: WrappedStats) => boolean;
};

const hasZone = (kind: ZoneStat["kind"]) => (stats: WrappedStats) => stats.zones.some((zone) => zone.kind === kind);
const hasArtist = (stats: WrappedStats) => !!stats.favoriteArtist;

const ALL_SLIDES: SlideDef[] = [
  { id: "intro", Slide: Intro, seconds: 3 },
  { id: "found", Slide: Found, seconds: 5, when: (stats) => stats.archiveMatches > 0 },
  { id: "mainStage", Slide: MainStage, seconds: 4, when: hasZone("stage") },
  { id: "persona", Slide: Persona, seconds: 5.5, when: hasArtist },
  { id: "moments", Slide: Moments, seconds: 4.5, when: hasArtist },
  { id: "friends", Slide: Friends, seconds: 3.5, when: (stats) => stats.groupPhotos > 0 },
  { id: "foodCourt", Slide: FoodCourt, seconds: 3.5, when: hasZone("food") },
  { id: "soundtrack", Slide: Soundtrack, seconds: 4, when: hasArtist },
  { id: "outro", Slide: Outro, seconds: 5.5 },
];

/** Slide-urile care apar și când începe fiecare. Vin unul după altul, fără pauză. */
function getTimeline(data: WrappedData) {
  const active = ALL_SLIDES.filter(({ when }) => !when || when(data.stats));
  let from = 0;
  return active.map((s, i) => {
    // Cât timp e acoperit de lumini, slide-ul nu se poate citi; primește timpul înapoi.
    const hidden = (i > 0 ? REVEAL : 0) + (i < active.length - 1 ? COVER : 0);
    const duration = Math.round(s.seconds * FPS) + hidden;
    const slide = { ...s, from, duration };
    from += duration;
    return slide;
  });
}

export function getDuration(data: WrappedData) {
  const last = getTimeline(data).at(-1)!;
  return last.from + last.duration;
}

export function Wrapped(data: WrappedData) {
  const frame = useCurrentFrame();
  // Slide-urile le folosesc mai târziu; cerute aici, pozele sunt deja încărcate când apar.
  useRatios([...data.media.archive, ...data.media.personal].filter((m) => m.kind === "photo").map((m) => m.src));
  const timeline = getTimeline(data);

  return (
    <AbsoluteFill style={{ isolation: "isolate", overflow: "hidden", background: INK.night, color: INK.paper }}>
      <DotField t={frame / FPS} pitch={27} light={0.75} />

      {timeline.map(({ id, Slide, from, duration }) => (
        <Sequence key={id} name={id} from={from} durationInFrames={duration}>
          <Slide {...data} />
        </Sequence>
      ))}
      {timeline.slice(1).map(({ id, from }, i) => (
        <Sequence key={id} name="lumini" from={from - COVER} durationInFrames={COVER + REVEAL}>
          <LightBurst index={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
