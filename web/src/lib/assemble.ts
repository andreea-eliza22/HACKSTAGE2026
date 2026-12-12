// Proprietar: P3. Adună totul în obiectul pe care îl redă Wrapped-ul.
import type { UserSession } from "@/lib/session";
import type { MediaItem, WrappedData, WrappedStats, WrappedTexts } from "@/types/wrapped";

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
      archive: session.matchedPhotos.map(({ id, url, stage, timestamp, score }) => ({
        id,
        kind: "photo",
        source: "archive",
        src: url,
        stage,
        takenAt: timestamp,
        score: score ?? 0,
      })),
      personal: session.uploadedPhotos.map(({ id, url, category }) => ({
        id,
        kind: "photo",
        source: "personal",
        src: url,
        category: category as MediaItem["category"],
      })),
    },
    favorites: session.favoriteArtistIds,
  };
}
