// Sferturile de oră din ziua festivalului, pentru graficul organizatorilor.
import lineup from "@/data/lineup.json";
import type { Visit } from "@/lib/track";

export const QUARTER_MINUTES = 15;
const HOUR_MS = 3_600_000;
const QUARTER_MS = QUARTER_MINUTES * 60_000;

/** De la ora fixă dinaintea primului concert până la cea de după ultimul. */
const opening = Math.floor(Math.min(...lineup.map(({ start }) => Date.parse(start))) / HOUR_MS) * HOUR_MS;
const closing = Math.ceil(Math.max(...lineup.map(({ end }) => Date.parse(end))) / HOUR_MS) * HOUR_MS;
export const QUARTERS = Array.from({ length: (closing - opening) / QUARTER_MS }, (_, i) => opening + i * QUARTER_MS);

/** Minutele de la deschidere până la o oră din program. */
export const minutesFromOpening = (iso: string) => (Date.parse(iso) - opening) / 60_000;

/** Zona în care era omul la mijlocul fiecărui sfert de oră. */
export function computeTimeline(visits: Visit[]) {
  return QUARTERS.flatMap((start, quarter) => {
    const middle = start + QUARTER_MS / 2;
    const visit = visits.find((v) => Date.parse(v.start) <= middle && middle < Date.parse(v.end));
    return visit ? [{ quarter, zoneId: visit.zoneId }] : [];
  });
}
