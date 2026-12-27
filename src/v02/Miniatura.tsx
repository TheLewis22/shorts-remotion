// Miniatura del video 02: personaje muy arriba a mitad de salto + "NO SALTES".
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, Char, FONT } from "../parts";

export const MiniaturaGravedad: React.FC = () => {
  const ground = 1080;
  return (
    <AbsoluteFill style={{ background: "#FF8A3D", overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const b = a + Math.PI / 16;
          const cx = 560, cy = 360, R = 2400;
          return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a) * R},${cy + Math.sin(a) * R} ${cx + Math.cos(b) * R},${cy + Math.sin(b) * R}`} fill="#FFA764" />;
        })}
      </svg>
      {/* edificios pequeños abajo */}
      {[[0, 170, 150], [190, 140, 200], [360, 180, 130], [570, 150, 210], [760, 170, 160], [960, 140, 190], [1130, 170, 140]].map(([x, w, h], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: ground - h, width: w, height: h, background: "#5E6E8C", border: `6px solid ${C.ink}`, borderBottom: "none" }}>
          {[0, 1].map((r) => (
            <div key={r} style={{ position: "absolute", left: 22, right: 22, top: 26 + r * 56, height: 26, background: "#FFE08A", opacity: 0.85 }} />
          ))}
        </div>
      ))}
      {/* línea punteada desde el suelo */}
      <div style={{ position: "absolute", left: 536, top: 630, height: 290, width: 0, borderLeft: `12px dashed ${C.ink}` }} />
      <div style={{ position: "absolute", left: 590, top: 700, background: C.yellow, border: `10px solid ${C.ink}`, borderRadius: 26, padding: "4px 34px", fontFamily: FONT, fontSize: 110, color: C.ink, transform: "rotate(-5deg)" }}>12 m</div>
      {/* personaje arriba, en pánico */}
      <Char x={540} ground={640} h={560} cap expr="panic" armUp transform="rotate(-10deg)" />
      {/* reloj */}
      <div style={{ position: "absolute", left: 40, top: 40, background: "#1E1E28", border: "10px solid #000", borderRadius: 26, padding: "6px 30px", fontFamily: '"Consolas","Courier New",monospace', fontWeight: 700, fontSize: 96, color: "#FF4D4D" }}>12:00</div>
      {/* texto */}
      <div style={{ position: "absolute", right: 60, top: 170, textAlign: "right", fontFamily: FONT, lineHeight: 0.95 }}>
        {["NO", "SALTES"].map((t) => (
          <div key={t} style={{ fontSize: 270, color: "#fff", WebkitTextStroke: `18px ${C.ink}`, paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(0,0,0,0.35)" }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
