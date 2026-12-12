"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSessionStore } from "@/lib/session";

export default function ConsentPage() {
  const router = useRouter();
  const { consentFace, consentData, setConsent } = useSessionStore();
  const [face, setFace] = useState(consentFace);
  const [data, setData] = useState(consentData);

  const canContinue = face && data;

  const handleNext = () => {
    setConsent(face, data);
    router.push("/start/selfie");
  };

  return (
    <main className="min-h-dvh bg-[#0B0A12] text-[#F5F1EA] flex flex-col justify-between px-6 py-8 max-w-md mx-auto">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#FFB23F] mb-2">
          Pasul 1 din 4
        </p>
        <h1 className="text-3xl font-bold">Înainte să începem</h1>
        <p className="mt-2 text-sm text-[#F5F1EA]/70">
          Selfie-ul și pozele tale ajung la serverul nostru doar cât le prelucrăm. Nu le păstrăm.
        </p>

        <div className="mt-8 space-y-4">
          <label className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer">
            <input
              type="checkbox"
              checked={face}
              onChange={(e) => setFace(e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#FF5A36]"
            />
            <span className="text-sm leading-relaxed">
              Sunt de acord ca fața mea din selfie să fie comparată cu fețele din arhiva foto a festivalului.
            </span>
          </label>

          <label className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer">
            <input
              type="checkbox"
              checked={data}
              onChange={(e) => setData(e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#FF5A36]"
            />
            <span className="text-sm leading-relaxed">
              Sunt de acord ca pozele pe care le încarc și statisticile mele să fie folosite pentru Wrapped. Pozele fără fețe și statisticile, fără numele meu, pot fi trimise la Claude (AI).
            </span>
          </label>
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
          onClick={handleNext}
          disabled={!canContinue}
          className="flex-1 py-4 rounded-2xl font-bold text-base bg-gradient-to-r from-[#FF5A36] to-[#FF3D8B] disabled:opacity-40 active:scale-[0.98] transition"
        >
          Continuă →
        </button>
      </div>
    </main>
  );
}
