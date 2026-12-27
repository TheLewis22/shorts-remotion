// Miniatura del video 01: personaje atorado en la puerta + "YA NO CABES".
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, Char, FONT, GROUND } from "./parts";

export const Thumbnail: React.FC = () => {
  const doorX = 250;
  const doorH = 820;
  const doorW = doorH * 0.45;
  return (
    <AbsoluteFill style={{ background: "#2EA8FF", overflow: "hidden" }}>
      {/* rayos de fondo para dar energía */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const b = a + Math.PI / 16;
          const cx = 430, cy = 420, R = 2400;
          return (
            <polygon
              key={i}
              points={`${cx},${cy} ${cx + Math.cos(a) * R},${cy + Math.sin(a) * R} ${cx + Math.cos(b) * R},${cy + Math.sin(b) * R}`}
              fill="#5BBEFF"
            />
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: GROUND + 60, bottom: 0, background: "#C98B5A" }} />
      {/* puerta abierta */}
      <div style={{ position: "absolute", left: doorX, top: GROUND + 60 - doorH, width: doorW, height: doorH, background: "#3A2A20", border: `14px solid ${C.ink}`, borderBottom: "none" }} />
      {/* personaje, más alto que la puerta, inclinado contra el marco */}
      <Char x={doorX + doorW / 2 + 20} ground={GROUND + 60} h={900} expr="panic" transform="rotate(-7deg)" />
      {/* marco superior por encima de la cabeza */}
      <div style={{ position: "absolute", left: doorX - 30, top: GROUND + 60 - doorH - 20, width: doorW + 60, height: 46, background: "#6B4428", border: `8px solid ${C.ink}` }} />
      {/* estrellas del golpe */}
      {[[-40, -120], [doorW - 20, -150], [doorW / 2 - 30, -200]].map(([dx, dy], i) => (
        <div key={i} style={{ position: "absolute", left: doorX + dx, top: GROUND + 60 - doorH + dy, fontSize: 110, color: C.yellow, WebkitTextStroke: `6px ${C.ink}`, fontFamily: FONT }}>★</div>
      ))}
      {/* regla con flecha */}
      <div style={{ position: "absolute", left: 760, top: 210, width: 70, height: 720, background: C.yellow, border: `8px solid ${C.ink}`, borderRadius: 10 }} />
      <div style={{ position: "absolute", left: 700, top: 120, fontFamily: FONT, fontSize: 150, color: "#E0392B", WebkitTextStroke: `8px ${C.ink}` }}>▲</div>
      {/* texto */}
      <div style={{ position: "absolute", right: 70, top: 150, textAlign: "right", fontFamily: FONT, lineHeight: 0.95 }}>
        {["YA NO", "CABES"].map((t) => (
          <div key={t} style={{ fontSize: 250, color: "#fff", WebkitTextStroke: `16px ${C.ink}`, paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(0,0,0,0.35)" }}>
            {t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", right: 90, top: 700, background: C.yellow, border: `10px solid ${C.ink}`, borderRadius: 30, padding: "10px 40px", fontFamily: FONT, fontSize: 110, color: C.ink, transform: "rotate(-4deg)" }}>
        2,10 m 😱
      </div>
    </AbsoluteFill>
  );
};
