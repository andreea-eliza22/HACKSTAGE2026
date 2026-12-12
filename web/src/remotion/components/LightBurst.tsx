// Trecerea dintre două slide-uri, făcută numai din lumini. Razele coboară peste slide-ul vechi până îl
// acoperă, un singur flash ascunde schimbul, apoi lumina se lasă în jos și descoperă slide-ul nou.
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { INK } from "../theme";

/** Cadre înainte și după schimbul de slide-uri. */
export const COVER = 18;
export const REVEAL = 22;

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const COLORS = [INK.magenta, INK.green, INK.pink];

/** Reflectoarele de sus: locul (0..1), înclinarea la aprindere și la flash (grade), grosimea, întârzierea. */
const BEAMS = [
  { x: 0.5, from: -4, to: 3, width: 330, delay: 0 },
  { x: 0.16, from: 26, to: 8, width: 320, delay: 1 },
  { x: 0.84, from: -26, to: -8, width: 320, delay: 2 },
  { x: 0.34, from: -30, to: -13, width: 220, delay: 3 },
  { x: 0.66, from: 30, to: 13, width: 220, delay: 4 },
  { x: 0.04, from: -38, to: -20, width: 240, delay: 5 },
  { x: 0.96, from: 38, to: 20, width: 240, delay: 6 },
  { x: 0.26, from: 4, to: 24, width: 170, delay: 7 },
  { x: 0.74, from: -4, to: -24, width: 170, delay: 7 },
];

/** Un tub de lumină privit din lateral: miez alb, apoi culoarea, apoi nimic. */
const tube = (color: string) =>
  `linear-gradient(90deg, transparent 0%, ${color}26 18%, ${color}b3 36%, ${color} 43%, #fff 48%, #fff 52%, ${color} 57%, ${color}b3 64%, ${color}26 82%, transparent 100%)`;
const TUBE_ENDS = "linear-gradient(to bottom, transparent 0%, #000 6%, #000 70%, transparent 100%)";

const HAZE_TOP = "linear-gradient(to bottom, transparent 0%, #000 26%)";

/** `index`: a câta trecere e. Culoarea dominantă se schimbă de la una la alta. */
export function LightBurst({ index }: { index: number }) {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const main = COLORS[index % COLORS.length];
  const side = index % 2 ? -1 : 1; // din două în două, în oglindă

  const haze = interpolate(frame, [3, COVER - 2], [0, 0.9], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const flash = interpolate(frame, [COVER - 5, COVER - 1, COVER + 1, COVER + 9], [0, 1, 1, 0], CLAMP);
  const fall = interpolate(frame, [COVER + 1, COVER + REVEAL - 1], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateY(${fall * 125}%)` }}>
        {/* Ceața colorată. Marginea de sus e moale, ca slide-ul nou să iasă treptat de sub ea. */}
        <div
          style={{
            position: "absolute",
            inset: "-30% 0 0",
            opacity: haze,
            background: `radial-gradient(75% 50% at 50% 55%, #fff3 0%, transparent 100%), radial-gradient(110% 75% at 50% 55%, ${main} 20%, color-mix(in srgb, ${main} 35%, #050505) 100%)`,
            maskImage: HAZE_TOP,
            WebkitMaskImage: HAZE_TOP,
          }}
        />
        {BEAMS.map(({ x, from, to, width, delay }, i) => {
          const start = delay * 0.9;
          const grow = interpolate(frame, [start, start + 9], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
          const turn = interpolate(frame, [start, COVER + REVEAL], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
          // Se apleacă spre noi: capătul de jos vine mai aproape, deci se vede mai gros.
          const lean = interpolate(turn, [0, 1], [14, 52]);
          const spin = -side * (from + (to - from) * turn);
          const left = (side > 0 ? x : 1 - x) * w;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: left - width / 2,
                top: -0.06 * h,
                width,
                height: h * 1.35,
                opacity: Math.min(1, grow * 1.6),
                background: tube(i === 0 ? main : COLORS[(index + i) % COLORS.length]),
                maskImage: TUBE_ENDS,
                WebkitMaskImage: TUBE_ENDS,
                mixBlendMode: "screen",
                transformOrigin: "50% 0",
                transform: `perspective(2600px) rotateZ(${spin}deg) rotateX(${lean}deg) scaleY(${grow})`,
              }}
            />
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: flash,
          background: `radial-gradient(120% 90% at 50% 20%, #fff 0%, #fff 35%, ${main} 130%)`,
        }}
      />
    </AbsoluteFill>
  );
}
