// Brandul care susține video-ul, scris discret sus, pe toate slide-urile. „Mascan” e inventat, pentru demo.
import { body, display } from "../fonts";
import { INK } from "../theme";

const BRAND = "Mascan";

export function Sponsor() {
  return (
    <div
      style={{
        position: "absolute",
        top: 72,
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
      <span style={{ width: 14, height: 14, borderRadius: "50%", background: INK.green }} />
      <span style={{ fontFamily: display, fontSize: 54, lineHeight: 1.26, letterSpacing: 3, textTransform: "uppercase" }}>{BRAND}</span>
    </div>
  );
}
