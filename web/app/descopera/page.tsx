// Pagina care continuă site-ul Beach, Please!, de la cardul „The Beach, Please! app”:
// arată un exemplu de Wrapped și trimite omul să-și facă unul pe telefon.
import type { Metadata } from "next";
import Link from "next/link";
import { DotField } from "@/components/scena/DotField";
import { Example } from "./Example";

export const metadata: Metadata = {
  title: "CROWDR – Filmul tău de la festival",
  description: "Vezi un exemplu de Wrapped, apoi fă-ți unul pe telefon.",
};

const STEPS = [
  { title: "Scanează codul", text: "Cu camera telefonului. Se deschide CROWDR." },
  { title: "Instalează aplicația", text: "Apasă „Instalează” în partea de sus a ecranului. Nu ai nevoie de magazin." },
  { title: "Fă un selfie", text: "Te căutăm în pozele fotografilor și îți facem filmul." },
];

const PILL = "inline-flex min-h-14 items-center justify-center rounded-full px-8 text-lg font-extrabold";

export default function DiscoverPage() {
  return (
    <main className="flex-1">
      <section className="relative isolate overflow-hidden">
        <DotField light={0.8} pitch={13} />
        <div className="mx-auto grid min-h-dvh max-w-7xl items-center gap-12 px-6 py-12 lg:grid-cols-[1.35fr_1fr] lg:px-10">
          <div data-calm>
            <h1 className="font-display text-[clamp(3.4rem,7.6vw,7.5rem)] leading-[1.2] uppercase">
              Festivalul tău, <span className="text-verde">într-un singur film</span>
            </h1>
            <p className="mt-6 max-w-xl text-xl leading-relaxed">
              CROWDR te găsește în pozele făcute de fotografi, calculează la ce concerte ai stat cel mai mult și îți
              face un Wrapped de vreo 35 de secunde, doar despre tine.
            </p>
            <a href="#instaleaza" className={`${PILL} mt-8 bg-verde text-noapte hover:bg-[#7dff7d]`}>
              Fă-ți și tu unul
            </a>
          </div>
          <Example />
        </div>
      </section>

      <section id="instaleaza" className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="grid items-center gap-12 rounded-3xl bg-[#161816] p-8 lg:grid-cols-[auto_1fr] lg:p-14">
          <div className="hidden lg:block">
            <img
              src="/qr-crowdr.svg"
              alt="Cod QR către crowdr.vercel.app"
              width={320}
              height={320}
              className="size-80 rounded-2xl"
            />
            <p className="mt-3 text-center text-lg font-bold">crowdr.vercel.app</p>
          </div>
          <div>
            <h2 className="font-display text-[clamp(2.6rem,5vw,4.5rem)] leading-[1.15] uppercase">
              Al tău se face pe telefon
            </h2>
            <p className="mt-3 max-w-2xl text-xl leading-relaxed">
              Acolo ai camera pentru selfie și pozele tale de la festival. Instalează aplicația ca să-ți generezi
              <span className="whitespace-nowrap">Wrapped-ul</span>.
            </p>
            <ol className="mt-8 space-y-5">
              {STEPS.map(({ title, text }, i) => (
                <li key={title} className={`flex gap-5 ${i === 0 ? "max-lg:hidden" : ""}`}>
                  <span aria-hidden className="mt-2.5 size-3 shrink-0 rounded-full bg-verde" />
                  <div>
                    <h3 className="text-2xl font-bold">{title}</h3>
                    <p className="text-lg text-hartie/80">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/" className={`${PILL} mt-8 w-full bg-verde text-noapte lg:hidden`}>
              Deschide CROWDR
            </Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-6 pb-10 text-hartie/70 lg:px-10">
        <p>Concept pentru Beach, Please!, făcut la HACKSTAGE 2026. Nu e pagina oficială a festivalului.</p>
        <Link href="/organizatori" className="font-bold text-hartie underline underline-offset-4">
          Pentru organizatori
        </Link>
      </footer>
    </main>
  );
}
