// Proprietar: P3. Adună totul în obiectul pe care îl redă Wrapped-ul.
import type { UserSession } from "@/lib/session";
import type { WrappedData, WrappedStats, WrappedTexts } from "@/types/wrapped";

export function assemble(
  session: UserSession,
  stats: WrappedStats,
  texts: WrappedTexts,
): WrappedData {
  return {
    user: { nickname: session.nickname },
    stats,
    texts,
    media: {
      archive: session.matchedPhotos,
      personal: session.uploadedPhotos,
    },
    favorites: session.favoriteArtistIds,
  };
}
