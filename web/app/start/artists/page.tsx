"use client";

import { useRouter } from "next/navigation";
import { DotSymbol } from "@/components/scena/DotSymbol";
import { StepScreen } from "@/components/StepScreen";
import festival from "@/data/festival.json";
import lineup from "@/data/lineup.json";
import { useSessionStore } from "@/lib/session";

const stageName = (id: string) => festival.stages.find((stage) => stage.id === id)?.name ?? id;

export default function ArtistsPage() {
  const router = useRouter();
  const { favoriteArtistIds, toggleFavoriteArtist } = useSessionStore();

  return (
    <StepScreen
      step={3}
      title="Ce concerte ți-au plăcut?"
      intro="Alege cel puțin unul. Punem clipurile lor în Wrapped-ul tău."
      footer={
        <div className="flex gap-3">
          <button onClick={() => router.back()} className="btn-quiet">
            Înapoi
          </button>
          <button
            onClick={() => router.push("/start/upload")}
            disabled={favoriteArtistIds.length === 0}
            className="flex-1 btn-main"
          >
            Continuă →
          </button>
        </div>
      }
    >
      <ul className="space-y-2.5">
        {lineup.map((item) => {
          const selected = favoriteArtistIds.includes(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => toggleFavoriteArtist(item.id)}
                className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 px-5 py-3 text-left transition-colors ${
                  selected ? "border-amurg bg-[#3a1630]" : "border-hartie/25 bg-noapte"
                }`}
              >
                <span>
                  <span className="block text-xl leading-tight font-bold">{item.artist}</span>
                  <span className="text-hartie/75">
                    {item.genre}, {stageName(item.stage)}
                  </span>
                </span>
                <DotSymbol name="heart" className={`w-8 shrink-0 ${selected ? "text-amurg" : "text-hartie/30"}`} />
              </button>
            </li>
          );
        })}
      </ul>
    </StepScreen>
  );
}
