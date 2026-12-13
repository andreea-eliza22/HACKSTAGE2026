// Piesele din care e făcut fiecare slide. Fundalul din puncte stă în Wrapped.tsx, pe tot video-ul.
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, useCurrentFrame, useVideoConfig } from "remotion";
import type { MediaItem, WrappedStats } from "@/types/wrapped";
import { body } from "../fonts";
import { contain, useRatios } from "../layout";
import { INK, SAFE_BOTTOM } from "../theme";
import { Photo } from "./Photo";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Un slide, cu textul centrat. Luminile dintre slide-uri îi ascund începutul și sfârșitul. `align` spune unde stă textul pe înălțime. */
export function Slide({ align = "center", behind, children }: {
  align?: "top" | "center";
  /** Ce stă în spatele textului: poze, video, simboluri. */
  behind?: ReactNode;
  children: ReactNode;
}) {
  return (
    <AbsoluteFill>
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
    <Note delay={44} size={36} color="rgb(255 255 255 / 0.75)" style={{ marginTop: 26 }}>
      {text}
    </Note>
  );
}

const FULL = { width: "100%", height: "100%", objectFit: "cover" } as const;
const PHOTO_AREA = { left: 76, top: 1000, width: 928, height: 680 };

/** Ce stă sub text: poza întreagă sau clipul, topit în fundal la margini. */
export function Media({ item }: { item?: MediaItem }) {
  if (!item) return null;
  return item.kind === "video" ? <Clip item={item} /> : <FramedPhoto src={item.src} />;
}

function FramedPhoto({ src }: { src: string }) {
  const frame = useCurrentFrame();
  const [ratio] = useRatios([src]);
  return (
    <div
      style={{
        position: "absolute",
        ...contain(ratio, PHOTO_AREA),
        overflow: "hidden",
        borderRadius: 36,
        transform: `scale(${interpolate(frame, [0, 20], [0.92, 1], CLAMP)})`,
      }}
    >
      <Photo src={src} width={1080} style={FULL} />
    </div>
  );
}

/** Cu ce se redau clipurile la descărcare, unde OffthreadVideo nu merge. Vezi lib/exportVideo.tsx. */
export const ExportClip = createContext<((src: string, start: number) => ReactNode) | null>(null);

function Clip({ item }: { item: MediaItem }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const renderForExport = useContext(ExportClip);
  const start = Math.round((item.startSec ?? 0) * fps);
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.08]);
  const mask = "linear-gradient(to bottom, transparent 0%, #000 26%, #000 80%, transparent 100%)";
  return (
    <div style={{ position: "absolute", inset: "640px 0 0", overflow: "hidden", maskImage: mask, WebkitMaskImage: mask }}>
      <div style={{ width: "100%", height: "100%", transform: `scale(${zoom})` }}>
        {renderForExport?.(item.src, start) ?? (
          <OffthreadVideo src={item.src} startFrom={start} muted style={FULL} />
        )}
      </div>
    </div>
  );
}
