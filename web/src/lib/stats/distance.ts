import { minutesBetween } from "./zones";

const EARTH_M = 6_371_000;
const MIN_STEP_M = 25; // sub atât, în interior, nu știm dacă s-a mișcat omul sau doar GPS-ul
const MAX_SPEED_M_PER_MIN = 150; // cam 9 km/h; mai repede de atât e o săritură a GPS-ului

type Point = { t: string; lat: number; lng: number; acc?: number };

function metersBetween(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  // Pe câteva sute de metri, Pământul e plat.
  const x = (b.lng - a.lng) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;
  return Math.hypot(x, y) * EARTH_M;
}

/**
 * Metrii merși, în linie dreaptă între locurile în care s-a oprit omul, deci cel puțin atât.
 * Un punct contează doar dacă e mai departe de ultimul decât poate greși GPS-ul.
 */
export function computeMeters(points: Point[]): number {
  let total = 0;
  let last = points[0];
  for (const point of points.slice(1)) {
    const step = metersBetween(last, point);
    if (step < Math.max(MIN_STEP_M, point.acc ?? 0, last.acc ?? 0)) continue;
    if (step > MAX_SPEED_M_PER_MIN * minutesBetween(last.t, point.t)) continue;
    total += step;
    last = point;
  }
  return Math.round(total);
}
