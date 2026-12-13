// Face din Wrapped un fișier MP4, direct în browser: nimic nu pleacă pe vreun server.
import type { WrappedData } from "@/types/wrapped";
import { ExportMusic } from "@/remotion/components/Music";
import { ExportClip } from "@/remotion/components/Slide";
import { FPS, getDuration, HEIGHT, WIDTH, Wrapped } from "@/remotion/Wrapped";

/** `onProgress` primește partea gata, de la 0 la 1. Aruncă dacă browserul nu poate face video-ul. */
export async function exportVideo(data: WrappedData, onProgress: (done: number) => void): Promise<Blob> {
  // Încărcat doar la cerere, ca pagina să pornească la fel de repede.
  const [{ renderMediaOnWeb }, { Audio, Video }] = await Promise.all([
    import("@remotion/web-renderer"),
    import("@remotion/media"),
  ]);
  const renderClip = (src: string, start: number) => (
    <Video src={src} trimBefore={start} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
  );
  const WrappedForExport = (props: WrappedData) => (
    <ExportMusic value={(src, volume) => <Audio src={src} volume={volume} />}>
      <ExportClip value={renderClip}>
        <Wrapped {...props} />
      </ExportClip>
    </ExportMusic>
  );
  const { getBlob } = await renderMediaOnWeb({
    composition: {
      id: "Wrapped",
      component: WrappedForExport,
      defaultProps: data,
      durationInFrames: getDuration(data),
      fps: FPS,
      width: WIDTH,
      height: HEIGHT,
    },
    inputProps: data,
    container: "mp4",
    videoCodec: "h264",
    pageResponsiveness: "low", // pagina e oprită oricum; așa merge mai repede
    onProgress: ({ progress }) => onProgress(progress),
  });
  return getBlob();
}

/** Salvează fișierul în Descărcări. */
export function download(file: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
