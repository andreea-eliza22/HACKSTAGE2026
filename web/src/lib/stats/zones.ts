import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import zones from "@/data/zones.geojson";
import type { Visit } from "@/lib/track";
import type { ZoneStat } from "@/types/wrapped";

const MAX_GAP_MINUTES = 10; // la pauze mai lungi nu știm unde a fost omul

/** Minutele dintre două ore; negativ dacă `end` e înainte de `start`. */
export function minutesBetween(start: string, end: string): number {
  return (Date.parse(end) - Date.parse(start)) / 60_000;
}

/** Vizitele deduse doar din GPS: fiecare punct ține până la următorul. */
export function visitsFromPoints(points: { t: string; lat: number; lng: number }[]): Visit[] {
  return points.slice(0, -1).flatMap(({ t, lat, lng }, i) => {
    const end = points[i + 1].t;
    if (minutesBetween(t, end) > MAX_GAP_MINUTES) return [];
    const zone = zones.features.find((z) => booleanPointInPolygon([lng, lat], z));
    return zone ? [{ zoneId: String(zone.properties?.id), start: t, end }] : [];
  });
}

/** Zonele în care omul a stat măcar un minut, cele mai lungi primele. */
export function computeZoneStats(visits: Visit[]): ZoneStat[] {
  return zones.features
    .map(({ properties }) => ({
      zoneId: properties?.id,
      name: properties?.name,
      kind: properties?.kind,
      minutes: Math.round(
        visits
          .filter(({ zoneId }) => zoneId === properties?.id)
          .reduce((sum, { start, end }) => sum + minutesBetween(start, end), 0)
      ),
    }))
    .filter(({ minutes }) => minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);
}
