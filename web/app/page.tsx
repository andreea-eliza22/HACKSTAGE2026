"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DotField, type Slot } from "@/components/scena/DotField";
import festival from "@/data/festival.json";
import { getArchiveInfo, type ArchiveInfo } from "@/lib/api";
import { cu } from "@/lib/fallbackTexts";
import { useSessionStore } from "@/lib/session";

/** Unde se aprind simbolurile pe fundal: două deasupra titlului, două sub el. */
const SLOTS: Slot[] = [
  { side: "above", gap: 2, x: 0.09, show: ["note", "pin", "star"] },
  { side: "above", gap: 1, x: -0.09, show: ["heart", "play", "smile"] },
  { side: "below", gap: 1, x: 0.11, show: ["bolt", "camera", "heart"] },
  { side: "below", gap: 2, x: -0.11, show: ["star", "note", "camera"] },
];

export default function HomePage() {
  const router = useRouter();
  const { nickname, setNickname } = useSessionStore();
  const [name, setName] = useState(nickname);
  const [archive, setArchive] = useState<ArchiveInfo | null>(null);

  // Trezește și serverul AI din timp: gratuit, adoarme după 15 minute și pornește greu.
  useEffect(() => {
    getArchiveInfo().then(setArchive).catch(() => null);
  }, []);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setNickname(name.trim());
    router.push("/start/consent");
  };

  return (
    <main className="relative isolate mx-auto flex w-full max-w-md flex-1 flex-col overflow-hidden px-6 pb-5">
      <DotField slots={SLOTS} />

      <div className="flex min-h-112 flex-1 flex-col items-center justify-center text-center">
        <div data-calm>
          <p className="font-bold text-verde">{festival.name}</p>
          <h1 className="mt-2 font-display text-[3.7rem] leading-[1.2] uppercase text-balance">
            Festivalul tău, în 60 de secunde.
          </h1>
        </div>
      </div>

      <form onSubmit={handleStart} className="space-y-3 text-center">
        <label className="block">
          <span className="font-semibold">Cum vrei să apari în Wrapped?</span>
          <input
            type="text"
            placeholder="Ex: Alex, Maria..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={24}
            required
            className="mt-2 block h-15 w-full rounded-2xl border-2 border-hartie/40 bg-noapte px-6 text-center text-xl font-bold placeholder:font-medium placeholder:text-hartie/55 focus:border-verde focus:outline-none"
          />
        </label>

        <button type="submit" className="w-full btn-main">
          Începe →
        </button>

        <Link href="/live" className="block py-2 font-bold underline underline-offset-4">
          Înregistrează-ți traseul
        </Link>

        <p className="text-sm text-hartie/70">
          {archive?.photos
            ? `Căutăm prin ${cu(archive.photos, "poză", "poze")}${
                archive.videos ? ` și ${cu(archive.videos, "clip", "clipuri")}` : ""
              } de la festival.`
            : "Te căutăm în pozele făcute de fotografi."}
        </p>
      </form>
    </main>
  );
}
