"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DotSymbol } from "@/components/scena/DotSymbol";
import type { SymbolName } from "@/components/scena/symbols";
import { StepScreen } from "@/components/StepScreen";
import { logEvent } from "@/lib/events";
import { useSessionStore } from "@/lib/session";

type CardProps = {
  symbol: SymbolName;
  title: string;
  text: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function ConsentCard({ symbol, title, text, checked, onChange }: CardProps) {
  return (
    <label
      className={`block cursor-pointer rounded-3xl border-2 bg-noapte p-5 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-verde ${
        checked ? "border-verde" : "border-hartie/25"
      }`}
    >
      <span className="flex items-center gap-4">
        <DotSymbol name={symbol} className={`size-11 shrink-0 ${checked ? "text-verde" : "text-hartie/60"}`} />
        <span className="flex-1 text-xl font-bold">{title}</span>
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative h-8 w-14 shrink-0 rounded-full bg-hartie/25 transition-colors peer-checked:bg-verde after:absolute after:top-1 after:left-1 after:size-6 after:rounded-full after:bg-hartie after:transition-transform peer-checked:after:translate-x-6 peer-checked:after:bg-noapte"
        />
      </span>
      <span className="mt-3 block leading-snug text-hartie/80">{text}</span>
    </label>
  );
}

export default function ConsentPage() {
  const router = useRouter();
  const { consentFace, consentData, consentStats, setConsent } = useSessionStore();
  const [face, setFace] = useState(consentFace);
  const [data, setData] = useState(consentData);
  const [stats, setStats] = useState(consentStats);

  const canContinue = face && data;

  const handleNext = () => {
    setConsent(face, data, stats);
    logEvent("consent");
    router.push("/start/selfie");
  };

  return (
    <StepScreen
      step={1}
      light={0.3}
      title="Înainte să începem"
      intro="Selfie-ul și pozele tale ajung la serverul nostru doar cât le prelucrăm. Nu le păstrăm."
      footer={
        <div className="flex gap-3">
          <button onClick={() => router.back()} className="btn-quiet">
            Înapoi
          </button>
          <button onClick={handleNext} disabled={!canContinue} className="flex-1 btn-main">
            Continuă →
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <ConsentCard
          symbol="smile"
          title="Recunoaștere facială"
          text="Sunt de acord ca fața mea din selfie să fie comparată cu fețele din arhiva foto a festivalului."
          checked={face}
          onChange={setFace}
        />
        <ConsentCard
          symbol="pin"
          title="Statistici și locație"
          text="Sunt de acord ca pozele pe care le încarc, traseul și statisticile mele să fie folosite pentru Wrapped. Statisticile și pozele mele fără fețe ajung, fără nume, și la Microsoft Azure, unde un AI alege textele și tema pozelor."
          checked={data}
          onChange={setData}
        />
        <ConsentCard
          symbol="star"
          title="Pentru organizatori (opțional)"
          text="Sunt de acord ca organizatorii să primească zonele și concertele la care am fost, fără nume și fără poze. Ei văd doar cifre adunate de la toți."
          checked={stats}
          onChange={setStats}
        />
      </div>
    </StepScreen>
  );
}
