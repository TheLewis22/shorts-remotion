// Short 18 (vertical, ≥ 60 s), Cartoon Modern + Fórmula 2.1: ¿Qué hacer si un tiburón da vueltas a tu alrededor?
// Amenaza en el primer segundo, tres errores (chapotear, dar la espalda, hacerse la muerta), el golpe en la nariz que falla
// y la respuesta al final: pelear apuntando a ojos y branquias y salir sin chapotear.
// Datos: Florida Museum, International Shark Attack File («Reduce your risk» / «What to do if attacked»): evitar salpicar,
// no perder de vista al tiburón, si ataca defenderse golpeando ojos y branquias (zonas sensibles); no hacerse el muerto.
// Mejora: tiburón geométrico propio con nado ondulante, vista de superficie con la aleta orbitando y dianas sobre el tiburón.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame, Txt } from "../s11/Sueno";
import { CM, Defs, MAMA, Person, st, Star } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { Check, Eye, Fish, MessageCircle, Target, ThumbsDown, ThumbsUp, TriangleAlert, Waves, X } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, TEAL, TEAL2, CORAL, INK } = CM;
const SKY = "#CFE8EC", SEA = "#2C8FA8", SEA2 = "#1F6F8A", DEEP = "#14465C", SAND = "#E8CF9A", SHARK = "#7F96A3", SHARK2 = "#5E7480", BELLY = "#E9EEF0", OK = "#7DBA6A", RED = "#D9534F", ROCK = "#6B6560";
const W0 = 1100; // línea del agua en vista de superficie
const tB = (b: number) => (st(b) / 4) % 2;
const ANA = { ...MAMA, shirt: CORAL, sleeve: CM.CORAL2, skirt: false };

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
/** Tiburón de perfil mirando a la izquierda (flip → derecha). open 0..1 = boca. */
const Shark: React.FC<{ x: number; y: number; s?: number; f: number; flip?: boolean; open?: number; c?: string; c2?: string; rot?: number; swim?: number; marks?: number }> = ({ x, y, s = 1, f, flip, open = 0, c = SHARK, c2 = SHARK2, rot = 0, swim = 1, marks = 0 }) => {
  const t = st(f);
  const w = Math.sin(t * 0.25 * swim) * 14;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`}>
      <g transform={`rotate(${w} 300 0)`}><path d="M300 0 L470 -150 L430 0 L480 130 Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
      <path d="M-40 -70 L40 -230 L110 -75 Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-330 10 Q-300 -90 -120 -100 Q120 -110 320 -20 Q330 0 320 20 Q120 110 -120 100 Q-300 90 -330 10 Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M-300 30 Q-120 100 300 15 Q120 85 -120 90 Q-260 80 -300 30 Z" fill={BELLY} />
      <path d={`M-60 50 L-10 ${150 + w} L60 60 Z`} fill={c2} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${-150 + i * 24} -40 q 14 40 0 80`} stroke={INK} strokeWidth={6} fill="none" />)}
      <circle cx={-235} cy={-30} r={13} fill={INK} /><circle cx={-239} cy={-34} r={4} fill="#fff" />
      <path d={`M-325 25 Q-280 ${40 + open * 50} -210 ${35 + open * 20}`} stroke={INK} strokeWidth={7} fill={open > 0.1 ? "#5A1E1E" : "none"} />
      {open > 0.1 ? [0, 1, 2, 3].map((i) => <path key={i} d={`M${-310 + i * 24} ${28 + i * 3} l 9 ${16 * open} l 9 ${-16 * open} Z`} fill="#fff" />) : null}
      {marks > 0 ? (
        <g opacity={marks}>
          <circle cx={-235} cy={-30} r={60} fill="none" stroke={RED} strokeWidth={10} /><circle cx={-235} cy={-30} r={30} fill="none" stroke={RED} strokeWidth={8} />
          <circle cx={-125} cy={0} r={80} fill="none" stroke={MUST} strokeWidth={10} /><circle cx={-125} cy={0} r={40} fill="none" stroke={MUST} strokeWidth={8} />
        </g>
      ) : null}
    </g>
  );
};
/** Aleta dorsal asomando sobre el agua. */
const Fin: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1, flip }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d="M-60 0 Q-10 -60 30 -150 Q40 -60 70 0 Z" fill={SHARK2} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-110 6 q 30 -16 60 0 M80 6 q 30 -16 60 0" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);
/** Mar visto de lado desde la superficie: cielo, orilla lejana, olas. */
const Sea: React.FC<{ f: number; who?: React.ReactNode; front?: React.ReactNode; red?: number; shore?: boolean }> = ({ f, who, front, red = 0, shore = true }) => (
  <V bg={SKY}>
    <circle cx={820} cy={320} r={90} fill={MUST} stroke={INK} strokeWidth={8} />
    <Star x={820} y={320} r={150} n={14} c={CREAM} w={10} f={f} />
    {shore ? <><path d="M-20 860 Q 200 820 420 850 Q 640 880 1100 840 L1100 900 L-20 900 Z" fill={SAND} stroke={INK} strokeWidth={6} />
      {[120, 300, 760].map((x, i) => <g key={i}><rect x={x} y={780} width={10} height={70} fill="#7A4A2A" /><path d={`M${x + 5} 780 q -50 10 -70 40 M${x + 5} 780 q 50 10 70 40 M${x + 5} 780 q -10 -40 -50 -50 M${x + 5} 780 q 20 -40 60 -40`} stroke={TEAL2} strokeWidth={14} fill="none" strokeLinecap="round" /></g>)}</> : null}
    <rect y={880} width={1080} height={1040} fill={SEA} />
    {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${((rnd(i) * 1080 + f * (1 + (i % 3))) % 1240) - 160} ${930 + i * 105} q 40 -24 80 0 q 40 24 80 0`} stroke="#fff" strokeWidth={7} fill="none" opacity={0.55} strokeLinecap="round" />)}
    {who}
    {front}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
/** Ana nadando en la superficie: se ve de cintura para arriba. */
const AnaSurf: React.FC<{ f: number; x: number; y?: number; s?: number; e?: any; pose?: any; shake?: number; id: string; flip?: boolean; splash?: number }> = ({ f, x, y = W0, s = 0.6, e = "shock", pose = "idle", shake = 0, id, flip, splash = 0 }) => (
  <g>
    <defs><clipPath id={id}><rect x={0} y={0} width={1080} height={y + 6} /></clipPath></defs>
    <g clipPath={`url(#${id})`}><Person x={x} g={y + 330 * s / 0.6} s={s} f={f} l={ANA} e={e} pose={pose} seed={2} shake={shake} flip={flip} /></g>
    <ellipse cx={x} cy={y + 4} rx={150 * s / 0.6} ry={22} fill="none" stroke="#fff" strokeWidth={6} opacity={0.8} />
    {splash > 0 ? Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={x + (rnd(i + Math.floor(f / 4)) - 0.5) * 360} cy={y - 20 - rnd(i + 3 + Math.floor(f / 4)) * 200 * splash} r={10 + rnd(i + 9) * 16} fill="#fff" stroke={TEAL} strokeWidth={4} />) : null}
  </g>
);
/** Vista bajo el agua: superficie arriba (y 300), rayos de luz, burbujas, fondo de arena. */
const Under: React.FC<{ f: number; children?: React.ReactNode; red?: number; rocks?: number }> = ({ f, children, red = 0, rocks = 0 }) => (
  <V bg={SEA}>
    <defs><linearGradient id="und" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SEA} /><stop offset="1" stopColor={DEEP} /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#und)" />
    <rect width={1080} height={300} fill={SKY} />
    <path d={`M0 300 ${Array.from({ length: 12 }).map((_, i) => `q 45 ${i % 2 ? 14 : -14} 90 0`).join(" ")} L1080 330 L0 330 Z`} fill={SEA} />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${120 + i * 170} 300 L${-60 + i * 170 + Math.sin(f / 40 + i) * 40} 1920 L${30 + i * 170 + Math.sin(f / 40 + i) * 40} 1920 Z`} fill="#fff" opacity={0.05 + 0.03 * Math.sin(f / 25 + i)} />)}
    <path d="M0 1800 Q 270 1760 540 1800 T 1080 1790 L1080 1920 L0 1920 Z" fill={SAND} opacity={0.6} />
    {rocks > 0 ? <g transform={`translate(${(1 - rocks) * 500},0)`}><path d="M760 1920 L800 1300 L900 1180 L1000 1260 L1080 1150 L1080 1920 Z" fill={ROCK} stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M850 1400 l 60 -40 M930 1550 l 80 -30" stroke={INK} strokeWidth={6} /></g> : null}
    {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080 + Math.sin(f / 15 + i) * 12} cy={1920 - ((f * (3 + rnd(i + 5) * 3) + rnd(i + 8) * 1600) % 1600)} r={6 + rnd(i + 2) * 10} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} />)}
    {children}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
/** Ana bajo el agua (cuerpo entero). rot -90 = nadando hacia la izquierda. */
const AnaSwim: React.FC<{ f: number; x: number; y: number; rot?: number; s?: number; kick?: number; e?: any; pose?: any; flip?: boolean }> = ({ f, x, y, rot = 0, s = 0.55, kick = 0, e = "shock", pose = "idle", flip }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}><Person x={0} g={0} s={s} f={f} l={ANA} e={e} pose={pose} walk={kick} seed={2} flip={flip} /></g>
);
/** Vista cenital del mar: Ana en el centro (cabeza + brazos) y el tiburón orbitando. */
const TopSea: React.FC<{ f: number; children?: React.ReactNode; rocks?: number }> = ({ f, children, rocks = 0 }) => (
  <V bg={SEA}>
    {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${((rnd(i) * 1080 + f) % 1240) - 160} ${rnd(i + 20) * 1920} q 40 -20 80 0 q 40 20 80 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.4} />)}
    {rocks > 0 ? <g opacity={rocks}><path d="M0 1480 Q 200 1380 420 1460 Q 560 1520 640 1640 L640 1920 L0 1920 Z" fill={ROCK} stroke={INK} strokeWidth={9} /><path d="M120 1560 l 80 -30 M320 1620 l 60 -20" stroke={INK} strokeWidth={6} /></g> : null}
    {children}
  </V>
);
const AnaTop: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <circle r={150} fill="none" stroke="#fff" strokeWidth={6} opacity={0.6} />
    {[-1, 1].map((k) => <g key={k} transform={`translate(${k * 60},10) rotate(${k * -40})`}><rect x={-20} y={-130} width={40} height={130} rx={18} fill={CM.SKIN} stroke={INK} strokeWidth={6} /></g>)}
    <ellipse cx={0} cy={30} rx={90} ry={50} fill={CORAL} stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={0} r={62} fill={INK} />
    <path d="M-30 -50 q 30 -20 60 0" stroke={CM.SKIN} strokeWidth={8} fill="none" />
    <path d="M0 -70 l -16 -30 l 32 0 Z" fill={MUST} stroke={INK} strokeWidth={4} />
  </g>
);
const SharkTop: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -200 Q 60 -120 50 40 Q 40 160 0 230 Q -40 160 -50 40 Q -60 -120 0 -200 Z" fill={SHARK} stroke={INK} strokeWidth={8} opacity={0.85} />
    <path d="M-50 -20 L-150 60 L-40 40 Z M50 -20 L150 60 L40 40 Z" fill={SHARK2} stroke={INK} strokeWidth={6} opacity={0.85} />
    <path d="M0 220 L-60 300 L0 270 L60 300 Z" fill={SHARK2} stroke={INK} strokeWidth={6} opacity={0.85} />
  </g>
);
const Tag: React.FC<{ f: number; t0: number; x: number; y: number; tx: number; ty: number; text: string; c?: string }> = ({ f, t0, x, y, tx, ty, text, c = MUST }) => {
  const k = gz(f, t0, t0 + 14, 0, 1, "back.out(1.6)");
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)}>
      <path d={`M${tx} ${ty} L${x} ${y}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={x} cy={y} r={14} fill={INK} />
      <g transform={`translate(${tx},${ty}) scale(${k})`}>
        <rect x={-230} y={-52} width={460} height={96} rx={22} fill={c} stroke={INK} strokeWidth={8} />
        <text x={0} y={16} textAnchor="middle" fontFamily={DISPLAY} fontSize={50} fill={CREAM} stroke={INK} strokeWidth={4} paintOrder="stroke">{text}</text>
      </g>
    </g>
  );
};
const Stamp: React.FC<{ f: number; t0: number; text: string; y: number; c?: string; size?: number }> = ({ f, t0, text, y, c = RED, size = 140 }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `rotate(-8deg) scale(${gz(f, t0, t0 + 14, 3, 1, "back.out(1.6)")})`, opacity: gz(f, t0, t0 + 6, 0, 1) }}>
    <div style={{ padding: "10px 46px", border: `18px solid ${c}`, borderRadius: 30, fontFamily: DISPLAY, fontSize: size, color: c, background: "#ffffffaa" }}>{text}</div>
  </div>
);
const Pill: React.FC<{ f: number; t0: number; y: number; text: string; c?: string; icon?: React.ReactNode }> = ({ f, t0, y, text, c = OK, icon }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${pop(f, t0)})` }}><div style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 34px", borderRadius: 26, background: c, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 62, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>{icon}{text}</div></div>
);

// ======================= planos =======================
/** La aleta orbita alrededor de Ana: ángulo a; delante cuando sin(a) > 0. */
const orbit = (f: number, cx: number, r: number, sp = 0.035) => {
  const a = f * sp;
  return { x: cx + Math.cos(a) * r, y: W0 + Math.sin(a) * 90, front: Math.sin(a) > 0, flip: Math.sin(a) < 0, s: 0.9 + Math.sin(a) * 0.25 };
};
// -- fotograma 0: la aleta ya gira alrededor de Ana
const shCircle = (f: number) => {
  const o = orbit(f + 60, 540, 360, 0.05);
  const fin = <Fin x={o.x} y={o.y} s={o.s} flip={o.flip} />;
  return (
    <Frame s={gz(f, 0, 200, 1.35, 1.6)} ox={540} oy={1150} rot={Math.sin(f * 0.7) * 0.5}>
      <Sea f={f} red={f > at("h1", 0.5) ? 0.6 : 0} who={<>{!o.front ? fin : null}<AnaSurf f={f} x={540} e="shock" pose="armsUp" shake={4} id="c0" />{o.front ? fin : null}</>} />
    </Frame>
  );
};
const shCircleOver = (f: number) => (
  <AbsoluteFill>
    {shCircle(f)}
    <Banner f={f} start={at("h1", 0.5)} text="¡TIBURÓN!" y={420} size={130} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
// -- Ana nada lejos de la orilla y ve la aleta
const shSwim = (f: number) => {
  const s0 = L("h2").from, see = at("h2", 0.18);
  return (
    <Frame s={gz(f, s0, s0 + 120, 1.0, 1.15)} ox={540} oy={1150}>
      <Sea f={f} who={<><AnaSurf f={f} x={gz(f, s0, see, 380, 460)} e={f > see ? "shock" : "happy"} pose={f > see ? "armsUp" : "wave"} id="s1" />
        {f > see ? <Fin x={gz(f, see, see + 120, 1000, 820)} y={W0 - 40} s={0.7} /> : null}</>} />
    </Frame>
  );
};
const shSwimOver = (f: number) => (
  <AbsoluteFill>
    {shSwim(f)}
    <CommentChip f={f} start={at("h2", 0.38)} text="Casi todos reaccionan igual…" y={1500} font={DISPLAY} icon={<TriangleAlert size={56} color={RED} strokeWidth={3} />} />
  </AbsoluteFill>
);
// -- promesa: lo que le salva llega al final
const shTease = (f: number) => {
  const s0 = at("h2", 0.7);
  return (
    <V bg={DEEP}>
      <Star x={540} y={960} r={480} n={16} c={SEA2} w={14} f={f} />
      <g transform={`translate(${gz(f, s0, s0 + 40, 500, 0, "power3.out")},0)`}><Shark x={560} y={1400} s={1.2} f={f} c={INK} c2={INK} open={0.4} /></g>
      <text paintOrder="stroke" x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontSize={260} fill={CREAM} stroke={INK} strokeWidth={10} transform={`scale(${pop(f, s0 + 10)})`} style={{ transformOrigin: "540px 680px" }}>?</text>
      <g opacity={ease(f, s0 + 22, s0 + 32, 0, 1)}><text paintOrder="stroke" x={540} y={440} textAnchor="middle" fontFamily={BLOCK} fontSize={56} fill={CREAM} stroke={INK} strokeWidth={5}>LO QUE LE SALVA… AL FINAL</text></g>
    </V>
  );
};
// -- error nº 1: nadar deprisa salpicando (el tiburón se gira hacia ella)
const shSplash = (f: number) => {
  const s0 = L("a1").from;
  return (
    <AbsoluteFill>
      <Frame s={1.2} ox={540} oy={1150}>
        <Sea f={f} red={1} who={<><AnaSurf f={f} x={gz(f, s0, at("a1", 1), 640, 420)} e="shock" pose="armsUp" shake={8} id="sp" splash={1} flip />
          <Fin x={gz(f, s0, at("a1", 1), 980, 760)} y={W0 + 40} s={0.8} /></>} />
      </Frame>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 1:\nCHAPOTEAR"} y={360} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={120} />} />
      <Pill f={f} t0={at("a1", 0.6)} y={700} text="= PEZ HERIDO" c={MUST} icon={<Fish size={62} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- calma: brazadas suaves, sin perderlo de vista
const shSlow = (f: number) => {
  const o = orbit(f, 560, 380, 0.025);
  const fin = <Fin x={o.x} y={o.y} s={o.s * 0.8} flip={o.flip} />;
  return (
    <AbsoluteFill>
      <Frame s={1.25} ox={540} oy={1150}>
        <Sea f={f} who={<>{!o.front ? fin : null}<AnaSurf f={f} x={540} e="neutral" pose="idle" id="sl" flip={o.x < 540} />{o.front ? fin : null}</>} />
      </Frame>
      <Pill f={f} t0={at("a2", 0.3)} y={420} text="DESPACIO" icon={<Waves size={60} color={CREAM} strokeWidth={3} />} />
      <Pill f={f} t0={at("a2", 0.7)} y={560} text="VIGÍLALO" c={TEAL} icon={<Eye size={60} color={CREAM} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- error nº 2: darle la espalda (bajo el agua, el tiburón llega por detrás)
const shBack = (f: number) => {
  const s0 = L("b1").from;
  return (
    <AbsoluteFill>
      <Under f={f} red={f > at("b1", 0.55) ? 1 : 0}>
        <AnaSwim f={f} x={380} y={1100} s={0.6} e="happy" pose="wave" flip />
        <Shark x={gz(f, s0, at("b1", 1), 1500, 860)} y={1250} s={0.85} f={f} flip={false} open={gz(f, at("b1", 0.6), at("b1", 0.8), 0, 0.8)} />
      </Under>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 2:\nDARLE LA ESPALDA"} y={360} size={86} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
      <Pill f={f} t0={at("b1", 0.55)} y={1080} text="¡ATACAN POR SORPRESA!" c={RED} icon={<TriangleAlert size={60} color={CREAM} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- de frente siempre, espalda a las rocas (cenital)
const shFace = (f: number) => {
  const s0 = L("b2").from, rk = at("b2", 0.55);
  const a = (f - s0) * 0.03;
  const cx = gz(f, rk, rk + 50, 540, 360), cy = gz(f, rk, rk + 50, 900, 1260);
  const sx = cx + Math.cos(a) * 340, sy = cy + Math.sin(a) * 340;
  const face = (Math.atan2(sy - cy, sx - cx) * 180) / Math.PI + 90;
  return (
    <TopSea f={f} rocks={gz(f, rk, rk + 20, 0, 1)}>
      <SharkTop x={sx} y={sy} rot={(a * 180) / Math.PI + 180} s={0.75} />
      <AnaTop x={cx} y={cy} rot={face} s={0.9} />
      <Tag f={f} t0={at("b2", 0.12)} x={cx} y={cy - 80} tx={760} ty={420} text="SIEMPRE DE FRENTE" c={TEAL} />
      <Tag f={f} t0={rk + 30} x={260} y={1500} tx={700} ty={1150} text="ESPALDA A LAS ROCAS" c={OK} />
    </TopSea>
  );
};
// -- el tiburón se lanza
const shLunge = (f: number) => {
  const s0 = L("c1").from;
  const k = gz(f, s0 + 10, at("c1", 1), 0, 1, "power2.in");
  return (
    <AbsoluteFill>
      <Frame s={1 + k * 0.3} ox={540} oy={1000} rot={Math.sin(f * 1.7) * k}>
        <Under f={f} red={1}>
          <AnaSwim f={f} x={540} y={1050} s={0.5} e="shock" pose="armsUp" />
          <Shark x={540} y={gz(f, s0, at("c1", 1), 1700, 1350)} s={0.4 + k * 1.1} f={f} rot={-70} open={0.3 + k * 0.7} swim={2} />
        </Under>
      </Frame>
      <Banner f={f} start={at("c1", 0.4)} text="¡SE LANZA!" y={360} size={130} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
    </AbsoluteFill>
  );
};
// -- error nº 3: hacerse la muerta
const shDead = (f: number) => {
  const s0 = L("c2").from;
  return (
    <AbsoluteFill>
      <Under f={f}>
        <AnaSwim f={f} x={gz(f, s0, at("c2", 1), 540, 560)} y={760} rot={90} s={0.55} e="sad" pose="idle" />
        <Shark x={gz(f, s0, at("c2", 1), 1300, 780)} y={1250} s={0.8} f={f} open={0.6} rot={-10} />
      </Under>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 3:\nHACERSE LA MUERTA"} y={360} size={86} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
      <Stamp f={f} t0={at("c2", 0.6)} text="PRESA FÁCIL" y={980} size={110} />
    </AbsoluteFill>
  );
};
// -- golpe en la nariz: falla
const shNose = (f: number) => {
  const s0 = L("d1").from, hit = at("d1", 0.25);
  const reach = gz(f, hit - 12, hit, 0, 1, "power3.in") * (f < hit + 20 ? 1 : gz(f, hit + 20, hit + 40, 1, 0));
  return (
    <AbsoluteFill>
      <Under f={f}>
        <AnaSwim f={f} x={330} y={1250} s={0.62} e="angry" pose={reach > 0.3 ? "point" : "armsUp"} flip />
        <Shark x={gz(f, s0, hit, 980, 860) - (f > hit && f < hit + 12 ? 30 : 0)} y={1000} s={0.75} f={f} open={0.3} />
        {f > hit && f < hit + 16 ? <Star x={560} y={1010} r={90} n={10} c={MUST} w={8} f={f} /> : null}
      </Under>
      <Txt x={540} y={540} s={140} c={MUST} f={f} at0={hit} rot={-6}>¡PUM!</Txt>
      <Pill f={f} t0={at("d1", 0.6)} y={720} text="CASI NO LE HACE NADA" c={CORAL} icon={<X size={60} color={CREAM} strokeWidth={4} />} />
    </AbsoluteFill>
  );
};
// -- respuesta: ojos y branquias
const shAnswer = (f: number) => {
  const s0 = L("z1").from, mk = at("z1", 0.3), go = at("z1", 0.75);
  return (
    <AbsoluteFill>
      <Under f={f}>
        <Shark x={gz(f, go, go + 60, 640, 1500, "power2.in")} y={1050} s={1.15} f={f} marks={gz(f, mk, mk + 14, 0, 1)} />
        {f > go ? <AnaSwim f={f} x={300} y={gz(f, go, go + 120, 1050, 560)} s={0.45} e="sly" pose="armsUp" kick={0.5} /> : null}
      </Under>
      <Banner f={f} start={s0 + 6} text="¡PELEA!" y={320} size={130} color={OK} rot={-4} font={DISPLAY} icon={<Badge icon={Target} bg={CREAM} size={120} />} />
      {f > at("z1", 0.3) && f < go ? <div style={{ position: "absolute", left: 120, top: 640, transform: `scale(${pop(f, at("z1", 0.3))})`, padding: "10px 28px", borderRadius: 24, background: RED, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 64, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>OJOS</div> : null}
      {f > at("z1", 0.45) && f < go ? <div style={{ position: "absolute", left: 430, top: 1290, transform: `scale(${pop(f, at("z1", 0.45))})`, padding: "10px 28px", borderRadius: 24, background: MUST, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 64, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>BRANQUIAS</div> : null}
      <Pill f={f} t0={go + 10} y={1300} text="SALE SIN CHAPOTEAR" icon={<Check size={60} color={CREAM} strokeWidth={4} />} />
    </AbsoluteFill>
  );
};
// -- pregunta final
const shAsk = (f: number) => {
  const z = L("z2").from;
  return (
    <AbsoluteFill>
      <Sea f={f} who={<AnaSurf f={f} x={540} e="sly" pose="wave" id="ak" />} />
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["LO SABÍA", OK, 70, ThumbsUp], ["NI IDEA", CORAL, 560, ThumbsDown]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 450, height: 240, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 20px", textAlign: "center", fontFamily: DISPLAY, fontSize: 64, lineHeight: 1.05, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={64} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={z + 20} text="¿Tú lo sabías?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

// ======================= escenas =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shCircleOver], [L("h2").from, shSwimOver], [at("h2", 0.7), shTease]]} />;
const Chapotea: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shSplash], [L("a2").from, shSlow]]} />;
const Espalda: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shBack], [L("b2").from, shFace]]} />;
const Embiste: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shLunge], [L("c2").from, shDead]]} />;
const Nariz: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shNose]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shAnswer], [L("z2").from, shAsk]]} />;
const SCENES: Record<string, React.FC<S>> = { hook: Hook, chapotea: Chapotea, espalda: Espalda, embiste: Embiste, nariz: Nariz, final: Final };
const ORDER = ["hook", "chapotea", "espalda", "embiste", "nariz", "final"];

export const MarShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s18" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#1F6F8A" font={DISPLAY}
      title={<>¿Qué hacer si te rodea un <span style={{ color: MUST }}>tiburón</span>?</>}
    />
  );
};
export const MarComposition = () => <Composition id="ShortMar" component={MarShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

/** Portada: la aleta junto a Ana y la amenaza en grande. */
const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Frame s={1.6} ox={540} oy={1150}>
        <Sea f={40} red={0.5} who={<><AnaSurf f={40} x={380} e="shock" pose="armsUp" id="po" /><Fin x={760} y={W0 + 30} s={1.1} /></>} />
      </Frame>
      <AbsoluteFill style={{ background: "linear-gradient(#1C1816cc, #1C181600 38%)" }} />
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 150, lineHeight: 0.95, color: CORAL, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-4deg)" }}>UN TIBURÓN<br />TE RODEA…</div>
      <div style={{ position: "absolute", bottom: 120, left: 100, right: 100, padding: "26px 0", borderRadius: 30, background: MUST, border: `10px solid ${INK}`, textAlign: "center", fontFamily: DISPLAY, fontSize: 96, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", transform: "rotate(2deg)" }}>¿QUÉ HACES?</div>
    </AbsoluteFill>
  );
};
export const PortadaMarComposition = () => <Composition id="PortadaMar" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
