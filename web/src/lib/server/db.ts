// Baza de date pentru organizatori (Postgres). Doar pe server.
// Aici nu ajung nume, poze, selfie-uri sau coordonate: doar un id aleator, pașii și minutele pe zone.
import postgres, { type Sql } from "postgres";
import lineup from "@/data/lineup.json";
import { EVENT_TYPES, type EventType } from "@/lib/events";
import { minutesFromOpening, QUARTER_MINUTES, QUARTERS } from "@/lib/quarters";
import type { WrappedStats } from "@/types/wrapped";

/** Sub atâția oameni, un număr ar putea spune ceva despre cineva anume, deci nu îl arătăm. */
export const MIN_PEOPLE = 10;
const DEMO_PEOPLE = 2000;

/** Participanții inventați: cât de des ajung într-o zonă și între câte minute stau. */
const DEMO_ZONES = [
  { id: "main", chance: 0.94, from: 40, to: 210 },
  { id: "food", chance: 0.81, from: 10, to: 65 },
  { id: "chill", chance: 0.57, from: 12, to: 75 },
  { id: "bar", chance: 0.49, from: 5, to: 45 },
  { id: "entrance", chance: 0.9, from: 3, to: 15 },
];
/** Cât de des ajung la fiecare concert, în ordinea din lineup.json. */
const DEMO_SETS = lineup.map(({ artist, stage, start, end }, i) => ({
  artist,
  stage,
  from: minutesFromOpening(start),
  length: minutesFromOpening(end) - minutesFromOpening(start),
  chance: [0.38, 0.47, 0.29, 0.64, 0.55, 0.5, 0.79][i] ?? 0.4,
}));
/** Câți ajung la fiecare pas. */
const DEMO_STEPS: Record<EventType, number> = { consent: 1, selfie: 0.88, photos: 0.79, wrapped: 0.74, shared: 0.33 };

type Connection = { sql: Sql; ready: Promise<unknown> };
// Pe globalThis: la dezvoltare, fișierul se reîncarcă la fiecare salvare.
const store = globalThis as unknown as { crowdrDb?: Connection };

export const hasDatabase = () => !!process.env.DATABASE_URL;

async function getSql(): Promise<Sql> {
  if (!store.crowdrDb) {
    const url = new URL(process.env.DATABASE_URL!);
    url.searchParams.delete("channel_binding"); // conexiunile prin pooler îl refuză
    const sql = postgres(url.toString(), { max: 1, prepare: false, idle_timeout: 20, connect_timeout: 10 });
    store.crowdrDb = { sql, ready: prepare(sql) };
  }
  const connection = store.crowdrDb;
  try {
    await connection.ready;
  } catch (e) {
    // Altfel, o singură eroare la pornire ar rămâne până la următoarea publicare.
    if (store.crowdrDb === connection) store.crowdrDb = undefined;
    void connection.sql.end({ timeout: 1 }).catch(() => {});
    throw e;
  }
  return connection.sql;
}

