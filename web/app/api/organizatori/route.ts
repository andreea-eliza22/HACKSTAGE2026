// Cifrele din panoul organizatorilor, cerute din nou la câteva secunde.
import { isOrganizer } from "@/lib/server/access";
import { getDashboard, hasDatabase } from "@/lib/server/db";

export async function GET() {
  if (!(await isOrganizer())) return new Response(null, { status: 401 });
  if (!hasDatabase()) return new Response(null, { status: 503 });
  try {
    return Response.json(await getDashboard(), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Panoul nu a putut citi baza de date:", e instanceof Error ? e.message : e);
    return new Response(null, { status: 502 });
  }
}
