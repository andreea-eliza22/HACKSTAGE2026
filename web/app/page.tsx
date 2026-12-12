"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import festival from "@/data/festival.json";
import { getArchiveInfo, type ArchiveInfo } from "@/lib/api";
import { cu } from "@/lib/fallbackTexts";
import { useSessionStore } from "@/lib/session";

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
    <main className="min-h-dvh bg-[#0B0A12] text-[#F5F1EA] flex flex-col justify-between px-6 py-10 max-w-md mx-auto">
      <div className="pt-8">
        <span className="inline-block text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full bg-[#6C4BFF]/20 text-[#FFB23F] mb-4">
          {festival.name}
        </span>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
          Festivalul tău, <span className="text-[#FF5A36]">în 60 de secunde.</span>
        </h1>
        <p className="mt-4 text-[#F5F1EA]/70 text-base">
          {archive?.photos
            ? `Căutăm prin ${cu(archive.photos, "poză", "poze")}${
                archive.videos ? ` și ${cu(archive.videos, "clip", "clipuri")}` : ""
              } ca să îți generăm un Wrapped personalizat.`
            : "Găsim pozele în care apari, calculăm pe unde ai stat și îți generăm un Wrapped personalizat."}
        </p>
      </div>

      <form onSubmit={handleStart} className="space-y-4 pb-2">
        <div>
          <label className="block text-sm text-[#F5F1EA]/80 mb-2">
            Cum vrei să apari în Wrapped?
          </label>
          <input
            type="text"
            placeholder="Ex: Alex, Maria..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={24}
            required
            className="w-full rounded-2xl bg-white/10 border border-white/15 px-4 py-4 text-lg text-white placeholder:text-white/40 focus:outline-none focus:border-[#FF5A36]"
          />
        </div>

        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-[#FF5A36] to-[#FF3D8B] text-white disabled:opacity-40 active:scale-[0.98] transition"
        >
          Începe →
        </button>

        <Link
          href="/live"
          className="block w-full rounded-2xl border border-white/15 py-4 text-center text-lg font-bold"
        >
          Înregistrează-ți traseul
        </Link>
      </form>
    </main>
  );
}
