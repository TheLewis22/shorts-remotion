// Short 20 (vertical, ≥ 60 s), Cartoon Modern + Fórmula 2.1: ¿Qué hacer si tu coche cae al agua?
// Amenaza en el primer segundo, tres errores (llamar primero, la puerta, esperar a que se llene) y el truco final:
// cinturón, ventana, niños y fuera (protocolo SWOC del fisiólogo Gordon Giesbrecht, Univ. de Manitoba).
// La ventanilla se abre mientras el agua no la cubre; si no baja, se rompe por una esquina con un martillo de emergencia;
// el parabrisas es laminado y no se rompe así. Llamar a emergencias ya fuera del coche.
// Mejora: corte lateral del coche con el agua subiendo dentro y fuera, flechas de presión y el martillo en la esquina.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame, Txt } from "../s11/Sueno";
import { CM, Defs, Person, st, Star, TOMAS } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { Baby, Check, DoorClosed, Hammer, MessageCircle, Phone, ThumbsDown, ThumbsUp, Timer, TriangleAlert, X } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, TEAL, TEAL2, CORAL, INK } = CM;
const SKY = "#D7E7EA", RIVER = "#3C7F8C", RIVER2 = "#24535E", CAR = "#E07A3F", GLASS = "#BFE3EE", OK = "#7DBA6A", RED = "#D9534F", GRASS = "#6E9A52";
const tB = (b: number) => (st(b) / 4) % 2;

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
/**
 * Coche de perfil (mirando a la izquierda) en corte: se ve a Tomás dentro.
 * wo = nivel del agua fuera (y absoluta), wi = nivel del agua dentro, win 0..1 = ventanilla bajada, tilt = morro hacia abajo.
 */
