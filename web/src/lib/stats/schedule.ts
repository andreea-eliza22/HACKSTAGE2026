import lineup from "@/data/lineup.json";
import type { Visit } from "@/lib/track";
import { minutesBetween } from "./zones";

export type AttendedSet = (typeof lineup)[number] & { minutes: number };

/** Concertele la care omul era la scenă în timp ce se cânta, cele mai lungi primele. */
export function computeAttendedSets(visits: Visit[]): AttendedSet[] {
  return lineup
    .map((show) => ({
      ...show,
      minutes: Math.round(
        visits
          .filter(({ zoneId }) => zoneId === show.stage)
          .reduce((sum, { start, end }) => {
            const from = Date.parse(start) > Date.parse(show.start) ? start : show.start;
            const to = Date.parse(end) < Date.parse(show.end) ? end : show.end;
            return sum + Math.max(0, minutesBetween(from, to));
          }, 0)
      ),
    }))
    .filter(({ minutes }) => minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);
}

/** Genul ascultat cel mai mult; fără niciun concert, genul primului artist favorit. */
export function pickTopGenre(sets: AttendedSet[], favoriteArtistIds: string[]): string {
  const minutesByGenre = new Map<string, number>();
  for (const { genre, minutes } of sets) {
    minutesByGenre.set(genre, (minutesByGenre.get(genre) ?? 0) + minutes);
  }
  const [top] = [...minutesByGenre].sort((a, b) => b[1] - a[1]);
  return top?.[0] ?? lineup.find(({ id }) => id === favoriteArtistIds[0])?.genre ?? "electronic";
}
