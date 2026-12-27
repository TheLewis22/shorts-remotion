// Short 19 (vertical, ≥ 60 s), Cartoon Modern + Fórmula 2.1: ¿Qué hacer si te pica una medusa?
// Amenaza en el primer segundo, tres errores (pis, frotar, agua dulce), qué hacer y el truco final (agua caliente ~20 min).
// Datos: los restos de tentáculo tienen nematocistos sin disparar; frotar o el agua dulce pueden hacer que disparen;
// la orina no sirve. Enjuagar con agua de mar, retirar restos con pinzas o tarjeta e inmersión en agua caliente
// (tolerable, unos 20 min) para el dolor; dificultad para respirar o mareo → urgencias (Cleveland Clinic, Mayo Clinic).
// Mejora: primer plano «microscópico» de la piel con las cápsulas urticantes que disparan su hilo.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame } from "../s11/Sueno";
import { CM, Defs, NINO, Person, st, Star, TOMAS } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { Ban, Check, Droplets, Hand, MessageCircle, Siren, ThumbsUp, Waves, X, Zap } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, TEAL, TEAL2, CORAL, INK, ORANGE } = CM;
const SKY = "#CFE8EC", SEA = "#2C8FA8", DEEP = "#14465C", SAND = "#E8CF9A", SAND2 = "#D2B27A", JELLY = "#E89AC7", JELLY2 = "#C86FA6", SKIN = CM.SKIN, OK = "#7DBA6A", RED = "#D9534F";
const G = 1560;
const tB = (b: number) => (st(b) / 4) % 2;

// ======================= piezas =======================
const V: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = CREAM }) => (
  <AbsoluteFill>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      <rect width={1080} height={1920} fill={bg} />
      {children}
      <rect width={1080} height={1920} filter="url(#cmGrain)" />
    </svg>
  </AbsoluteFill>
);
/** Medusa: cúpula y tentáculos ondulantes. */
const Jelly: React.FC<{ x: number; y: number; s?: number; f: number; c?: string; o?: number }> = ({ x, y, s = 1, f, c = JELLY, o = 0.9 }) => {
  const p = Math.sin(st(f) / 8);
  return (
    <g transform={`translate(${x},${y}) scale(${s * (1 + p * 0.05)},${s * (1 - p * 0.05)})`} opacity={o}>
      {Array.from({ length: 7 }).map((_, i) => {
        const x0 = -120 + i * 40;
        return <path key={i} d={`M${x0} 20 q ${30 * Math.sin(st(f) / 10 + i)} 120 0 240 q ${-30 * Math.sin(st(f) / 10 + i)} 120 0 240`} stroke={JELLY2} strokeWidth={10} fill="none" strokeLinecap="round" />;
      })}
      <path d="M-170 30 Q-170 -170 0 -180 Q170 -170 170 30 Q 130 60 85 30 Q 40 60 0 30 Q -40 60 -85 30 Q -130 60 -170 30 Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M-90 -60 q 90 -70 180 0" stroke="#fff" strokeWidth={10} fill="none" opacity={0.7} strokeLinecap="round" />
      {[-60, 0, 60].map((cx, i) => <circle key={i} cx={cx} cy={-40} r={22} fill={JELLY2} opacity={0.6} />)}
    </g>
  );
};
/** Playa: cielo, mar, arena. */
const Beach: React.FC<{ f: number; who?: React.ReactNode; front?: React.ReactNode; red?: number }> = ({ f, who, front, red = 0 }) => (
  <V bg={SKY}>
    <circle cx={820} cy={300} r={90} fill={MUST} stroke={INK} strokeWidth={8} />
    <Star x={820} y={300} r={150} n={14} c={CREAM} w={10} f={f} />
    <rect y={860} width={1080} height={300} fill={SEA} />
    {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${((rnd(i) * 1080 + f * 1.5) % 1240) - 160} ${900 + i * 50} q 40 -20 80 0 q 40 20 80 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.5} />)}
    <path d={`M0 1150 Q 270 ${1120 + Math.sin(f / 20) * 10} 540 1150 T 1080 1150 L1080 1920 L0 1920 Z`} fill={SAND} stroke={INK} strokeWidth={6} />
    {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={1200 + rnd(i + 30) * 700} r={5} fill={SAND2} />)}
    <g transform="translate(150,1300)"><path d="M0 0 L0 -420" stroke={INK} strokeWidth={12} /><path d="M-230 -360 Q 0 -560 230 -360 Z" fill={CORAL} stroke={INK} strokeWidth={8} /><path d="M-80 -400 L-40 -475 M80 -400 L40 -475" stroke={CREAM} strokeWidth={14} /></g>
    {who}
    {front}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
