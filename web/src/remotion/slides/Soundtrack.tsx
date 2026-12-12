// Proprietar: P1. O piesă de artistul preferat și un vinil din puncte, care se învârte.
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { WrappedData } from "@/types/wrapped";
import { BigText, fit } from "../components/BigText";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

const DOT_GAP = 27;
const RINGS = Array.from({ length: 13 }, (_, i) => 70 + i * DOT_GAP);
const SIZE = 2 * (RINGS.at(-1)! + DOT_GAP);

/** Inelele din mijloc sunt eticheta; în rest, o dâră mai luminoasă arată că discul se învârte. */
function getDot(ring: number, angle: number) {
  if (ring < 3) return { color: INK.magenta, opacity: 1 };
  const shine = Math.max(0, Math.cos(angle * 2)) ** 6;
  return { color: INK.paper, opacity: 0.2 + 0.75 * shine };
}

function Vinyl() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = interpolate(frame, [4, 24], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg
      viewBox={`${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`}
      style={{ position: "absolute", left: 190, top: 1020, width: 700, transform: `rotate(${(frame / fps) * 70}deg) scale(${scale})` }}
    >
      {RINGS.flatMap((radius, ring) => {
        const count = Math.round((2 * Math.PI * radius) / DOT_GAP);
        return Array.from({ length: count }, (_, i) => {
          const angle = (2 * Math.PI * i) / count;
          const { color, opacity } = getDot(ring, angle);
          return (
            <circle
              key={`${ring}-${i}`}
              cx={(radius * Math.cos(angle)).toFixed(1)}
              cy={(radius * Math.sin(angle)).toFixed(1)}
              r={9}
              fill={color}
              opacity={opacity}
            />
          );
        });
      })}
    </svg>
  );
}

export function Soundtrack({ stats, texts }: WrappedData) {
  const { artist, song } = stats.favoriteArtist!; // fără el, slide-ul nu apare
  return (
    <Slide align="top" behind={<Vinyl />}>
      <BigText text="Soundtrack-ul tău" size={110} />
      <BigText text={song} size={fit(song, 180)} delay={14} color={INK.magenta} />
      <Note delay={34} size={56}>
        de {artist}
      </Note>
      <Note delay={42} size={44} style={{ marginTop: 18 }}>
        {texts.captions.soundtrack}
      </Note>
    </Slide>
  );
}
