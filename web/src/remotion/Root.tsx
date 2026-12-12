// Proprietar: P3. Înregistrează compoziția pentru Remotion Studio și pentru randarea MP4.
import { Composition } from "remotion";
import { mockWrapped } from "@/mocks/wrapped.mock";
import { FPS, getDuration, HEIGHT, WIDTH, Wrapped } from "./Wrapped";

export function Root() {
  return (
    <Composition
      id="Wrapped"
      component={Wrapped}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={getDuration(mockWrapped)}
      defaultProps={mockWrapped}
    />
  );
}