/** Bajo el agua (para la picadura). */
const Under: React.FC<{ f: number; children?: React.ReactNode; red?: number }> = ({ f, children, red = 0 }) => (
  <V bg={SEA}>
    <defs><linearGradient id="und" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SEA} /><stop offset="1" stopColor={DEEP} /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#und)" />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${120 + i * 170} 0 L${-60 + i * 170 + Math.sin(f / 40 + i) * 40} 1920 L${30 + i * 170 + Math.sin(f / 40 + i) * 40} 1920 Z`} fill="#fff" opacity={0.05 + 0.03 * Math.sin(f / 25 + i)} />)}
    {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080 + Math.sin(f / 15 + i) * 12} cy={1920 - ((f * (3 + rnd(i + 5) * 3) + rnd(i + 8) * 1920) % 1920)} r={6 + rnd(i + 2) * 10} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} />)}
    {children}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
/** Rayo de dolor (zig-zag). */
const Bolt: React.FC<{ x: number; y: number; s?: number; c?: string; rot?: number }> = ({ x, y, s = 1, c = MUST, rot = 0 }) => (
  <path transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} d="M0 -80 L30 -10 L5 -10 L35 70 L-30 -5 L-5 -5 L-30 -80 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
);
/**
 * Primer plano de la piel con cápsulas urticantes (nematocistos). fire 0..1 = cuántas han disparado.
 * Cada cápsula dispara su hilo hacia abajo, a la piel, con un chispazo.
 */
