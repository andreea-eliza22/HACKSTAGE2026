// Proprietar: P3. Adună totul în obiectul pe care îl redă Wrapped-ul.
import lineup from "@/data/lineup.json";
import type { UserSession } from "@/lib/session";
import type { MediaMatch, WrappedData, WrappedStats, WrappedTexts } from "@/types/wrapped";

/** Clipurile artiștilor văzuți, apoi ale celor favoriți. Scor 0: omul nu apare în ele. */
function getArtistClips(stats: WrappedStats, favoriteArtistIds: string[]): MediaMatch[] {
  const seen = stats.setsAttended.flatMap((set) => lineup.filter((l) => l.artist === set.artist));
  const favorites = lineup.filter(({ id }) => favoriteArtistIds.includes(id));
  return [...new Set([...seen, ...favorites])].flatMap(({ id, stage, clips }) =>
    clips.map((src) => ({ id: `clip-${id}`, kind: "video", source: "archive", src, stage, score: 0 })),
  );
}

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
      archive: [...session.matchedPhotos, ...getArtistClips(stats, session.favoriteArtistIds)],
      personal: session.uploadedPhotos,
    },
    favorites: session.favoriteArtistIds,
  };
}
