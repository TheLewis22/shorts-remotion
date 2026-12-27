// Prueba del estilo v05 (gato): 2 escenas de 5 s para aprobar la calidad visual.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Cam, Speech, ease } from "../v03/kit";
import { Bed, Cat, ClockCard, Depth, Dust, FLOOR5, Grade, LightShafts, Plant, Room, Vacuum, Window } from "./kit05";

const Manana: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam f={f} a={0} b={300} z0={1.04} z1={1.12} x0={0} x1={-40}>
        <Room>
          <Depth blur={2.5}>
            <Window x={1180} y={150} w={430} h={440} f={f} />
            <Plant x={1720} y={FLOOR5 + 6} s={1.05} f={f} />
            <Bed x={-160} w={1100} />
          </Depth>
          <LightShafts f={f} from={[[1180, 160], [1610, 160]]} to={[[520, 1080], [1180, 1080]]} o={0.75} />
          <div style={{ position: "absolute", left: 600, top: 860, width: 620, height: 200, background: "radial-gradient(ellipse, rgba(255,226,160,0.55), transparent 70%)", mixBlendMode: "screen", filter: "blur(6px)" }} />
          <Dust f={f} x={520} y={150} w={1100} h={900} n={55} />
          <Cat x={880} y={1010} s={1.25} f={f} expr={f < 120 ? "shock" : "neutral"} lookX={f < 120 ? 0 : 1} lookY={-0.3} />
        </Room>
      </Cam>
      <Speech f={f} start={40} end={150} x={1220} y={420} text="¿QUÉ PASÓ?" size={64} tail="left" />
      <Speech f={f} start={150} x={1220} y={420} text="MIAU" size={80} tail="left" />
      <ClockCard f={f} start={6} time="7:00" label="Todo es gigante" />
      <Grade f={f} />
    </AbsoluteFill>
  );
};

const Monstruo: React.FC = () => {
  const f = useCurrentFrame();
  const vx = ease(f, 0, 260, 2300, 1350);
  return (
    <AbsoluteFill>
      <Cam f={f} a={0} b={300} z0={1.02} z1={1.1} y0={0} y1={-20}>
        <Room wallTop="#6E5A7E" wallBottom="#4A3B5C" floorTop="#6A4A3A" floorBottom="#3A261C">
          <Depth blur={3}>
            <Window x={240} y={150} w={380} h={420} f={f} sky={["#5B7BC0", "#9AA8D6", "#C9A6C8"]} sun={[0.2, 0.3]} />
            <Plant x={860} y={FLOOR5 + 6} s={0.9} f={f} />
          </Depth>
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${(vx / 1920) * 100}% 95%, rgba(255,40,40,0.45), transparent 45%)`, mixBlendMode: "screen" }} />
          <Cat x={620} y={1010} s={1.2} f={f} expr="shock" puff={ease(f, 40, 70, 0, 1)} lookX={1} ears={10} seed={3} />
          <Vacuum x={vx} y={1030} s={1.25} f={f} />
        </Room>
      </Cam>
      <ClockCard f={f} start={6} time="14:00" label="El monstruo" />
      <Grade f={f} warm="rgba(255,60,60,0.12)" cool="rgba(20,10,60,0.35)" vignette={0.65} />
    </AbsoluteFill>
  );
};

export const Prueba05: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={300}>
      <Manana />
    </Sequence>
    <Sequence from={300} durationInFrames={300}>
      <Monstruo />
    </Sequence>
  </AbsoluteFill>
);
