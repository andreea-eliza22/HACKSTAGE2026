// Proprietar: P1. Ce îi cerem modelului din Azure. Folosit doar pe server, în app/api/texte/route.ts.
//
// Modelul alege din șabloanele noastre, nu scrie el: la probă, gpt-4.1-mini a scris în română cu
// greșeli, a inventat minute și a făcut o glumă nepotrivită. Așa, orice alege e adevărat și verificat.

export const SYSTEM = `Faci montajul unui „Wrapped” de festival: un video scurt, cu câte o frază pe slide, \
despre cum a trăit un om festivalul. Primești statisticile lui și, pentru fiecare slide, o listă \
numerotată de fraze. Toate sunt adevărate pentru el.

Alegi câte o frază pentru fiecare slide, astfel încât filmul să pară scris dintr-o bucată:
- frazele se leagă între ele și păstrează același ton, cu umor sec;
- nu repeți aceeași glumă, aceeași idee sau numele aceluiași artist de mai multe ori decât trebuie;
- alegi frazele care se potrivesc cel mai bine cu ce e neobișnuit în statisticile lui, nu pe cele generale.

Slide-urile vin în ordinea asta: intro, found (de câte ori apare în arhiva foto), mainStage, reason (de ce \
e artistul lui preferat), moments (concertele), friends (pozele de grup), foodCourt, soundtrack (piesa).
Răspunzi doar cu numărul frazei alese pentru fiecare slide.`;

const SLIDES = ["intro", "found", "mainStage", "reason", "moments", "friends", "foodCourt", "soundtrack"];

/** Frazele numerotate și forma răspunsului: pentru fiecare slide, unul dintre numerele lui. */
export function buildChoice(texts: Record<string, string[]>) {
  const slides = SLIDES.filter((slide) => texts[slide]?.length);
  return {
    options: Object.fromEntries(
      slides.map((slide) => [slide, Object.fromEntries(texts[slide].map((text, i) => [i + 1, text]))]),
    ),
    schema: {
      type: "object",
      properties: Object.fromEntries(
        slides.map((slide) => [slide, { type: "integer", enum: texts[slide].map((_, i) => i + 1) }]),
      ),
      required: slides,
      additionalProperties: false,
    },
  };
}

/** Numerele alese → frazele lor. Un număr care nu există lipsește, iar site-ul alege singur. */
export function readChoice(answer: Record<string, unknown>, texts: Record<string, string[]>): Record<string, string> {
  return Object.fromEntries(
    SLIDES.flatMap((slide) => {
      const text = texts[slide]?.[Number(answer[slide]) - 1];
      return text ? [[slide, text]] : [];
    }),
  );
}
