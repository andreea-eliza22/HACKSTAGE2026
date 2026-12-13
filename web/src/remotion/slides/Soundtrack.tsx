// Proprietar: P1. O piesă de artistul preferat și un vinil care se învârte.
import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { WrappedData } from "@/types/wrapped";
import { BigText, fit } from "../components/BigText";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

const SIZE = 700;

/** Lumina de pe disc: două dâre albe, față în față. Ele arată că se învârte. */
const SHINE =
  "conic-gradient(from 20deg, transparent 0deg, rgb(255 255 255 / 0.5) 25deg, transparent 50deg 180deg, rgb(255 255 255 / 0.5) 205deg, transparent 230deg)";
const GROOVES = "repeating-radial-gradient(circle, #1b1b1b 0 5px, #2c2c2c 6px 7px, #1b1b1b 8px 9px)";

const circle = (size: number, background: string): CSSProperties => ({
  position: "absolute",
  left: (SIZE - size) / 2,
  top: (SIZE - size) / 2,
  width: size,
  height: size,
  borderRadius: "50%",
  background,
});

function Vinyl() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = interpolate(frame, [4, 24], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - SIZE) / 2,
        top: 1010,
        width: SIZE,
        height: SIZE,
        transform: `rotate(${(frame / fps) * 70}deg) scale(${scale})`,
      }}
    >
      <div style={circle(SIZE, `${SHINE}, ${GROOVES}`)} />
      <div style={circle(250, INK.night)} />
      <div style={circle(234, INK.magenta)} />
      <div style={circle(44, INK.night)} />
    </div>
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
