// Ce află organizatorii: pașii făcuți și statisticile, fără nume și fără poze.
// Se trimite doar dacă omul a pornit „Statistici pentru organizatori” pe ecranul de acord.
import { useSessionStore } from "@/lib/session";
import type { WrappedStats } from "@/types/wrapped";

/** În ordinea în care se întâmplă; tot așa apar în panoul organizatorilor. */
export const EVENT_TYPES = ["consent", "selfie", "photos", "wrapped", "shared"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/** Nu așteaptă și nu aruncă: dacă baza de date nu răspunde, omul nu simte nimic. */
export function logEvent(type: EventType, stats?: WrappedStats): void {
  const { consentStats, visitId } = useSessionStore.getState();
  if (!consentStats || !visitId) return;
  fetch("/api/evenimente", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ visitId, type, stats }),
    keepalive: true, // ajunge și dacă omul trece imediat la pagina următoare
  }).catch(() => {});
}
