// Proprietar: P3. Compoziția principală: 1080 × 1920, 30 fps.
// Punct de plecare cu un singur slide; celelalte 7 se adaugă în ./slides și în lista SLIDES.
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Fragment } from "react";
import { AbsoluteFill } from "remotion";
import type { WrappedData } from "@/types/wrapped";
import { Intro } from "./slides/Intro";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

const TRANSITION = 12;
const SLIDES = [{ id: "intro", Slide: Intro, seconds: 3 }];

// Tranzițiile se suprapun peste slide-uri, deci scurtează totalul.
export const DURATION =
  SLIDES.reduce((sum, s) => sum + s.seconds * FPS, 0) - TRANSITION * (SLIDES.length - 1);

export function Wrapped(data: WrappedData) {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0A12" }}>
      <TransitionSeries>
        {SLIDES.map(({ id, Slide, seconds }, i) => (
          <Fragment key={id}>
            {i > 0 && (
              <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: TRANSITION })}
              />
            )}
            <TransitionSeries.Sequence durationInFrames={seconds * FPS}>
              <Slide {...data} />
            </TransitionSeries.Sequence>
          </Fragment>
        ))}
      </TransitionSeries>
    </AbsoluteFill>
  );
}
