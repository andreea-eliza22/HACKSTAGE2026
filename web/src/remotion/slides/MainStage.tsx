// Proprietar: P3.
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { BigText, fit, fitLine } from "../components/BigText";
import { MediaFade, Note, Slide, Source } from "../components/Slide";
import { INK } from "../theme";

export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return cu(total, "minut", "minute");
  return minutes === 0 ? cu(hours, "oră", "ore") : `${hours} h ${minutes} min`;
}

export function MainStage({ stats, texts, media }: WrappedData) {
  const stage = stats.zones.find((z) => z.kind === "stage");
  const time = formatMinutes(stage?.minutes ?? 0);
  const item = media.archive.find((m) => m.kind === "video") ?? media.archive.find((m) => m.kind === "photo");

  return (
    <Slide align="top" behind={<MediaFade item={item} />}>
      <BigText text={time} size={fitLine(time, 240)} color={INK.green} />
      <BigText text={`la ${stage?.name ?? "Main Stage"}`} size={fit(stage?.name ?? "", 130)} delay={14} />
      <Note style={{ marginTop: 34 }}>{texts.captions.mainStage}</Note>
      <Source stats={stats} />
    </Slide>
  );
}
