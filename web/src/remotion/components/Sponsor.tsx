// Brandul care susține slide-ul, scris discret sus sau jos. Toate trei sunt inventate, pentru demo.
import { body, display } from "../fonts";
import { INK } from "../theme";

const BRANDS = {
  mascan: { name: "Mascan", edge: "top", ink: INK.green },
  burgr: { name: "BurgrWarrior", edge: "bottom", ink: INK.gold },
  boxa: { name: "BoxaNova", edge: "top", ink: INK.magenta },
} as const;

export type SponsorId = keyof typeof BRANDS;

export function Sponsor({ id }: { id: SponsorId }) {
  const { name, edge, ink } = BRANDS[id];
  return (
    <div
      style={{
        position: "absolute",
        [edge]: 72,
        left: 0,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 18,
        color: INK.paper,
        opacity: 0.85,
      }}
    >
      <span style={{ fontFamily: body, fontWeight: 700, fontSize: 32 }}>Partener</span>
      <span style={{ width: 14, height: 14, borderRadius: "50%", background: ink }} />
      <span style={{ fontFamily: display, fontSize: 54, lineHeight: 1.26, letterSpacing: 3, textTransform: "uppercase" }}>{name}</span>
    </div>
  );
}
