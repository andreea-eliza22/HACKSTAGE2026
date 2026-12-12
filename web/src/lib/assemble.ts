// Proprietar: P3. Adună totul în obiectul pe care îl redă Wrapped-ul.
import type { Session } from "@/lib/session";
import type { WrappedData, WrappedStats, WrappedTexts } from "@/types/wrapped";

export function assemble(
  session: Session,
  stats: WrappedStats,
  texts: WrappedTexts,
): WrappedData {
  return {
    user: { nickname: session.nickname },
    stats,
    texts,
    media: { archive: session.matches, personal: session.personal },
    favorites: session.favorites,
  };
}
