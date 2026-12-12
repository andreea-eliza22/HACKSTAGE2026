// Proprietar: P3. Compoziția principală: 1080 × 1920, 30 fps.
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { Fragment } from "react";
import { AbsoluteFill } from "remotion";
import type { WrappedData } from "@/types/wrapped";
import { Intro } from "./slides/Intro";
import { Found } from "./slides/Found";
import { MainStage } from "./slides/MainStage";
import { FoodCourt } from "./slides/FoodCourt";
import { Moments } from "./slides/Moments";
import { Friends } from "./slides/Friends";
import { Persona } from "./slides/Persona";
import { Outro } from "./slides/Outro";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

const TRANSITION = 12;

const ALL_SLIDES = [
  { id: "intro", Slide: Intro, seconds: 3 },
  { id: "found", Slide: Found, seconds: 4 },
  { id: "mainStage", Slide: MainStage, seconds: 4 },
  { id: "foodCourt", Slide: FoodCourt, seconds: 3.5 },
  { id: "moments", Slide: Moments, seconds: 4 },
  { id: "friends", Slide: Friends, seconds: 3.5 },
  { id: "persona", Slide: Persona, seconds: 4 },
  { id: "outro", Slide: Outro, seconds: 4 },
];

function getActiveSlides(data: WrappedData) {
  return ALL_SLIDES.filter(
    (s) => s.id !== "found" || data.stats.archiveMatches > 0
  );
}

// Calculează durata exactă în funcție de câte slide-uri sunt active
export function getDuration(data: WrappedData) {
  const slides = getActiveSlides(data);
  return (
    slides.reduce((sum, s) => sum + Math.round(s.seconds * FPS), 0) -
    TRANSITION * (slides.length - 1)
  );
}

// Păstrăm și durata maximă pentru Remotion Studio
export const DURATION =
  ALL_SLIDES.reduce((sum, s) => sum + Math.round(s.seconds * FPS), 0) -
  TRANSITION * (ALL_SLIDES.length - 1);

export function Wrapped(data: WrappedData) {
  const activeSlides = getActiveSlides(data);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0A12" }}>
      <TransitionSeries>
        {activeSlides.map(({ id, Slide, seconds }, i) => (
          <Fragment key={id}>
            {i > 0 && (
              <TransitionSeries.Transition
                presentation={i % 2 === 1 ? slide({ direction: "from-right" }) : fade()}
                timing={linearTiming({ durationInFrames: TRANSITION })}
              />
            )}
            <TransitionSeries.Sequence durationInFrames={Math.round(seconds * FPS)}>
              <Slide {...data} />
            </TransitionSeries.Sequence>
          </Fragment>
        ))}
      </TransitionSeries>
    </AbsoluteFill>
  );
}
