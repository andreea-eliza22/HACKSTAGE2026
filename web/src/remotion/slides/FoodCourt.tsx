// Proprietar: P3. Plouă cu mâncare din puncte, în jurul textului.
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { DotSymbol } from "@/components/scena/DotSymbol";
import type { SymbolName } from "@/components/scena/symbols";
import type { WrappedData } from "@/types/wrapped";
import { BigText, fitLine } from "../components/BigText";
import { Note, Slide, Source } from "../components/Slide";
import { INK } from "../theme";
import { formatMinutes } from "./MainStage";

const FALL = 2350; // pixeli, de deasupra ecranului până sub el
const RAIN: { name: SymbolName; color: string; left: number; start: number; seconds: number }[] = [
  { name: "fries", color: INK.green, left: 70, start: 0.18, seconds: 6.5 },
  { name: "cup", color: INK.magenta, left: 800, start: 0.3, seconds: 6 },
  { name: "burger", color: INK.pink, left: 430, start: 0.02, seconds: 7 },
  { name: "fries", color: INK.pink, left: 770, start: 0.82, seconds: 6.5 },
  { name: "cup", color: INK.green, left: 110, start: 0.74, seconds: 6 },
  { name: "burger", color: INK.magenta, left: 440, start: 0.6, seconds: 7 },
];

export function FoodCourt({ stats, texts }: WrappedData) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const food = stats.zones.find((z) => z.kind === "food");
  const time = formatMinutes(food?.minutes ?? 0);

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
            tilt={i % 2 ? 12 : -12}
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
      <BigText text={time} size={fitLine(time, 240)} color={INK.pink} />
      <BigText text={`la ${food?.name ?? "Food Court"}`} size={130} delay={14} />
      <Note style={{ marginTop: 34 }}>{texts.captions.foodCourt}</Note>
      <Source stats={stats} />
    </Slide>
  );
}
