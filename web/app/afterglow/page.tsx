"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Step = "app-home" | "consent" | "selfie" | "confirm";

type MockMatch = {
  id: string;
  url: string;
  stage: string;
  day: string;
  confidence: "strong" | "maybe";
};

// Date de probă până legăm backend-ul lui P1/P2 la 03:30
const MOCK_MATCHES: MockMatch[] = [
  { id: "m1", url: "https://picsum.photos/seed/bp1/600/800", stage: "Main Stage", day: "Ziua 1", confidence: "strong" },
  { id: "m2", url: "https://picsum.photos/seed/bp2/600/800", stage: "Main Stage", day: "Ziua 2", confidence: "strong" },
  { id: "m3", url: "https://picsum.photos/seed/bp3/600/800", stage: "Essence", day: "Ziua 2", confidence: "maybe" },
  { id: "m4", url: "https://picsum.photos/seed/bp4/600/800", stage: "Main Stage", day: "Ziua 3", confidence: "strong" },
  { id: "m5", url: "https://picsum.photos/seed/bp5/600/800", stage: "Food Court", day: "Ziua 3", confidence: "maybe" },
  { id: "m6", url: "https://picsum.photos/seed/bp6/600/800", stage: "Main Stage", day: "Ziua 4", confidence: "strong" },
];

