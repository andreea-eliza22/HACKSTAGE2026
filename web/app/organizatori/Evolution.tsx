// Harta de căldură: un rând pe zonă, o căsuță pe sfert de oră. Cu cât e mai verde, cu atât erau mai mulți.
import { Fragment, useState } from "react";
import type { DashboardData } from "@/lib/server/db";
import { QUARTERS } from "@/lib/quarters";
import { zones } from "../live/venue";

const time = new Intl.DateTimeFormat("ro-RO", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" });
const format = new Intl.NumberFormat("ro-RO");
const PER_HOUR = 4;

// Rădăcina pătrată, altfel zonele mici s-ar pierde lângă Main Stage. Cifrele exacte sunt scrise.
const shade = (share: number) => `color-mix(in oklab, var(--color-verde) ${Math.round(Math.sqrt(share) * 100)}%, #262a26)`;

export function Evolution({ quarters }: { quarters: DashboardData["quarters"] }) {
  const [hover, setHover] = useState<{ id: string; quarter: number } | null>(null);
  const counts = new Map(quarters.map(({ id, quarter, people }) => [`${id}-${quarter}`, people]));
  const max = Math.max(1, ...quarters.map(({ people }) => people ?? 0));

  const rows = zones
    .map(({ id, name }) => {
      const cells = QUARTERS.map((_, quarter) => counts.get(`${id}-${quarter}`) ?? null);
      const peak = Math.max(0, ...cells.map((people) => people ?? 0));
      return { id, name, cells, peak, at: cells.indexOf(peak) };
    })
    .sort((a, b) => b.peak - a.peak);
  const hovered = hover && rows.find(({ id }) => id === hover.id);

  return (
    <>
      <div
        className="grid items-center gap-y-1.5 text-lg"
        style={{ gridTemplateColumns: `max-content repeat(${QUARTERS.length}, minmax(0, 1fr)) max-content` }}
        onMouseLeave={() => setHover(null)}
      >
        {rows.map(({ id, name, cells, peak, at }) => (
          <Fragment key={id}>
            <span className="pr-4 font-semibold">{name}</span>
            {cells.map((people, quarter) => (
              <span
                key={quarter}
                aria-hidden
                onMouseEnter={() => setHover({ id, quarter })}
                className="h-9 border-l-2 border-[#161816] hover:brightness-125"
                style={{ background: shade((people ?? 0) / max) }}
              />
            ))}
            <span className="pl-4 tabular-nums">
              {peak > 0 ? (
                <>
                  cel mult <strong>{format.format(peak)}</strong>, la {time.format(QUARTERS[at])}
                </>
              ) : (
                "sub 10"
              )}
            </span>
          </Fragment>
        ))}
        <span />
        {QUARTERS.filter((_, i) => i % PER_HOUR === 0).map((start) => (
          <span key={start} className="text-base text-hartie/70 tabular-nums" style={{ gridColumn: `span ${PER_HOUR}` }}>
            {time.format(start)}
          </span>
        ))}
      </div>
      <p className="mt-3 text-hartie/70">
        {hover && hovered
          ? `${hovered.name}, ${time.format(QUARTERS[hover.quarter])}: ${
              hovered.cells[hover.quarter] === null ? "sub 10" : format.format(hovered.cells[hover.quarter]!)
            } participanți`
          : "Cu cât e mai verde, cu atât erau mai mulți. Pune mouse-ul pe o căsuță ca să vezi câți."}
      </p>
    </>
  );
}
