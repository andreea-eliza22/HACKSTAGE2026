"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DotField } from "@/components/scena/DotField";
import { getVisits, localIso, useTrack } from "@/lib/track";
import { VenueMap } from "./VenueMap";
import { zones } from "./venue";

const GPS_SILENT_MS = 60_000;

type GpsError = "denied" | "unavailable" | null;

/** Pornește GPS-ul și ține ecranul aprins cât timp se înregistrează. */
function useGps(active: boolean): GpsError {
  const addPoint = useTrack((s) => s.addPoint);
  const [error, setError] = useState<GpsError>(null);

  useEffect(() => {
    if (!active) return;
    let watchId: number | undefined;
    let lock: WakeLockSentinel | undefined;
    let stopped = false;

    // Telefonul oprește și GPS-ul, și ecranul aprins când aplicația trece în fundal, deci le
    // pornim din nou la fiecare revenire.
    function resume() {
      if (document.visibilityState !== "visible") return;
      if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
      watchId = navigator.geolocation.watchPosition(
        ({ coords, timestamp }) => {
          setError(null);
          addPoint({
            t: localIso(new Date(timestamp)),
            lat: coords.latitude,
            lng: coords.longitude,
            acc: Math.round(coords.accuracy),
          });
        },
        (e) => setError(e.code === e.PERMISSION_DENIED ? "denied" : "unavailable"),
        { enableHighAccuracy: true, maximumAge: 0, timeout: 30_000 },
      );
      navigator.wakeLock
        ?.request("screen")
        .then((sentinel) => {
          if (stopped) void sentinel.release();
          else lock = sentinel;
        })
        .catch(() => {}); // de exemplu, în modul de economisire a bateriei
    }

    resume();
    document.addEventListener("visibilitychange", resume);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", resume);
      if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
      void lock?.release();
    };
  }, [active, addPoint]);

  return error;
}

function useNow(active: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1_000));
  const minutes = Math.floor(seconds / 60);
  return minutes < 1 ? `${seconds} s` : `${minutes} min`;
}

/** Fișier .txt, nu .json: Android nu lasă site-urile să trimită .json prin meniul de partajare. */
async function exportTrack() {
  const { startedAt, endedAt, points, checkIns } = useTrack.getState();
  const text = JSON.stringify({ startedAt, endedAt, points, checkIns });
  const file = new File([text], "traseu-crowdr.txt", { type: "text/plain" });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] }).catch(() => {}); // omul a închis meniul
    return;
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function TrackRecorder() {
  const track = useTrack();
  const active = track.startedAt !== null && track.endedAt === null;
  const error = useGps(active);
  const now = useNow(active);
  const [confirmClear, setConfirmClear] = useState(false);

  const currentZone = active ? (track.checkIns.at(-1)?.zoneId ?? null) : null;
  const msByZone = new Map<string, number>();
  for (const { zoneId, start, end } of getVisits(track, now)) {
    const ms = Math.max(0, Date.parse(end) - Date.parse(start));
    msByZone.set(zoneId, (msByZone.get(zoneId) ?? 0) + ms);
  }

  const lastPoint = track.points.at(-1);
  let gpsStatus = "Caut semnalul GPS…";
  if (error === "denied") {
    gpsStatus =
      "Nu am acces la locație. Permite-o din setările telefonului, apoi redeschide aplicația. Zonele merg și fără.";
  } else if (lastPoint && now - Date.parse(lastPoint.t) < GPS_SILENT_MS) {
    gpsStatus = `GPS: ±${lastPoint.acc} m. Puncte salvate: ${track.points.length}`;
  } else if (error === "unavailable" || lastPoint) {
    gpsStatus = "GPS-ul nu răspunde acum. Alege zona în continuare, timpul se numără.";
  }

  return (
    <main className="relative isolate mx-auto flex w-full max-w-md flex-1 flex-col gap-5 overflow-x-clip px-6 pt-4 pb-5">
      <DotField light={0.45} />

      <Link href="/" className="flex min-h-11 items-center self-start font-bold">
        ← Înapoi
      </Link>

      <h1 data-calm className="font-display text-[2.9rem] leading-[1.28] uppercase">
        Traseul tău
      </h1>

      {track.startedAt === null ? (
        <>
          <div className="flex-1 space-y-4 text-lg">
            <p>Plimbă-te prin festival și apasă pe locul în care ai ajuns.</p>
            <p>
              Ține aplicația deschisă: cu ecranul stins, GPS-ul se oprește. Timpul din zone se numără
              oricum.
            </p>
            <p>Traseul rămâne pe telefonul tău până când îl trimiți tu.</p>
          </div>
          <button onClick={track.start} className="w-full btn-main">
            Începe
          </button>
        </>
      ) : (
        <>
          <p role="status">{active ? gpsStatus : "Înregistrarea e oprită."}</p>

          <VenueMap track={track} live={active} />

          <ul className="grid flex-1 auto-rows-min grid-cols-2 gap-3">
            {zones.map(({ id, name }) => (
              <li key={id}>
                <button
                  onClick={() => track.checkIn(currentZone === id ? null : id)}
                  disabled={!active}
                  aria-pressed={currentZone === id}
                  className={`flex min-h-18 w-full cursor-pointer flex-col justify-center rounded-2xl border-2 px-4 py-2 text-left text-lg leading-tight font-bold disabled:cursor-default ${
                    currentZone === id
                      ? "border-verde bg-verde text-noapte"
                      : "border-hartie/30 bg-noapte text-hartie"
                  }`}
                >
                  <span>{name}</span>
                  {msByZone.has(id) && (
                    <span className="text-base tabular-nums">
                      {formatDuration(msByZone.get(id) ?? 0)}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>

          {active ? (
            <>
              <p>
                {currentZone
                  ? "Când pleci, apasă pe următorul loc sau încă o dată pe cel curent."
                  : "Apasă pe locul în care ești."}
              </p>
              <button onClick={track.stop} className="w-full btn-quiet">
                Oprește
              </button>
            </>
          ) : (
            <>
              <button onClick={exportTrack} className="w-full btn-main">
                Trimite fișierul
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setConfirmClear(false);
                    track.start();
                  }}
                  className="flex-1 btn-quiet"
                >
                  Continuă
                </button>
                <button
                  onClick={() => {
                    if (confirmClear) track.clear();
                    setConfirmClear(!confirmClear);
                  }}
                  className="flex-1 btn-quiet"
                >
                  {confirmClear ? "Sigur ștergi?" : "Șterge"}
                </button>
              </div>
            </>
          )}
        </>
      )}
    </main>
  );
}
