// Proprietar: P3.
import { cu } from "@/lib/fallbackTexts";
import type { WrappedData } from "@/types/wrapped";
import { BigText, fit } from "../components/BigText";
import { Note, Slide } from "../components/Slide";
import { INK } from "../theme";

export function Outro({ user, stats, texts }: WrappedData) {
  const summary = [
    cu(stats.archiveMatches, "apariție în arhivă", "apariții în arhivă"),
    cu(stats.setsAttended.length, "moment prins", "momente prinse"),
    cu(stats.groupPhotos, "poză de grup", "poze de grup"),
    `Artistul tău: ${texts.persona.artist}`,
  ];

  return (
    <Slide>
      <BigText text="Ăsta a fost Wrapped-ul tău," size={104} />
      <BigText text={user.nickname} size={fit(user.nickname, 200)} delay={20} color={INK.sodium} style={{ marginTop: 12 }} />
      <div style={{ marginTop: 64 }}>
        {summary.map((line, i) => (
          <Note key={line} delay={34 + i * 7} size={56} style={{ marginTop: 16 }}>
            {line}
          </Note>
        ))}
      </div>
      <Note delay={64} size={34} style={{ marginTop: 90 }}>
        {stats.simulated ? "Date de locație simulate · " : ""}CROWDR · Made with AI
      </Note>
    </Slide>
  );
}
