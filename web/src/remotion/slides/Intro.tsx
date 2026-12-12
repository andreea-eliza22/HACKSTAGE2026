// Proprietar: P3.
import { interpolate, useCurrentFrame } from "remotion";
import { DotSymbol } from "@/components/scena/DotSymbol";
import type { SymbolName } from "@/components/scena/symbols";
import type { WrappedData } from "@/types/wrapped";
import { BigText, fit } from "../components/BigText";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

const SYMBOLS: { name: SymbolName; color: string; left: number; top: number; tilt: number }[] = [
  { name: "note", color: INK.green, left: 110, top: 260, tilt: -12 },
  { name: "star", color: INK.pink, left: 690, top: 290, tilt: 11 },
  { name: "heart", color: INK.magenta, left: 130, top: 1340, tilt: 9 },
  { name: "bolt", color: INK.green, left: 690, top: 1310, tilt: -10 },
];

export function Intro({ user, stats, texts }: WrappedData) {
  const frame = useCurrentFrame();
  return (
    <Slide
      behind={SYMBOLS.map(({ name, color, left, top, tilt }, i) => (
        <DotSymbol
          key={name}
          name={name}
          color={color}
          tilt={tilt}
          lit={interpolate(frame, [4 + i * 5, 26 + i * 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          style={{ position: "absolute", left, top, width: 280 }}
        />
      ))}
    >
      <BigText text={`${stats.festivalName}-ul lui`} size={fit(`${stats.festivalName}-ul`, 130)} />
      <BigText text={user.nickname} size={fit(user.nickname, 320)} delay={12} color={INK.green} />
      <Note style={{ marginTop: 44 }}>{texts.captions.intro}</Note>
    </Slide>
  );
}