const Skin: React.FC<{ f: number; fire: number; children?: React.ReactNode; red?: number; t0?: number }> = ({ f, fire, children, red = 0, t0 = 0 }) => (
  <V bg="#F2C9A0">
    <rect y={1100} width={1080} height={820} fill={SKIN} />
    {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1080} ${1150 + rnd(i + 30) * 700} q 20 -8 40 0`} stroke={CM.SKIN2} strokeWidth={5} fill="none" />)}
    {[0, 1, 2].map((i) => <path key={i} d={`M-40 ${1050 + i * 20} Q 300 ${980 + i * 30} 600 ${1060 + i * 10} T 1120 ${1030 + i * 20}`} stroke={JELLY2} strokeWidth={34 - i * 8} fill="none" opacity={0.6 - i * 0.15} />)}
    {Array.from({ length: 10 }).map((_, i) => {
      const x = 80 + i * 100, y = 960 + Math.sin(i * 1.7) * 40;
      const on = fire * 10 > i;
      const k = on ? Math.min(1, ((f - t0 - i * 3) % 1000) / 8) : 0;
      return (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={34} ry={50} fill={on ? "#F7D6EA" : JELLY} stroke={INK} strokeWidth={6} />
          {!on ? <path d={`M${x - 12} ${y - 20} q 24 10 0 20 q -24 10 0 20`} stroke={INK} strokeWidth={4} fill="none" /> : null}
          {on ? <><path d={`M${x} ${y + 50} L${x + 10} ${y + 50 + 200 * k}`} stroke={INK} strokeWidth={5} /><Star x={x + 10} y={y + 50 + 200 * k} r={40 * k} n={8} c={MUST} w={6} f={f} /></> : null}
        </g>
      );
    })}
    {children}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
const Tomas: React.FC<{ f: number; x?: number; g?: number; s?: number; e?: any; pose?: any; walk?: number; shake?: number; flip?: boolean; talk?: boolean }> = ({ f, x = 540, g = G, s = 0.62, e = "shock", pose = "idle", walk = 0, shake = 0, flip, talk }) => (
  <Person x={x} g={g} s={s} f={f} l={{ ...TOMAS, shirt: TEAL, sleeve: TEAL2 }} e={e} pose={pose} walk={walk} seed={1} shake={shake} flip={flip} talk={talk} />
);
const Amigo: React.FC<{ f: number; e?: any; pose?: any; x?: number; g?: number; s?: number; talk?: boolean }> = ({ f, e = "happy", pose = "point", x = 860, g = G + 60, s = 0.58, talk = true }) => (
  <Person x={x} g={g} s={s} f={f} l={NINO} e={e} pose={pose} flip seed={4} talk={talk} />
);
const Pill: React.FC<{ f: number; t0: number; y: number; text: string; c?: string; icon?: React.ReactNode }> = ({ f, t0, y, text, c = OK, icon }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${pop(f, t0)})` }}><div style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 34px", borderRadius: 26, background: c, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 60, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>{icon}{text}</div></div>
);
const Stamp: React.FC<{ f: number; t0: number; text: string; y: number; c?: string; size?: number }> = ({ f, t0, text, y, c = RED, size = 140 }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `rotate(-8deg) scale(${gz(f, t0, t0 + 14, 3, 1, "back.out(1.6)")})`, opacity: gz(f, t0, t0 + 6, 0, 1) }}>
    <div style={{ padding: "10px 46px", border: `18px solid ${c}`, borderRadius: 30, fontFamily: DISPLAY, fontSize: size, color: c, background: "#ffffffaa" }}>{text}</div>
  </div>
);
const Clock: React.FC<{ f: number; x: number; y: number; r?: number; k: number; label: string; c?: string; t0: number }> = ({ f, x, y, r = 130, k, label, c = MUST, t0 }) => {
  const sc = gz(f, t0, t0 + 16, 0, 1, "back.out(1.6)");
  if (sc <= 0) return null;
  const C = 2 * Math.PI * (r - 26);
  return (
    <div style={{ position: "absolute", left: x - r - 20, top: y - r - 20, width: 2 * r + 40, height: 2 * r + 40, transform: `scale(${sc})` }}>
      <svg width={2 * r + 40} height={2 * r + 40}>
        <circle cx={r + 20} cy={r + 20} r={r} fill={CREAM} stroke={INK} strokeWidth={12} />
        <circle cx={r + 20} cy={r + 20} r={r - 26} fill="none" stroke={c} strokeWidth={40} strokeDasharray={`${C * k} 9999`} transform={`rotate(-90 ${r + 20} ${r + 20})`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: r * 0.42, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", textAlign: "center", lineHeight: 0.95 }}>{label}</div>
    </div>
  );
};

// ======================= planos =======================
// -- fotograma 0: los tentáculos ya rozan la pierna de Tomás bajo el agua
const shSting = (f: number) => {
  const hit = at("h1", 0.25);
  return (
    <Frame s={gz(f, 0, 160, 1.3, 1.55)} ox={540} oy={1300} rot={f > hit ? Math.sin(f * 1.5) * 1 : 0}>
      <Under f={f} red={f > hit ? 1 : 0}>
        <Tomas f={f} x={600} g={1700} s={0.75} e={f > hit ? "shock" : "neutral"} pose={f > hit ? "armsUp" : "idle"} walk={f > hit ? 0 : 0.6} shake={f > hit ? 7 : 0} />
        <Jelly x={gz(f, 0, hit, 260, 400)} y={1180} s={0.9} f={f} />
        {f > hit ? [0, 1, 2].map((i) => <Bolt key={i} x={560 + (i - 1) * 90} y={1450 + Math.sin(f / 3 + i) * 20} s={0.9} rot={i * 20 - 20} />) : null}
      </Under>
    </Frame>
  );
};
const shStingOver = (f: number) => (
  <AbsoluteFill>
    {shSting(f)}
    <Banner f={f} start={at("h1", 0.5)} text="¡QUEMA!" y={420} size={140} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={Zap} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
// -- en la playa: el amigo propone el pis
const shBeach = (f: number) => {
  const s0 = L("h2").from;
  return (
    <Frame s={gz(f, s0, s0 + 120, 1.05, 1.2)} ox={540} oy={1500}>
      <Beach f={f} who={<><Tomas f={f} x={420} e="shock" pose="hold" shake={3} /><Bolt x={400} y={1420} s={0.6} rot={-10} /></>} front={<Amigo f={f} x={820} pose="point" />} />
    </Frame>
  );
};
const shBeachOver = (f: number) => (
  <AbsoluteFill>
    {shBeach(f)}
    <CommentChip f={f} start={at("h2", 0.25)} text="¡Te hago pis encima!" y={560} font={DISPLAY} icon={<Droplets size={56} color={MUST} strokeWidth={3} />} />
  </AbsoluteFill>
);
const shTease = (f: number) => {
  const s0 = at("h2", 0.72);
  return (
    <V bg={DEEP}>
      <Star x={540} y={960} r={480} n={16} c={SEA} w={14} f={f} />
      <g transform={`translate(0,${gz(f, s0, s0 + 30, 400, 0, "power3.out")})`}><Jelly x={540} y={1300} s={1.3} f={f} c={INK} o={1} /></g>
      <text paintOrder="stroke" x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontSize={260} fill={CREAM} stroke={INK} strokeWidth={10} transform={`scale(${pop(f, s0 + 10)})`} style={{ transformOrigin: "540px 680px" }}>?</text>
      <g opacity={ease(f, s0 + 22, s0 + 32, 0, 1)}><text paintOrder="stroke" x={540} y={440} textAnchor="middle" fontFamily={BLOCK} fontSize={56} fill={CREAM} stroke={INK} strokeWidth={5}>LO QUE LE AYUDA… AL FINAL</text></g>
    </V>
  );
};
// -- error nº 1: pis → más veneno (primer plano de las cápsulas)
const shPee = (f: number) => {
  const s0 = L("a1").from, t0 = at("a1", 0.45);
  return (
    <AbsoluteFill>
      <Skin f={f} t0={t0} fire={gz(f, t0, at("a1", 0.95), 0, 1)} red={f > t0 ? 1 : 0}>
        {Array.from({ length: 12 }).map((_, i) => f > s0 + 20 ? <path key={i} d={`M${100 + i * 80} ${600 + ((f * 9 + i * 40) % 300)} l 0 40`} stroke={MUST} strokeWidth={14} strokeLinecap="round" opacity={0.7} /> : null)}
      </Skin>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 1:\nHACER PIS"} y={340} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={120} />} />
      <Stamp f={f} t0={at("a1", 0.25)} text="¡MITO!" y={640} size={120} />
      <Pill f={f} t0={at("a1", 0.5)} y={1060} text="¡MÁS VENENO!" c={RED} icon={<Zap size={60} color={MUST} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- sale del agua y no se toca
const shOut = (f: number) => {
  const s0 = L("a2").from;
  return (
    <AbsoluteFill>
      <Beach f={f} who={<Tomas f={f} x={gz(f, s0, at("a2", 0.6), 700, 520)} g={gz(f, s0, at("a2", 0.5), 1250, G)} e="neutral" pose="armsUp" walk={f < at("a2", 0.6) ? 1.2 : 0} />} />
      <Pill f={f} t0={at("a2", 0.55)} y={460} text="NO TOCAR" c={MUST} icon={<Hand size={60} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- error nº 2: frotar con arena o toalla
const shRub = (f: number) => {
  const s0 = L("b1").from, t0 = at("b1", 0.45);
  const rub = Math.sin(f / 2.5) * 160;
  return (
    <AbsoluteFill>
      <Skin f={f} t0={t0} fire={gz(f, t0, at("b1", 0.95), 0, 1)} red={f > t0 ? 1 : 0}>
        <g transform={`translate(${540 + rub},${f < t0 ? 900 : 760})`}><rect x={-230} y={-90} width={460} height={180} rx={30} fill={TEAL} stroke={INK} strokeWidth={9} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-230 + i * 115} y={-90} width={50} height={180} fill={CREAM} opacity={0.6} />)}</g>
      </Skin>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 2:\nRASCAR"} y={340} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={120} />} />
      <Pill f={f} t0={at("b1", 0.6)} y={1060} text="¡VUELVEN A PICAR!" c={RED} icon={<Zap size={60} color={MUST} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- error nº 3: agua dulce (botella)
const shFresh = (f: number) => {
  const s0 = L("b2").from, t0 = at("b2", 0.6);
  return (
    <AbsoluteFill>
      <Skin f={f} t0={t0} fire={gz(f, t0, at("b2", 1), 0, 1)} red={f > t0 ? 1 : 0}>
        <g transform={`translate(700,520) rotate(${gz(f, s0, s0 + 30, 0, 120)})`}><rect x={-60} y={-200} width={120} height={300} rx={30} fill="#BFE6F2" stroke={INK} strokeWidth={8} /><rect x={-30} y={-250} width={60} height={60} rx={10} fill={TEAL} stroke={INK} strokeWidth={6} /><rect x={-60} y={-80} width={120} height={70} fill={CREAM} stroke={INK} strokeWidth={5} /></g>
        {f > s0 + 30 ? Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={540 + Math.sin(i * 7) * 40} cy={640 + ((f * 12 + i * 30) % 320)} r={14} fill="#BFE6F2" stroke={INK} strokeWidth={4} />) : null}
      </Skin>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 3:\nAGUA DULCE"} y={340} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={120} />} />
      <Pill f={f} t0={at("b2", 0.65)} y={1060} text="¡DISPARAN VENENO!" c={RED} icon={<Zap size={60} color={MUST} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- agua de mar y pinzas / tarjeta
const shRinse = (f: number) => {
  const s0 = L("c1").from, t0 = at("c1", 0.45);
  const card = gz(f, at("c1", 0.7), at("c1", 1), 0, 1);
  return (
    <AbsoluteFill>
      <Skin f={f} fire={0}>
        {f < t0 ? Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${60 + i * 75} ${560 + ((f * 10 + i * 50) % 360)} q 20 20 0 40`} stroke={SEA} strokeWidth={12} fill="none" strokeLinecap="round" />) : null}
        {f > t0 ? <g transform={`translate(${gz(f, t0, at("c1", 0.7), 900, 640)},${gz(f, t0, at("c1", 0.7), 500, 900)}) rotate(30)`}><path d="M0 0 L-20 -380 L10 -380 L18 -20 Z M30 0 L60 -380 L90 -380 L40 -20 Z" fill="#C9D3D8" stroke={INK} strokeWidth={7} /></g> : null}
        {card > 0 ? <g transform={`translate(${200 + card * 700},860) rotate(-12)`}><rect x={-160} y={-110} width={320} height={200} rx={20} fill={MUST} stroke={INK} strokeWidth={8} /><rect x={-120} y={-60} width={90} height={60} rx={8} fill={ORANGE} stroke={INK} strokeWidth={5} /></g> : null}
      </Skin>
      <Pill f={f} t0={s0 + 10} y={340} text="AGUA DE MAR" c={TEAL} icon={<Waves size={60} color={CREAM} strokeWidth={3} />} />
      <Pill f={f} t0={at("c1", 0.5)} y={480} text="PINZAS O TARJETA" icon={<Check size={60} color={CREAM} strokeWidth={4} />} />
    </AbsoluteFill>
  );
};
// -- truco final: agua caliente 20 min, y médico si cuesta respirar
const shHot = (f: number) => {
  const s0 = L("z1").from, med = at("z1", 0.78);
  const pain = gz(f, at("z1", 0.4), at("z1", 0.7), 1, 0.15);
  return (
    <AbsoluteFill>
      <Beach f={f} who={<g>
        <Tomas f={f} x={420} g={G} e={pain < 0.5 ? "happy" : "neutral"} pose="idle" />
        <g transform="translate(520,1600)"><path d="M-160 -200 L160 -200 L130 60 L-130 60 Z" fill="#9FB8C2" stroke={INK} strokeWidth={9} /><rect x={-150} y={-200} width={300} height={40} fill={SEA} stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((i) => { const t = ((f + i * 20) % 60) / 60; return <path key={i} d={`M${-80 + i * 80} ${-220 - t * 160} q 30 -30 0 -60 q -30 -30 0 -60`} stroke="#fff" strokeWidth={12} fill="none" opacity={1 - t} strokeLinecap="round" />; })}</g>
      </g>} />
      <Banner f={f} start={s0 + 6} text="TRUCO FINAL" y={330} size={110} color={MUST} rot={-4} font={DISPLAY} icon={<Badge icon={Droplets} bg={CORAL} size={110} />} />
      <Pill f={f} t0={at("z1", 0.2)} y={560} text="AGUA CALIENTE" c={CORAL} />
      <Clock f={f} t0={at("z1", 0.38)} x={830} y={900} k={1 - gz(f, at("z1", 0.4), med, 0, 1)} label="20 MIN" c={CORAL} />
      {f > at("z1", 0.45) && f < med ? <div style={{ position: "absolute", left: 80, top: 760, width: 80, height: 380, border: `8px solid ${INK}`, borderRadius: 20, background: CREAM, overflow: "hidden" }}><div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${pain * 100}%`, background: RED }} /></div> : null}
      {f > at("z1", 0.45) && f < med ? <div style={{ position: "absolute", left: 40, top: 1160, fontFamily: DISPLAY, fontSize: 50, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>DOLOR</div> : null}
      <Pill f={f} t0={med} y={700} text="¿LE CUESTA RESPIRAR? → MÉDICO" c={RED} icon={<Siren size={56} color={CREAM} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
const shAsk = (f: number) => {
  const z = L("z2").from;
  return (
    <AbsoluteFill>
      <Beach f={f} who={<Tomas f={f} x={420} e="sly" pose="shrug" />} front={<Amigo f={f} x={820} e="sly" pose="idle" talk={false} />} />
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["SÍ, PIS", CORAL, 70, ThumbsUp], ["¡NI HABLAR!", OK, 560, Ban]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 450, height: 240, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 20px", textAlign: "center", fontFamily: DISPLAY, fontSize: 64, lineHeight: 1.05, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={64} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={z + 20} text="¿Tú le habrías dejado?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

// ======================= escenas =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shStingOver], [L("h2").from, shBeachOver], [at("h2", 0.72), shTease]]} />;
const Pis: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shPee], [L("a2").from, shOut]]} />;
const Frotar: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shRub]]} />;
const Dulce: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shFresh]]} />;
const Restos: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shRinse]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shHot], [L("z2").from, shAsk]]} />;
const SCENES: Record<string, React.FC<S>> = { hook: Hook, pis: Pis, frotar: Frotar, dulce: Dulce, restos: Restos, final: Final };
const ORDER = ["hook", "pis", "frotar", "dulce", "restos", "final"];

export const MedusaShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s19" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#C86FA6" font={DISPLAY}
      title={<>¿Qué hacer si te pica una <span style={{ color: MUST }}>medusa</span>?</>}
    />
  );
};
export const MedusaComposition = () => <Composition id="ShortMedusa" component={MedusaShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Frame s={1.4} ox={540} oy={1400}>
        <Under f={40} red={0.5}><Tomas f={40} x={640} g={1720} s={0.75} e="shock" pose="armsUp" /><Jelly x={330} y={1150} s={1.1} f={40} />{[0, 1].map((i) => <Bolt key={i} x={560 + i * 110} y={1460} s={1} rot={i * 25} />)}</Under>
      </Frame>
      <AbsoluteFill style={{ background: "linear-gradient(#1C1816cc, #1C181600 38%)" }} />
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 150, lineHeight: 0.95, color: JELLY, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-4deg)" }}>TE PICA UNA<br />MEDUSA…</div>
      <div style={{ position: "absolute", bottom: 120, left: 100, right: 100, padding: "26px 0", borderRadius: 30, background: MUST, border: `10px solid ${INK}`, textAlign: "center", fontFamily: DISPLAY, fontSize: 96, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", transform: "rotate(2deg)" }}>¿PIS ENCIMA?</div>
    </AbsoluteFill>
  );
};
export const PortadaMedusaComposition = () => <Composition id="PortadaMedusa" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
