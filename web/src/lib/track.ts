// Traseul real, înregistrat la /live. Rămâne pe telefon până când omul trimite singur fișierul.
// Două surse: punctele GPS (aproximative în interior) și zona pe care o alege omul (exactă).
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type TrackPoint = { t: string; lat: number; lng: number; acc: number }; // acc = precizia, în metri
export type CheckIn = { t: string; zoneId: string | null }; // null = a plecat din zonă
export type Visit = { zoneId: string; start: string; end: string };

export type Track = {
  startedAt: string | null;
  endedAt: string | null;
  points: TrackPoint[];
  checkIns: CheckIn[];
};

export const emptyTrack: Track = { startedAt: null, endedAt: null, points: [], checkIns: [] };

const MIN_GAP_MS = 5_000;

/** Ora locală cu decalaj (2026-12-12T17:05:00+02:00), ca în lineup.json. */
export function localIso(date = new Date()): string {
  const offset = -date.getTimezoneOffset();
  const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, "0");
  const local = new Date(date.getTime() + offset * 60_000).toISOString().slice(0, 19);
  return `${local}${offset < 0 ? "-" : "+"}${pad(offset / 60)}:${pad(offset % 60)}`;
}

/** Intervalele petrecute în fiecare zonă. Se compară cu start/end din lineup.json. */
export function getVisits(track: Track, now = Date.now()): Visit[] {
  const end = track.endedAt ?? localIso(new Date(now));
  return track.checkIns.flatMap(({ t, zoneId }, i) =>
    zoneId ? [{ zoneId, start: t, end: track.checkIns[i + 1]?.t ?? end }] : [],
  );
}

type TrackStore = Track & {
  start: () => void;
  stop: () => void;
  clear: () => void;
  checkIn: (zoneId: string | null) => void;
  addPoint: (point: TrackPoint) => void;
};

export const useTrack = create<TrackStore>()(
  persist(
    (set, get) => ({
      ...emptyTrack,
      // Pornit din nou după oprire, continuă aceeași înregistrare.
      start: () => set({ startedAt: get().startedAt ?? localIso(), endedAt: null }),
      stop: () => {
        get().checkIn(null);
        set({ endedAt: localIso() });
      },
      clear: () => set(emptyTrack),
      checkIn: (zoneId) => {
        const { checkIns } = get();
        if ((checkIns.at(-1)?.zoneId ?? null) === zoneId) return;
        set({ checkIns: [...checkIns, { t: localIso(), zoneId }] });
      },
      addPoint: (point) => {
        const { points } = get();
        const last = points.at(-1);
        if (last && Date.parse(point.t) - Date.parse(last.t) < MIN_GAP_MS) return;
        set({ points: [...points, point] });
      },
    }),
    {
      name: "crowdr-track",
      storage: createJSONStorage(() => localStorage), // rezistă și dacă telefonul închide aplicația
    },
  ),
);
