// Proprietar: P3.
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Basis, WrappedData } from "@/types/wrapped";
import { BigText, fit } from "../components/BigText";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

const PITCH = 45;
const COLUMNS = 24;
const ROWS = 9;
const INKS = [INK.green, INK.pink, INK.magenta];

const SOURCE: Record<Basis, string> = {
  measured: "Măsurat din locația ta",
  estimated: "Estimat din locația ta",
  confirmed: "Confirmat din poze",
};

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
  const basis = stats.favoriteArtist?.basis ?? "confirmed";

  return (
    <Slide behind={<Equalizer t={frame / fps} />}>
      <BigText text="Artistul tău #1" size={130} />
      <BigText text={artist} size={fit(artist, 300)} delay={16} color={INK.gold} />
      <Note delay={40} style={{ marginTop: 34 }}>
        {reason}
      </Note>
      <BigText text={`Genul tău: ${stats.topGenre}`} size={88} delay={50} color={INK.pink} style={{ marginTop: 44 }} />
      <Note delay={60} size={36} color="rgb(255 255 255 / 0.75)" style={{ marginTop: 26 }}>
        {stats.simulated && basis !== "confirmed" ? "Date de locație simulate" : SOURCE[basis]}
      </Note>
    </Slide>
  );
}
