// Proprietar: P1. Alege textele din textTemplates.ts după ce a făcut omul. Se folosesc când Claude nu
// răspunde sau când validatorul respinge un text. Doar cifre din stats, nimic inventat.
import lineup from "@/data/lineup.json";
import { CAPTIONS, PERSONA, type Context, type Situation } from "@/lib/textTemplates";
import type { WrappedStats, WrappedTexts } from "@/types/wrapped";

/** „1 minut”, „19 minute”, „20 de minute” */
export function cu(n: number, unu: string, multe: string): string {
  if (n === 1) return `1 ${unu}`;
  const rest = n % 100;
  const de = n !== 0 && (rest === 0 || rest >= 20) ? "de " : "";
  return `${n} ${de}${multe}`;
}

const byStart = [...lineup].sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
const findShow = (artist?: string) => lineup.find((show) => show.artist === artist);

function describe(stats: WrappedStats) {
  const sets = [...stats.setsAttended].sort((a, b) => b.minutes - a.minutes);
  const stage = stats.zones.find((z) => z.kind === "stage");
  const setsAtStage = sets.filter((s) => s.stage === stage?.zoneId);
  const [top] = sets;
  const show = findShow(top?.artist);
  const saw = (artist?: string) => sets.some((s) => s.artist === artist);
  const genres = new Set(sets.map((s) => findShow(s.artist)?.genre));
  const zoneMinutes = stats.zones.reduce((sum, z) => sum + z.minutes, 0);
  const setMinutes = sets.reduce((sum, s) => sum + s.minutes, 0);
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
      !!show && topMinutes >= (0.9 * (Date.parse(show.end) - Date.parse(show.start))) / 60_000,
    // Din stats știm doar câte minute au avut favoriții la un loc. Dacă sunt mai multe decât toate
    // celelalte concerte, primul e sigur printre ei; dacă sunt mai puține decât ale lui, sigur nu.
    topIsFavorite: stats.favoriteArtistMinutes > setMinutes - topMinutes,
    topIsNotFavorite: stats.favoriteArtistMinutes < topMinutes,
    topGenre: show?.genre === stats.topGenre ? show.genre : undefined,
  };

  const words: Record<string, string | undefined> = {
    artist: top?.artist,
    min: top && cu(top.minutes, "minut", "minute"),
    scena: stage?.name,
    // Doar dacă a fost măcar un sfert din timpul de la scenă, nu dacă omul a trecut pe acolo un minut.
    artistScena: setsAtStage.find((s) => s.minutes >= (stage?.minutes ?? 0) / 4)?.artist,
    gen: top && stats.topGenre,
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

export function fallbackTexts(stats: WrappedStats): WrappedTexts {
  const { context, words } = describe(stats);
  const seed = JSON.stringify(stats);

  const pick = (slide: string, situations: Situation[]) => {
    const matching = situations.filter(({ when }) => !when || when(context));
    const only = matching.filter((situation) => situation.only);
    const texts = (only.length ? only : matching)
      .flatMap((situation) => situation.texts)
      .filter((text) => [...text.matchAll(/\{(\w+)\}/g)].every(([, word]) => words[word]));
    const text = texts[hash(seed + slide) % texts.length] ?? "";
    return text.replace(/\{(\w+)\}/g, (_, word) => words[word] ?? "");
  };

  return {
    persona: { artist: words.artist ?? stats.festivalName, reason: pick("reason", PERSONA) },
    captions: {
      ...Object.fromEntries(
        Object.entries(CAPTIONS).map(([slide, situations]) => [slide, pick(slide, situations)]),
      ),
      persona: `Genul tău: ${stats.topGenre}.`,
      outro: "Ne vedem la următorul.",
    },
  };
}
