"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DotSymbol } from "@/components/scena/DotSymbol";
import { StepScreen } from "@/components/StepScreen";
import { ApiError, matchSelfie } from "@/lib/api";
import { logEvent } from "@/lib/events";
import { cu } from "@/lib/fallbackTexts";
import { useSessionStore } from "@/lib/session";

export default function SelfiePage() {
  const router = useRouter();
  const { selfiePreviewUrl, foundPhotos, setSelfieResult } = useSessionStore();
  const [preview, setPreview] = useState<string | null>(selfiePreviewUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sure = foundPhotos.filter((photo) => photo.sure !== false).length;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setPreview(url);
    setLoading(true);
    setError(null);

    try {
      const matches = await matchSelfie(file);
      setSelfieResult(url, matches);
      logEvent("selfie");
    } catch (err) {
      setSelfieResult(url, []); // altfel rămân pozele găsite la selfie-ul dinainte
      setError(
        err instanceof ApiError
          ? err.message
          : "Nu am putut procesa selfie-ul. Încearcă din nou."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <StepScreen
      step={2}
      title="Fă un selfie rapid"
      intro="Îl folosim ca să te găsim în pozele făcute de fotografi."
      footer={
        <>
          <button
            onClick={() => router.push(foundPhotos.length ? "/start/confirm" : "/start/upload")}
            disabled={!preview || loading || !!error}
            className="w-full btn-main"
          >
            Continuă →
          </button>
          <button
            onClick={() => router.push("/start/upload")}
            className="w-full cursor-pointer py-3 font-bold underline underline-offset-4"
          >
            Sari peste acest pas
          </button>
        </>
      }
    >
      <div className="flex flex-col items-center">
        <label className="group relative flex size-64 cursor-pointer items-center justify-center rounded-full transition active:scale-97 has-focus-visible:outline-3 has-focus-visible:outline-offset-6 has-focus-visible:outline-verde">
          {/* rama din puncte se rotește încet; mai repede cât căutăm */}
          <svg
            viewBox="0 0 256 256"
            aria-hidden
            className="absolute inset-0"
            style={{ animation: `turn ${loading ? 6 : 60}s linear infinite` }}
          >
            <circle
              cx={128}
              cy={128}
              r={122}
              fill="none"
              stroke="var(--color-verde)"
              strokeWidth={8}
              strokeLinecap="round"
              pathLength={480}
              strokeDasharray="0.01 10"
            />
          </svg>
          <span className="flex size-56 flex-col items-center justify-center gap-4 overflow-hidden rounded-full bg-noapte">
            {preview ? (
              <img src={preview} alt="Selfie-ul tău" className="h-full w-full object-cover" />
            ) : (
              <>
                <DotSymbol name="smile" className="w-24 text-hartie/85" />
                <span className="text-lg font-bold">Deschide camera</span>
              </>
            )}
          </span>
          <input type="file" accept="image/*" capture="user" onChange={handleFileChange} className="sr-only" />
        </label>

        <div className="mt-6 min-h-14 max-w-80 text-center text-lg font-bold text-balance">
          {loading && (
            <p role="status" className="text-verde">
              Căutăm pozele tale în arhivă…
            </p>
          )}
          {error && (
            <p role="alert" className="text-rosu">
              {error}
            </p>
          )}
          {!loading && !error && preview && (
            <p role="status">
              {sure
                ? `Te-am găsit ${sure === 1 ? "o dată" : `de ${cu(sure, "dată", "ori")}`} în arhivă!`
                : foundPhotos.length
                  ? "Am găsit câteva poze în care s-ar putea să fii tu."
                  : "Nu te-am găsit în arhivă. Poți încerca alt selfie sau poți continua fără."}
            </p>
          )}
        </div>
      </div>
    </StepScreen>
  );
}
