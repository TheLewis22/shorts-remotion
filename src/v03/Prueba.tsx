// Fotograma de prueba del estilo nuevo (v03).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Cam, Chip, Cloud, Coffee, FLOOR, Ground, Heart, HugCoin, INK, LOOKS, Person, PriceTag, Skyline, SkyBG, Sparkles, Sun, Title, Vignette } from "./kit";

export const Prueba: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam f={f} a={0} b={240} z0={1} z1={1.05}>
        <SkyBG top="#FFB8A8" bottom="#FFE7C2">
          <Sun x={1500} y={300} r={90} />
          <Cloud x={200 - f * 0.2} y={120} s={1.1} />
          <Cloud x={1100 - f * 0.12} y={60} s={0.8} o={0.8} />
          <div style={{ transform: `translateX(${-f * 0.15}px)` }}>
            <Skyline y={FLOOR - 120} color="#E9A3A8" seed={2} scale={0.9} />
          </div>
          <div style={{ transform: `translateX(${-f * 0.3}px)` }}>
            <Skyline y={FLOOR - 40} color="#C9808F" seed={5} windows="#FFE3B0" />
          </div>
          <Ground top="#F4C9A3" bottom="#E2A77E" />
          {/* mostrador */}
          <div style={{ position: "absolute", left: 980, top: FLOOR - 250, width: 620, height: 250, background: "linear-gradient(180deg,#8B5A3C,#6E4229)", border: `6px solid ${INK}`, borderRadius: "18px 18px 0 0" }} />
          <div style={{ position: "absolute", left: 960, top: FLOOR - 270, width: 660, height: 34, background: "#B07750", border: `6px solid ${INK}`, borderRadius: 14 }} />
          <Person x={1290} ground={FLOOR - 120} h={560} look={LOOKS.cajero} f={f} expr="happy" pose="open" seed={2} />
          <div style={{ position: "absolute", left: 960, top: FLOOR - 236, width: 660, height: 236, background: "linear-gradient(180deg,#8B5A3C,#6E4229)", border: `6px solid ${INK}`, borderTop: "none" }} />
          <Person x={640} h={560} look={LOOKS.tu} f={f} expr="shy" pose="hold" seed={1}>
            <g transform="translate(-30 -70) scale(0.5)" />
          </Person>
          <Coffee x={760} y={FLOOR - 250} s={0.8} f={f} />
          <PriceTag f={f} start={10} x={1640} y={300} text="CAFÉ: 1 abrazo" size={52} />
          <HugCoin x={420} y={300 + Math.sin(f / 20) * 10} s={1.1} rot={f / 2} />
          <Heart x={1700} y={560 + Math.sin(f / 18) * 12} s={1} />
          <Sparkles f={f} color="#FFF4D6" />
        </SkyBG>
      </Cam>
      <Chip text="DÍA 1" f={f} />
      <Title f={f} start={20} text="1 CAFÉ = 1 ABRAZO" x={960} y={140} size={96} rot={-3} />
      <Vignette />
    </AbsoluteFill>
  );
};
