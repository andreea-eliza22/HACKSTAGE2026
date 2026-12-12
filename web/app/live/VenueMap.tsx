import type { Track, TrackPoint } from "@/lib/track";
import { building, isInView, toMeters, view, zones, type XY } from "./venue";

const MAX_TRAIL_ACC = 25; // punctele mai imprecise de atât ar desena zigzaguri prin pereți

/** Doar mișcările mai mari decât eroarea GPS; altfel traseul tremură și când omul stă pe loc. */
function getTrail(points: TrackPoint[]): XY[] {
  const trail: XY[] = [];
  for (const point of points) {
    if (point.acc > MAX_TRAIL_ACC) continue;
    const next = toMeters(point);
    const last = trail.at(-1);
    if (!last || Math.hypot(next.x - last.x, next.y - last.y) >= point.acc) trail.push(next);
  }
  return trail;
}

const toPoints = (list: XY[]) => list.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

type Props = { track: Track; currentZone: string | null; live: boolean };

export function VenueMap({ track, currentZone, live }: Props) {
  const last = track.points.at(-1);
  const me = last && toMeters(last);

  return (
    <figure>
      <svg
        viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
        role="img"
        aria-label={`Harta clădirii Halo, cu traseul tău și zonele: ${zones.map((z) => z.name).join(", ")}`}
        className="max-h-[44dvh] w-full"
      >
        <clipPath id="building">
          <polygon points={toPoints(building)} />
        </clipPath>

        <polygon points={toPoints(building)} className="fill-hartie/10" />
        {/* În zones.geojson, zonele ies puțin din clădire; aici se văd doar până la pereți. */}
        <g clipPath="url(#building)">
          {zones.map(({ id, corners }) => (
            <polygon
              key={id}
              points={toPoints(corners)}
              className={`stroke-noapte ${id === currentZone ? "fill-sodiu/45" : "fill-hartie/12"}`}
              strokeWidth={1}
            />
          ))}
        </g>
        <polygon
          points={toPoints(building)}
          className="fill-none stroke-hartie/50"
          strokeWidth={0.8}
          strokeLinejoin="round"
        />

        <polyline
          points={toPoints(getTrail(track.points))}
          className="fill-none stroke-amurg"
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {zones.map(({ id, name, label }) => {
          if (!label) return null;
          const width = name.length * 2.7 + 5;
          return (
            <g key={id} transform={`translate(${label.x} ${label.y}) rotate(${label.angle})`}>
              <rect
                x={-width / 2}
                y={-3.6}
                width={width}
                height={7.2}
                rx={2.4}
                className={id === currentZone ? "fill-sodiu" : "fill-hartie"}
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-noapte font-display text-[4.6px] font-bold"
              >
                {name}
              </text>
            </g>
          );
        })}

        {live && last && me && (
          <g className="fill-jar">
            <circle cx={me.x} cy={me.y} r={last.acc} fillOpacity={0.2} />
            <circle cx={me.x} cy={me.y} r={2.2} className="stroke-hartie" strokeWidth={0.8} />
          </g>
        )}
      </svg>
      <figcaption className="text-right text-xs text-hartie/60">
        {live && me && !isInView(me) && (
          <span className="block text-left text-base text-hartie">
            GPS-ul te vede în afara clădirii.
          </span>
        )}
        © OpenStreetMap contributors
      </figcaption>
    </figure>
  );
}
