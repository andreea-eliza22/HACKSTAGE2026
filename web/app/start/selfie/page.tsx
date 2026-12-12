"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, matchSelfie } from "@/lib/api";
import { cu } from "@/lib/fallbackTexts";
import { useSessionStore } from "@/lib/session";

export default function SelfiePage() {
  const router = useRouter();
  const { selfiePreviewUrl, matchedPhotos, setSelfieResult } = useSessionStore();
  const [preview, setPreview] = useState<string | null>(selfiePreviewUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <main className="min-h-dvh bg-[#0B0A12] text-[#F5F1EA] flex flex-col justify-between px-6 py-8 max-w-md mx-auto">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#FFB23F] mb-2">
          Pasul 2 din 4
        </p>
        <h1 className="text-3xl font-bold">Fă un selfie rapid</h1>
        <p className="mt-2 text-sm text-[#F5F1EA]/70">
          Îl folosim ca să te găsim automat în pozele făcute de fotografi.
        </p>

        <div className="mt-8 flex flex-col items-center">
          <label className="w-60 h-60 rounded-full border-2 border-dashed border-[#FF5A36]/70 bg-white/5 flex flex-col items-center justify-center overflow-hidden cursor-pointer active:scale-95 transition">
            {preview ? (
              <img
                src={preview}
                alt="Selfie preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center px-4">
                <span className="text-4xl block mb-2">📸</span>
                <span className="text-sm font-semibold">
                  Apasă pentru cameră
                </span>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              capture="user"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {loading && (
            <p className="mt-4 text-sm text-[#FFB23F] animate-pulse">
              Căutăm pozele tale în arhivă...
            </p>
          )}

          {error && (
            <p role="alert" className="mt-4 text-sm text-center text-[#FF5A36] bg-[#FF5A36]/10 px-4 py-2 rounded-xl">
              {error}
            </p>
          )}

          {!loading && !error && preview && (
            <p role="status" className="mt-4 text-sm text-center text-emerald-400">
              {matchedPhotos.length
                ? `Te-am găsit de ${cu(matchedPhotos.length, "dată", "ori")} în arhivă!`
                : "Nu te-am găsit în arhivă. Poți încerca alt selfie sau poți continua fără."}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3 pt-6">
        <button
          onClick={() => router.push("/start/artists")}
          disabled={!preview || loading || !!error}
          className="w-full py-4 rounded-2xl font-bold text-base bg-gradient-to-r from-[#FF5A36] to-[#FF3D8B] disabled:opacity-40 active:scale-[0.98] transition"
        >
          Continuă →
        </button>
        <button
          onClick={() => router.push("/start/artists")}
          className="w-full py-3 rounded-2xl text-sm text-[#F5F1EA]/60"
        >
          Sari peste acest pas
        </button>
      </div>
    </main>
  );
}
