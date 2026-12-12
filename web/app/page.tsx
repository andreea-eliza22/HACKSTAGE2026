// Proprietar: P2. Ecranul de start; deocamdată doar un punct de plecare.
// De făcut: câmpul pentru poreclă, butonul „Începe” spre /start/consent, apel getArchiveInfo().
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col justify-between p-6">
      <p className="font-display text-xl font-extrabold">CROWDR</p>
      <h1 className="max-w-md font-display text-6xl leading-[0.95] font-extrabold text-balance">
        Festivalul tău, într-un singur video.
      </h1>
      <Link
        href="/wrapped"
        className="bg-jar px-6 py-5 text-center font-display text-2xl font-bold text-noapte"
      >
        Vezi Wrapped-ul de probă
      </Link>
    </main>
  );
}
