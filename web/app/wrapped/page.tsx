// Proprietar: P3. Deocamdată redă datele de probă.
// De făcut: computeStats(session) → generateTexts(stats) → assemble(...) → Player.
import { WrappedPlayer } from "./WrappedPlayer";

export default function WrappedPage() {
  return (
    <main className="flex flex-1 items-center justify-center">
      <WrappedPlayer />
    </main>
  );
}
