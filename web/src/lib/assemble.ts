// Proprietar: P3. Adună totul în obiectul pe care îl redă Wrapped-ul.
import lineup from "@/data/lineup.json";
import type { UserSession } from "@/lib/session";
import type { MediaMatch, WrappedData, WrappedStats, WrappedTexts } from "@/types/wrapped";

/** Clipurile concertelor la care a fost omul. Scor 0: omul nu apare în ele. */
function getArtistClips(stats: WrappedStats): MediaMatch[] {
  return stats.setsAttended
    .flatMap((set) => lineup.filter(({ artist }) => artist === set.artist))
    .flatMap(({ id, stage, clips }) =>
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
      archive: [...session.matchedPhotos, ...getArtistClips(stats)],
      personal: session.uploadedPhotos,
    },
  };
}
