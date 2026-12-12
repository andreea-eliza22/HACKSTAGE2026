// Cadrul comun al pașilor 1–4: fundalul din puncte, la ce pas ești, titlul și butoanele de jos.
import type { ReactNode } from "react";
import { DotField } from "@/components/scena/DotField";

const STEPS = [1, 2, 3, 4];

type Props = {
  step: number;
  title: string;
  intro: string;
  /** Vezi DotField. */
  light?: number;
  children: ReactNode;
  footer: ReactNode;
};

export function StepScreen({ step, title, intro, light = 0.55, children, footer }: Props) {
  return (
    <main className="relative isolate mx-auto flex w-full max-w-md flex-1 flex-col overflow-x-clip px-6 pt-6 pb-5">
      <DotField light={light} />

      <header data-calm className="text-center">
        <div className="flex items-center justify-center gap-2.5">
          <span className="sr-only">{`Pasul ${step} din ${STEPS.length}`}</span>
          {STEPS.map((n) => (
            <span
              key={n}
              aria-hidden
              className={`size-3 rounded-full ${n === step ? "bg-verde" : n < step ? "bg-verde/50" : "bg-hartie/25"}`}
            />
          ))}
        </div>
        <h1 className="mt-4 font-display text-[2.9rem] leading-[1.28] uppercase text-balance">{title}</h1>
        <p className="mx-auto mt-3 max-w-80 text-balance text-hartie/80">{intro}</p>
      </header>

      <div className="flex flex-1 flex-col justify-center py-7">{children}</div>

      <div className="space-y-3">{footer}</div>
    </main>
  );
}
