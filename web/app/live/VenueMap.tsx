import type { Track, TrackPoint } from "@/lib/track";
import { isOnMap, map, toMap, toPixels, zones, type XY } from "./venue";

const MAX_TRAIL_ACC = 25; // punctele mai imprecise de atât ar desena zigzaguri prin pereți

/** Doar mișcările mai mari decât eroarea GPS; altfel traseul tremură și când omul stă pe loc. */
function getTrail(points: TrackPoint[]): XY[] {
  const trail: XY[] = [];
  for (const point of points) {
    if (point.acc > MAX_TRAIL_ACC) continue;
    const next = toMap(point);
    const last = trail.at(-1);
    if (!last || Math.hypot(next.x - last.x, next.y - last.y) >= toPixels(point.acc)) {
      trail.push(next);
    }
  }
  return trail;
}

const toPoints = (list: XY[]) => list.map(({ x, y }) => `${x.toFixed(0)},${y.toFixed(0)}`).join(" ");

type Props = { track: Track; live: boolean };

export function VenueMap({ track, live }: Props) {
  const last = track.points.at(-1);
  const me = last && toMap(last);
  const trail = toPoints(getTrail(track.points));

  return (
    <figure className="-mx-6">
      <svg
        viewBox={`0 0 ${map.width} ${map.height}`}
        role="img"
        aria-label={`Harta locului, cu traseul tău și zonele: ${zones.map((z) => z.name).join(", ")}`}
        className="w-full"
      >
        <image href={map.src} width={map.width} height={map.height} />

        <g className="fill-none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points={trail} className="stroke-hartie" strokeWidth={14} />
          <polyline points={trail} className="stroke-noapte" strokeWidth={7} />
        </g>

        {live && last && me && (
          <g className="fill-noapte">
            <circle cx={me.x} cy={me.y} r={toPixels(last.acc)} fillOpacity={0.2} />
            <circle cx={me.x} cy={me.y} r={28} className="fill-jar stroke-hartie" strokeWidth={10} />
          </g>
        )}
      </svg>
      {live && me && !isOnMap(me) && (
        <figcaption className="px-6 pt-3">GPS-ul te vede în afara clădirii.</figcaption>
      )}
    </figure>
  );
}
