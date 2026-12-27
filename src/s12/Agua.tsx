// Short 12 (vertical), Fórmula 2.1: ¿Y si dejaras de beber agua para siempre?
// Lugares: cocina a las 8:02, "Ciudad Cuerpo" (depósito, tuberías, cerebro, corazón-bomba, riñones-depuradora),
// primerísimos planos (vaso, boca de lija), tarjeta de la regla de los 3, Austria 1979 en sepia (celda) y cierre.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FONT, FPS, INK, Look, Person, pop } from "../v03/kit";
import { Banner, CommentChip, Hud, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { BrainHQ, Calendar, Film, Frame, Shots, Sparkles, Stamp, Txt } from "../s11/Sueno";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const { L, at } = timing(LINES);
const RED = "#FF4A4A", YEL = "#FFD23F", GRN = "#7CFF8A", SEPIA = "#F2E3C2", CYAN = "#7FDBFF", BLUE = "#2E8BFF", PEE = ["#FFF7B0", "#FFE45C", "#F5C02A", "#D98A12", "#9C5A10"];
const SEP = "sepia(0.85) contrast(1.08)";
const HERO: Look = { skin: "#F2C9A8", hair: "#2B1D14", shirt: "#2FB8A0", pants: "#3A4766", style: "short" };
const ANDREAS: Look = { skin: "#F2C29B", hair: "#6A4A2A", shirt: "#C9C2A8", pants: "#4A4A5A", style: "short" };
const COP: Look = { skin: "#E8B48E", hair: "#2A2A2A", shirt: "#3D5A80", pants: "#26324A", style: "short" };
const CREW: Look = { skin: "#C98C63", hair: "#1A1210", shirt: "#FF8A1E", pants: "#2E3A55", style: "short" };
const CREW2: Look = { ...CREW, skin: "#F1C7A6", style: "bun" };

// ======================= piezas =======================
/** Vaso de agua (k = lo lleno que está 0..1). */
const Glass: React.FC<{ x: number; y: number; k: number; s?: number; f?: number }> = ({ x, y, k, s = 1, f = 0 }) => (
  <svg viewBox="0 0 200 280" style={{ position: "absolute", left: x - 100 * s, top: y - 140 * s, width: 200 * s, height: 280 * s, overflow: "visible" }}>
    <defs><clipPath id={`gl${x}${y}`}><path d="M20 10 L180 10 L160 270 L40 270Z" /></clipPath></defs>
    <path d="M20 10 L180 10 L160 270 L40 270Z" fill="#DFF4FF55" />
    <g clipPath={`url(#gl${x}${y})`}>
      <rect x={0} y={270 - 255 * k} width={200} height={300} fill="#4FB6FF" opacity={0.85} />
      <path d={`M0 ${270 - 255 * k} Q50 ${262 - 255 * k + Math.sin(f / 6) * 6} 100 ${270 - 255 * k} T200 ${270 - 255 * k} V0 H0Z`} fill="#DFF4FF33" />
    </g>
    <path d="M20 10 L180 10 L160 270 L40 270Z" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M45 30 L60 240" stroke="#fff" strokeWidth={10} opacity={0.6} strokeLinecap="round" />
  </svg>
);
/** Gota de agua. */
const Drop: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#4FB6FF" }) => (
  <svg viewBox="0 0 60 80" style={{ position: "absolute", left: x - 30 * s, top: y - 40 * s, width: 60 * s, height: 80 * s }}>
    <path d="M30 4 C30 4 54 38 54 52 A24 24 0 0 1 6 52 C6 38 30 4 30 4Z" fill={c} stroke={INK} strokeWidth={5} />
    <ellipse cx={22} cy={50} rx={6} ry={10} fill="#fff" opacity={0.7} />
  </svg>
);
/** Cocina por la mañana. */
const Kitchen: React.FC<{ f: number; clock?: string; clockC?: string; children?: React.ReactNode; front?: React.ReactNode; dim?: number }> = ({ f, clock = "8:02", clockC = RED, children, front, dim = 0 }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg,#00000012 0 4px,transparent 4px 120px),repeating-linear-gradient(90deg,#00000012 0 4px,transparent 4px 120px),linear-gradient(180deg,#CDEBF0,#A9D7E0)" }} />
    {/* ventana con sol */}
    <div style={{ position: "absolute", left: 560, top: 330, width: 440, height: 440, background: "linear-gradient(180deg,#8FD3FF,#FFE9B0)", border: "22px solid #FFFFFF", borderRadius: 12, overflow: "hidden", boxShadow: "0 20px 40px #0003" }}>
      <div style={{ position: "absolute", left: 230, top: 60, width: 130, height: 130, borderRadius: "50%", background: "radial-gradient(circle,#FFF6B0,#FFC94A)", boxShadow: "0 0 80px #FFD86A" }} />
      {[[-20, 300, 260], [180, 330, 200]].map(([x, y, w], i) => <div key={i} style={{ position: "absolute", left: x + Math.sin(f / 90 + i) * 20, top: y, width: w, height: 80, borderRadius: 40, background: "#fff", opacity: 0.9 }} />)}
      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 16, background: "#fff" }} />
    </div>
    {/* reloj de pared digital */}
    <div style={{ position: "absolute", left: 120, top: 380, padding: "10px 26px", background: "#120A10", border: `8px solid ${INK}`, borderRadius: 18, fontFamily: "Consolas, monospace", fontWeight: 900, fontSize: 96, color: clockC, textShadow: `0 0 18px ${clockC}` }}>{clock}</div>
    {/* nevera */}
    <div style={{ position: "absolute", left: -40, top: 640, width: 300, height: 900, background: "linear-gradient(90deg,#F4F7FA,#D5DEE6)", border: `8px solid ${INK}`, borderRadius: 30 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 8, background: INK }} />
      <div style={{ position: "absolute", right: 30, top: 120, width: 22, height: 130, borderRadius: 11, background: "#9AA8B4", border: `5px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 80, top: 420, fontSize: 70, transform: "rotate(-8deg)" }}>🧲</div>
    </div>
    {children}
    {/* encimera */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1360, height: 60, background: "#E8D2B0", borderTop: `8px solid ${INK}`, borderBottom: `8px solid ${INK}` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, bottom: 0, background: "repeating-linear-gradient(90deg,#3F8C8A 0 250px,#357A78 250px 258px)" }} />
    {/* grifo */}
    <svg viewBox="0 0 200 200" style={{ position: "absolute", left: 830, top: 1190, width: 200, height: 200 }}>
      <path d="M40 200 L40 80 Q40 30 100 30 L150 30 L150 70" fill="none" stroke="#B8C4CC" strokeWidth={26} strokeLinecap="round" />
      <path d="M40 200 L40 80 Q40 30 100 30 L150 30 L150 70" fill="none" stroke={INK} strokeWidth={6} opacity={0.5} />
    </svg>
    {front}
    <AbsoluteFill style={{ background: "#2A1A08", opacity: dim, mixBlendMode: "multiply" }} />
  </AbsoluteFill>
);

// ======================= CIUDAD CUERPO =======================
const PIPES: [number, number, number, number][] = [[260, 1040, 1080, 1040], [520, 1040, 520, 760], [520, 1180, 520, 1040], [800, 1040, 800, 1210]];
/** Tu cuerpo como una ciudad del agua. level 0..1 del depósito, flow 0..1 del agua por las tuberías. */
const BodyCity: React.FC<{ f: number; level: number; flow: number; alarm?: number; children?: React.ReactNode; tank?: string; heartBpm?: number; dry?: number }> = ({ f, level, flow, alarm = 0, children, tank, heartBpm = 70, dry = 0 }) => {
  const beat = 1 + 0.08 * Math.max(0, Math.sin((f / FPS) * Math.PI * 2 * (heartBpm / 60)));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${dry > 0.5 ? "#F5B46A" : "#8ED6FF"}, ${dry > 0.5 ? "#FFE1A8" : "#E8F7FF"})` }}>
      {/* sol */}
      <div style={{ position: "absolute", left: 790, top: 250, width: 170 + dry * 60, height: 170 + dry * 60, borderRadius: "50%", background: "radial-gradient(circle,#FFF4B0,#FFB347)", boxShadow: `0 0 ${80 + dry * 120}px #FFC060` }} />
      {/* letrero */}
      <div style={{ position: "absolute", left: 40, top: 360, width: 480, textAlign: "center", fontFamily: FONT, fontSize: 64, color: "#fff", background: "#0E3B5C", border: `8px solid ${CYAN}`, borderRadius: 24, padding: "8px 0", boxShadow: `0 0 24px ${CYAN}` }}>💧 CIUDAD CUERPO</div>
      {/* suelo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, bottom: 0, background: `linear-gradient(180deg, ${dry > 0.5 ? "#D9A866" : "#7BC67B"}, ${dry > 0.5 ? "#B07A40" : "#4E9A55"})`, borderTop: `8px solid ${INK}` }} />
      {dry > 0.5 ? [0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: 80 + i * 260, top: 1420 + (i % 2) * 120, width: 160, height: 6, background: "#7A4E22", transform: `rotate(${(i % 2 ? 20 : -15)}deg)` }} />) : null}
      {/* tuberías */}
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {PIPES.map(([x1, y1, x2, y2], i) => (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={46} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#9AA8B4" strokeWidth={32} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={BLUE} strokeWidth={16} strokeLinecap="round" strokeDasharray="30 26" strokeDashoffset={-f * 4 * flow} opacity={0.25 + 0.75 * flow} />
          </g>
        ))}
      </svg>
      {/* depósito */}
      <div style={{ position: "absolute", left: 40, top: 640, width: 260, height: 420 }}>
        <div style={{ position: "absolute", left: 20, top: 0, width: 220, height: 300, background: "#E8EEF2", border: `9px solid ${INK}`, borderRadius: "30px 30px 16px 16px", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${level * 100}%`, background: `linear-gradient(180deg,#6FC6FF,${BLUE})` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: FONT, fontSize: 62, color: "#fff", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill" }}>{tank ?? `${Math.round(level * 100)}%`}</div>
        </div>
        {[40, 200].map((x) => <div key={x} style={{ position: "absolute", left: x, top: 300, width: 22, height: 120, background: "#6A7480", border: `5px solid ${INK}` }} />)}
        {alarm > 0 ? <div style={{ position: "absolute", left: 100, top: -70, width: 60, height: 60, borderRadius: "50%", background: Math.floor(f / 6) % 2 ? RED : "#7A1E1E", boxShadow: Math.floor(f / 6) % 2 ? `0 0 60px ${RED}` : "none", border: `6px solid ${INK}` }} /> : null}
      </div>
      {/* cerebro */}
      <div style={{ position: "absolute", left: 380, top: 560, width: 300, height: 220, borderRadius: "50% 50% 40% 40%", background: "radial-gradient(circle at 40% 30%,#FFC2D4,#D9708F)", border: `9px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 40, color: INK }}>🧠 CEREBRO</div>
      {/* corazón-bomba */}
      <div style={{ position: "absolute", left: 600, top: 760, width: 330, height: 280, transform: `scale(${beat})`, transformOrigin: "50% 60%" }}>
        <svg viewBox="0 0 330 280" style={{ position: "absolute", inset: 0 }}>
          <path d="M165 270 C40 180 0 120 20 70 C40 15 120 10 165 70 C210 10 290 15 310 70 C330 120 290 180 165 270Z" fill="#E8394A" stroke={INK} strokeWidth={9} />
          <ellipse cx={95} cy={80} rx={30} ry={18} fill="#fff" opacity={0.4} />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 100, textAlign: "center", fontFamily: FONT, fontSize: 38, color: "#fff", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>BOMBA</div>
      </div>
      {/* riñones-depuradora */}
      {[690, 870].map((x, i) => (
        <div key={x} style={{ position: "absolute", left: x, top: 1130, width: 170, height: 240, borderRadius: i ? "40% 60% 60% 40% / 50%" : "60% 40% 40% 60% / 50%", background: "radial-gradient(circle at 40% 30%,#D46A6A,#9A3A3A)", border: `8px solid ${INK}` }} />
      ))}
      <div style={{ position: "absolute", left: 700, top: 1390, width: 330, textAlign: "center", fontFamily: FONT, fontSize: 34, color: "#fff", background: "#5A1E1E", border: `5px solid ${INK}`, borderRadius: 12 }}>RIÑONES</div>
      {children}
    </AbsoluteFill>
  );
};
/** Gran grifo que se cierra (k 0..1 = cerrado). */
const BigTap: React.FC<{ f: number; k: number; x: number; y: number }> = ({ f, k, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 420, height: 520 }}>
    <svg viewBox="0 0 420 520" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d="M20 120 L260 120 Q340 120 340 200 L340 260" fill="none" stroke={INK} strokeWidth={84} strokeLinecap="round" />
      <path d="M20 120 L260 120 Q340 120 340 200 L340 260" fill="none" stroke="#C9D2DA" strokeWidth={66} strokeLinecap="round" />
      <g transform={`translate(160 70) rotate(${k * 180})`}>
        <rect x={-110} y={-18} width={220} height={36} rx={18} fill={RED} stroke={INK} strokeWidth={8} />
        <circle r={26} fill="#C9D2DA" stroke={INK} strokeWidth={8} />
      </g>
      {/* chorro */}
      <rect x={315} y={290} width={50 * (1 - k)} height={240 * (1 - k)} fill="#4FB6FF" opacity={0.9} rx={20} transform={`translate(${25 * k} 0)`} />
      {k > 0.95 ? <circle cx={340} cy={300 + ((f * 6) % 220)} r={14} fill="#4FB6FF" stroke={INK} strokeWidth={4} /> : null}
    </svg>
  </div>
);
const Bubble: React.FC<{ x: number; y: number; text: string; s?: number; f: number; at0: number; tail?: "l" | "r" }> = ({ x, y, text, s = 1, f, at0, tail = "l" }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${pop(f, at0, 10) * s})`, transformOrigin: tail === "l" ? "20% 100%" : "80% 100%", background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, padding: "14px 26px", fontFamily: FONT, fontSize: 54, color: INK, whiteSpace: "nowrap" }}>
    {text}
    <div style={{ position: "absolute", [tail === "l" ? "left" : "right"]: 40, bottom: -34, width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: `34px solid ${INK}` }} />
  </div>
);
const Dark: React.FC<{ c?: string; children?: React.ReactNode }> = ({ c = "#0E2A40", children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${c}, #050C14 78%)`, overflow: "hidden" }}>{children}</AbsoluteFill>
);

// ======================= PLANOS =======================
// -- hook
const shDrink = (f: number) => { // cocina 8:02: te bebes el último vaso
  const s0 = L("h1").from, d0 = at("h1", 0.23);
  const k = ease(f, d0, d0 + 50, 1, 0);
  return (
    <Frame s={ease(f, s0, d0 + 60, 1.02, 1.18)} ox={420} oy={950}>
      <Kitchen f={f}>
        <Person x={430} ground={1560} h={900} look={HERO} f={f} expr={f > d0 + 50 ? "happy" : "smile"} pose="hold" lean={f > d0 ? -6 : 0} seed={3}>
          <g transform="translate(-10 -40) scale(0.35)"><path d="M20 10 L180 10 L160 270 L40 270Z" fill="#DFF4FF" stroke={INK} strokeWidth={14} /><rect x={42} y={270 - 255 * k} width={118} height={255 * k} fill="#4FB6FF" /></g>
        </Person>
      </Kitchen>
    </Frame>
  );
};
const shLastDrop = (f: number) => { // primerísimo plano: la última gota
  const s0 = at("h1", 0.44);
  const y = ease(f, s0 + 6, s0 + 40, 520, 1260);
  return (
    <Dark c="#123A5A">
      <Glass x={540} y={1360} k={0.02} s={2.6} f={f} />
      <Drop x={540} y={y} s={2.2} />
      {f > s0 + 40 ? <div style={{ position: "absolute", left: 540 - ease(f, s0 + 40, s0 + 55, 0, 160), top: 1640, width: ease(f, s0 + 40, s0 + 55, 0, 320), height: 30, borderRadius: "50%", border: `6px solid ${CYAN}`, opacity: ease(f, s0 + 40, s0 + 70, 1, 0) }} /> : null}
      <Banner f={f} start={s0 + 4} text="🥛 EL ÚLTIMO VASO" y={300} size={86} color={CYAN} rot={-3} />
    </Dark>
  );
};
const shTapOff = (f: number) => { // la ciudad cuerpo cierra el grifo
  const s0 = at("h1", 0.56), k0 = at("h1", 0.8);
  const k = ease(f, k0, k0 + 16, 0, 1);
  return (
    <Frame s={ease(f, s0, s0 + 60, 1.25, 1)} ox={540} oy={900}>
      <BodyCity f={f} level={1} flow={1 - k}>
        <BigTap f={f} k={k} x={560} y={330} />
        <Person x={300} ground={1560} h={440} look={CREW} f={f} expr={k > 0.5 ? "shock" : "neutral"} pose={k > 0.5 ? "open" : "idle"} seed={4} />
        {k > 0.5 ? <Bubble x={360} y={1090} text="¿¡QUÉ!?" f={f} at0={k0 + 10} /> : null}
      </BodyCity>
    </Frame>
  );
};
const shEasy = (f: number) => { // "suena fácil"
  const s0 = L("h2").from;
  return (
    <Kitchen f={f}>
      <Person x={430} ground={1560} h={900} look={HERO} f={f} expr="happy" pose="open" seed={3} lean={Math.sin(f / 9) * 3} />
      <Txt x={760} y={1000} s={110} c={GRN} f={f} at0={s0 + 6}>😎</Txt>
      <Banner f={f} start={s0 + 4} text="«SOLO ES AGUA»" y={1180} size={86} color={GRN} rot={-3} />
    </Kitchen>
  );
};
/** Silueta de cuerpo que se llena hasta pct. */
const BodyFill: React.FC<{ f: number; pct: number; label?: string }> = ({ f, pct, label }) => (
  <svg viewBox="0 0 400 900" style={{ position: "absolute", left: 290, top: 440, width: 500, height: 1125 }}>
    <defs><clipPath id="bodyc"><path d="M200 20 a70 70 0 1 1 -0.1 0Z M120 170 Q200 150 280 170 L330 470 L290 480 L270 330 L262 860 L212 860 L200 560 L188 860 L138 860 L130 330 L110 480 L70 470Z" /></clipPath></defs>
    <path d="M200 20 a70 70 0 1 1 -0.1 0Z M120 170 Q200 150 280 170 L330 470 L290 480 L270 330 L262 860 L212 860 L200 560 L188 860 L138 860 L130 330 L110 480 L70 470Z" fill="#FFFFFF22" />
    <g clipPath="url(#bodyc)">
      <rect x={0} y={880 - 860 * pct} width={400} height={900} fill={BLUE} opacity={0.85} />
      <path d={`M0 ${880 - 860 * pct} Q100 ${870 - 860 * pct + Math.sin(f / 7) * 12} 200 ${880 - 860 * pct} T400 ${880 - 860 * pct} V0 H0Z`} fill="#8FD3FF44" />
    </g>
    <path d="M200 20 a70 70 0 1 1 -0.1 0Z M120 170 Q200 150 280 170 L330 470 L290 480 L270 330 L262 860 L212 860 L200 560 L188 860 L138 860 L130 330 L110 480 L70 470Z" fill="none" stroke="#fff" strokeWidth={8} strokeLinejoin="round" />
    {label ? <text x={200} y={600} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">{label}</text> : null}
  </svg>
);
const shSixty = (f: number) => {
  const s0 = at("h2", 0.22);
  const p = ease(f, s0, s0 + 50, 0, 0.6);
  return (
    <Dark>
      <BodyFill f={f} pct={p} label={`${Math.round(p * 100)}%`} />
      <Banner f={f} start={s0 + 50} text="💧 CASI 60% AGUA" y={410} size={86} color={CYAN} rot={-2} />
    </Dark>
  );
};
const shMystery = (f: number) => {
  const s0 = at("h2", 0.55);
  return (
    <Dark c="#3A2A10">
      <div style={{ position: "absolute", left: 340, top: 520, width: 400, height: 760, transform: `scale(${pop(f, s0, 12)})`, transformOrigin: "50% 100%" }}>
        <svg viewBox="0 0 400 760" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 40px #FFD23F88)" }}>
          <circle cx={200} cy={120} r={100} fill="#0A0806" />
          <path d="M70 260 Q200 210 330 260 L360 760 L40 760Z" fill="#0A0806" />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", fontFamily: FONT, fontSize: 160, color: YEL }}>?</div>
      </div>
      <Drop x={760} y={700 + Math.sin(f / 10) * 20} s={1.8} />
      <Hud f={f} start={s0 + 10} text="🏆 EL RÉCORD REAL: AL FINAL" color={YEL} />
    </Dark>
  );
};
// -- 2 %
const shTwoPct = (f: number) => {
  const s0 = L("a1").from;
  const lv = ease(f, s0 + 10, s0 + 60, 1, 0.98);
  return (
    <Frame s={ease(f, s0, s0 + 70, 1.0, 1.35)} ox={170} oy={480}>
      <BodyCity f={f} level={lv} flow={0.7} alarm={1} tank={`${Math.round(lv * 100)}%`}>
        <Txt x={330} y={1010} s={120} c={RED} f={f} at0={s0 + 40}>-2%</Txt>
      </BodyCity>
    </Frame>
  );
};
const shHeadache = (f: number) => { // cuesta concentrarse y duele la cabeza
  const s0 = at("a1", 0.5), h0 = at("a1", 0.72);
  const scr = ease(f, s0, h0, 0, 1);
  const word = "CONCENTRACIÓN".split("").map((ch, i) => <span key={i} style={{ display: "inline-block", transform: `translate(${Math.sin(f / 5 + i) * 18 * scr}px, ${Math.cos(f / 6 + i * 2) * 26 * scr}px) rotate(${Math.sin(f / 7 + i) * 30 * scr}deg)` }}>{ch}</span>);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#F4E9D8,#E2CFB2)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 380, textAlign: "center", fontFamily: FONT, fontSize: 84, color: INK }}>{word}</div>
      <Person x={540} ground={1560} h={900} look={HERO} f={f} expr={f > h0 ? "cry" : "worried"} pose={f > h0 ? "cry" : "idle"} seed={3} lean={f > h0 ? Math.sin(f / 4) * 3 : 0} />
      {f > h0 ? [0, 1, 2].map((i) => <Txt key={i} x={420 + i * 120} y={700 - (i % 2) * 60} s={110} f={f} at0={h0 + i * 5}>⚡</Txt>) : null}
      {f > h0 ? <Hud f={f} start={h0} text="🤕 DOLOR DE CABEZA" color={RED} /> : null}
    </AbsoluteFill>
  );
};
const shMegaphone = (f: number) => { // el cerebro pide agua
  const s0 = at("a1", 0.88);
  return (
    <Frame s={1.15} ox={540} oy={900}>
      <BrainHQ f={f} off={(i) => rnd(i * 5) < 0.3 && Math.floor(f / 8) % 2 === 0}>
        <Bubble x={540} y={760} text="📢 ¡¡AGUA!!" s={1.3} f={f} at0={s0} />
      </BrainHQ>
    </Frame>
  );
};
// -- riñones
const shKidneys = (f: number) => {
  const v0 = at("a2", 0.42);
  const close = ease(f, v0, v0 + 20, 0, 1);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#3A1A2A,#6A2A3A)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 120, top: 330, width: 840, textAlign: "center", fontFamily: FONT, fontSize: 58, color: "#fff", background: "#2A0E18", border: `7px solid ${RED}`, borderRadius: 20, padding: "8px 0" }}>🏭 DEPURADORA RIÑÓN</div>
      {[[110, "60% 40% 40% 60% / 50%"], [560, "40% 60% 60% 40% / 50%"]].map(([x, r], i) => (
        <div key={i} style={{ position: "absolute", left: x as number, top: 520, width: 400, height: 600, borderRadius: r as string, background: "radial-gradient(circle at 40% 30%,#E07A7A,#9A3A3A)", border: `10px solid ${INK}`, transform: `scale(${1 + Math.sin(f / 12 + i) * 0.02})` }}>
          {/* compuertas */}
          <div style={{ position: "absolute", left: 120, top: 220, width: 160, height: 160, borderRadius: "50%", background: "#2A0E18", border: `8px solid ${INK}`, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${close * 100}%`, background: "repeating-linear-gradient(0deg,#8A8F98 0 18px,#6A707A 18px 26px)" }} />
          </div>
        </div>
      ))}
      <Person x={540} ground={1560} h={480} look={CREW} f={f} expr="worried" pose="point" seed={5} />
      <Person x={240} ground={1560} h={440} look={CREW2} f={f} expr="neutral" pose="hold" seed={6} flip />
      <Banner f={f} start={v0 + 16} text="🚫 AHORRO DE AGUA" y={1240} size={80} color={YEL} rot={-2} />
      {Array.from({ length: 5 }).map((_, i) => <Drop key={i} x={300 + i * 120} y={1250 + ((f * 3 + i * 40) % 260) * (1 - close)} s={0.9 * (1 - close * 0.7)} />)}
    </AbsoluteFill>
  );
};
const shPeeChart = (f: number) => { // la tabla de color: de limonada a té
  const s0 = at("a2", 0.68);
  const k = ease(f, s0 + 8, s0 + 50, 0, 4);
  return (
    <Dark c="#2A2A40">
      <div style={{ position: "absolute", left: 140, right: 140, top: 380, textAlign: "center", fontFamily: FONT, fontSize: 64, color: "#fff" }}>🚽 COLOR DE PIS</div>
      {PEE.map((c, i) => <div key={i} style={{ position: "absolute", left: 220, width: 640, top: 520 + i * 150, height: 130, background: c, border: `7px solid ${INK}`, borderRadius: 22 }} />)}
      <div style={{ position: "absolute", left: 90, top: 540 + k * 150, fontSize: 100, transform: "translateY(-6px)" }}>👉</div>
      {k > 3.6 ? <Txt x={760} y={1230} s={120} f={f} at0={s0 + 50}>🍵</Txt> : null}
      {k > 3.6 ? <Banner f={f} start={s0 + 50} text="¡COMO UN TÉ!" y={1250} size={86} color="#E0A050" rot={-3} /> : null}
    </Dark>
  );
};
// -- día 2
const shDay2 = (f: number) => (
  <Dark c="#4A3010"><Calendar f={f} x={540} y={850} n={2} label="SIN BEBER" top="DÍA" s={pop(f, L("b1").from + 2, 12)} /></Dark>
);
const shBlood = (f: number) => { // la sangre espesa: glóbulos en atasco
  const s0 = at("b1", 0.1);
  const v = ease(f, s0, s0 + 60, 1, 0.25);
  return (
    <AbsoluteFill style={{ background: "#3A0A10", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -20, right: -20, top: 560, height: 700, background: "linear-gradient(180deg,#7A1420,#B02030 50%,#7A1420)", border: `10px solid ${INK}`, borderRadius: 60 }} />
      {Array.from({ length: 26 }).map((_, i) => {
        const x = ((i * 137 + f * 9 * v) % 1300) - 110;
        return <div key={i} style={{ position: "absolute", left: x, top: 620 + rnd(i) * 520, width: 150, height: 100, borderRadius: "50%", background: "radial-gradient(circle,#B01828 0 25%,#E8394A 30%)", border: `6px solid ${INK}`, transform: `rotate(${rnd(i * 3) * 60 - 30}deg)` }} />;
      })}
      <Person x={560} ground={1180} h={300} look={CREW} f={f} expr="worried" pose="open" seed={7} />
      <Banner f={f} start={s0 + 30} text="🐌 SANGRE ESPESA" y={1420} size={84} color={YEL} rot={-2} />
    </AbsoluteFill>
  );
};
const shHeart = (f: number) => { // el corazón late más rápido
  const s0 = at("b1", 0.34);
  const bpm = Math.round(ease(f, s0, s0 + 70, 70, 115));
  const beat = 1 + 0.12 * Math.max(0, Math.sin((f / FPS) * Math.PI * 2 * (bpm / 60)));
  return (
    <Dark c="#4A0A14">
      <div style={{ position: "absolute", left: 190, top: 520, width: 700, height: 600, transform: `scale(${beat})`, transformOrigin: "50% 55%" }}>
        <svg viewBox="0 0 330 280" style={{ position: "absolute", inset: 0 }}><path d="M165 270 C40 180 0 120 20 70 C40 15 120 10 165 70 C210 10 290 15 310 70 C330 120 290 180 165 270Z" fill="#E8394A" stroke={INK} strokeWidth={7} /></svg>
        {/* cara del corazón */}
        <div style={{ position: "absolute", left: 240, top: 210, fontSize: 150 }}>{bpm > 100 ? "😰" : "🙂"}</div>
        {bpm > 95 ? <div style={{ position: "absolute", left: 520, top: 120, fontSize: 80, transform: `translateY(${(f * 4) % 90}px)` }}>💦</div> : null}
      </div>
      <div style={{ position: "absolute", left: 270, top: 1220, width: 540, textAlign: "center", padding: "8px 0", background: "#120A10", border: `8px solid ${INK}`, borderRadius: 20, fontFamily: "Consolas, monospace", fontWeight: 900, fontSize: 110, color: bpm > 100 ? RED : GRN, textShadow: `0 0 18px ${bpm > 100 ? RED : GRN}` }}>♥ {bpm}</div>
    </Dark>
  );
};
const shSandMouth = (f: number) => { // boca de papel de lija
  const s0 = at("b1", 0.67);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#FFD58A,#F2A65A)", overflow: "hidden" }}>
      <Frame s={1.6} ox={540} oy={760}>
        <Person x={540} ground={1700} h={1000} look={HERO} f={f} expr="shock" seed={3} tired={0.4} />
      </Frame>
      <div style={{ position: "absolute", left: 360, top: 980, width: 360, height: 200, borderRadius: 30, background: "repeating-radial-gradient(circle at 30% 30%,#C9A26A 0 3px,#B48A52 3px 7px)", border: `8px solid ${INK}`, transform: `scale(${pop(f, s0 + 6, 10)})` }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 48, color: INK }}>LIJA Nº 80</div>
      </div>
      <div style={{ position: "absolute", left: ease(f, s0, s0 + 100, -200, 1200), top: 1500 - Math.abs(Math.sin(f / 6)) * 80, fontSize: 150, transform: `rotate(${f * 8}deg)` }}>🌾</div>
      <Txt x={850} y={1440} s={160} f={f} at0={s0 + 20}>🌵</Txt>
    </AbsoluteFill>
  );
};
// -- día 3
const shDizzy = (f: number) => { // te mareas al levantarte
  const s0 = L("b2").from;
  const r = ease(f, s0 + 20, s0 + 50, 0, 1) * Math.sin(f / 9) * 9;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateY(110px) rotate(${r}deg) scale(1.15)` }}>
        <Kitchen f={f} clock="DÍA 3" dim={0.15}>
          <Person x={430} ground={1560} h={900} look={HERO} f={f} expr="worried" seed={3} tired={0.8} lean={Math.sin(f / 7) * 8} hop={ease(f, s0, s0 + 20, 0, 1) * 0} />
        </Kitchen>
      </AbsoluteFill>
      {Array.from({ length: 5 }).map((_, i) => { const a = f / 10 + (i / 5) * Math.PI * 2; return <div key={i} style={{ position: "absolute", left: 430 + Math.cos(a) * 200 - 40, top: 620 + Math.sin(a) * 60, fontSize: 80 }}>⭐</div>; })}
      <Hud f={f} start={s0 + 4} text="😵‍💫 MAREO" color={YEL} />
    </AbsoluteFill>
  );
};
const shRule3 = (f: number) => { // la regla de los 3
  const s0 = at("b2", 0.46);
  const rows: [string, string, boolean][] = [["🫁", "3 MINUTOS SIN AIRE", false], ["💧", "3 DÍAS SIN AGUA", true], ["🍞", "3 SEMANAS SIN COMIDA", false]];
  return (
    <Dark c="#1A3A2A">
      <div style={{ position: "absolute", left: 90, right: 90, top: 380, textAlign: "center", fontFamily: FONT, fontSize: 70, color: "#fff" }}>⛑️ REGLA DE LOS 3</div>
      {rows.map(([e, t, hot], i) => {
        const s = pop(f, s0 + 6 + i * 10, 10);
        return (
          <div key={t} style={{ position: "absolute", left: 80, right: 80, top: 560 + i * 250, height: 200, transform: `scale(${s * (hot && f > s0 + 50 ? 1.08 + Math.sin(f / 5) * 0.02 : 1)})`, background: hot ? "#0E3B5C" : "#1E2A26", border: `9px solid ${hot ? CYAN : "#4A5A54"}`, borderRadius: 30, display: "flex", alignItems: "center", gap: 30, padding: "0 40px", boxShadow: hot && f > s0 + 50 ? `0 0 50px ${CYAN}` : "none" }}>
            <div style={{ fontSize: 110 }}>{e}</div>
            <div style={{ fontFamily: FONT, fontSize: 56, color: hot ? "#fff" : "#9AA8A2" }}>{t}</div>
          </div>
        );
      })}
    </Dark>
  );
};
// -- récord 1979
const Cell: React.FC<{ f: number; door?: number; children?: React.ReactNode; wet?: number }> = ({ f, door = 0, children, wet = 0 }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg,#B8B2A0,#8E887A)" }}>
    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg,#00000014 0 4px,transparent 4px 110px),repeating-linear-gradient(90deg,#00000010 0 4px,transparent 4px 220px)" }} />
    {/* ventanuco */}
    <div style={{ position: "absolute", left: 640, top: 360, width: 240, height: 160, background: "#CFE6F0", border: `10px solid ${INK}` }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 50 + i * 60, top: 0, bottom: 0, width: 12, background: INK }} />)}
    </div>
    {/* gotas en la pared */}
    {Array.from({ length: 14 }).map((_, i) => <Drop key={i} x={120 + rnd(i * 3) * 840} y={560 + rnd(i * 7) * 520 + ((f * 0.6 + i * 30) % 120) * wet} s={0.55 * wet} c="#BFE6FF" />)}
    {/* banco */}
    <div style={{ position: "absolute", left: 80, top: 1240, width: 560, height: 60, background: "#6A5A48", border: `7px solid ${INK}` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1460, bottom: 0, background: "#6E6A60", borderTop: `8px solid ${INK}` }} />
    {children}
    {/* barrotes */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, transform: `translateX(${door * 700}px)` }}>
      {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 30 + i * 125, top: 240, width: 26, height: 1300, background: "linear-gradient(90deg,#3A3A40,#7A7A84,#3A3A40)", border: `4px solid ${INK}` }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, height: 30, background: "#4A4A52", border: `4px solid ${INK}` }} />
    </div>
  </AbsoluteFill>
);
const shTitle79 = (f: number) => {
  const s0 = L("c1").from;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: SEP }}><Cell f={f} /></AbsoluteFill>
      <div style={{ position: "absolute", left: 140, right: 140, top: 640, padding: "26px 0", textAlign: "center", background: "#1A1208dd", border: `6px solid ${SEPIA}`, fontFamily: "Georgia, serif", color: SEPIA, transform: `scale(${pop(f, s0 + 4, 14)})` }}>
        <div style={{ fontSize: 50, letterSpacing: 8 }}>AUSTRIA</div>
        <div style={{ fontSize: 150, fontWeight: 900 }}>1979</div>
      </div>
      <Film f={f} />
      <Hud f={f} start={s0 + 4} text="📰 HISTORIA REAL" color={SEPIA} />
    </AbsoluteFill>
  );
};
const shLockUp = (f: number) => { // lo encierran
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: SEP }}>
        <Cell f={f}>
          <Person x={360} ground={1300} h={760} look={ANDREAS} f={f} expr="worried" seed={8} />
        </Cell>
      </AbsoluteFill>
      <Txt x={540} y={1390} s={56} c={SEPIA}>ANDREAS MIHAVECZ, 18 AÑOS</Txt>
      <Film f={f} />
    </AbsoluteFill>
  );
};
const shForgot = (f: number) => { // el policía se va silbando con las llaves
  const s0 = at("c1", 0.86);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: SEP }}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#C8C0AA,#A8A08C)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1460, bottom: 0, background: "#7A7466", borderTop: `8px solid ${INK}` }} />
          <div style={{ position: "absolute", left: 60, top: 520, width: 360, height: 940, background: "#5A5A62", border: `10px solid ${INK}` }}>
            {Array.from({ length: 3 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 60 + i * 100, top: 120, width: 22, height: 300, background: INK }} />)}
          </div>
          <Person x={ease(f, s0, s0 + 110, 560, 1250)} ground={1560} h={880} look={COP} f={f} expr="happy" walk={0.2} seed={9}>
            <text x={-20} y={20} fontSize={60}>🔑</text>
          </Person>
          <Txt x={ease(f, s0, s0 + 110, 700, 1350)} y={620} s={90} f={f} at0={s0 + 10}>🎵</Txt>
        </AbsoluteFill>
      </AbsoluteFill>
      <Stamp f={f} at0={s0 + 30} text="SE OLVIDARON DE ÉL" color={RED} />
      <Film f={f} />
    </AbsoluteFill>
  );
};
const shDays18 = (f: number) => {
  const s0 = L("c2").from;
  const d = Math.min(18, 1 + Math.floor(ease(f, s0 + 6, at("c2", 0.34), 0, 18)));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #3A2E22, #0E0A06 75%)" }}>
      <Calendar f={f} x={540} y={850} n={d} label="DÍAS SIN BEBER" top="1979" s={pop(f, s0 + 2, 10)} sepia />
      <Film f={f} />
    </AbsoluteFill>
  );
};
const shLick = (f: number) => { // su truco: lamer las gotas de la pared
  const s0 = at("c2", 0.42);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: "sepia(0.6) contrast(1.05)" }}>
        <Frame s={ease(f, s0, s0 + 80, 1.0, 1.25)} ox={620} oy={800}>
          <Cell f={f} wet={1}>
            <Person x={560} ground={1460} h={860} look={ANDREAS} f={f} expr="talk" pose="point" seed={8} tired={0.9} lean={-12} />
            <div style={{ position: "absolute", left: 640, top: 660, width: 40, height: 40 + Math.abs(Math.sin(f / 5)) * 26, background: "#E86A8A", border: `5px solid ${INK}`, borderRadius: "0 0 20px 20px", transform: "rotate(-30deg)" }} />
          </Cell>
        </Frame>
      </AbsoluteFill>
      <Drop x={800} y={560 + Math.sin(f / 8) * 10} s={2} c="#BFE6FF" />
      <Banner f={f} start={s0 + 20} text="💧 GOTAS DE LA PARED" y={1280} size={80} color={CYAN} rot={-3} />
      <Film f={f} />
    </AbsoluteFill>
  );
};
// -- final
const shTwist = (f: number) => {
  const s0 = L("f1").from;
  return (
    <Dark c="#123A5A">
      <Glass x={540} y={900} k={ease(f, s0 + 30, at("f1", 0.6), 0, 0.9)} s={2.4} f={f} />
      <Stamp f={f} at0={s0 + 10} text="❌ NI ÉL AGUANTÓ" color={RED} />
    </Dark>
  );
};
const shRefill = (f: number) => { // la ciudad vuelve a abrir el grifo
  const s0 = at("f1", 0.36);
  const k = ease(f, s0, s0 + 20, 1, 0);
  return (
    <BodyCity f={f} level={ease(f, s0 + 10, s0 + 90, 0.2, 1)} flow={1 - k}>
      <BigTap f={f} k={k} x={560} y={330} />
      <Person x={300} ground={1560} h={440} look={CREW} f={f} expr="happy" pose="open" seed={4} hop={Math.abs(Math.sin(f / 6)) * 30} />
      <Person x={480} ground={1580} h={400} look={CREW2} f={f} expr="happy" pose="wave" seed={6} hop={Math.abs(Math.cos(f / 6)) * 30} />
      <Sparkles f={f} x={170} y={850} r={180} />
      <Banner f={f} start={s0 + 24} text="💧 AGUA = VIDA" y={1320} size={86} color={CYAN} rot={-3} />
    </BodyCity>
  );
};

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shDrink], [at("h1", 0.44), shLastDrop], [at("h1", 0.56), shTapOff], [L("h2").from, shEasy], [at("h2", 0.22), shSixty], [at("h2", 0.55), shMystery]]} />;
const Dos: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTwoPct], [at("a1", 0.5), shHeadache], [at("a1", 0.88), shMegaphone]]} />;
const Rinon: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shKidneys], [at("a2", 0.68), shPeeChart]]} />;
const Dia2: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shDay2], [at("b1", 0.1), shBlood], [at("b1", 0.34), shHeart], [at("b1", 0.67), shSandMouth]]} />;
const Dia3: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shDizzy], [at("b2", 0.46), shRule3]]} />;
const Record: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTitle79], [at("c1", 0.31), shLockUp], [at("c1", 0.86), shForgot], [L("c2").from, shDays18], [at("c2", 0.42), shLick]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTwist], [at("f1", 0.36), shRefill]]} />;
const Cierre: React.FC<S> = ({ f }) => {
  const z = L("z1").from;
  const opts: [string, string, string][] = [["🥛", "0-2", RED], ["🥛🥛", "3-5", YEL], ["🥛🥛🥛", "6+", GRN]];
  return (
    <Kitchen f={f} clock="¿?" clockC={YEL}>
      <Person x={430} ground={1560} h={900} look={HERO} f={f} expr="talk" pose="wave" seed={3} />
      <AbsoluteFill style={{ background: "#0A1420aa" }} />
      {opts.map(([e, t, col], i) => {
        const s = pop(f, z + 8 + i * 9);
        return (
          <div key={t} style={{ position: "absolute", left: 80 + i * 315, top: 560 + Math.sin(f / 25 + i) * 14, width: 290, height: 360, transform: `perspective(1200px) rotateY(${Math.sin(f / 40 + i * 2) * 20 + (1 - s) * 90}deg) scale(${s})`, borderRadius: 28, background: "linear-gradient(160deg,#1E3A52,#0E1A26)", border: `8px solid ${col}`, boxShadow: `0 30px 60px #000a, 0 0 40px ${col}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 70 }}>{e}</div>
            <div style={{ fontFamily: FONT, fontSize: 80, color: "#fff", marginTop: 8 }}>{t}</div>
          </div>
        );
      })}
      <CommentChip f={f} start={at("z1", 0.5)} text="💬 Hoy llevo ___ vasos" y={1050} />
    </Kitchen>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, dos: Dos, rinon: Rinon, dia2: Dia2, dia3: Dia3, record: Record, final: Final, cierre: Cierre };
const ORDER = ["hook", "dos", "rinon", "dia2", "dia3", "record", "final", "cierre"];

export const AguaShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ShortShell
      f={f} S="s12" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#7FDBFF"
      title={<>¿Y si dejaras de <span style={{ color: YEL }}>beber agua para siempre</span>?</>}
    />
  );
};

export const AguaComposition = () => <Composition id="ShortAgua" component={AguaShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;
