import festival from "@/data/festival.json";
import demoTrack from "@/data/tracks/demo-1.json";
import type { UserSession } from "@/lib/session";
import { emptyTrack, getVisits, type Track } from "@/lib/track";
import type { WrappedStats } from "@/types/wrapped";
import { computeAttendedSets, pickTopGenre } from "./schedule";
import { computeZoneStats, visitsFromPoints } from "./zones";

/** Locurile alese de om; dacă nu a ales niciunul, cele deduse singure din GPS. */
function getRecordedVisits(track: Track) {
  const checkIns = getVisits(track);
  return checkIns.length > 0 ? checkIns : visitsFromPoints(track.points);
}

export function computeStats(session: UserSession, track: Track = emptyTrack): WrappedStats {
  const recorded = getRecordedVisits(track);
  const simulated = computeZoneStats(recorded).length === 0;
  const visits = simulated ? visitsFromPoints(demoTrack) : recorded;
  const sets = computeAttendedSets(visits);

  return {
    festivalName: festival.name.replace(/ \d{4}$/, ""), // „HACKSTAGE-ul lui Alex”, fără an
    daysAttended: new Set(visits.map(({ start }) => start.slice(0, 10))).size,
    zones: computeZoneStats(visits),
    setsAttended: sets.map(({ artist, stage, minutes }) => ({ artist, stage, minutes })),
    favoriteArtistMinutes: sets
      .filter(({ id }) => session.favoriteArtistIds.includes(id))
      .reduce((sum, { minutes }) => sum + minutes, 0),
    topGenre: pickTopGenre(sets, session.favoriteArtistIds),
    groupPhotos: session.uploadedPhotos.filter(({ category }) => category === "friends").length,
    archiveMatches: session.matchedPhotos.length,
    simulated,
  };
}
