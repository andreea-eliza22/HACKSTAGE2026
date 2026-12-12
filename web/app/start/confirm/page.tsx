"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StepScreen } from "@/components/StepScreen";
import { useSessionStore } from "@/lib/session";
import { small } from "@/remotion/components/Photo";
import type { MediaMatch } from "@/types/wrapped";

/** Deja confirmate, dacă omul s-a întors aici; altfel cele de care suntem siguri. */
function getInitial(found: MediaMatch[], confirmed: MediaMatch[]): string[] {
  const start = confirmed.length > 0 ? confirmed : found.filter(({ sure }) => sure !== false);
  return start.map(({ id }) => id);
}

export default function ConfirmPage() {
  const router = useRouter();
  const { foundPhotos, matchedPhotos, confirmPhotos } = useSessionStore();
  const [picked, setPicked] = useState<string[] | null>(null); // null = omul nu a atins încă nimic
  const [isMe, setIsMe] = useState(false);
  const selected = picked ?? getInitial(foundPhotos, matchedPhotos);

  const toggle = (id: string) =>
    setPicked(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]);

  const handleNext = () => {
    confirmPhotos(foundPhotos.filter(({ id }) => selected.includes(id)));
    router.push("/start/upload");
  };

  return (
    <StepScreen
      step={3}
      light={0.3}
      title="Ești tu în poze?"
      intro="Atinge pozele în care nu apari, ca să le scoți. Doar cele bifate ajung în Wrapped."
      footer={
        <>
          {selected.length > 0 && (
            <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-hartie/40 bg-noapte p-4 font-bold has-checked:border-verde has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-verde">
              <input
                type="checkbox"
                checked={isMe}
                onChange={(e) => setIsMe(e.target.checked)}
                className="size-6 shrink-0 accent-verde outline-none"
              />
              Confirm că persoana din pozele alese sunt eu.
            </label>
          )}
          <div className="flex gap-3">
            <button onClick={() => router.back()} className="btn-quiet">
              Înapoi
            </button>
            <button onClick={handleNext} disabled={selected.length > 0 && !isMe} className="flex-1 btn-main">
              {selected.length > 0 ? "Continuă →" : "Fără poze →"}
            </button>
          </div>
        </>
      }
    >
      <ul className="grid grid-cols-2 gap-3">
        {foundPhotos.map(({ id, kind, src, startSec = 0, sure }, i) => {
          const on = selected.includes(id);
          const look = `size-full object-cover transition ${on ? "" : "opacity-40 grayscale"}`;
          return (
            <li key={id}>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`${kind === "video" ? "Clipul" : "Poza"} ${i + 1} din ${foundPhotos.length}`}
                onClick={() => toggle(id)}
                className={`relative block aspect-square w-full cursor-pointer overflow-hidden rounded-2xl border-3 bg-noapte ${
                  on ? "border-verde" : "border-hartie/30"
                }`}
              >
                {kind === "video" ? (
                  <video src={`${src}#t=${startSec}`} muted playsInline preload="metadata" className={look} />
                ) : (
                  <img src={small(src, 640)} alt="" className={look} />
                )}
                <span
                  aria-hidden
                  className={`absolute top-2 right-2 flex size-8 items-center justify-center rounded-full border-2 text-lg font-bold ${
                    on ? "border-verde bg-verde text-noapte" : "border-hartie bg-noapte/70"
                  }`}
                >
                  {on && "✓"}
                </span>
                {sure === false && !on && (
                  <span className="absolute inset-x-0 bottom-0 bg-noapte/80 py-1.5 text-center font-bold">Ești tu?</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </StepScreen>
  );
}
