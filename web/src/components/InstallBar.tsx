"use client";
// „Instalează aplicația”, doar pe ecranul de start și doar unde se poate.
// Android: deschide fereastra de instalare. iPhone: Apple nu permite asta, deci arătăm pașii.
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };
type Mode = "none" | "prompt" | "ios";

let installEvent: InstallEvent | null = null;
const listeners = new Set<() => void>();

function setInstallEvent(event: InstallEvent | null) {
  installEvent = event;
  listeners.forEach((notify) => notify());
}

// La nivel de modul, nu într-un efect: evenimentul vine o singură dată și nu trebuie ratat.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setInstallEvent(event as InstallEvent);
  });
  window.addEventListener("appinstalled", () => setInstallEvent(null));
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => void listeners.delete(notify);
}

function getMode(): Mode {
  if (window.matchMedia("(display-mode: standalone)").matches) return "none";
  if (installEvent) return "prompt";
  // iPad-ul se prezintă drept Mac, dar un Mac nu are ecran tactil.
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "none";
}

export function InstallBar() {
  const mode = useSyncExternalStore<Mode>(subscribe, getMode, () => "none");
  const [showSteps, setShowSteps] = useState(false);

  if (usePathname() !== "/" || mode === "none") return null;

  async function install() {
    if (mode === "ios") {
      setShowSteps((shown) => !shown);
      return;
    }
    const event = installEvent;
    setInstallEvent(null); // fereastra se poate deschide o singură dată pentru fiecare eveniment
    await event?.prompt();
  }

  return (
    <aside className="mx-auto w-full max-w-md px-6 pt-4">
      <div className="flex items-center justify-between gap-4">
        <p>Merge și ca aplicație pe telefon.</p>
        <button
          onClick={install}
          aria-expanded={mode === "ios" ? showSteps : undefined}
          className="min-h-11 shrink-0 rounded-xl bg-hartie px-4 font-bold text-noapte"
        >
          Instalează
        </button>
      </div>
      {showSteps && (
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          <li>Apasă butonul Distribuie al browserului (pătratul cu săgeată în sus).</li>
          <li>Alege „Adaugă la ecranul principal” (Add to Home Screen).</li>
          <li>Deschide CROWDR de pe ecranul telefonului.</li>
        </ol>
      )}
    </aside>
  );
}
