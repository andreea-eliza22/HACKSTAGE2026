// Text mare, scris direct peste fundal, fără casetă: literele apar pe rând.
import type { CSSProperties } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { display } from "../fonts";
import { INK } from "../theme";

/** Câte cadre trec între două litere. */
const LETTER_STEP = 1.1;

/** Cât de mare poate fi textul ca cel mai lung cuvânt să încapă pe ecran. */
export function fit(text: string, max: number): number {
  const longest = Math.max(...text.split(" ").map((word) => word.length));
  return Math.min(max, Math.round(920 / (longest * 0.5)));
}

/** Cât de mare poate fi textul ca să încapă tot pe un rând. */
export function fitLine(text: string, max: number): number {
  return Math.min(max, Math.round(920 / (text.length * 0.46)));
}

type Props = {
  text: string;
  size: number;
  /** Cadrul la care apare prima literă. */
  delay?: number;
  color?: string;
  style?: CSSProperties;
};

export function BigText({ text, size, delay = 0, color = INK.paper, style }: Props) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  // A câta literă din text este prima literă a fiecărui cuvânt.
  const starts = words.map((_, i) => words.slice(0, i).join("").length);

  return (
    <div style={{ fontFamily: display, fontSize: size, lineHeight: 1.26, textTransform: "uppercase", color, textWrap: "balance", ...style }}>
      {words.map((word, w) => (
        <span key={w}>
          {w > 0 && " "}
          <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
            {[...word].map((letter, l) => {
              const pop = spring({
                frame: frame - delay - (starts[w] + l) * LETTER_STEP,
                fps,
                config: { damping: 13, stiffness: 190, mass: 0.6 },
              });
              const still = Math.abs(1 - pop) < 0.001; // s-a așezat: fără transformare, descărcarea merge mai repede
              return (
                <span
                  key={l}
                  style={{
                    display: "inline-block",
                    opacity: Math.min(1, pop * 2),
                    transform: still ? undefined : `translateY(${(1 - pop) * 0.45}em)`,
                  }}
                >
                  {letter}
                </span>
              );
            })}
          </span>
        </span>
      ))}
    </div>
  );
}
