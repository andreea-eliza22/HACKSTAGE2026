// Proprietar: P3.
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { BigText, fit } from "../components/BigText";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

export function Outro({ user, stats, texts }: WrappedData) {
  const summary = [
    stats.archiveMatches > 0 && cu(stats.archiveMatches, "apariție în arhivă", "apariții în arhivă"),
    stats.setsAttended.length > 0 && cu(stats.setsAttended.length, "concert", "concerte"),
    stats.groupPhotos > 0 && cu(stats.groupPhotos, "poză de grup", "poze de grup"),
    texts.persona.artist && `Artistul tău: ${texts.persona.artist}`,
  ].filter((line): line is string => !!line);

  return (
    <Slide>
      <BigText text="Ăsta a fost Wrapped-ul tău," size={120} />
      <BigText text={user.nickname} size={fit(user.nickname, 280)} delay={20} color={INK.green} />
      <div style={{ marginTop: 40 }}>
        {summary.map((line, i) => (
          <Note key={line} delay={34 + i * 7} size={56} style={{ marginTop: 16 }}>
            {line}
          </Note>
        ))}
      </div>
      <Note delay={64} size={34} style={{ marginTop: 70 }}>
        {stats.simulated ? "Date de locație simulate · " : ""}CROWDR · Made with AI
      </Note>
    </Slide>
  );
}
