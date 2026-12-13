import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import zones from "@/data/zones.geojson";
import type { Visit } from "@/lib/track";
import type { ZoneStat } from "@/types/wrapped";

const MAX_GAP_MINUTES = 10; // la pauze mai lungi nu știm unde a fost omul

type Point = { t: string; lat: number; lng: number };

/** Zona în care cade un punct GPS, dacă e vreuna. */
export function findZone({ lat, lng }: { lat: number; lng: number }): string | undefined {
  const zone = zones.features.find((z) => booleanPointInPolygon([lng, lat], z));
  return zone && String(zone.properties?.id);
}

/** Minutele dintre două ore; negativ dacă `end` e înainte de `start`. */
export function minutesBetween(start: string, end: string): number {
  return (Date.parse(end) - Date.parse(start)) / 60_000;
}

/** Vizitele deduse doar din GPS: fiecare punct ține până la următorul. */
export function visitsFromPoints(points: Point[]): Visit[] {
  return points.slice(0, -1).flatMap((point, i) => {
    const end = points[i + 1].t;
    if (minutesBetween(point.t, end) > MAX_GAP_MINUTES) return [];
    const zoneId = findZone(point);
    return zoneId ? [{ zoneId, start: point.t, end }] : [];
  });
}

/** Cât la sută din timpul dintre primul și ultimul punct e fără goluri. */
export function getCoverage(points: Point[]): number {
  if (points.length < 2) return 0;
  const steps = points.slice(1).map(({ t }, i) => minutesBetween(points[i].t, t));
  const total = steps.reduce((sum, step) => sum + step, 0);
  const known = steps.filter((step) => step <= MAX_GAP_MINUTES).reduce((sum, step) => sum + step, 0);
  return total > 0 ? Math.round((100 * known) / total) : 0;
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
