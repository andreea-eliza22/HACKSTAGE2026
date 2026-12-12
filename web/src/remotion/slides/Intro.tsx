// Proprietar: P3.
import { interpolate, useCurrentFrame } from "remotion";
import { DotSymbol } from "@/components/scena/DotSymbol";
import type { SymbolName } from "@/components/scena/symbols";
import type { WrappedData } from "@/types/wrapped";
import { BigText, fit } from "../components/BigText";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

const SYMBOLS: { name: SymbolName; color: string; left: number; top: number }[] = [
  { name: "note", color: INK.pink, left: 110, top: 250 },
  { name: "star", color: INK.sodium, left: 690, top: 300 },
  { name: "heart", color: INK.blue, left: 130, top: 1350 },
  { name: "bolt", color: INK.pink, left: 690, top: 1300 },
];

export function Intro({ user, stats, texts }: WrappedData) {
  const frame = useCurrentFrame();
  return (
    <Slide
      behind={SYMBOLS.map(({ name, color, left, top }, i) => (
        <DotSymbol
          key={name}
          name={name}
          color={color}
          lit={interpolate(frame, [4 + i * 5, 26 + i * 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          style={{ position: "absolute", left, top, width: 280 }}
        />
      ))}
    >
      <BigText text={`${stats.festivalName}-ul lui`} size={fit(`${stats.festivalName}-ul`, 112)} />
      <BigText text={user.nickname} size={fit(user.nickname, 250)} delay={12} color={INK.sodium} style={{ marginTop: 10 }} />
      <Note style={{ marginTop: 44 }}>{texts.captions.intro}</Note>
    </Slide>
  );
}
