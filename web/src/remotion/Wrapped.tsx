// Proprietar: P3. Compoziția principală: 1080 × 1920, 30 fps.
// Fundalul din puncte stă pe loc tot video-ul; slide-urile vin și pleacă peste el.
import type { ComponentType } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { DotField, smooth } from "@/components/scena/DotField";
import { COVER, LightBurst, REVEAL } from "./components/LightBurst";
import { Music } from "./components/Music";
import { Sponsor, type SponsorId } from "./components/Sponsor";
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

const PITCH = 27; // distanța dintre bulinele din fundal
/** Cu câte secunde o iau înainte luminile într-o trecere: cam o tură întreagă, apoi merg iar încet. */
const RUSH = 11;

type SlideDef = {
  id: SlideId;
  Slide: ComponentType<WrappedData>;
  /** Cât se poate citi, fără timpul în care îl acoperă luminile. */
  seconds: number;
  sponsor: SponsorId;
  /** Un slide fără date nu apare, în loc să arate zero. */
  when?: (stats: WrappedStats) => boolean;
};

const hasZone = (kind: ZoneStat["kind"]) => (stats: WrappedStats) => stats.zones.some((zone) => zone.kind === kind);
const hasArtist = (stats: WrappedStats) => !!stats.favoriteArtist;

const ALL_SLIDES: SlideDef[] = [
  { id: "intro", Slide: Intro, seconds: 2.3, sponsor: "mascan" },
  { id: "found", Slide: Found, seconds: 3.6, sponsor: "burgr", when: (stats) => stats.archiveMatches > 0 },
  { id: "mainStage", Slide: MainStage, seconds: 2.8, sponsor: "boxa", when: hasZone("stage") },
  { id: "persona", Slide: Persona, seconds: 3.8, sponsor: "mascan", when: hasArtist },
  { id: "moments", Slide: Moments, seconds: 3.4, sponsor: "burgr", when: hasArtist },
  { id: "friends", Slide: Friends, seconds: 2.6, sponsor: "mascan", when: (stats) => stats.groupPhotos > 0 },
  { id: "foodCourt", Slide: FoodCourt, seconds: 2.4, sponsor: "burgr", when: hasZone("food") },
  { id: "soundtrack", Slide: Soundtrack, seconds: 2.8, sponsor: "boxa", when: hasArtist },
  { id: "outro", Slide: Outro, seconds: 4.5, sponsor: "mascan" },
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

/** Timpul luminilor, în secunde: curge normal pe slide-uri și fuge în treceri, fără salturi. */
function getLightTime(frame: number, cuts: number[]) {
  return cuts.reduce((t, cut) => t + RUSH * smooth((frame - cut + COVER) / (COVER + REVEAL)), frame / FPS);
}

export function Wrapped(data: WrappedData) {
  const frame = useCurrentFrame();
  // Slide-urile le folosesc mai târziu; cerute aici, pozele sunt deja încărcate când apar.
  useRatios([...data.media.archive, ...data.media.personal].filter((m) => m.kind === "photo").map((m) => m.src));
  const timeline = getTimeline(data);
  const lightTime = getLightTime(frame, timeline.slice(1).map(({ from }) => from));

  return (
    <AbsoluteFill style={{ isolation: "isolate", overflow: "hidden", background: INK.night, color: INK.paper }}>
      <Music />
      <DotField t={lightTime} pitch={PITCH} light={0.75} />

      {timeline.map(({ id, Slide, sponsor, from, duration }) => (
        <Sequence key={id} name={id} from={from} durationInFrames={duration}>
          <Slide {...data} />
          <Sponsor id={sponsor} />
        </Sequence>
      ))}
      {timeline.slice(1).map(({ id, from }) => (
        <Sequence key={id} name="lumini" from={from - COVER} durationInFrames={COVER + REVEAL}>
          <LightBurst t={lightTime} pitch={PITCH} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
