"use client";

import { useRouter } from "next/navigation";
import lineup from "@/data/lineup.json";
import { useSessionStore } from "@/lib/session";

export default function ArtistsPage() {
  const router = useRouter();
  const { favoriteArtistIds, toggleFavoriteArtist } = useSessionStore();

  return (
    <main className="min-h-dvh bg-[#0B0A12] text-[#F5F1EA] flex flex-col justify-between px-6 py-8 max-w-md mx-auto">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#FFB23F] mb-2">
          Pasul 3 din 4
        </p>
        <h1 className="text-3xl font-bold">Ce concerte ți-au plăcut?</h1>
        <p className="mt-2 text-sm text-[#F5F1EA]/70">
          Alege cel puțin unul — includem clipurile lor în Wrapped-ul tău.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3">
          {lineup.map((item) => {
            const selected = favoriteArtistIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleFavoriteArtist(item.id)}
                className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between ${
                  selected
                    ? "bg-[#FF5A36]/20 border-[#FF5A36]"
                    : "bg-white/5 border-white/10"
                }`}
              >
                <div>
                  <p className="font-bold text-base">{item.artist}</p>
                  <p className="text-xs text-[#F5F1EA]/60 uppercase mt-0.5">
                    {item.genre} · {item.stage}
                  </p>
                </div>
                <span className="text-xl">{selected ? "✓" : "+"}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex gap-3 pt-6">
        <button
          onClick={() => router.back()}
          className="px-5 py-4 rounded-2xl bg-white/10 text-sm font-semibold"
        >
          Înapoi
        </button>
        <button
          onClick={() => router.push("/start/upload")}
          disabled={favoriteArtistIds.length === 0}
          className="flex-1 py-4 rounded-2xl font-bold text-base bg-gradient-to-r from-[#FF5A36] to-[#FF3D8B] disabled:opacity-40 active:scale-[0.98] transition"
        >
          Continuă ({favoriteArtistIds.length}) →
        </button>
      </div>
    </main>
  );
}
