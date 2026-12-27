// Miniatura del video 06: tú (pixel) asustado con 1 vida frente a la paloma enemiga gigante.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CRT, HEART, Hero, PAL_HEART, Pigeon, PText, Sprite } from "./kit06";

export const MiniaturaJuego: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0A26", overflow: "hidden" }}>
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2, b = a + Math.PI / 16, cx = 1300, cy = 700, R = 2600;
        return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a) * R},${cy + Math.sin(a) * R} ${cx + Math.cos(b) * R},${cy + Math.sin(b) * R}`} fill="#2A1450" />;
      })}
    </svg>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 70% 75%, rgba(255,30,60,0.55), transparent 55%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 940, bottom: 0, background: "#C8643A", backgroundImage: "linear-gradient(#5A2A18 0 8px, transparent 8px), linear-gradient(90deg,#5A2A18 0 8px, transparent 8px)", backgroundSize: "96px 48px", boxShadow: "0 -16px 0 #6BD06B" }} />
    <Pigeon x={1400} y={950} px={36} f={0} evil still />
    <Hero x={480} y={950} px={22} f={1} pose="up" />
    <Sprite rows={HEART} pal={PAL_HEART} px={16} x={480} y={390} glow="#FF3D5E" />
    <div style={{ position: "absolute", left: 0, right: 0, top: 50, transform: "rotate(-2deg)" }}>
      <PText text="GAME OVER" x={960} y={0} px={30} color="#FF3D5E" shadow="#1E1630" align="center" glow="#FF3D5E" />
    </div>
    <CRT f={0} strength={0.6} />
  </AbsoluteFill>
);
