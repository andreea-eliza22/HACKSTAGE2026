import festival from "@/data/festival.json";
import demoTrack from "@/data/tracks/demo-1.json";
import type { UserSession } from "@/lib/session";
import { computeTimeline } from "@/lib/quarters";
import { emptyTrack, getVisits, type Track } from "@/lib/track";
import type { WrappedStats } from "@/types/wrapped";
import { computeMeters } from "./distance";
import { computeAttendedSets, pickFavoriteArtist, pickTopGenre } from "./schedule";
import { computeZoneStats, getCoverage, visitsFromPoints } from "./zones";

const MAX_ACCURACY_M = 50; // punctele mai imprecise de atât nu spun în ce zonă e omul
const MIN_COVERAGE = 20; // sub atât, minutele nu mai înseamnă nimic

/** Locurile alese de om; dacă nu a ales niciunul, cele deduse singure din GPS. */
function getRecorded(track: Track) {
  const points = track.points.filter(({ acc }) => acc <= MAX_ACCURACY_M);
  const checkIns = getVisits(track);
  if (checkIns.length > 0) return { points, visits: checkIns, coveragePct: 100 };
  const coveragePct = getCoverage(points);
  return { points, visits: coveragePct < MIN_COVERAGE ? [] : visitsFromPoints(points), coveragePct };
}

export function computeStats(session: UserSession, track: Track = emptyTrack): WrappedStats {
  const recorded = getRecorded(track);
  const simulated = computeZoneStats(recorded.visits).length === 0;
  const { points, visits, coveragePct } = simulated
    ? { points: demoTrack, visits: visitsFromPoints(demoTrack), coveragePct: getCoverage(demoTrack) }
    : recorded;
  const photos = [...session.matchedPhotos, ...session.uploadedPhotos];
  const sets = computeAttendedSets(visits, points, photos);

  return {
    festivalName: festival.name.replace(/ \d{4}$/, ""), // „HACKSTAGE-ul lui Alex”, fără an
    daysAttended: new Set(visits.map(({ start }) => start.slice(0, 10))).size,
    zones: computeZoneStats(visits),
    setsAttended: sets,
    favoriteArtist: pickFavoriteArtist(sets),
    topGenre: pickTopGenre(sets),
    groupPhotos: session.uploadedPhotos.filter(({ category }) => category === "friends").length,
    archiveMatches: session.matchedPhotos.length,
    metersWalked: computeMeters(points),
    timeline: computeTimeline(visits),
    coveragePct,
    simulated,
  };
}
