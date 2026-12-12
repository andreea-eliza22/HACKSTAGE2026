// Proprietar: P3.
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { WrappedData } from "@/types/wrapped";
import { BigText, fit } from "../components/BigText";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

const PITCH = 45;
const COLUMNS = 24;
const ROWS = 9;
const INKS = [INK.pink, INK.sodium, INK.blue];

/** Barele de sunet din partea de jos, făcute tot din puncte. */
function Equalizer({ t }: { t: number }) {
  return (
    <svg viewBox={`0 0 1080 ${ROWS * PITCH}`} style={{ position: "absolute", left: 0, bottom: 0, width: "100%" }}>
      {Array.from({ length: COLUMNS }, (_, c) => {
        const wave = Math.sin(t * 5.2 + c * 0.9) * Math.sin(t * 2.3 + c * 0.35);
        const height = 2 + Math.round((ROWS - 2) * (0.45 + 0.5 * wave));
        return Array.from({ length: Math.max(1, height) }, (_, r) => (
          <circle
            key={`${c}-${r}`}
            cx={(c + 0.5) * PITCH}
            cy={(ROWS - r - 0.5) * PITCH}
            r={15}
            fill={INKS[Math.floor(c / 2) % INKS.length]}
            opacity={0.85 - (r / ROWS) * 0.4}
          />
        ));
      })}
    </svg>
  );
}

export function Persona({ stats, texts }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { artist, reason } = texts.persona;

  return (
    <Slide behind={<Equalizer t={frame / fps} />}>
      <Note delay={0} size={56}>
        Dacă ai fi un artist, ai fi
      </Note>
      <BigText text={artist} size={fit(artist, 210)} delay={14} color={INK.sodium} style={{ marginTop: 24 }} />
      <Note delay={36} style={{ marginTop: 34 }}>
        {reason}
      </Note>
      <BigText text={`Genul tău: ${stats.topGenre}`} size={78} delay={46} color={INK.pink} style={{ marginTop: 70 }} />
    </Slide>
  );
}
