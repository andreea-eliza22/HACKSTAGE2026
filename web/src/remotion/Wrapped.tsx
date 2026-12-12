// Proprietar: P3. Compoziția principală: 1080 × 1920, 30 fps.
// Fundalul din puncte stă pe loc tot video-ul; slide-urile vin și pleacă peste el.
import { Fragment, type ComponentType } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { DotField } from "@/components/scena/DotField";
import { WrappedTransitionScreen } from "./components/WrappedTransitionScreen";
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

/** Pagina de așteptare dintre slide-uri, în cadre. */
const TRANSITION = 32;
/** Cu câte secunde o ia înainte mișcarea luminilor într-o tranziție: de aici vine viteza. */
const RUSH = 11;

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

/** Slide-urile care apar și când începe fiecare. */
function getTimeline(data: WrappedData) {
  const active = ALL_SLIDES.filter(({ when }) => !when || when(data.stats));
  let from = 0;
  return active.map((s) => {
    const duration = Math.round(s.seconds * FPS);
    const slide = { ...s, from, duration };
    from += duration + TRANSITION;
    return slide;
  });
}

export function getDuration(data: WrappedData) {
  const last = getTimeline(data).at(-1)!;
  return last.from + last.duration;
}

/** Timpul luminilor, în secunde: curge normal pe slide-uri și fuge în tranziții, fără salturi. */
function getLightTime(frame: number, gaps: number[]) {
  return gaps.reduce((t, start) => {
    const p = Math.min(1, Math.max(0, (frame - start) / TRANSITION));
    return t + RUSH * p * p * (3 - 2 * p);
  }, frame / FPS);
}

export function Wrapped(data: WrappedData) {
  const frame = useCurrentFrame();
  // Slide-urile le folosesc mai târziu; cerute aici, pozele sunt deja încărcate când apar.
  useRatios([...data.media.archive, ...data.media.personal].filter((m) => m.kind === "photo").map((m) => m.src));
  const timeline = getTimeline(data);
  const gaps = timeline.slice(0, -1).map(({ from, duration }) => from + duration);

  return (
    <AbsoluteFill style={{ isolation: "isolate", overflow: "hidden", background: INK.night, color: INK.paper }}>
      <DotField t={getLightTime(frame, gaps)} pitch={27} light={0.75} />

      {timeline.map(({ id, Slide, from, duration }, i) => (
        <Fragment key={id}>
          <Sequence name={id} from={from} durationInFrames={duration}>
            <Slide {...data} />
          </Sequence>
          {i < gaps.length && (
            <Sequence name="așteptare" from={gaps[i]} durationInFrames={TRANSITION}>
              <WrappedTransitionScreen />
            </Sequence>
          )}
        </Fragment>
      ))}
    </AbsoluteFill>
  );
}