/** Prima cerere face tabelele și pune participanții inventați. După aceea nu mai are nimic de făcut. */
function prepare(sql: Sql) {
  return sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(20261213)`; // două cereri deodată nu pun datele de două ori
    const [{ done }] = await tx`select to_regclass('public.quarter_counts') is not null as done`;
    if (done) return;

    await tx`
      create table events (
        visit_id uuid not null,
        type text not null,
        at timestamptz not null default now(),
        is_demo boolean not null default false,
        primary key (visit_id, type)
      )`;
    await tx`
      create table zone_minutes (
        visit_id uuid not null,
        zone_id text not null,
        minutes int not null,
        is_demo boolean not null default false,
        primary key (visit_id, zone_id)
      )`;
    await tx`
      create table set_minutes (
        visit_id uuid not null,
        artist text not null,
        minutes int not null,
        basis text not null,
        is_demo boolean not null default false,
        primary key (visit_id, artist)
      )`;
    // Câți erau în fiecare zonă, pe sferturi de oră. Doar suma: nu se poate reface drumul unui om.
    await tx`
      create table quarter_counts (
        zone_id text not null,
        quarter int not null,
        people int not null,
        is_demo boolean not null default false,
        primary key (zone_id, quarter, is_demo)
      )`;

    // Hazardul vine din md5, nu din random(): Postgres îl poate calcula o singură dată pentru toți.
    await tx`
      create function pg_temp.luck(text) returns float8 language sql immutable
      as $$ select ('x' || substr(md5($1), 1, 8))::bit(32)::bigint / 4294967296.0 $$`;
    const steps = EVENT_TYPES.map((type, i) => ({ type, chance: DEMO_STEPS[type], order: i }));
    await tx`
      insert into events (visit_id, type, at, is_demo)
      select md5('demo-' || i)::uuid, s.type,
        timestamptz '2026-12-12 12:00+02' + pg_temp.luck('start' || i) * interval '9 hours'
          + s.order * interval '40 seconds',
        true
      from generate_series(1, ${DEMO_PEOPLE}::int) i
      cross join jsonb_to_recordset(${tx.json(steps)}) as s(type text, chance float8, "order" int)
      where pg_temp.luck('pas' || i) < s.chance`;
    await tx`
      insert into zone_minutes (visit_id, zone_id, minutes, is_demo)
      select e.visit_id, z.id, round(z.from + pg_temp.luck('minute' || z.id || e.visit_id) * (z.to - z.from)), true
      from events e
      cross join jsonb_to_recordset(${tx.json(DEMO_ZONES)}) as z(id text, chance float8, "from" int, "to" int)
      where e.type = 'wrapped' and pg_temp.luck(z.id || e.visit_id) < z.chance`;
    await tx`
      insert into set_minutes (visit_id, artist, minutes, basis, is_demo)
      select e.visit_id, s.artist, round((0.3 + 0.7 * pg_temp.luck('minute' || s.artist || e.visit_id)) * (20 + 50 * s.chance)), 'measured', true
      from events e
      cross join jsonb_to_recordset(${tx.json(DEMO_SETS)}) as s(artist text, chance float8)
      where e.type = 'wrapped' and pg_temp.luck(s.artist || e.visit_id) < s.chance`;
    // La concert, omul vine oricând cât să încapă minutele lui. La mâncare se duce mai ales în pauzele dintre
    // concerte, la intrare în primele ore, iar în rest trece pe oriunde. Minutele sunt numărate de la deschidere.
    await tx`
      insert into quarter_counts (zone_id, quarter, people, is_demo)
      select stay.zone_id, q, count(distinct stay.visit_id), true
      from (
        select m.visit_id, s.stage as zone_id, m.minutes::float8 as minutes,
          s.from + pg_temp.luck('loc' || s.artist || m.visit_id) * greatest(s.length - m.minutes, 0) as start
        from set_minutes m
        join jsonb_to_recordset(${tx.json(DEMO_SETS)}) as s(artist text, stage text, "from" float8, length float8)
          on s.artist = m.artist
        union all
        select z.visit_id, z.zone_id, case when z.zone_id = 'main' then 0.2 else 1 end * z.minutes,
          case
            when z.zone_id = 'food' and l.which < 0.5 then 90 + l.spot * 90
            when z.zone_id = 'food' and l.which < 0.8 then 260 + l.spot * 50
            when z.zone_id = 'food' then 530 + l.spot * 40
            when z.zone_id = 'entrance' then l.spot * 150
            else l.spot * 580
          end
        from zone_minutes z
        cross join lateral (
          select pg_temp.luck('pauza' || z.zone_id || z.visit_id) as which, pg_temp.luck('ora' || z.zone_id || z.visit_id) as spot
        ) l
      ) stay
      join generate_series(0, ${QUARTERS.length - 1}::int) q
        on (q + 0.5) * ${QUARTER_MINUTES}::int >= stay.start and (q + 0.5) * ${QUARTER_MINUTES}::int < stay.start + stay.minutes
      group by stay.zone_id, q`;
  });
}

/** Un pas al unui om real. Același pas trimis de două ori se numără o singură dată. */
export async function saveEvent(visitId: string, type: EventType, stats?: WrappedStats): Promise<void> {
  const sql = await getSql();
  await sql.begin(async (tx) => {
    const added = await tx`
      insert into events (visit_id, type) values (${visitId}, ${type})
      on conflict do nothing returning type`;
    if (added.length === 0 || !stats) return;
    // Fără traseu înregistrat, minutele vin din traseul de probă: omul e real, locația lui nu.
    for (const { zoneId, minutes } of stats.zones) {
      await tx`
        insert into zone_minutes values (${visitId}, ${zoneId}, ${minutes}, ${stats.simulated})
        on conflict do nothing`;
    }
    for (const { artist, minutes, basis } of stats.setsAttended) {
      await tx`
        insert into set_minutes values (${visitId}, ${artist}, ${minutes}, ${basis}, ${stats.simulated})
        on conflict do nothing`;
    }
    for (const { quarter, zoneId } of stats.timeline ?? []) {
      await tx`
        insert into quarter_counts values (${zoneId}, ${quarter}, 1, ${stats.simulated})
        on conflict (zone_id, quarter, is_demo) do update set people = quarter_counts.people + 1`;
    }
  });
}

/** `people` e null când sunt mai puțini de MIN_PEOPLE. */
export type Crowd = { id: string; people: number | null; minutes: number | null };
export type DashboardData = {
  steps: { type: EventType; total: number; real: number }[];
  lastReal: string | null; // ultimul Wrapped al unui om real
  zones: Crowd[];
  artists: Crowd[];
  quarters: { id: string; quarter: number; people: number | null }[];
};

export async function getDashboard(): Promise<DashboardData> {
  const sql = await getSql();
  // Pragul e pus aici, în cerere: numerele mici nu părăsesc baza de date.
  const [counts, [last], zones, artists, quarters] = await Promise.all([
    sql`select type, count(*)::int as total, (count(*) filter (where not is_demo))::int as real
        from events group by type`,
    sql`select max(at) as at from events where type = 'wrapped' and not is_demo`,
    sql`select zone_id as id,
          case when count(*) >= ${MIN_PEOPLE} then count(*)::int end as people,
          case when count(*) >= ${MIN_PEOPLE} then round(avg(minutes))::int end as minutes
        from zone_minutes group by zone_id order by count(*) desc`,
    sql`select artist as id,
          case when count(*) >= ${MIN_PEOPLE} then count(*)::int end as people,
          case when count(*) >= ${MIN_PEOPLE} then round(avg(nullif(minutes, 0)))::int end as minutes
        from set_minutes group by artist order by count(*) desc`,
    sql`select zone_id as id, quarter, case when sum(people) >= ${MIN_PEOPLE} then sum(people)::int end as people
        from quarter_counts group by zone_id, quarter order by quarter`,
  ]);
  return {
    steps: EVENT_TYPES.map((type) => {
      const row = counts.find((c) => c.type === type);
      return { type, total: row?.total ?? 0, real: row?.real ?? 0 };
    }),
    lastReal: last.at ? new Date(last.at).toISOString() : null,
    zones: [...zones] as Crowd[],
    artists: [...artists] as Crowd[],
    quarters: [...quarters] as DashboardData["quarters"],
  };
}
