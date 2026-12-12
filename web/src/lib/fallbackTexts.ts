// Proprietar: P1. Alege textele din textTemplates.ts după ce a făcut omul. Modelul din Azure
// alege combinația; când nu răspunde, alegem aici. Doar cifre din stats, nimic inventat.
import lineup from "@/data/lineup.json";
import { CAPTIONS, PERSONA, type Context, type Situation } from "@/lib/textTemplates";
import type { AttendedSet, WrappedStats, WrappedTexts } from "@/types/wrapped";

/** „1 minut”, „19 minute”, „20 de minute” */
export function cu(n: number, unu: string, multe: string): string {
  if (n === 1) return `1 ${unu}`;
  const rest = n % 100;
  const de = n !== 0 && (rest === 0 || rest >= 20) ? "de " : "";
  return `${n} ${de}${multe}`;
}

/** „50 de minute”, „cam 50 de minute” când e estimat; nimic când știm doar că a fost. */
export function minutesText({ minutes, basis }: Pick<AttendedSet, "minutes" | "basis">): string | undefined {
  if (basis === "confirmed") return undefined;
  return `${basis === "estimated" ? "cam " : ""}${cu(minutes, "minut", "minute")}`;
}

const byStart = [...lineup].sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
const findShow = (artist?: string) => lineup.find((show) => show.artist === artist);

function describe(stats: WrappedStats) {
  const sets = stats.setsAttended;
  const stage = stats.zones.find((z) => z.kind === "stage");
  const setsAtStage = sets.filter((s) => s.stage === stage?.zoneId);
  const [top] = sets;
  const show = findShow(top?.artist);
  const saw = (artist?: string) => sets.some((s) => s.artist === artist);
  const genres = new Set(sets.map((s) => findShow(s.artist)?.genre));
  const zoneMinutes = stats.zones.reduce((sum, z) => sum + z.minutes, 0);
  const topMinutes = top?.minutes ?? 0;

  const context: Context = {
    matches: stats.archiveMatches,
    groupPhotos: stats.groupPhotos,
    foodMinutes: stats.zones.find((z) => z.kind === "food")?.minutes ?? 0,
    stageMinutes: stage?.minutes ?? 0,
    stageShare: stage ? stage.minutes / zoneMinutes : 0,
    setsAtStage: setsAtStage.length,
    sets: sets.length,
    allSets: lineup.every(({ artist }) => saw(artist)),
    openingSet: saw(byStart[0]?.artist),
    closingSet: saw(byStart.at(-1)?.artist),
    manyStages: new Set(sets.map((s) => s.stage)).size > 1,
    oneGenre: genres.size === 1 && !genres.has(undefined),
    topMinutes,
    almostWholeTop:
      !!show &&
      top.basis === "measured" &&
      topMinutes >= (0.9 * (Date.parse(show.end) - Date.parse(show.start))) / 60_000,
    topGenre: show?.genre === stats.topGenre ? show?.genre : undefined,
  };

  const words: Record<string, string | undefined> = {
    artist: top?.artist,
    min: top && minutesText(top),
    scena: stage?.name,
    // Doar dacă a fost măcar un sfert din timpul de la scenă, nu dacă omul a trecut pe acolo un minut.
    artistScena: setsAtStage.find((s) => s.minutes >= (stage?.minutes ?? 0) / 4)?.artist,
    piesa: stats.favoriteArtist?.song,
    gen: stats.topGenre,
    altGen: [...genres].find((genre) => genre && genre !== stats.topGenre),
  };
  return { context, words };
}

/** Un număr care arată la întâmplare, dar e mereu același pentru același text. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return (h ^ (h >>> 13)) >>> 0;
}

/** Textele adevărate pentru om, cu numele completate. */
function matching({ context, words }: ReturnType<typeof describe>, situations: Situation[]): string[] {
  return situations
    .filter(({ when }) => !when || when(context))
    .flatMap((situation) => situation.texts)
    .filter((text) => [...text.matchAll(/\{(\w+)\}/g)].every(([, word]) => words[word]))
    .map((text) => text.replace(/\{(\w+)\}/g, (_, word) => words[word] ?? ""));
}

/** Pentru fiecare slide, toate textele adevărate pentru om. `reason` e de sub artistul preferat. */
export function possibleTexts(stats: WrappedStats): Record<string, string[]> {
  const about = describe(stats);
  return Object.fromEntries(
    Object.entries({ ...CAPTIONS, reason: PERSONA }).map(([slide, situations]) => [
      slide,
      matching(about, situations),
    ]),
  );
}

export function fallbackTexts(stats: WrappedStats): WrappedTexts {
  const about = describe(stats);
  const { words } = about;
  const seed = JSON.stringify(stats);

  const pick = (slide: string, situations: Situation[]) => {
    const texts = matching(about, situations);
    return texts[hash(seed + slide) % texts.length] ?? "";
  };

  return {
    persona: { artist: words.artist ?? "", reason: pick("reason", PERSONA) },
    captions: {
      ...Object.fromEntries(
        Object.entries(CAPTIONS).map(([slide, situations]) => [slide, pick(slide, situations)]),
      ),
      persona: stats.topGenre ? `Genul tău: ${stats.topGenre}.` : "",
      outro: "Ne vedem la următorul.",
    },
  };
}
