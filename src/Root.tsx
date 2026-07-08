import { Composition } from "remotion";
import { Showreel } from "./Showreel";
import { SCENES, INTRO_FRAMES, OUTRO_FRAMES, FPS } from "./data/scenes";

const totalDuration = INTRO_FRAMES + SCENES.reduce((sum, s) => sum + s.durationInFrames, 0) + OUTRO_FRAMES;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Showreel"
        component={Showreel}
        durationInFrames={totalDuration}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
