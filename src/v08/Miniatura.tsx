// Miniatura video 08: Tomás de 1 cm delante del gato gigante. Texto: "¡CORRE!" (no repite el título).
import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT, INK, Person } from "../v03/kit";
import { Cat, Grade } from "../v05/kit05";
import { Macro, Ruler } from "./kit08";

export const MiniaturaTiny: React.FC = () => {
  const f = 40;
  return (
    <AbsoluteFill>
      <Macro f={f} top="#CFE3F2" mid="#EAF2F8" floor={["#D8DDE6", "#9AA3B5"]} horizon={640} grain="tile" bokeh={["#FFFFFF", "#BFE3FF", "#FFE9B8"]}>
        <Cat x={1330} y={1640} s={4.4} f={f} expr="annoyed" ears={-14} lookX={-0.8} lookY={0.5} />
        <div style={{ position: "absolute", left: 120, top: 560, width: 560, height: 560, background: "radial-gradient(circle, rgba(255,230,120,0.55), transparent 65%)" }} />
        <Person x={400} ground={960} h={260} look={{ skin: "#F5C6A0", hair: "#3A2418", shirt: "#6FA8DC", pants: "#34406B", style: "short" }} f={f} expr="shock" pose="open" seed={4} />
        <Ruler f={200} at={0} x={560} y={940} />
        <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
          <circle cx={400} cy={830} r={190} stroke="#FFD166" strokeWidth={14} fill="none" />
        </svg>
      </Macro>
      <div style={{ position: "absolute", left: 90, top: 70, transform: "rotate(-5deg)", fontFamily: FONT, fontSize: 230, color: "#FF5C5C", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", lineHeight: 1 }}>¡CORRE!</div>
      <Grade f={f} vignette={0.45} grain={0.03} />
    </AbsoluteFill>
  );
};
