// Proprietar: P1. O piesă de artistul preferat și un vinil care se învârte.
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { WrappedData } from "@/types/wrapped";
import { BigText, fit } from "../components/BigText";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

const SIZE = 700;

/** Discul: șanțuri și două dâre albe, față în față, care arată că se învârte. Pe canvas, ca să iasă și la descărcare. */
function drawDisc(ctx: CanvasRenderingContext2D) {
  const r = SIZE / 2;
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.beginPath();
  ctx.arc(r, r, r, 0, 7);
  ctx.fillStyle = "#1b1b1b";
  ctx.fill();

  ctx.strokeStyle = "#2c2c2c";
  ctx.lineWidth = 2;
  for (let groove = 6.5; groove < r; groove += 9) {
    ctx.beginPath();
    ctx.arc(r, r, groove, 0, 7);
    ctx.stroke();
  }

  const shine = ctx.createConicGradient(((20 - 90) * Math.PI) / 180, r, r);
  for (const from of [0, 180]) {
    shine.addColorStop(from / 360, "rgb(255 255 255 / 0)");
    shine.addColorStop((from + 25) / 360, "rgb(255 255 255 / 0.5)");
    shine.addColorStop((from + 50) / 360, "rgb(255 255 255 / 0)");
  }
  ctx.beginPath();
  ctx.arc(r, r, r, 0, 7);
  ctx.fillStyle = shine;
  ctx.fill();
}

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
  const disc = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => drawDisc(disc.current!.getContext("2d")!), []);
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
      <canvas ref={disc} width={SIZE} height={SIZE} style={{ position: "absolute", inset: 0 }} />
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
