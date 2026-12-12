// Piesele din care e făcut fiecare slide. Fundalul din puncte stă în Wrapped.tsx, pe tot video-ul.
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, useCurrentFrame, useVideoConfig } from "remotion";
import type { MediaItem, WrappedStats } from "@/types/wrapped";
import { body } from "../fonts";
import { INK, SAFE_BOTTOM } from "../theme";
import { Photo } from "./Photo";

const EXIT = 8; // cadre
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Un slide: apare și pleacă lin, cu textul centrat. `align` spune unde stă textul pe înălțime. */
export function Slide({ align = "center", behind, children }: {
  align?: "top" | "center";
  /** Ce stă în spatele textului: poze, video, simboluri. */
  behind?: ReactNode;
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const opacity = interpolate(frame, [0, 6, durationInFrames - EXIT, durationInFrames - 1], [0, 1, 1, 0], CLAMP);
  return (
    <AbsoluteFill style={{ opacity }}>
      {behind}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: align === "top" ? "flex-start" : "center",
          padding: `${align === "top" ? 190 : SAFE_BOTTOM}px 76px ${SAFE_BOTTOM}px`,
          textAlign: "center",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** Textul mic, pentru citit. Intră după titlu. */
export function Note({ children, delay = 30, size = 50, color = INK.paper, style }: {
  children: ReactNode;
  delay?: number;
  size?: number;
  color?: string;
  style?: CSSProperties;
}) {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        maxWidth: 880,
        fontFamily: body,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.25,
        textWrap: "balance",
        color,
        opacity: interpolate(frame, [delay, delay + 10], [0, 1], CLAMP),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** De unde știm minutele, scris mic sub text. */
export function Source({ stats }: { stats: WrappedStats }) {
  const text = stats.simulated
    ? "Date de locație simulate"
    : stats.coveragePct < 90
      ? `Din locația ta, pe baza a ${stats.coveragePct}% din timp`
      : "Din locația ta";
  return (
    <Note delay={44} size={36} style={{ marginTop: 26, opacity: 0.75 }}>
      {text}
    </Note>
  );
}

/** Poza sau clipul din jumătatea de jos, topit în fundal la margini, ca textul să rămână deasupra. */
export function MediaFade({ item }: { item?: MediaItem }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  if (!item) return null;
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.08]);
  const mask = "linear-gradient(to bottom, transparent 0%, #000 26%, #000 80%, transparent 100%)";
  const cover = { width: "100%", height: "100%", objectFit: "cover" } as const;
  return (
    <div style={{ position: "absolute", inset: "640px 0 0", overflow: "hidden", maskImage: mask, WebkitMaskImage: mask }}>
      <div style={{ width: "100%", height: "100%", transform: `scale(${zoom})` }}>
        {item.kind === "video" ? (
          <OffthreadVideo src={item.src} startFrom={Math.round((item.startSec ?? 0) * fps)} muted style={cover} />
        ) : (
          <Photo src={item.src} width={1080} style={cover} />
        )}
      </div>
    </div>
  );
}
