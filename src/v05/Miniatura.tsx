// Miniatura del video 05: tú (el gato) erizado frente a la aspiradora-monstruo.
import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT, INK } from "../v03/kit";
import { Cat, Grade, Room, Vacuum } from "./kit05";

export const MiniaturaGato: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <Room wallTop="#7A4FB0" wallBottom="#3E2766" floorTop="#6A4A3A" floorBottom="#2A1A14">
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: 0.35 }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2, b = a + Math.PI / 16, cx = 640, cy = 560, R = 2600;
          return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a) * R},${cy + Math.sin(a) * R} ${cx + Math.cos(b) * R},${cy + Math.sin(b) * R}`} fill="#C9A0FF" />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 82% 92%, rgba(255,40,40,0.7), transparent 50%)", mixBlendMode: "screen" }} />
      <Cat x={500} y={1110} s={2.1} f={40} expr="shock" puff={1} lookX={1} ears={14} />
      <Vacuum x={1500} y={1040} s={1.55} f={0} />
    </Room>
    <div style={{ position: "absolute", right: 40, top: 90, textAlign: "right", fontFamily: FONT, lineHeight: 0.95 }}>
      <div style={{ fontSize: 215, color: "#fff", WebkitTextStroke: `22px ${INK}`, paintOrder: "stroke fill", textShadow: "0 16px 0 rgba(0,0,0,0.4)", transform: "rotate(-4deg)" }}>¿MIAU?!</div>
    </div>
    <Grade f={0} warm="rgba(255,60,60,0.10)" cool="rgba(20,10,60,0.25)" vignette={0.5} grain={0.04} />
  </AbsoluteFill>
);
