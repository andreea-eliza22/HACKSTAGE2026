import { describe, expect, it } from "vitest";
import zones from "@/data/zones.geojson";
import { cleanStats } from "@/lib/cleanStats";
import { computeTimeline } from "@/lib/quarters";
import { useSessionStore } from "@/lib/session";
import { emptyTrack, type Track } from "@/lib/track";
import type { MediaItem } from "@/types/wrapped";
import { computeMeters } from "./distance";
import { computeStats } from "./index";
import { computeAttendedSets, pickFavoriteArtist, pickTopGenre } from "./schedule";
import { findZone, getCoverage, visitsFromPoints } from "./zones";

const at = (time: string) => `2026-12-12T${time}:00+02:00`;
const visit = (zoneId: string, start: string, end: string) => ({ zoneId, start: at(start), end: at(end) });
const point = (time: string, meters = 0) => ({ t: at(time), lat: 44.4766 + meters / 111_195, lng: 26.0627 });
const photo = (stage: string, time: string): MediaItem => ({
  id: time, kind: "photo", src: "", source: "personal", stage, takenAt: at(time),
});
const session = useSessionStore.getState();

describe("concertele la care a fost omul", () => {
  it("numără doar minutele din timpul concertului, la scena lui", () => {
    // Nova Pulse: 11:30–12:30, la Main Stage
    const [set] = computeAttendedSets([visit("main", "11:00", "12:10")], [], []);
    expect(set).toMatchObject({ artist: "Nova Pulse", minutes: 40 });
    expect(computeAttendedSets([visit("food", "11:00", "12:10")], [], [])).toEqual([]);
  });

  it("spune „măsurat” doar cu trei puncte GPS și 60% din concert", () => {
    const points = [point("11:35"), point("11:50"), point("12:05")];
    const basis = (end: string, used = points) =>
      computeAttendedSets([visit("main", "11:30", end)], used, [])[0].basis;
    expect(basis("12:10")).toBe("measured");
    expect(basis("12:05")).toBe("estimated"); // 35 din 60 de minute
    expect(basis("12:10", points.slice(1))).toBe("estimated");
  });

  it("o poză dovedește concertul, dar nu și minutele", () => {
    const [set] = computeAttendedSets([], [], [photo("main", "21:00")]);
    expect(set).toMatchObject({ artist: "DJ Orbit", minutes: 0, basis: "confirmed" });
    expect(computeAttendedSets([], [], [photo("chill", "21:00")])).toEqual([]); // altă scenă
    expect(computeAttendedSets([], [], [photo("main", "20:30")])).toEqual([]); // între concerte
  });

  it("artistul preferat e cel la care a stat cel mai mult", () => {
    const sets = computeAttendedSets(
      [visit("main", "11:30", "11:50"), visit("main", "14:30", "15:20")], [], [photo("main", "21:00")],
    );
    expect(pickFavoriteArtist(sets)).toMatchObject({ artist: "Luna & The Echoes", minutes: 50, song: "Neon Horizon" });
    expect(pickTopGenre(sets)).toBe("indie");
    expect(pickFavoriteArtist([])).toBeUndefined();
  });
});

describe("zonele și distanța", () => {
  it("nu inventează nimic când lipsesc punctele", () => {
    expect(visitsFromPoints([point("12:00"), point("12:30")])).toEqual([]); // gol de 30 de minute
    expect(getCoverage([point("12:00"), point("12:10"), point("12:40")])).toBe(25);
    expect(findZone({ lat: 44.43, lng: 26.1 })).toBeUndefined();
  });

  it("nu ia tremuratul GPS-ului drept mers", () => {
    expect(computeMeters([point("12:00"), point("12:01", 12), point("12:02", 3), point("12:03", 15)])).toBe(0);
    expect(computeMeters([point("12:00"), { ...point("12:02", 40), acc: 45 }])).toBe(0);
    expect(computeMeters([point("12:00"), point("12:01", 900)])).toBe(0); // săritură
    expect(computeMeters([])).toBe(0);
  });

  it("adună drumul dintre opriri", () => {
    expect(computeMeters([point("12:00"), point("12:05", 100), point("12:10", 40)])).toBeCloseTo(160, -1);
  });

  it("pune omul într-o singură zonă pe sfert de oră", () => {
    const timeline = computeTimeline([visit("food", "11:00", "11:10"), visit("main", "11:10", "11:40")]);
    expect(timeline).toEqual([{ quarter: 0, zoneId: "food" }, { quarter: 1, zoneId: "main" }, { quarter: 2, zoneId: "main" }]);
  });
});

describe("statisticile întregi", () => {
  it("fără locație, folosește traseul de probă și spune asta", () => {
    expect(computeStats(session, emptyTrack).simulated).toBe(true);
  });

  it("cu locurile alese de om, datele sunt ale lui", () => {
    const track: Track = {
      ...emptyTrack,
      endedAt: at("15:00"),
      checkIns: [{ t: at("14:30"), zoneId: "main" }, { t: at("14:50"), zoneId: "food" }],
    };
    const stats = computeStats(session, track);
    expect(stats.simulated).toBe(false);
    expect(stats.zones.map(({ zoneId, minutes }) => [zoneId, minutes])).toEqual([["main", 20], ["food", 10]]);
  });

  it("serverul păstrează doar zone, concerte și ore cunoscute", () => {
    const known = zones.features[0].properties?.id;
    const clean = cleanStats({
      zones: [{ zoneId: "x'; drop table", minutes: 5 }, { zoneId: known, minutes: 99_999 }],
      setsAttended: [{ artist: "Altcineva", minutes: 10, basis: "measured" }],
      timeline: [{ quarter: 0, zoneId: known }, { quarter: 0, zoneId: known }, { quarter: 999, zoneId: known }, { quarter: 1.5, zoneId: known }],
      nume: "Alex",
    });
    expect(clean.zones).toMatchObject([{ zoneId: known, minutes: 1440 }]);
    expect(clean.setsAttended).toEqual([]);
    expect(clean.timeline).toEqual([{ quarter: 0, zoneId: known }]);
    expect(clean).not.toHaveProperty("nume");
  });
});
