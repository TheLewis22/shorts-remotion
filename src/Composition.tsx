import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Captions, fade } from "./parts";
import { SCENES, SFX } from "./scenes";
import { FPS, LINES, TOTAL_FRAMES, VOICE } from "./timeline";

const ORDER = ["hook", "rule", "day1", "door", "year", "secrets", "tall", "lie", "final", "close"];
const SCENE_START: Record<string, number> = {};
ORDER.forEach((s, i) => {
  const first = LINES.find((l) => l.scene === s)!;
  SCENE_START[s] = i === 0 ? 0 : first.from - 12;
});

export const MyComposition = () => (
  <Composition
    id="Mentiras"
    component={Video}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1920}
    height={1080}
  />
);

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  let scene = ORDER[0];
  for (const s of ORDER) if (f >= SCENE_START[s]) scene = s;
  const Scene = SCENES[scene];
  const sinceCut = f - SCENE_START[scene];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: scene === "hook" ? 1 : fade(sinceCut, 0, 6) }}>
        <Scene f={f} />
      </AbsoluteFill>
      <Captions f={f} />
      {LINES.map((l) => (
        <Sequence key={l.id} from={l.from} durationInFrames={l.dur + 6} layout="none">
          <Audio src={staticFile(`audio/${VOICE}/${l.id}.mp3`)} />
        </Sequence>
      ))}
      {SFX.map(([fr, file], i) => (
        <Sequence key={i} from={fr} durationInFrames={15} layout="none">
          <Audio src={staticFile(`audio/${file}`)} volume={0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
