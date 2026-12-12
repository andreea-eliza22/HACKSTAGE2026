// O poză din arhivă, cerută micșorată: originalele au până la 2 MB și se încarcă greu la festival.
// Unde nu există micșorarea (Remotion Studio, poze din telefon), se folosește originalul.
import { useState, type CSSProperties } from "react";
import { Img } from "remotion";

export function small(src: string, width: 640 | 1080) {
  return src.startsWith("https://") ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75` : src;
}

type Props = { src: string; width?: 640 | 1080; style?: CSSProperties };

export function Photo({ src, width = 640, style }: Props) {
  const [failed, setFailed] = useState(false);
  const url = failed ? src : small(src, width);
  return <Img src={url} onError={url === src ? undefined : () => setFailed(true)} style={style} />;
}
