// Proprietar: P1. Statisticile primite de la browser, refăcute din programul și zonele noastre:
// luăm doar id-uri cunoscute și numere, deci niciun text liber nu ajunge la model sau în baza de date.
import lineup from "@/data/lineup.json";
import zones from "@/data/zones.geojson";
import { QUARTERS } from "@/lib/quarters";
import type { AttendedSet, Basis, WrappedStats } from "@/types/wrapped";

const BASES: Basis[] = ["measured", "estimated", "confirmed"];
const count = (value: unknown, max: number) =>
  typeof value === "number" && value > 0 ? Math.min(Math.round(value), max) : 0;
const list = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.slice(0, 50).filter((item) => item && typeof item === "object") : [];

export function cleanStats(body: Record<string, unknown>): WrappedStats {
  const setsAttended = list(body.setsAttended).flatMap((set): AttendedSet[] => {
    const show = lineup.find(({ artist }) => artist === set.artist);
    const basis = BASES.find((b) => b === set.basis);
    return show && basis
      ? [{ artist: show.artist, stage: show.stage, minutes: count(set.minutes, 1440), basis }]
      : [];
  });
  const timeline = new Map<number, string>(); // o singură zonă pe sfert de oră
  for (const { quarter, zoneId } of list(body.timeline)) {
    const known = zones.features.find(({ properties }) => properties?.id === zoneId)?.properties;
    if (known && typeof quarter === "number" && quarter in QUARTERS) timeline.set(quarter, known.id);
  }
  const favorite = lineup.find(({ artist }) => artist === setsAttended[0]?.artist);
  return {
    festivalName: "HACKSTAGE",
    daysAttended: 1,
    zones: list(body.zones).flatMap((zone) => {
      const known = zones.features.find(({ properties }) => properties?.id === zone.zoneId)?.properties;
      return known
        ? [{ zoneId: known.id, name: known.name, kind: known.kind, minutes: count(zone.minutes, 1440) }]
        : [];
    }),
    setsAttended,
    favoriteArtist: favorite && { ...setsAttended[0], song: favorite.songs[0].title },
    topGenre: lineup.find(({ genre }) => genre === body.topGenre)?.genre,
    timeline: [...timeline].map(([quarter, zoneId]) => ({ quarter, zoneId })),
    coveragePct: 0,
    groupPhotos: count(body.groupPhotos, 1000),
    archiveMatches: count(body.archiveMatches, 1000),
    simulated: body.simulated === true,
  };
}
