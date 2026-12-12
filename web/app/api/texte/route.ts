// Proprietar: P1. Un model din Azure OpenAI alege textele din Wrapped, dintre șabloanele noastre.
// Rulează pe server, deci cheia nu ajunge în browser.
import lineup from "@/data/lineup.json";
import zones from "@/data/zones.geojson";
import { buildChoice, readChoice, SYSTEM } from "@/lib/aiTexts";
import { possibleTexts } from "@/lib/fallbackTexts";
import type { AttendedSet, Basis, WrappedStats } from "@/types/wrapped";

export const maxDuration = 15;
// Omul se uită la „Îți pregătim Wrapped-ul”: mai bine alegem noi acum decât modelul târziu.
const TIMEOUT_MS = 9_000;

const BASES: Basis[] = ["measured", "estimated", "confirmed"];
const count = (value: unknown, max: number) =>
  typeof value === "number" && value > 0 ? Math.min(Math.round(value), max) : 0;
const list = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.slice(0, 50).filter((item) => item && typeof item === "object") : [];

/**
 * Statisticile refăcute din programul și zonele noastre: din cerere luăm doar id-uri cunoscute și
 * numere, deci nimeni nu poate trimite text liber la model pe contul nostru.
 */
function cleanStats(body: Record<string, unknown>): WrappedStats {
  const setsAttended = list(body.setsAttended).flatMap((set): AttendedSet[] => {
    const show = lineup.find(({ artist }) => artist === set.artist);
    const basis = BASES.find((b) => b === set.basis);
    return show && basis
      ? [{ artist: show.artist, stage: show.stage, minutes: count(set.minutes, 1440), basis }]
      : [];
  });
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
    coveragePct: 0,
    groupPhotos: count(body.groupPhotos, 1000),
    archiveMatches: count(body.archiveMatches, 1000),
    simulated: false,
  };
}

export async function POST(request: Request) {
  const { AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY, AZURE_OPENAI_DEPLOYMENT } = process.env;
  if (!AZURE_OPENAI_ENDPOINT || !AZURE_OPENAI_API_KEY) return new Response(null, { status: 503 });
  // Doar site-ul nostru, ca alte pagini să nu consume din credit.
  if (request.headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return new Response(null, { status: 400 });
  const stats = cleanStats(body);
  const texts = possibleTexts(stats);
  const { options, schema } = buildChoice(texts);

  try {
    const response = await fetch(`${AZURE_OPENAI_ENDPOINT.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": AZURE_OPENAI_API_KEY },
      body: JSON.stringify({
        model: AZURE_OPENAI_DEPLOYMENT || "gpt-4.1-mini",
        max_tokens: 200,
        messages: [
          { role: "system", content: SYSTEM },
          {
            role: "user",
            content: JSON.stringify({
              zone: stats.zones.map(({ name, kind, minutes }) => ({ name, kind, minutes })),
              concerte: stats.setsAttended.map(({ artist, minutes, basis }) => ({ artist, minutes, basis })),
              artistPreferat: stats.favoriteArtist?.artist,
              piesa: stats.favoriteArtist?.song,
              gen: stats.topGenre,
              pozeDeGrup: stats.groupPhotos,
              aparitiiInArhiva: stats.archiveMatches,
              fraze: options,
            }),
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "montaj", strict: true, schema },
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      console.warn("Azure a răspuns cu", response.status);
      return new Response(null, { status: 502 });
    }
    const answer = await response.json();
    return Response.json(readChoice(JSON.parse(answer.choices[0].message.content), texts));
  } catch (e) {
    console.warn("Azure nu a ales textele:", e instanceof Error ? e.name : e);
    return new Response(null, { status: 502 });
  }
}
