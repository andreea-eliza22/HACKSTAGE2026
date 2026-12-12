// Proprietar: P2. Deocamdată întoarce cifre de probă, ca P3 să poată integra de pe acum.
// De făcut: zones.ts, schedule.ts, distance.ts și calculul real de aici.
import type { Session } from "@/lib/session";
import { mockStats } from "@/mocks/wrapped.mock";
import type { WrappedStats } from "@/types/wrapped";

export function computeStats(session: Session): WrappedStats {
  return {
    ...mockStats,
    archiveMatches: session.matches.length,
    groupPhotos: session.personal.filter((m) => (m.faces ?? 0) >= 3).length,
  };
}
