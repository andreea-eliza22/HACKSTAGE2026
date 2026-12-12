// Proprietar: P1. Textele amuzante. Varianta se alege după statisticile omului, deci același om
// vede mereu aceleași texte. Doar cifre din stats, nimic inventat.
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
  const { archiveMatches, groupPhotos, setsAttended } = stats;

  let turn = stats.zones.reduce((sum, z) => sum + z.minutes, archiveMatches + setsAttended.length);
  const pick = (...options: string[]) => options[turn++ % options.length];

  const intro = pick(
    "Toată lumea a fost acolo. Ăsta e filmul tău.",
    "Tu ai trăit. Noi am luat notițe.",
    "Luminile se sting. Urmezi tu.",
  );

  const found =
    archiveMatches === 0
      ? "Ai trecut neobservat. Respect."
      : archiveMatches < 3
        ? pick("Rar, dar memorabil.", "Puține cadre, impact maxim.")
        : pick(
            "Credeai că nu te vede nimeni. Te vedea.",
            "Fotografii au început să te salute.",
            "Camera te caută. Sau o cauți tu pe ea.",
          );

  const mainStage = !stage
    ? "Scena principală încă te așteaptă."
    : stage.minutes < 30
      ? pick("Scurt, dar cu basul în piept.", `${stage.name} te-a prins în trecere.`)
      : pick(
          `${stage.name} te-a văzut mai des decât familia.`,
          "Boxele te știu pe nume.",
          "Practic, ai avut loc rezervat.",
        );

  const foodCourt = !food
    ? "Ai trăit cu muzică și aer."
    : food.minutes < 20
      ? pick("O oprire tehnică, apoi înapoi la muzică.", "Pe repede înainte. Muzica nu așteaptă.")
      : pick(
          "Cel mai fidel fan al meniului.",
          "Headlinerul tău a fost meniul.",
          "Unii vin pentru artiști. Tu ai venit și pentru meniu.",
        );

  const moments =
    setsAttended.length === 0
      ? pick("Programul era orientativ oricum.", "Ai venit pentru atmosferă. Se pune.")
      : setsAttended.length < 3
        ? pick("Calitate, nu cantitate.", "Ai știut la ce să vii.")
        : pick(
            "Ai fost fix unde trebuia, fix când trebuia.",
            "Programul s-a ținut după tine, nu invers.",
            "Dacă se făcea prezența, luai nota maximă.",
          );

  const friends =
    groupPhotos === 0
      ? pick(
          "Pozele de grup rămân pentru ediția viitoare.",
          "Unele amintiri nu au nevoie de dovezi.",
        )
      : groupPhotos === 1
        ? pick("Cineva a clipit. Nu spunem cine.", "Una singură, dar cu toată gașca.")
        : pick("Cineva clipea în fiecare. Nu spunem cine.", "Gașca a fost headlinerul.");

  const persona = top
    ? {
        artist: top.artist,
        reason: `Ai stat acolo ${cu(top.minutes, "minut", "minute")}. ${pick(
          "La un moment dat devii parte din trupă.",
          "De la un punct încolo se numește repetiție.",
          "Te așteaptă la probele de sunet.",
        )}`,
      }
    : {
        artist: stats.festivalName,
        reason: "Nu te-ai putut decide, așa că ai luat tot festivalul.",
      };

  const outro = pick(
    "Ne vedem la următorul.",
    "Pe curând, în primul rând.",
    "Aceeași gașcă, ediția viitoare?",
  );

  return {
    persona,
    captions: {
      intro,
      found,
      mainStage,
      foodCourt,
      moments,
      friends,
      persona: `Genul tău: ${stats.topGenre}.`,
      outro,
    },
  };
}