const Car: React.FC<{ f: number; x: number; y: number; s?: number; tilt?: number; wi?: number; win?: number; e?: any; pose?: any; belt?: boolean; crack?: number; who?: React.ReactNode }> = ({ f, x, y, s = 1, tilt = 0, wi = 9999, win = 0, e = "shock", pose = "idle", belt = true, crack = 0, who }) => (
  <g transform={`translate(${x},${y}) rotate(${tilt}) scale(${s})`}>
    <defs><clipPath id="cabin"><path d="M-300 -60 L-220 -250 L170 -250 L280 -60 Z" /></clipPath></defs>
    <path d="M-440 -60 L-300 -70 L-220 -260 L180 -260 L300 -70 L440 -50 L440 90 L-440 90 Z" fill={CAR} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-300 -60 L-220 -250 L170 -250 L280 -60 Z" fill={GLASS} stroke={INK} strokeWidth={8} />
    <g clipPath="url(#cabin)">
      <rect x={-60} y={-200} width={130} height={240} rx={20} fill={TEAL2} stroke={INK} strokeWidth={6} />
      <Person x={0} g={110} s={0.42} f={f} l={TOMAS} e={e} pose={pose} seed={1} shake={e === "shock" ? 4 : 0} />
      {belt ? <path d="M60 -170 L-40 40" stroke={INK} strokeWidth={14} /> : null}
      <circle cx={-170} cy={-110} r={50} fill="none" stroke={INK} strokeWidth={12} />
      <rect x={-400} y={wi} width={800} height={600} fill={RIVER} opacity={0.75} />
      {who}
    </g>
    <path d={`M-300 -60 L-220 -250 L170 -250 L280 -60`} fill="none" stroke={INK} strokeWidth={8} />
    {/* ventanilla: el cristal baja */}
    <rect x={-210} y={-240 + win * 190} width={360} height={190 * (1 - win)} fill={GLASS} opacity={0.6} />
    {crack > 0 ? <g transform="translate(130,-80)">{Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M0 0 L${Math.cos(i) * 90 * crack} ${Math.sin(i) * 90 * crack}`} stroke={INK} strokeWidth={5} />)}</g> : null}
    <path d="M-20 -60 L-20 80" stroke={INK} strokeWidth={6} />
    <rect x={-120} y={0} width={60} height={14} rx={6} fill={INK} />
    {[-280, 280].map((wx) => <g key={wx}><circle cx={wx} cy={90} r={80} fill={INK} /><circle cx={wx} cy={90} r={36} fill="#9AA" /></g>)}
    <rect x={-445} y={-30} width={40} height={30} rx={8} fill={MUST} stroke={INK} strokeWidth={5} />
  </g>
);
/** Río en corte: cielo arriba, orilla con hierba a la izquierda, agua desde wl. */
const River: React.FC<{ f: number; wl?: number; children?: React.ReactNode; front?: React.ReactNode; red?: number }> = ({ f, wl = 760, children, front, red = 0 }) => (
  <V bg={SKY}>
    <circle cx={840} cy={260} r={80} fill={MUST} stroke={INK} strokeWidth={7} />
    <path d="M0 520 L300 520 L420 760 L0 760 Z" fill={GRASS} stroke={INK} strokeWidth={8} />
    <path d="M-20 520 L320 520" stroke="#888" strokeWidth={18} />
    {children}
    <defs><linearGradient id="riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={RIVER} /><stop offset="1" stopColor={RIVER2} /></linearGradient></defs>
    <rect y={wl} width={1080} height={1920 - wl} fill="url(#riv)" opacity={0.82} />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${((rnd(i) * 1080 + f * 2) % 1240) - 160} ${wl + 6} q 40 -18 80 0 q 40 18 80 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.7} />)}
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080 + Math.sin(f / 15 + i) * 12} cy={1920 - ((f * (3 + rnd(i + 5) * 3) + rnd(i + 8) * 1000) % (1920 - wl))} r={6 + rnd(i + 2) * 10} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} />)}
    {front}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
const Pill: React.FC<{ f: number; t0: number; y: number; text: string; c?: string; icon?: React.ReactNode }> = ({ f, t0, y, text, c = OK, icon }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${pop(f, t0)})` }}><div style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 34px", borderRadius: 26, background: c, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 60, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>{icon}{text}</div></div>
);
const Stamp: React.FC<{ f: number; t0: number; text: string; y: number; c?: string; size?: number }> = ({ f, t0, text, y, c = RED, size = 140 }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `rotate(-8deg) scale(${gz(f, t0, t0 + 14, 3, 1, "back.out(1.6)")})`, opacity: gz(f, t0, t0 + 6, 0, 1) }}>
    <div style={{ padding: "10px 46px", border: `18px solid ${c}`, borderRadius: 30, fontFamily: DISPLAY, fontSize: size, color: c, background: "#ffffffaa" }}>{text}</div>
  </div>
);
/** Cuenta atrás grande «0:SS». */
const Count: React.FC<{ f: number; t0: number; from: number; to: number; s0: number; s1: number; y?: number }> = ({ f, t0, from, to, s0, s1, y = 1450 }) => {
  if (f < t0) return null;
  const v = Math.round(gz(f, s0, s1, from, to));
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: 16, alignItems: "center", fontFamily: DISPLAY, fontSize: 110, color: v < 20 ? RED : CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", transform: `scale(${pop(f, t0)})` }}><Timer size={100} color={CREAM} strokeWidth={3} />0:{String(v).padStart(2, "0")}</div>;
};

