// Primește pașii făcuți de participanții care au acceptat statisticile pentru organizatori.
import { cleanStats } from "@/lib/cleanStats";
import { EVENT_TYPES } from "@/lib/events";
import { hasDatabase, saveEvent } from "@/lib/server/db";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function POST(request: Request) {
  if (!hasDatabase()) return new Response(null, { status: 503 });
  if (request.headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403 });

  const body = await request.json().catch(() => null);
  const type = EVENT_TYPES.find((t) => t === body?.type);
  if (!type || typeof body.visitId !== "string" || !UUID.test(body.visitId)) {
    return new Response(null, { status: 400 });
  }
  const stats = type === "wrapped" && body.stats && typeof body.stats === "object" ? cleanStats(body.stats) : undefined;

  try {
    await saveEvent(body.visitId, type, stats);
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error("Pasul nu s-a salvat:", e instanceof Error ? e.message : e);
    return new Response(null, { status: 502 });
  }
}
