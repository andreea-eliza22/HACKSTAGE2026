import lineup from "@/data/lineup.json";
import type { Visit } from "@/lib/track";
import type { AttendedSet, Basis, MediaItem } from "@/types/wrapped";
import { minutesBetween } from "./zones";

// De la cât încolo minutele sunt măsurate, nu estimate.
const MIN_POINTS = 3;
const MIN_SHARE = 0.6;

/**
 * Concertele la care a fost omul: era la scenă în timp ce se cânta sau are o poză de acolo, de atunci.
 * Cele mai lungi primele; la egalitate, cele cu mai multe poze.
 */
export function computeAttendedSets(
  visits: Visit[],
  points: { t: string }[],
  photos: MediaItem[],
): AttendedSet[] {
  return lineup
    .map(({ artist, stage, start, end }) => {
      const overlaps = visits
        .filter(({ zoneId }) => zoneId === stage)
        .map((visit) => ({
          from: Math.max(Date.parse(visit.start), Date.parse(start)),
          to: Math.min(Date.parse(visit.end), Date.parse(end)),
        }))
        .filter(({ from, to }) => to > from);
      const minutes = Math.round(overlaps.reduce((sum, { from, to }) => sum + (to - from) / 60_000, 0));
      const pointCount = points.filter(({ t }) =>
        overlaps.some(({ from, to }) => Date.parse(t) >= from && Date.parse(t) <= to),
      ).length;
      const photoCount = photos.filter(
        ({ stage: place, takenAt }) =>
          place === stage &&
          takenAt &&
          Date.parse(takenAt) >= Date.parse(start) &&
          Date.parse(takenAt) <= Date.parse(end),
      ).length;

      const isMeasured = pointCount >= MIN_POINTS && minutes >= MIN_SHARE * minutesBetween(start, end);
      const basis: Basis = minutes === 0 ? "confirmed" : isMeasured ? "measured" : "estimated";
      return { artist, stage, minutes, basis, photoCount };
    })
    .filter(({ minutes, photoCount }) => minutes > 0 || photoCount > 0)
    .sort((a, b) => b.minutes - a.minutes || b.photoCount - a.photoCount)
    .map(({ artist, stage, minutes, basis }) => ({ artist, stage, minutes, basis }));
}

/** Artistul la care a stat cel mai mult. Fiecare artist apare o singură dată în program. */
export function pickFavoriteArtist([top]: AttendedSet[]) {
  const show = lineup.find(({ artist }) => artist === top?.artist);
  return show && { ...top, song: show.songs[0].title };
}

/** Genul ascultat cel mai mult; fără minute, genul primului concert. */
export function pickTopGenre(sets: AttendedSet[]): string | undefined {
  const minutesByGenre = new Map<string, number>();
  for (const { artist, minutes } of sets) {
    const genre = lineup.find((show) => show.artist === artist)?.genre;
    if (genre) minutesByGenre.set(genre, (minutesByGenre.get(genre) ?? 0) + minutes);
  }
  return [...minutesByGenre].sort((a, b) => b[1] - a[1])[0]?.[0];
}
