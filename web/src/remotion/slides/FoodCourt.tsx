// Proprietar: P3. Plouă cu mâncare din puncte, în jurul textului.
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { DotSymbol } from "@/components/scena/DotSymbol";
import type { SymbolName } from "@/components/scena/symbols";
import type { WrappedData } from "@/types/wrapped";
import { BigText } from "../components/BigText";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";
import { formatMinutes } from "./MainStage";

const FALL = 2350; // pixeli, de deasupra ecranului până sub el
const RAIN: { name: SymbolName; color: string; left: number; start: number; seconds: number }[] = [
  { name: "fries", color: INK.sodium, left: 70, start: 0.18, seconds: 6.5 },
  { name: "cup", color: INK.blue, left: 800, start: 0.3, seconds: 6 },
  { name: "burger", color: INK.pink, left: 430, start: 0.02, seconds: 7 },
  { name: "fries", color: INK.pink, left: 770, start: 0.82, seconds: 6.5 },
  { name: "cup", color: INK.sodium, left: 110, start: 0.74, seconds: 6 },
  { name: "burger", color: INK.blue, left: 440, start: 0.6, seconds: 7 },
];

export function FoodCourt({ stats, texts }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const food = stats.zones.find((z) => z.kind === "food");

  return (
    <Slide
      behind={RAIN.map(({ name, color, left, start, seconds }, i) => {
        const y = ((start + frame / fps / seconds) % 1) * FALL - 260;
        // În dreptul textului, mâncarea se stinge aproape de tot.
        const fromText = Math.abs(y + 120 - 960);
        return (
          <DotSymbol
            key={i}
            name={name}
            color={color}
            style={{
              position: "absolute",
              left,
              top: 0,
              width: 220,
              opacity: interpolate(fromText, [400, 560], [0.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${y}px)`,
            }}
          />
        );
      })}
    >
      <BigText text={formatMinutes(food?.minutes ?? 0)} size={196} color={INK.sodium} />
      <BigText text={`la ${food?.name ?? "Food Court"}`} size={112} delay={14} />
      <Note style={{ marginTop: 34 }}>{texts.captions.foodCourt ?? texts.captions.food}</Note>
    </Slide>
  );
}
