// Proprietar: P1. Șabloanele folosite când Claude nu răspunde sau când validatorul
// respinge un text. Doar cifre din stats, nimic inventat.
import type { WrappedStats, WrappedTexts } from "@/types/wrapped";

/** „1 minut”, „19 minute”, „20 de minute” */
export function cu(n: number, unu: string, multe: string): string {
  if (n === 1) return `1 ${unu}`;
  const rest = n % 100;
  const de = n !== 0 && (rest === 0 || rest >= 20) ? "de " : "";
  return `${n} ${de}${multe}`;
}

export function fallbackTexts(stats: WrappedStats): WrappedTexts {
  const stage = stats.zones.find((z) => z.kind === "stage");
  const food = stats.zones.find((z) => z.kind === "food");
  const top = [...stats.setsAttended].sort((a, b) => b.minutes - a.minutes)[0];

  return {
    persona: top
      ? {
          artist: top.artist,
          reason: `Ai stat acolo ${cu(top.minutes, "minut", "minute")}. La un moment dat devii parte din trupă.`,
        }
      : {
          artist: stats.festivalName,
          reason: "Nu te-ai putut decide, așa că ai luat tot festivalul.",
        },
    captions: {
      intro: "Toată lumea a fost acolo. Ăsta e filmul tău.",
      found:
        stats.archiveMatches > 0
          ? "Credeai că nu te vede nimeni. Te vedea."
          : "Ai trecut neobservat. Respect.",
      mainStage: stage
        ? `${stage.name} te-a văzut mai des decât familia.`
        : "Scena principală încă te așteaptă.",
      foodCourt: food ? "Cel mai fidel fan al meniului." : "Ai trăit cu muzică și aer.",
      moments:
        stats.setsAttended.length > 0
          ? "Ai fost fix unde trebuia, fix când trebuia."
          : "Programul era orientativ oricum.",
      friends:
        stats.groupPhotos > 0
          ? "Cineva clipea în fiecare. Nu spunem cine."
          : "Pozele de grup rămân pentru ediția viitoare.",
      persona: `Genul tău: ${stats.topGenre}.`,
      outro: "Ne vedem la următorul.",
    },
  };
}