// ======================= planos =======================
// -- fotograma 0: el coche ya cae al río
const shFall = (f: number) => {
  const sp = at("h1", 0.45);
  const y = gz(f, 0, sp, 380, 860, "power2.in"), tl = gz(f, 0, sp, -10, -25);
  return (
    <Frame s={gz(f, 0, 200, 1.2, 1.4)} ox={540} oy={900} rot={f > sp ? Math.sin(f * 1.4) * 1.2 : 0}>
      <River f={f} red={f > sp ? 1 : 0} front={f > sp && f < sp + 30 ? <>{Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={540 + (rnd(i) - 0.5) * 800 * ((f - sp) / 30)} cy={760 - Math.sin(((f - sp) / 30) * Math.PI) * (200 + rnd(i + 4) * 260)} r={16 + rnd(i + 2) * 20} fill="#fff" stroke={TEAL} strokeWidth={4} />)}</> : null}>
        <Car f={f} x={gz(f, 0, sp, 380, 560)} y={y + (f > sp ? gz(f, sp, sp + 120, 0, 120) : 0)} s={0.8} tilt={tl} wi={f > sp ? gz(f, sp, sp + 160, 120, 40) : 9999} />
      </River>
    </Frame>
  );
};
const shFallOver = (f: number) => (
  <AbsoluteFill>
    {shFall(f)}
    <Banner f={f} start={at("h1", 0.55)} text="¡SE HUNDE!" y={1380} size={130} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
// -- curva: pierde el control; contador de menos de un minuto
const shCurve = (f: number) => {
  const s0 = L("h2").from;
  return (
    <AbsoluteFill>
      <River f={f} wl={900}>
        <Car f={f} x={gz(f, s0, at("h2", 0.35), 200, 620)} y={gz(f, s0, at("h2", 0.35), 470, 980)} s={0.75} tilt={gz(f, s0, at("h2", 0.35), 0, -20)} wi={gz(f, at("h2", 0.35), at("h2", 1), 100, -40)} />
      </River>
      <Count f={f} t0={at("h2", 0.42)} from={59} to={50} s0={at("h2", 0.42)} s1={at("h2", 1)} y={1380} />
    </AbsoluteFill>
  );
};
const shTease = (f: number) => {
  const s0 = at("h2", 0.72);
  return (
    <V bg={RIVER2}>
      <Star x={540} y={960} r={480} n={16} c={RIVER} w={14} f={f} />
      <g transform={`translate(0,${gz(f, s0, s0 + 30, 400, 0, "power3.out")})`}><Car f={f} x={540} y={1400} s={0.9} wi={9999} e="shock" /></g>
      <text paintOrder="stroke" x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontSize={260} fill={CREAM} stroke={INK} strokeWidth={10} transform={`scale(${pop(f, s0 + 10)})`} style={{ transformOrigin: "540px 680px" }}>?</text>
      <g opacity={ease(f, s0 + 22, s0 + 32, 0, 1)}><text paintOrder="stroke" x={540} y={440} textAnchor="middle" fontFamily={BLOCK} fontSize={56} fill={CREAM} stroke={INK} strokeWidth={5}>LO QUE LE SALVA… AL FINAL</text></g>
    </V>
  );
};
// -- error nº 1: llamar primero
const shCall = (f: number) => {
  const s0 = L("a1").from;
  return (
    <AbsoluteFill>
      <Frame s={1.5} ox={540} oy={1100}>
        <River f={f} wl={700}>
          <Car f={f} x={540} y={1100} s={1} tilt={-6} wi={gz(f, s0, at("a1", 1), 60, -40)} pose="hold" e="shock" />
        </River>
      </Frame>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 1:\nLLAMAR"} y={330} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={Phone} bg={CREAM} size={120} />} />
      <CommentChip f={f} start={at("a1", 0.35)} text="«Estoy en… un río…»" y={640} font={DISPLAY} icon={<Phone size={56} color={INK} strokeWidth={3} />} />
      <Count f={f} t0={at("a1", 0.2)} from={50} to={38} s0={at("a1", 0.2)} s1={at("a1", 1)} y={1080} />
    </AbsoluteFill>
  );
};
// -- error nº 2: la puerta (flechas de presión)
const shDoor = (f: number) => {
  const s0 = L("a2").from;
  const push = Math.sin(f / 3) * 6;
  return (
    <AbsoluteFill>
      <Frame s={1.5} ox={540} oy={1100}>
        <River f={f} wl={650}>
          <Car f={f} x={540 + push} y={1100} s={1} tilt={-6} wi={-20} pose="point" e="angry" />
          {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${100 + (i % 2) * 40} ${900 + i * 50} l 120 0 m -30 -24 l 30 24 l -30 24`} stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6 + 0.4 * Math.sin(f / 5 + i)} />)}
        </River>
      </Frame>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 2:\nLA PUERTA"} y={330} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={DoorClosed} bg={CREAM} size={120} />} />
      <Pill f={f} t0={at("a2", 0.45)} y={600} text="EL AGUA EMPUJA" c={RED} icon={<X size={60} color={CREAM} strokeWidth={4} />} />
    </AbsoluteFill>
  );
};
// -- error nº 3: esperar a que se llene (mito)
const shWait = (f: number) => {
  const s0 = L("b1").from;
  return (
    <AbsoluteFill>
      <River f={f} wl={300}>
        <Car f={f} x={540} y={gz(f, s0, at("b1", 1), 1200, 1500)} s={0.85} tilt={-14} wi={gz(f, s0, at("b1", 1), -40, -260)} e="shock" pose="armsUp" />
      </River>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 3:\nESPERAR"} y={330} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={Timer} bg={CREAM} size={120} />} />
      <Stamp f={f} t0={at("b1", 0.35)} text="¡MITO!" y={640} />
    </AbsoluteFill>
  );
};
// -- cinturón
const shBelt = (f: number) => {
  const s0 = L("c1").from, off = at("c1", 0.6);
  return (
    <AbsoluteFill>
      <Frame s={1.9} ox={540} oy={1060}>
        <River f={f} wl={600}><Car f={f} x={540} y={1150} s={1} tilt={-4} wi={60} belt={f < off} e={f > off ? "angry" : "neutral"} /></River>
      </Frame>
      <Txt x={540} y={430} s={130} c={MUST} f={f} at0={s0 + 6} rot={-4}>1. CINTURÓN</Txt>
      {f > off ? <Txt x={720} y={1000} s={90} c={CREAM} f={f} at0={off} rot={8}>¡CLIC!</Txt> : null}
    </AbsoluteFill>
  );
};
// -- ventanilla: baja; si no, martillo en la esquina; nunca el parabrisas
const shWindow = (f: number) => {
  const s0 = L("c2").from, ham = at("c2", 0.35), ws = at("c2", 0.72);
  return (
    <AbsoluteFill>
      <Frame s={1.6} ox={540} oy={1060}>
        <River f={f} wl={820}>
          <Car f={f} x={540} y={1100} s={1} tilt={-4} wi={70} belt={false} win={f < ham ? gz(f, s0 + 10, ham, 0, 0.5) : 0} crack={f > ham + 20 ? gz(f, ham + 20, ham + 30, 0, 1) : 0} e="angry" pose="point" />
          {f > ham && f < ws ? <g transform={`translate(680,${1030 + Math.sin(f / 2) * 10}) rotate(-30)`}><rect x={-14} y={0} width={28} height={140} rx={8} fill={MUST} stroke={INK} strokeWidth={6} /><rect x={-50} y={-30} width={100} height={40} rx={8} fill={CORAL} stroke={INK} strokeWidth={6} /></g> : null}
        </River>
      </Frame>
      <Txt x={540} y={430} s={120} c={MUST} f={f} at0={s0 + 6} rot={-4}>2. VENTANA</Txt>
      <Pill f={f} t0={ham} y={600} text="MARTILLO EN LA ESQUINA" c={TEAL} icon={<Hammer size={60} color={CREAM} strokeWidth={3} />} />
      <Pill f={f} t0={ws} y={720} text="NUNCA EL PARABRISAS" c={RED} icon={<X size={60} color={CREAM} strokeWidth={4} />} />
    </AbsoluteFill>
  );
};
// -- respuesta: los cuatro pasos y fuera
const shAnswer = (f: number) => {
  const out = at("z1", 0.55), call = at("z1", 0.82);
  const steps: [string, React.ElementType, string, number][] = [["CINTURÓN", Check, MUST, 0.12], ["VENTANA", Check, TEAL, 0.22], ["NIÑOS", Baby, CORAL, 0.32], ["FUERA", Check, OK, 0.42]];
  return (
    <AbsoluteFill>
      <River f={f} wl={700}>
        <Car f={f} x={600} y={1350} s={0.75} tilt={-8} wi={9999} win={1} belt={false} e="neutral" who={null} />
        {f > out ? <g transform={`translate(${gz(f, out, call, 560, 520)},${gz(f, out, call, 1180, 760)})`}><Person x={0} g={0} s={0.45} f={f} l={TOMAS} e={f > call ? "happy" : "angry"} pose={f > call ? "hold" : "armsUp"} walk={f > call ? 0 : 1.5} seed={1} /></g> : null}
      </River>
      {steps.map(([t, I, c, fr], i) => {
        const k = gz(f, at("z1", fr), at("z1", fr) + 16, 0, 1, "back.out(1.6)");
        return k > 0 && f < out + 30 ? <div key={i} style={{ position: "absolute", left: 70, top: 300 + i * 130, transform: `scale(${k})`, transformOrigin: "left center", display: "flex", alignItems: "center", gap: 18, padding: "12px 30px", borderRadius: 26, background: c, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 64, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>{i + 1}. <I size={56} color={CREAM} strokeWidth={4} />{t}</div> : null;
      })}
      <Pill f={f} t0={call} y={420} text="YA FUERA: LLAMA" c={TEAL} icon={<Phone size={56} color={CREAM} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
const shAsk = (f: number) => {
  const z = L("z2").from;
  return (
    <AbsoluteFill>
      <River f={f} wl={1000}><Car f={f} x={540} y={980} s={0.8} wi={9999} e="sly" belt={false} /></River>
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["LA PUERTA", CORAL, 70, ThumbsDown], ["LA VENTANA", OK, 560, ThumbsUp]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 450, height: 240, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 20px", textAlign: "center", fontFamily: DISPLAY, fontSize: 60, lineHeight: 1.05, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={64} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={z + 20} text="¿Tú por dónde saldrías?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

// ======================= escenas =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shFallOver], [L("h2").from, shCurve], [at("h2", 0.72), shTease]]} />;
const Llamar: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shCall]]} />;
const Puerta: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shDoor]]} />;
const Esperar: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shWait]]} />;
const Salir: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shBelt], [L("c2").from, shWindow]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shAnswer], [L("z2").from, shAsk]]} />;
const SCENES: Record<string, React.FC<S>> = { hook: Hook, llamar: Llamar, puerta: Puerta, esperar: Esperar, salir: Salir, final: Final };
const ORDER = ["hook", "llamar", "puerta", "esperar", "salir", "final"];

export const CocheShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s20" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#24535E" font={DISPLAY}
      title={<>¿Qué hacer si tu <span style={{ color: MUST }}>coche</span> cae al agua?</>}
    />
  );
};
export const CocheComposition = () => <Composition id="ShortCoche" component={CocheShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Frame s={1.35} ox={540} oy={1150}>
        <River f={40} wl={760} red={0.5}><Car f={40} x={560} y={1050} s={0.95} tilt={-18} wi={0} e="shock" pose="armsUp" /></River>
      </Frame>
      <AbsoluteFill style={{ background: "linear-gradient(#1C1816cc, #1C181600 38%)" }} />
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 150, lineHeight: 0.95, color: CORAL, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-4deg)" }}>TU COCHE<br />SE HUNDE…</div>
      <div style={{ position: "absolute", bottom: 120, left: 100, right: 100, padding: "26px 0", borderRadius: 30, background: MUST, border: `10px solid ${INK}`, textAlign: "center", fontFamily: DISPLAY, fontSize: 90, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", transform: "rotate(2deg)" }}>¿PUERTA O VENTANA?</div>
    </AbsoluteFill>
  );
};
export const PortadaCocheComposition = () => <Composition id="PortadaCoche" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
