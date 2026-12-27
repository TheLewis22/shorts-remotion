// Miniatura del video 03: cajero con brazos abiertos + cliente tímido que se echa para atrás.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Coffee, FONT, HugCoin, INK, LOOKS, Person } from "./kit";

export const MiniaturaAbrazos: React.FC = () => {
  const ground = 1120;
  return (
    <AbsoluteFill style={{ background: "#FF8FA3", overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 18 }).map((_, i) => {
          const a = (i / 18) * Math.PI * 2, b = a + Math.PI / 18;
          const cx = 700, cy = 420, R = 2600;
          return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a) * R},${cy + Math.sin(a) * R} ${cx + Math.cos(b) * R},${cy + Math.sin(b) * R}`} fill="#FFB0BE" />;
        })}
      </svg>
      {/* cajero detrás del mostrador */}
      <Person x={700} ground={ground - 90} h={860} look={LOOKS.cajero} f={0} expr="happy" pose="open" />
      <div style={{ position: "absolute", left: 340, top: 770, width: 760, height: 40, background: "#B07750", border: `8px solid ${INK}`, borderRadius: 16 }} />
      <div style={{ position: "absolute", left: 360, top: 806, width: 720, height: 300, background: "linear-gradient(180deg,#8B5A3C,#6E4229)", border: `8px solid ${INK}`, borderTop: "none" }} />
      {/* precio: café = moneda de abrazo */}
      <div style={{ position: "absolute", left: 460, top: 840, display: "flex", alignItems: "center", gap: 20, background: "#FFF6D8", border: `7px solid ${INK}`, borderRadius: 24, padding: "6px 30px", fontFamily: FONT, fontSize: 90, color: INK }}>
        <div style={{ position: "relative", width: 110, height: 130 }}><Coffee x={55} y={130} s={0.85} f={0} /></div>= <div style={{ position: "relative", width: 110, height: 110 }}><HugCoin x={55} y={55} s={1.1} /></div>
      </div>
      {/* cliente tímido, echándose para atrás */}
      <Person x={230} ground={ground} h={780} look={LOOKS.timido} f={0} expr="shock" pose="shy" lean={-12} />
      {/* texto */}
      <div style={{ position: "absolute", right: 40, top: 120, textAlign: "right", fontFamily: FONT, lineHeight: 0.92 }}>
        {["NO ME", "TOQUES"].map((t) => (
          <div key={t} style={{ fontSize: 205, color: "#fff", WebkitTextStroke: `18px ${INK}`, paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(43,34,56,0.35)" }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
