"use client";

import { useEffect, useState, type ReactNode } from "react";
import festival from "@/data/festival.json";
import type { EventType } from "@/lib/events";
import { cu } from "@/lib/fallbackTexts";
import type { Crowd, DashboardData } from "@/lib/server/db";
import { map, zones } from "../live/venue";
import { Evolution } from "./Evolution";

const REFRESH_MS = 3_000;

const STEP_NAMES: Record<EventType, string> = {
  consent: "Au dat acordul",
  selfie: "S-au căutat după selfie",
  photos: "Și-au confirmat pozele",
  wrapped: "Au primit Wrapped-ul",
  shared: "L-au distribuit",
};

/** Unde stă cifra pe desen, ca să nu acopere numele zonelor. */
const SPOTS: Record<string, [x: number, y: number]> = {
  main: [331, 418],
  bar: [292, 632],
  entrance: [872, 490],
  food: [653, 1040],
  chill: [968, 972],
};

const format = new Intl.NumberFormat("ro-RO");
const people = ({ people }: Crowd) => (people === null ? "sub 10" : format.format(people));

function ago(iso: string, now: number): string {
  const seconds = Math.max(0, Math.round((now - Date.parse(iso)) / 1_000));
  if (seconds < 60) return `acum ${cu(seconds, "secundă", "secunde")}`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `acum ${cu(minutes, "minut", "minute")}`;
  return `acum ${cu(Math.round(minutes / 60), "oră", "ore")}`;
}

/** Cifrele, cerute din nou la fiecare trei secunde cât timp pagina e pe ecran. */
function useDashboard(initial: DashboardData | null) {
  const [data, setData] = useState(initial);
  const [offline, setOffline] = useState(initial === null);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      if (!document.hidden) {
        try {
          const res = await fetch("/api/organizatori", { signal: AbortSignal.timeout(15_000) });
          if (res.status === 401) return window.location.reload(); // a expirat intrarea
          if (!res.ok) throw new Error(String(res.status));
          const next: DashboardData = await res.json();
          if (stopped) return;
          setData(next);
          setOffline(false);
        } catch {
          if (!stopped) setOffline(true);
        }
      }
      if (!stopped) timer = setTimeout(refresh, REFRESH_MS);
    }
    timer = setTimeout(refresh, REFRESH_MS);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  return { data, offline };
}

type BarProps = { name: string; value: string; share: number; note?: ReactNode };

function Bar({ name, value, share, note }: BarProps) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-4 text-lg">
        <span className="font-semibold">{name}</span>
        <span className="font-bold tabular-nums">{value}</span>
      </div>
      <div className="mt-1.5 h-2.5 rounded-sm bg-hartie/12">
        <div
          className="h-full rounded-r-sm bg-verde transition-[width] duration-700"
          style={{ width: `${Math.min(100, share * 100)}%` }}
        />
      </div>
      {note && <p className="mt-1 text-hartie/70">{note}</p>}
    </li>
  );
}

function Panel({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl bg-[#161816] p-6 ${className}`}>
      <h2 className="mb-4 font-display text-3xl uppercase">{title}</h2>
      {children}
    </section>
  );
}

export function Dashboard({ initial }: { initial: DashboardData | null }) {
  const { data, offline } = useDashboard(initial);
  const [now, setNow] = useState<number | null>(null); // ora vine din browser, după ce pornește pagina

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(id);
  }, []);

  if (!data) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="font-display text-4xl uppercase">Baza de date nu răspunde</h1>
        <p className="text-lg">Încercăm din nou la câteva secunde. Participanții își pot face Wrapped-ul oricum.</p>
      </main>
    );
  }

  const steps = Object.fromEntries(data.steps.map((step) => [step.type, step])) as Record<
    EventType,
    DashboardData["steps"][number]
  >;
  const everyone = Math.max(1, steps.consent.total);
  const topArtist = Math.max(1, ...data.artists.map((artist) => artist.people ?? 0));
  const { total, real } = steps.wrapped;

  return (
    <main className="mx-auto w-full max-w-[100rem] flex-1 space-y-5 p-6">
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
        <h1 className="font-display text-4xl uppercase">{festival.name}, pentru organizatori</h1>
        <p className="rounded-full bg-auriu px-5 py-2 font-bold text-noapte">
          DEMO: 2.000 de participanți inventați, plus cei reali
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-[1.05fr_1.1fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-3xl bg-[#161816] p-6">
            <h2 className="text-xl font-semibold">Wrapped-uri generate</h2>
            <p
              key={total}
              className="font-display text-[7.5rem] leading-[1.15] text-verde"
              style={{ animation: real > 0 ? "flash 1.4s ease-out" : undefined }}
            >
              {format.format(total)}
            </p>
            <p role="status" className="text-lg">
              <strong className="tabular-nums">{real > 0 ? `Reale: ${real}.` : "Niciunul real încă."}</strong>{" "}
              {data.lastReal && now !== null && `Ultimul, ${ago(data.lastReal, now)}.`}
            </p>
          </section>

          <Panel title="Câți ajung până la capăt">
            <ul className="space-y-3.5">
              {data.steps.map((step) => (
                <Bar
                  key={step.type}
                  name={STEP_NAMES[step.type]}
                  value={`${format.format(step.total)} (${Math.round((step.total / everyone) * 100)}%)`}
                  share={step.total / everyone}
                />
              ))}
            </ul>
          </Panel>
        </div>

        <Panel title="Pe unde au stat">
          <svg
            viewBox={`0 0 ${map.width} ${map.height}`}
            role="img"
            aria-label={data.zones
              .map((zone) => `${zones.find(({ id }) => id === zone.id)?.name}: ${people(zone)} participanți`)
              .join(", ")}
            className="w-full rounded-2xl"
          >
            <image href={map.src} width={map.width} height={map.height} />
            {data.zones.map((zone) => {
              const spot = SPOTS[zone.id];
              if (!spot) return null;
              return (
                <g key={zone.id} transform={`translate(${spot[0]} ${spot[1]})`} textAnchor="middle">
                  <rect x={-118} y={-46} width={236} height={102} rx={26} className="fill-noapte" />
                  <text y={4} className="fill-hartie font-bold" fontSize={46}>
                    {people(zone)}
                  </text>
                  <text y={38} className="fill-hartie/80" fontSize={27}>
                    {zone.minutes === null ? "oameni" : `${zone.minutes} min fiecare`}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="mt-3 text-hartie/70">Câți participanți au trecut prin zonă și cât au stat, în medie.</p>
        </Panel>

        <Panel title="Cele mai văzute concerte" className="lg:col-span-2 xl:col-span-1">
          <ul className="space-y-3.5">
            {data.artists.map((artist) => (
              <Bar
                key={artist.id}
                name={artist.id}
                value={people(artist)}
                share={(artist.people ?? 0) / topArtist}
                note={artist.minutes && `${artist.minutes} min în medie`}
              />
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Unde erau, din sfert în sfert de oră">
        <Evolution quarters={data.quarters} />
      </Panel>

      <footer className="text-hartie/70">
        <p>
          Cifrele sunt despre participanții CROWDR care au acceptat statisticile, nu despre tot festivalul. Zonele și
          concertele cu mai puțin de 10 oameni apar ca „sub 10”. Nu păstrăm aici nume, poze sau trasee, doar câți erau în fiecare zonă.
        </p>
        {offline && <p className="mt-1 font-bold text-auriu">Baza de date nu răspunde acum; vezi ultimele cifre primite.</p>}
      </footer>
    </main>
  );
}