export default function AfterglowPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("app-home");

  // Ecran 1: Acorduri (toate nebifate inițial)
  const [consentFace, setConsentFace] = useState(false);
  const [consentLocation, setConsentLocation] = useState(false);
  const [consentStats, setConsentStats] = useState(false);

  // Ecran 2: Selfie & confirmare
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    MOCK_MATCHES.filter((m) => m.confidence === "strong").map((m) => m.id)
  );
  const [confirmedSelf, setConfirmedSelf] = useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch {
      // Dacă nu are cameră / refuză pe laptop, trecem direct pe datele de probă
      setStep("confirm");
    }
  };

  const takeSelfie = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((t) => t.stop());
    }
    setCameraActive(false);
    setStep("confirm");
  };

  const toggleMatch = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // --- ECRAN 0: Aplicația Beach, Please! (simulată) ---
  if (step === "app-home") {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-[#050505] text-white">
        {/* Header simulat */}
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <span className="font-display text-2xl tracking-wider text-[#00FF00]">
            BEACH, PLEASE!
          </span>
          <span className="rounded-full bg-[#161816] px-3 py-1 text-xs text-white/70">
            EDIȚIA 2026
          </span>
        </header>

        {/* Conținut principal */}
        <main className="flex flex-1 flex-col gap-5 p-5">
          <div className="rounded-3xl border border-[#00FF00]/40 bg-[#161816] p-6">
            <p className="text-xs font-semibold tracking-widest text-[#00FF00] uppercase">
              NOU ÎN APLICAȚIE
            </p>
            <h1 className="font-display mt-2 text-4xl leading-none uppercase">
              AFTERGLOW-UL TĂU E GATA
            </h1>
            <p className="mt-3 text-sm text-white/66">
              Vezi pozele în care te-au prins fotografii oficiali, artistul tău #1 și
              momentele tale de la festival.
            </p>
            <button
              onClick={() => setStep("consent")}
              className="mt-6 w-full rounded-full bg-[#00FF00] py-3.5 text-sm font-bold text-[#050505] transition active:scale-95"
            >
              Deschide AFTERGLOW
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 opacity-50">
            <div className="rounded-2xl bg-[#0C0D0C] p-4">
              <p className="font-display text-lg uppercase">LINEUP</p>
              <p className="text-xs text-white/60">Program pe scene</p>
            </div>
            <div className="rounded-2xl bg-[#0C0D0C] p-4">
              <p className="font-display text-lg uppercase">HARTĂ</p>
              <p className="text-xs text-white/60">Costinești 2026</p>
            </div>
          </div>
        </main>

        {/* Tab bar simulat */}
        <nav className="grid grid-cols-4 border-t border-white/10 bg-[#0C0D0C] py-3 text-center text-xs text-white/50">
          <span className="text-[#00FF00]">Acasă</span>
          <span>Lineup</span>
          <span>Bilete</span>
          <span>Profil</span>
        </nav>
      </div>
    );
  }

  // --- ECRAN 1: Acord (3 bife separate, toate nebifate) ---
  if (step === "consent") {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-[#050505] p-6 text-white">
        <div>
          <p className="text-xs tracking-widest text-[#00FF00] uppercase">PASUL 1 DIN 3</p>
          <h1 className="font-display mt-2 text-4xl uppercase">TU DECIZI CE FOLOSIM</h1>
          <p className="mt-2 text-sm text-white/66">
            Alege ce date putem folosi pentru AFTERGLOW-ul tău. Selfie-ul nu se păstrează.
          </p>

          <div className="mt-6 flex flex-col gap-4">
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[#161816] p-4">
              <input
                type="checkbox"
                checked={consentFace}
                onChange={(e) => setConsentFace(e.target.checked)}
                className="mt-1 h-5 w-5 accent-[#00FF00]"
              />
              <span className="text-sm">
                <strong className="block text-white">Căutare după față</strong>
                <span className="text-white/66">
                  Folosim selfie-ul o singură dată ca să te găsim în pozele oficiale.
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[#161816] p-4">
              <input
                type="checkbox"
                checked={consentLocation}
                onChange={(e) => setConsentLocation(e.target.checked)}
                className="mt-1 h-5 w-5 accent-[#00FF00]"
              />
              <span className="text-sm">
                <strong className="block text-white">Locație și metadate poze</strong>
                <span className="text-white/66">
                  Calculăm scenele vizitate și artistul tău preferat din oră și zonă.
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[#161816] p-4">
              <input
                type="checkbox"
                checked={consentStats}
                onChange={(e) => setConsentStats(e.target.checked)}
                className="mt-1 h-5 w-5 accent-[#00FF00]"
              />
              <span className="text-sm">
                <strong className="block text-white">Statistici anonime pentru organizator</strong>
                <span className="text-white/66">
                  Contribuie doar la cifre agregate pe zone, niciodată individual.
                </span>
              </span>
            </label>
          </div>
        </div>

        <button
          onClick={() => setStep(consentFace ? "selfie" : "confirm")}
          className="mt-6 w-full rounded-full bg-[#00FF00] py-3.5 text-sm font-bold text-[#050505] transition active:scale-95"
        >
          Continuă
        </button>
      </div>
    );
  }

  // --- ECRAN 2A: Selfie din cameră ---
  if (step === "selfie") {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-[#050505] p-6 text-white">
        <div>
          <p className="text-xs tracking-widest text-[#00FF00] uppercase">PASUL 2 DIN 3</p>
          <h1 className="font-display mt-2 text-4xl uppercase">FĂ UN SELFIE RAPID</h1>
          <p className="mt-2 text-sm text-white/66">
            Te căutăm în arhiva fotografilor oficiali. Selfie-ul se șterge imediat după căutare.
          </p>

          <div className="mt-6 flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-3xl border border-white/15 bg-[#0C0D0C]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full object-cover ${cameraActive ? "block" : "hidden"}`}
            />
            {!cameraActive && (
              <button
                onClick={startCamera}
                className="rounded-full bg-[#232523] px-5 py-3 text-sm font-medium text-white"
              >
                Pornește camera
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          {cameraActive && (
            <button
              onClick={takeSelfie}
              className="w-full rounded-full bg-[#00FF00] py-3.5 text-sm font-bold text-[#050505]"
            >
              Caută-mă în poze
            </button>
          )}
          <button
            onClick={() => setStep("confirm")}
            className="w-full rounded-full bg-[#161816] py-3 text-xs text-white/70"
          >
            Sari peste cameră (folosește demo)
          </button>
        </div>
      </div>
    );
  }

  // --- ECRAN 2B: Grila de confirmare ---
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-[#050505] p-6 text-white">
      <div>
        <p className="text-xs tracking-widest text-[#00FF00] uppercase">CONFIRMARE POZE</p>
        <h1 className="font-display mt-2 text-4xl uppercase">
          TE-AM GĂSIT ÎN {selectedIds.length} POZE
        </h1>
        <p className="mt-1 text-sm text-white/66">
          Debifează orice poză în care nu ești tu sau nu o vrei în AFTERGLOW.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {MOCK_MATCHES.map((m) => {
            const checked = selectedIds.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => toggleMatch(m.id)}
                className={`relative overflow-hidden rounded-2xl border-2 text-left transition ${
                  checked ? "border-[#00FF00]" : "border-white/10 opacity-60"
                }`}
              >
                <img src={m.url} alt={m.stage} className="aspect-[3/4] w-full object-cover" />
                <div className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#050505]/80 text-xs font-bold text-[#00FF00]">
                  {checked ? "✓" : ""}
                </div>
                {m.confidence === "maybe" && !checked && (
                  <span className="absolute top-2 left-2 rounded-full bg-[#FFA0D1] px-2.5 py-0.5 text-[11px] font-bold text-[#050505]">
                    Ești tu?
                  </span>
                )}
                <div className="bg-[#161816] px-2.5 py-1.5 text-[11px] text-white/80">
                  {m.stage} · {m.day}
                </div>
              </button>
            );
          })}
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-[#161816] p-4">
          <input
            type="checkbox"
            checked={confirmedSelf}
            onChange={(e) => setConfirmedSelf(e.target.checked)}
            className="mt-0.5 h-5 w-5 accent-[#00FF00]"
          />
          <span className="text-xs text-white/80">
            Confirm că persoana identificată în pozele selectate sunt eu.
          </span>
        </label>
      </div>

      <button
        disabled={!confirmedSelf}
        onClick={() => router.push("/wrapped")}
        className="mt-5 w-full rounded-full bg-[#00FF00] py-3.5 text-sm font-bold text-[#050505] transition disabled:cursor-not-allowed disabled:opacity-35"
      >
        Generează AFTERGLOW
      </button>
    </div>
  );
}
