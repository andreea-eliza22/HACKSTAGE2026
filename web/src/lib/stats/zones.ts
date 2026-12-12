import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";
import type { FeatureCollection, Polygon } from "geojson";

export interface TrackPoint {
  t: string;
  lat: number;
  lng: number;
}

export interface ZoneStat {
  id: string;
  name: string;
  kind: string;
  minutes: number;
}

const MAX_GAP_MINUTES = 10;

export function computeZoneStats(
  track: TrackPoint[],
  zones: FeatureCollection<Polygon>
): {
  zones: ZoneStat[];
  totalMinutes: number;
  topZone: ZoneStat | null;
} {
  const minutesByZone: Record<string, number> = {};
  const metaByZone: Record<string, { name: string; kind: string }> = {};

  for (const feature of zones.features) {
    const props = feature.properties as { id: string; name: string; kind: string };
    minutesByZone[props.id] = 0;
    metaByZone[props.id] = { name: props.name, kind: props.kind };
  }

  const sorted = [...track].sort(
    (a, b) => new Date(a.t).getTime() - new Date(b.t).getTime()
  );

  for (let i = 0; i < sorted.length - 1; i++) {
    const curr = sorted[i];
    const next = sorted[i + 1];
    const diffMin =
      (new Date(next.t).getTime() - new Date(curr.t).getTime()) / 60000;

    if (diffMin <= 0 || diffMin > MAX_GAP_MINUTES) continue;

    const pt = point([curr.lng, curr.lat]);
    for (const feature of zones.features) {
      if (booleanPointInPolygon(pt, feature)) {
        const id = (feature.properties as { id: string }).id;
        minutesByZone[id] = (minutesByZone[id] || 0) + diffMin;
        break;
      }
    }
  }

  const result: ZoneStat[] = Object.keys(minutesByZone)
    .map((id) => ({
      id,
      name: metaByZone[id].name,
      kind: metaByZone[id].kind,
      minutes: Math.round(minutesByZone[id]),
    }))
    .sort((a, b) => b.minutes - a.minutes);

  const totalMinutes = result.reduce((sum, z) => sum + z.minutes, 0);
  const topZone = result.length > 0 && result[0].minutes > 0 ? result[0] : null;

  return { zones: result, totalMinutes, topZone };
}