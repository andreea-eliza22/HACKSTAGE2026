// Tranziția dintre două slide-uri: cele trei reflectoare din fundal se aprind, coboară de sus în jos
// și se întorc spre ecran, până îl umplu de lumină. Când se sting, apare slide-ul următor.
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { getBeams } from "@/components/scena/DotField";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TARGET = { x: 0.5, y: 0.8 }; // unde se întâlnesc fasciculele, 0..1 din ecran
/** Cât de tare e lumina de la o margine a fasciculului la cealaltă: moale la capete, plină la mijloc. */
const PROFILE = [0, 0.04, 0.16, 0.42, 0.78, 1, 0.78, 0.42, 0.16, 0.04, 0];

/** `t`: secunda din fundal la care începe; fasciculele pornesc exact din luminile de acolo. */
export function WrappedTransitionScreen({ t }: { t: number }) {
  const frame = useCurrentFrame();
  const { durationInFrames, width: w, height: h } = useVideoConfig();
  const p = frame / (durationInFrames - 1);

  const drop = interpolate(p, [0, 0.4], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const turn = interpolate(p, [0.22, 0.74], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const opacity = interpolate(p, [0, 0.08, 0.74, 1], [0, 1, 1, 0], CLAMP);
  const reach = h * (1.4 + 0.8 * turn) * drop;
  const spread = 7 + 36 * turn; // deschiderea fasciculului, în grade
  const glare = 130 + 560 * turn ** 2; // becul se vede tot mai mare când se întoarce spre noi

  return (
    <AbsoluteFill style={{ opacity, isolation: "isolate" }}>
      {getBeams(w, h, t).map(({ x, y, angle, ink }, i) => {
        const light = (alpha: number) => `rgb(${ink.join(" ")} / ${alpha.toFixed(3)})`;
        const aim = Math.atan2(TARGET.x * w - x, TARGET.y * h - y);
        // În CSS, 180deg e în jos, iar unghiurile cresc în sensul acelor de ceasornic.
        const from = 180 - ((angle + (aim - angle) * turn) * 180) / Math.PI - spread / 2;
        const stops = PROFILE.map((k, s) => `${light(0.95 * k)} ${((spread * s) / (PROFILE.length - 1)).toFixed(2)}deg`);
        const at = `at ${x}px ${y}px`;
        const mask = `radial-gradient(circle ${reach + 1}px ${at}, #000 0%, rgb(0 0 0 / 0.8) 55%, transparent 100%)`;
        return (
          <AbsoluteFill key={i} style={{ mixBlendMode: "screen" }}>
            <AbsoluteFill
              style={{
                background: `conic-gradient(from ${from.toFixed(2)}deg ${at}, ${stops.join(", ")}, transparent ${spread}deg)`,
                maskImage: mask,
                WebkitMaskImage: mask,
              }}
            />
            <AbsoluteFill
              style={{
                background: `radial-gradient(circle ${glare}px ${at}, rgb(255 255 255 / 0.95) 0%, ${light(0.7)} 18%, ${light(0.2)} 55%, ${light(0)} 100%)`,
              }}
            />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
}
