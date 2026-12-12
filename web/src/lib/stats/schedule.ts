import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";
import type { FeatureCollection, Polygon } from "geojson";
import type { TrackPoint } from "./zones";

export interface LineupItem {
  id: string;
  artist: string;
  stage: string;
  start: string;
  end: string;
  genre: string;
  songs: { title: string; year: number }[];
  clips: string[];
}

export interface ScheduleStats {
  attendedShows: LineupItem[];
  topGenre: string;
  genreBreakdown: { genre: string; count: number }[];
  artistClips: string[];
}

export function computeScheduleStats(
  track: TrackPoint[],
  zones: FeatureCollection<Polygon>,
  lineup: LineupItem[],
  favoriteArtistIds: string[]
): ScheduleStats {
  const stageByPoint = track.map((tp) => {
    const pt = point([tp.lng, tp.lat]);
    let stageId: string | null = null;
    for (const feature of zones.features) {
      if (booleanPointInPolygon(pt, feature)) {
        stageId = (feature.properties as { id: string }).id;
        break;
      }
    }
    return { time: new Date(tp.t).getTime(), stageId };
  });

  const attendedMap = new Map<string, LineupItem>();

  for (const show of lineup) {
    const startMs = new Date(show.start).getTime();
    const endMs = new Date(show.end).getTime();

    const wasThere = stageByPoint.some(
      (p) => p.stageId === show.stage && p.time >= startMs && p.time <= endMs
    );

    if (wasThere || favoriteArtistIds.includes(show.id)) {
      attendedMap.set(show.id, show);
    }
  }

  const attendedShows = Array.from(attendedMap.values());

  const genreCounts: Record<string, number> = {};
  for (const show of attendedShows) {
    genreCounts[show.genre] = (genreCounts[show.genre] || 0) + 1;
  }

  const genreBreakdown = Object.entries(genreCounts)
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count);

  const topGenre = genreBreakdown[0]?.genre ?? "electronic";

  const artistClips = attendedShows.flatMap((s) => s.clips);

  return {
    attendedShows,
    topGenre,
    genreBreakdown,
    artistClips,
  };
}