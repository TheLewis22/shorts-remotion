// Miniatura video 07: "¿MIJITO?" — tú con voz de abuela, tu perro con tu voz.
import React from "react";
import { AbsoluteFill } from "remotion";
import { LOOKS, Person } from "../v03/kit";
import { Depth, Grade, Room, Window } from "../v05/kit05";
import { Dog, VoiceBubble } from "./kit07";

export const MiniaturaVoz: React.FC = () => {
  const f = 40;
  return (
    <AbsoluteFill>
      <Depth blur={6}>
        <Room>
          <Window x={1250} y={120} w={460} h={420} f={f} />
        </Room>
      </Depth>
      <div style={{ position: "absolute", left: 200, top: 120, width: 1100, height: 900, background: "radial-gradient(circle, rgba(255,140,190,0.6), transparent 65%)" }} />
      <Person x={430} ground={1230} h={1000} look={LOOKS.tu} f={f} expr="shock" pose="cry" seed={1} />
      <Dog x={1520} y={1060} s={1.25} f={8} bark />
      <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0" }}>
        <VoiceBubble f={200} start={0} x={470} y={330} kind="abuela" tail="left" size={150} text="¿MIJITO?" rot={-3} />
        <VoiceBubble f={200} start={0} x={1500} y={700} kind="tu" tail="right" size={80} />
      </div>
      <Grade f={f} vignette={0.5} grain={0.04} />
    </AbsoluteFill>
  );
};
