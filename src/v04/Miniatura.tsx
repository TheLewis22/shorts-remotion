// Miniatura del video 04: Garabato saliendo del cuaderno + tú asustado con el lápiz.
import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT, INK, LOOKS, Person } from "../v03/kit";
import { Garabato, Notebook, Pencil } from "./Dibujos";

export const MiniaturaDibujos: React.FC = () => {
  const ground = 1040;
  return (
    <AbsoluteFill style={{ background: "#FFD84D", overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 18 }).map((_, i) => {
          const a = (i / 18) * Math.PI * 2, b = a + Math.PI / 18;
          const cx = 760, cy = 560, R = 2600;
          return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a) * R},${cy + Math.sin(a) * R} ${cx + Math.cos(b) * R},${cy + Math.sin(b) * R}`} fill="#FFE68A" />;
        })}
      </svg>
      <Notebook x={760} y={900} s={1.25} glow={1} />
      <Garabato x={800} ground={830} f={0} s={2.3} />
      <Person x={230} ground={ground} h={820} look={LOOKS.tu} f={0} expr="shock" pose="wave" lean={-8} />
      <div style={{ position: "absolute", left: 0, top: 0 }}><Pencil x={385} y={540} rot={-12} s={1.1} /></div>
      <div style={{ position: "absolute", left: 1160, top: 920, width: 220, height: 110, transform: "rotate(-14deg)", borderRadius: 20, background: "linear-gradient(90deg,#FF8FA3 50%,#4C8DFF 50%)", border: `7px solid ${INK}` }} />
      <div style={{ position: "absolute", right: 50, top: 150, textAlign: "right", fontFamily: FONT, lineHeight: 0.92 }}>
        {["SALIÓ", "MAL"].map((t) => (
          <div key={t} style={{ fontSize: 230, color: "#fff", WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(43,34,56,0.35)" }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
