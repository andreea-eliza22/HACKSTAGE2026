import type { FeatureCollection, Polygon } from "geojson";
import festivalData from "@/data/festival.json";
import lineupData from "@/data/lineup.json";
import zonesData from "@/data/zones.geojson";
import demoTrack from "@/data/tracks/demo-1.json";
import { computeZoneStats, type TrackPoint, type ZoneStat } from "./zones";
import { computeScheduleStats, type LineupItem } from "./schedule";
import type { UserSession } from "../session";

export interface ComputedStats {
  festivalName: string;
  nickname: string;
  totalMinutes: number;
  topZone: ZoneStat | null;
  zones: ZoneStat[];
  attendedShows: LineupItem[];
  topGenre: string;
  genreBreakdown: { genre: string; count: number }[];
  artistClips: string[];
  matchedPhotosCount: number;
  uploadedPhotosCount: number;
  totalMemoriesCount: number;
  vibeTitle: string;
}

function pickVibeTitle(topZoneId: string | undefined, topGenre: string): string {
  if (topZoneId === "main") return "Main Stage Legend";
  if (topZoneId === "code") return "Midnight Coder";
  if (topZoneId === "food") return "Festival Foodie";
  if (topZoneId === "chill") return "Chill Master";
  return `${topGenre.charAt(0).toUpperCase() + topGenre.slice(1)} Explorer`;
}

export function computeStats(
  session: UserSession,
  customTrack?: TrackPoint[]
): ComputedStats {
  const track = customTrack ?? (demoTrack as TrackPoint[]);
  const zones = zonesData as unknown as FeatureCollection<Polygon>;
  const lineup = lineupData as LineupItem[];

  const zoneStats = computeZoneStats(track, zones);
  const scheduleStats = computeScheduleStats(
    track,
    zones,
    lineup,
    session.favoriteArtistIds
  );

  const matchedPhotosCount = session.matchedPhotos.length;
  const uploadedPhotosCount = session.uploadedPhotos.length;

  return {
    festivalName: festivalData.name,
    nickname: session.nickname || "Festival Guest",
    totalMinutes: zoneStats.totalMinutes,
    topZone: zoneStats.topZone,
    zones: zoneStats.zones,
    attendedShows: scheduleStats.attendedShows,
    topGenre: scheduleStats.topGenre,
    genreBreakdown: scheduleStats.genreBreakdown,
    artistClips: scheduleStats.artistClips,
    matchedPhotosCount,
    uploadedPhotosCount,
    totalMemoriesCount: matchedPhotosCount + uploadedPhotosCount,
    vibeTitle: pickVibeTitle(zoneStats.topZone?.id, scheduleStats.topGenre),
  };
}