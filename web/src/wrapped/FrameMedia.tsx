"use client";

import React, { useState } from "react";

type FramedMediaProps = {
  src: string;
  alt?: string;
  focal?: { x: number; y: number }; // 0..1, opțional (de la OpenCV / Azure)
  tint?: "green" | "pink" | "none";
  className?: string;
};

export function FramedMedia({
  src,
  alt = "",
  focal,
  tint = "none",
  className = "",
}: FramedMediaProps) {
  const [ratio, setRatio] = useState<number | null>(null);

  const isLandscape = ratio !== null && ratio >= 1.1;
  const posX = focal ? `${Math.round(focal.x * 100)}%` : "50%";
  const posY = focal ? `${Math.round(focal.y * 100)}%` : "33%";

  const tintOverlay =
    tint === "green"
      ? "bg-[#00FF00]/15 mix-blend-color"
      : tint === "pink"
      ? "bg-[#FFA0D1]/20 mix-blend-color"
      : "";

  return (
    <div
      className={`relative aspect-[9/16] w-full overflow-hidden bg-[#050505] ${className}`}
    >
      {/* Fundal blurat pentru pozele landscape / panoramice */}
      {isLandscape && (
        <img
          src={src}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full scale-115 object-cover blur-[40px] brightness-55"
        />
      )}

      {/* Poza principală */}
      <img
        src={src}
        alt={alt}
        onLoad={(e) => {
          const img = e.currentTarget;
          if (img.naturalWidth && img.naturalHeight) {
            setRatio(img.naturalWidth / img.naturalHeight);
          }
        }}
        style={!isLandscape ? { objectPosition: `${posX} ${posY}` } : undefined}
        className={`relative z-10 h-full w-full ${
          isLandscape ? "object-contain" : "object-cover"
        }`}
      />

      {/* Tentă de culoare (verde pentru scenă, roz pentru prieteni) */}
      {tint !== "none" && (
        <div className={`pointer-events-none absolute inset-0 z-20 ${tintOverlay}`} />
      )}
    </div>
  );
}
