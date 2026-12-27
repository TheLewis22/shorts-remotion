// Short 17 (vertical, ≥ 60 s), Cartoon Modern + Fórmula 2.1: ¿Qué hacer si el hielo se rompe y caes al agua helada?
// Amenaza en el primer segundo, tres errores (salir ya, quitarse el abrigo, ponerse de pie) y el truco final.
// Datos: regla 1-10-1 del fisiólogo Gordon Giesbrecht (Univ. de Manitoba): ~1 min de choque por frío (jadeo), ~10 min de
// movimiento útil, ~1 h antes de perder el conocimiento por hipotermia. Salir por donde viniste, patalear en horizontal,
// rodar sin ponerse de pie; si no puedes salir, brazos quietos sobre el hielo para que la ropa se congele y te sujete.
// Mejora: vista en corte bajo el hielo (rayos de luz, burbujas, aire atrapado en el abrigo), grietas que crecen y escarcha.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame, Txt } from "../s11/Sueno";
import { CM, Defs, Person, st, Star, TOMAS } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { ArrowLeft, Check, MessageCircle, Shirt, Snowflake, ThumbsDown, ThumbsUp, TriangleAlert, Wind, X } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, TEAL, TEAL2, CORAL, INK } = CM;
const SKY = "#DCE9EE", SNOW = "#F4F7F8", ICE = "#BFE0EA", ICE2 = "#93C7D6", WATER = "#2F6F8F", DEEP = "#1E4A63", PINE = "#2F5A3A", OK = "#7DBA6A", RED = "#D9534F", COAT = "#E07A3F";
const G = 1500; // nivel del hielo en vista lateral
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
const SnowPine: React.FC<{ x: number; b: number; h: number; o?: number }> = ({ x, b, h, o = 1 }) => (
  <g opacity={o}>
    <rect x={x - h * 0.05} y={b - h * 0.18} width={h * 0.1} height={h * 0.18} fill="#5E3820" stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((i) => {
      const y0 = b - h * 0.15 - i * h * 0.27, w = h * (0.42 - i * 0.1);
      return (
        <g key={i}>
          <path d={`M${x - w} ${y0} L${x} ${y0 - h * 0.42} L${x + w} ${y0} Z`} fill={PINE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M${x - w * 0.35} ${y0 - h * 0.27} L${x} ${y0 - h * 0.42} L${x + w * 0.35} ${y0 - h * 0.27} q ${-w * 0.18} 14 ${-w * 0.35} 0 q ${-w * 0.18} 14 ${-w * 0.35} 0 Z`} fill={SNOW} />
        </g>
      );
    })}
  </g>
);
/** Copos que caen. */
const Flakes: React.FC<{ f: number; n?: number }> = ({ f, n = 26 }) => (
  <>{Array.from({ length: n }).map((_, i) => <circle key={i} cx={(rnd(i) * 1080 + Math.sin(f / 30 + i) * 30) % 1080} cy={(rnd(i + 50) * 1920 + f * (2 + rnd(i + 9) * 2)) % 1920} r={5 + rnd(i + 3) * 7} fill="#fff" opacity={0.8} />)}</>
);
/** Grietas que crecen desde (x,y): k 0..1. */
const Cracks: React.FC<{ x: number; y: number; k: number; s?: number; seed?: number }> = ({ x, y, k, s = 1, seed = 0 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${s},${s * 0.35})`}>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2 + rnd(i + seed) * 0.6, len = (220 + rnd(i + seed + 20) * 260) * k;
        const mx = Math.cos(a + 0.3) * len * 0.5, my = Math.sin(a + 0.3) * len * 0.5;
        return <path key={i} d={`M0 0 L${mx} ${my} L${Math.cos(a) * len} ${Math.sin(a) * len}`} stroke={INK} strokeWidth={7 / s} fill="none" strokeLinejoin="round" />;
      })}
    </g>
  );
};
/** Lago helado visto de lado: cielo, pinos nevados, hielo. hole = agujero en x (null = sin agujero). */
const Lake: React.FC<{ f: number; who?: React.ReactNode; front?: React.ReactNode; hole?: number | null; crack?: number; cx?: number; red?: number }> = ({ f, who, front, hole = null, crack = 0, cx = 540, red = 0 }) => (
  <V bg={SKY}>
    <circle cx={800} cy={300} r={80} fill="#FFF3C4" stroke={INK} strokeWidth={7} />
    <path d="M-100 1060 L220 760 L480 980 L760 720 L1200 1060 Z" fill={TEAL2} opacity={0.5} />
    {Array.from({ length: 9 }).map((_, i) => <SnowPine key={i} x={i * 140 - 40} b={1080} h={280 + rnd(i) * 120} o={0.85} />)}
    <rect y={1060} width={1080} height={860} fill={ICE} />
    {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1080} ${1120 + i * 110} l 180 -30`} stroke="#fff" strokeWidth={8} opacity={0.7} strokeLinecap="round" />)}
    {hole !== null ? (
      <g>
        <ellipse cx={hole} cy={G} rx={230} ry={62} fill={DEEP} stroke={INK} strokeWidth={8} />
        <ellipse cx={hole} cy={G + 10} rx={190} ry={40} fill={WATER} />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={hole} cy={G + 10} rx={(80 + ((f * 2 + i * 40) % 120))} ry={(20 + ((f * 2 + i * 40) % 120) / 4)} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - ((f * 2 + i * 40) % 120) / 120} />)}
      </g>
    ) : null}
    <Cracks x={cx} y={G} k={crack} />
    {who}
    {front}
    <Flakes f={f} />
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
/** Tomás de pie (s ≈ 0.62 → 560 px). coat = abrigo naranja encima. */
const Tomas: React.FC<{ f: number; x?: number; g?: number; s?: number; e?: any; pose?: any; walk?: number; shake?: number; flip?: boolean; talk?: boolean; tilt?: number }> = ({ f, x = 540, g = G, s = 0.62, e = "shock", pose = "idle", walk = 0, shake = 0, flip, talk, tilt = 0 }) => (
  <g>
    <Person x={x} g={g} s={s} f={f} l={{ ...TOMAS, shirt: COAT }} e={e} pose={pose} walk={walk} seed={1} shake={shake} flip={flip} talk={talk} tilt={tilt} />
    <rect x={x - 90 * s} y={g - 870 * s} width={180 * s} height={40 * s} rx={16 * s} fill={CORAL} stroke={INK} strokeWidth={5} />
  </g>
);
/** Tomás metido en el agujero: solo se ve por encima de la línea del agua. sink = cuánto se hunde (px). */
const InHole: React.FC<{ f: number; x: number; s?: number; sink?: number; e?: any; pose?: any; shake?: number; id: string; frost?: number }> = ({ f, x, s = 0.62, sink = 330, e = "shock", pose = "armsUp", shake = 0, id, frost = 0 }) => (
  <g>
    <defs><clipPath id={id}><rect x={0} y={0} width={1080} height={G + 8} /></clipPath></defs>
    <g clipPath={`url(#${id})`}><Tomas f={f} x={x} g={G + sink} s={s} e={e} pose={pose} shake={shake} /></g>
    <Frost x={x} y={G + sink - 560 * s} k={frost} />
    <ellipse cx={x} cy={G + 6} rx={150} ry={26} fill="none" stroke="#fff" strokeWidth={6} opacity={0.8} />
  </g>
);
/** Escarcha (cristales blancos) alrededor de un punto, k 0..1. */
const Frost: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 170 }) => (
  k <= 0 ? null : <g>{Array.from({ length: 18 }).map((_, i) => {
    const a = rnd(i + 30) * Math.PI * 2, d = rnd(i + 70) * r;
    return k * 18 > i ? <g key={i} transform={`translate(${x + Math.cos(a) * d},${y + Math.sin(a) * d}) rotate(${i * 20})`}>{[0, 60, 120].map((q) => <rect key={q} x={-3} y={-18} width={6} height={36} fill="#fff" stroke={TEAL} strokeWidth={1.5} transform={`rotate(${q})`} />)}</g> : null;
  })}</g>
);
/** Aliento: nubecitas que salen de la boca. fast = jadeo. */
const Breath: React.FC<{ f: number; x: number; y: number; fast?: boolean }> = ({ f, x, y, fast }) => {
  const per = fast ? 14 : 48;
  return <>{[0, 1].map((i) => {
    const t = ((f + i * per / 2) % per) / per;
    return <circle key={i} cx={x + t * 90} cy={y - t * 40} r={14 + t * 36} fill="#fff" stroke={INK} strokeWidth={4} opacity={(1 - t) * 0.9} />;
  })}</>;
};
/** Vista en corte bajo el hielo: losa de hielo arriba (y 560–640), agua con rayos de luz y burbujas. gap = hueco del agujero. */
const Cut: React.FC<{ f: number; children?: React.ReactNode; gap?: [number, number]; red?: number; top?: React.ReactNode }> = ({ f, children, gap = [380, 700], red = 0, top }) => (
  <V bg={WATER}>
    <rect y={0} width={1080} height={600} fill={SKY} />
    {top}
    <defs><linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WATER} /><stop offset="1" stopColor={DEEP} /></linearGradient></defs>
    <rect y={600} width={1080} height={1320} fill="url(#deep)" />
    {Array.from({ length: 6 }).map((_, i) => {
      const x = gap[0] + (gap[1] - gap[0]) * (i / 5);
      return <path key={i} d={`M${x} 620 L${x - 260 + Math.sin(f / 40 + i) * 40} 1920 L${x - 180 + Math.sin(f / 40 + i) * 40} 1920 Z`} fill="#fff" opacity={0.06 + 0.03 * Math.sin(f / 25 + i)} />;
    })}
    {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080 + Math.sin(f / 15 + i) * 12} cy={1920 - ((f * (3 + rnd(i + 5) * 3) + rnd(i + 8) * 1920) % 1320)} r={6 + rnd(i + 2) * 10} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} />)}
    <rect x={0} y={560} width={gap[0]} height={80} fill={ICE} stroke={INK} strokeWidth={8} />
    <rect x={gap[1]} y={560} width={1080 - gap[1]} height={80} fill={ICE} stroke={INK} strokeWidth={8} />
    {[[60, 580], [880, 590]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l 120 30`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />)}
    {children}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
/** Tomás bajo el agua en vista de corte: cuerpo vertical (rot 0) u horizontal (rot -90 → cabeza a la izquierda). */
const Swim: React.FC<{ f: number; x: number; y: number; rot?: number; s?: number; kick?: number; e?: any; pose?: any; air?: number }> = ({ f, x, y, rot = 0, s = 0.62, kick = 0, e = "shock", pose = "armsUp", air = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <Tomas f={f} x={0} g={0} s={s} e={e} pose={pose} walk={kick} />
    {air > 0 ? Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={(rnd(i + 40) - 0.5) * 130 * s * 1.6} cy={-260 * s - rnd(i + 60) * 200 * s} r={(10 + rnd(i) * 10) * air} fill="#fff" stroke={TEAL} strokeWidth={3} opacity={0.9} />) : null}
  </g>
);
/** Hielo visto desde arriba con agujero en (hx,hy) y huellas de patines que llegan desde la izquierda. */
const TopIce: React.FC<{ f: number; children?: React.ReactNode; hx?: number; hy?: number; tracks?: number }> = ({ f, children, hx = 620, hy = 900, tracks = 1 }) => (
  <V bg={ICE}>
    {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1080} ${rnd(i + 16) * 1920} l 160 -40`} stroke="#fff" strokeWidth={8} opacity={0.6} strokeLinecap="round" />)}
    <rect x={0} y={1640} width={1080} height={280} fill={SNOW} />
    <path d="M0 1640 Q 270 1600 540 1640 T 1080 1640" fill={SNOW} stroke={INK} strokeWidth={6} />
    {[0, 1].map((k) => <path key={k} d={`M-40 ${hy + 60 + k * 40} C 200 ${hy + 160 + k * 30}, 380 ${hy - 40 + k * 30}, ${hx - 200} ${hy + k * 30}`} stroke={ICE2} strokeWidth={9} fill="none" strokeDasharray={`${1200 * tracks} 2000`} strokeLinecap="round" />)}
    <path d={`M${hx - 230} ${hy} Q ${hx - 200} ${hy - 160} ${hx} ${hy - 150} Q ${hx + 220} ${hy - 140} ${hx + 220} ${hy} Q ${hx + 210} ${hy + 160} ${hx} ${hy + 160} Q ${hx - 230} ${hy + 160} ${hx - 230} ${hy} Z`} fill={DEEP} stroke={INK} strokeWidth={9} />
    {[0, 1].map((i) => <circle key={i} cx={hx} cy={hy} r={60 + ((f * 2 + i * 60) % 120)} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - ((f * 2 + i * 60) % 120) / 120} />)}
    {children}
    <Flakes f={f} n={14} />
  </V>
);
/** Tomás visto desde arriba, tumbado (cabeza hacia -y). roll = grados de giro del cuerpo sobre sí mismo (se ve como franjas). */
const TomasTop: React.FC<{ x: number; y: number; rot?: number; s?: number; arms?: number; roll?: number }> = ({ x, y, rot = 0, s = 1, arms = 1, roll = 0 }) => {
  const sq = Math.abs(Math.cos((roll * Math.PI) / 180)) * 0.35 + 0.65;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s * sq},${s})`}>
      {[-1, 1].map((k) => <rect key={k} x={k * 40 - 30} y={110} width={60} height={290} rx={26} fill={CM.PANTS} stroke={INK} strokeWidth={7} />)}
      <rect x={-100} y={-170} width={200} height={300} rx={44} fill={COAT} stroke={INK} strokeWidth={8} />
      <path d={`M${-90 + ((roll / 4) % 60)} -170 L${-90 + ((roll / 4) % 60)} 130`} stroke={INK} strokeWidth={5} opacity={0.4} />
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${k * 92},-150) rotate(${k * (20 + arms * 140)})`}>
          <rect x={-24} y={0} width={48} height={150} rx={22} fill={COAT} stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={158} r={28} fill={CM.SKIN} stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <circle cx={0} cy={-230} r={80} fill="#3a2a22" stroke={INK} strokeWidth={6} />
      <rect x={-70} y={-300} width={140} height={34} rx={14} fill={CORAL} stroke={INK} strokeWidth={5} />
    </g>
  );
};
/** Etiqueta con flecha. */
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
/** Reloj circular: k 1→0 de arco restante, con etiqueta. */
const Clock: React.FC<{ f: number; x: number; y: number; r?: number; k: number; label: string; c?: string; t0: number }> = ({ f, x, y, r = 150, k, label, c = MUST, t0 }) => {
  const sc = gz(f, t0, t0 + 16, 0, 1, "back.out(1.6)");
  if (sc <= 0) return null;
  const C = 2 * Math.PI * r;
  return (
    <div style={{ position: "absolute", left: x - r - 20, top: y - r - 20, width: 2 * r + 40, height: 2 * r + 40, transform: `scale(${sc})` }}>
      <svg width={2 * r + 40} height={2 * r + 40}>
        <circle cx={r + 20} cy={r + 20} r={r} fill={CREAM} stroke={INK} strokeWidth={12} />
        <circle cx={r + 20} cy={r + 20} r={r - 26} fill="none" stroke={c} strokeWidth={40} strokeDasharray={`${(C * (r - 26) / r) * k} 9999`} transform={`rotate(-90 ${r + 20} ${r + 20})`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: r * 0.42, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", textAlign: "center", lineHeight: 0.95 }}>{label}</div>
    </div>
  );
};
const Stamp: React.FC<{ f: number; t0: number; text: string; y: number; c?: string; size?: number }> = ({ f, t0, text, y, c = RED, size = 140 }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `rotate(-8deg) scale(${gz(f, t0, t0 + 14, 3, 1, "back.out(1.6)")})`, opacity: gz(f, t0, t0 + 6, 0, 1) }}>
    <div style={{ padding: "10px 46px", border: `18px solid ${c}`, borderRadius: 30, fontFamily: DISPLAY, fontSize: size, color: c, background: "#ffffffaa" }}>{text}</div>
  </div>
);

// ======================= planos =======================
// -- fotograma 0: el hielo ya cruje bajo los patines; a los pocos fotogramas se rompe y Tomás cae
const shCrack = (f: number) => {
  const brk = at("h1", 0.35);
  const sink = gz(f, brk, brk + 18, 0, 380, "power2.in");
  return (
    <Frame s={gz(f, 0, brk + 30, 1.35, 1.6)} ox={540} oy={1300} rot={f > brk ? Math.sin(f * 1.4) * 1.2 : Math.sin(f * 0.9) * 0.4}>
      <Lake f={f} crack={gz(f, 0, brk, 0.25, 1, "power2.in")} hole={f > brk ? 540 : null} red={f > brk ? 1 : 0}
        who={f <= brk ? <Tomas f={f} x={540} e="shock" pose="armsUp" shake={5} /> : <InHole f={f} x={540} sink={330 + sink * 0.3} shake={6} id="hk" />}
        front={f > brk && f < brk + 30 ? <>{Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={540 + (rnd(i) - 0.5) * 520 * ((f - brk) / 30)} cy={G - 40 - Math.sin(((f - brk) / 30) * Math.PI) * (200 + rnd(i + 4) * 200)} r={14 + rnd(i + 2) * 18} fill="#fff" stroke={TEAL} strokeWidth={4} />)}</> : null} />
    </Frame>
  );
};
const shCrackOver = (f: number) => (
  <AbsoluteFill>
    {shCrack(f)}
    <Banner f={f} start={at("h1", 0.6)} text="¡AGUA HELADA!" y={420} size={100} color={TEAL} rot={-4} font={DISPLAY} icon={<Badge icon={Snowflake} bg={CREAM} size={120} />} />
  </AbsoluteFill>
);
// -- antes: Tomás patina feliz por el lago (cámara se aleja)
const shSkate = (f: number) => {
  const s0 = L("h2").from;
  return (
    <Frame s={gz(f, s0, s0 + 120, 1.2, 1.0)} ox={540} oy={1400}>
      <Lake f={f} crack={0} who={<Tomas f={f} x={gz(f, s0, at("h2", 0.6), 260, 760)} e="happy" pose="wave" walk={0.8} tilt={-6} />} />
    </Frame>
  );
};
const shSkateOver = (f: number) => (
  <AbsoluteFill>
    {shSkate(f)}
    <CommentChip f={f} start={at("h2", 0.3)} text="Casi todos lo hacen mal…" y={1000} font={DISPLAY} icon={<TriangleAlert size={56} color={RED} strokeWidth={3} />} />
  </AbsoluteFill>
);
// -- promesa: lo que le salva llega al final
const shTease = (f: number) => {
  const s0 = at("h2", 0.7);
  return (
    <V bg={DEEP}>
      <Star x={540} y={960} r={480} n={16} c={WATER} w={14} f={f} />
      <g transform={`translate(0,${gz(f, s0, s0 + 30, 300, 0, "power3.out")})`}><Swim f={f} x={540} y={1500} s={0.75} e="shock" /></g>
      <text paintOrder="stroke" x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontSize={260} fill={CREAM} stroke={INK} strokeWidth={10} transform={`scale(${pop(f, s0 + 10)})`} style={{ transformOrigin: "540px 680px" }}>?</text>
      <g opacity={ease(f, s0 + 22, s0 + 32, 0, 1)}><text paintOrder="stroke" x={540} y={440} textAnchor="middle" fontFamily={BLOCK} fontSize={56} fill={CREAM} stroke={INK} strokeWidth={5}>LO QUE LE SALVA… AL FINAL</text></g>
    </V>
  );
};
// -- error nº 1: intentar salir enseguida (jadeo, se hunde)
const shPanic = (f: number) => {

  const bob = Math.sin(f / 4) * 40;
  const gulp = f > at("a1", 0.7) && f < at("a1", 0.85);
  return (
    <Frame s={1.35} ox={540} oy={1450}>
      <Lake f={f} hole={540} red={1}
        who={<><InHole f={f} x={540} sink={300 + bob + (gulp ? 140 : 0)} shake={8} id="pa" />{!gulp ? <Breath f={f} x={600} y={G + 300 + bob - 640 * 0.62} fast /> : null}</>}
        front={<>{Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={540 + Math.sin(f / 3 + i) * 220} cy={G - 30 - Math.abs(Math.sin(f / 5 + i)) * 120} r={14} fill="#fff" stroke={TEAL} strokeWidth={4} />)}</>} />
    </Frame>
  );
};
const shPanicOver = (f: number) => (
  <AbsoluteFill>
    {shPanic(f)}
    <Banner f={f} start={L("a1").from + 6} text={"ERROR Nº 1:\nSALIR YA"} y={360} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={120} />} />
    <Banner f={f} start={at("a1", 0.4)} text="¡JADEA!" y={680} size={96} color={MUST} rot={4} font={DISPLAY} icon={<Badge icon={Wind} bg={CORAL} size={100} />} />
  </AbsoluteFill>
);
// -- calma: cabeza fuera, respira despacio, reloj de 1 minuto
const shCalm = (f: number) => {
  const c0 = at("a2", 0.6);
  const left = Math.max(0, 60 - Math.floor(gz(f, c0, L("a2").from + L("a2").dur, 0, 60)));
  return (
    <AbsoluteFill>
      <Frame s={1.3} ox={540} oy={1450}>
        <Lake f={f} hole={540} who={<><InHole f={f} x={540} sink={300 + Math.sin(f / 30) * 10} e={f > c0 ? "neutral" : "shock"} pose="idle" id="ca" /><Breath f={f} x={600} y={G + 300 - 640 * 0.62} /></>} />
      </Frame>
      <Clock f={f} t0={at("a2", 0.55)} x={540} y={700} k={left / 60} label={left ? `${left} S` : "1 MIN"} c={OK} />
      <Txt x={540} y={430} s={110} c={OK} f={f} at0={at("a2", 0.25)} rot={-4}>RESPIRA</Txt>
    </AbsoluteFill>
  );
};
// -- 10 minutos: corte bajo el hielo, reloj que baja y escarcha en brazos y piernas
const shTen = (f: number) => {
  const s0 = L("b1").from;
  const mins = 10 - Math.floor(gz(f, s0 + 20, s0 + L("b1").dur, 0, 9.5));
  const fr = gz(f, at("b1", 0.5), at("b1", 1), 0, 1);
  return (
    <AbsoluteFill>
      <Cut f={f}>
        <Swim f={f} x={540} y={1300} s={0.62} e="shock" pose="armsUp" kick={0.6 * (1 - fr)} />
        <Frost x={430} y={880} k={fr} r={110} /><Frost x={650} y={880} k={fr} r={110} />
        <Frost x={500} y={1240} k={fr} r={90} /><Frost x={590} y={1240} k={fr} r={90} />
      </Cut>
      <Clock f={f} t0={s0 + 6} x={540} y={420} r={120} k={mins / 10} label={`${mins} MIN`} c={CORAL} />
    </AbsoluteFill>
  );
};
// -- error nº 2: quitarse el abrigo (la ropa guarda aire y flota)
const shCoat = (f: number) => {
  const s0 = L("b2").from, yes = at("b2", 0.55);
  return (
    <AbsoluteFill>
      <Cut f={f}>
        <Swim f={f} x={540} y={gz(f, s0, yes, 1500, 1280, "power2.out")} s={0.62} e={f > yes ? "neutral" : "shock"} pose="idle" air={gz(f, at("b2", 0.3), at("b2", 0.5), 0, 1)} />
      </Cut>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 2:\nQUITARSE EL ABRIGO"} y={330} size={76} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
      <Banner f={f} start={at("b2", 0.3)} text="LA ROPA GUARDA AIRE" y={1560} size={76} color={TEAL} rot={3} font={DISPLAY} icon={<Badge icon={Shirt} bg={MUST} size={96} />} />
      {f > yes ? <div style={{ position: "absolute", left: 0, right: 0, top: 1720, display: "flex", justifyContent: "center", transform: `scale(${pop(f, yes)})` }}><div style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 34px", borderRadius: 26, background: OK, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 62, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}><Check size={60} color={CREAM} strokeWidth={4} />SE LO DEJA PUESTO</div></div> : null}
    </AbsoluteFill>
  );
};
// -- se gira hacia donde vino (vista cenital con las huellas de patines)
const shTurn = (f: number) => {
  const s0 = L("c1").from;
  const rot = gz(f, at("c1", 0.15), at("c1", 0.4), 90, -90, "power2.inOut");
  const arms = gz(f, at("c1", 0.75), at("c1", 0.95), 0, 1);
  return (
    <TopIce f={f} tracks={gz(f, s0, s0 + 40, 0, 1)}>
      <g transform={`translate(${gz(f, at("c1", 0.75), at("c1", 0.95), 620, 520)},900)`}>
        <g transform={`rotate(${rot})`}><circle cx={0} cy={-60} r={70} fill="#3a2a22" stroke={INK} strokeWidth={6} /><rect x={-60} y={-120} width={120} height={30} rx={12} fill={CORAL} stroke={INK} strokeWidth={5} />
          {[-1, 1].map((k) => <g key={k} transform={`translate(${k * 70},-20) rotate(${k * (30 + arms * 120) + 180})`}><rect x={-22} y={0} width={44} height={130} rx={20} fill={COAT} stroke={INK} strokeWidth={6} /></g>)}
          <path d="M-90 10 Q 0 50 90 10" stroke={COAT} strokeWidth={30} fill="none" strokeLinecap="round" /></g>
      </g>
      <Tag f={f} t0={at("c1", 0.15)} x={300} y={960} tx={300} ty={680} text="POR DONDE VINO" c={TEAL} />
      <Tag f={f} t0={at("c1", 0.45)} x={200} y={1000} tx={330} ty={1300} text="¡AGUANTÓ SU PESO!" c={OK} />
    </TopIce>
  );
};
const shTurnOver = (f: number) => (
  <AbsoluteFill>
    {shTurn(f)}
    <Banner f={f} start={L("c1").from + 6} text="GÍRATE" y={330} size={110} color={MUST} rot={-4} font={DISPLAY} icon={<Badge icon={ArrowLeft} bg={CREAM} size={110} />} />
  </AbsoluteFill>
);
// -- patalea en horizontal y se arrastra sobre el hielo (corte)
const shKick = (f: number) => {
  const s0 = L("c2").from, out = at("c2", 0.55);
  const rot = gz(f, s0, at("c2", 0.35), 0, -90, "power2.inOut");
  const x = gz(f, out, at("c2", 1), 820, 640, "power2.inOut");
  const y = gz(f, s0, out, 980, 530, "power2.out");
  return (
    <Cut f={f} gap={[380, 820]}>
      <Swim f={f} x={x} y={y} rot={rot} s={0.62} e="angry" pose="armsUp" kick={2.2} />
      <Tag f={f} t0={at("c2", 0.15)} x={800} y={900} tx={760} ty={1100} text="PATALEA" c={CORAL} />
      <Tag f={f} t0={at("c2", 0.35)} x={460} y={560} tx={460} ty={1280} text="EN HORIZONTAL" c={TEAL} />
    </Cut>
  );
};
// -- error nº 3: ponerse de pie (todo el peso en un punto)
const shStand = (f: number) => {
  const s0 = L("d1").from, brk = at("d1", 0.75);
  const up = gz(f, s0 + 10, at("d1", 0.3), 0, 1);
  return (
    <Frame s={1.25} ox={540} oy={1450} rot={f > brk ? Math.sin(f * 1.4) * 1 : 0}>
      <Lake f={f} hole={180} crack={gz(f, at("d1", 0.5), brk, 0, 1, "power2.in")} cx={600} red={f > brk ? 1 : 0}
        who={<><Tomas f={f} x={600} g={G + (f > brk ? gz(f, brk, brk + 14, 0, 260) : 0)} s={0.62 * (0.6 + up * 0.4)} e="shock" pose="armsUp" shake={f > at("d1", 0.5) ? 4 : 0} />
          {f > at("d1", 0.4) && f < brk ? <path d={`M600 ${G - 760} L600 ${G - 600} M560 ${G - 650} L600 ${G - 600} L640 ${G - 650}`} stroke={RED} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}</>} />
    </Frame>
  );
};
const shStandOver = (f: number) => (
  <AbsoluteFill>
    {shStand(f)}
    <Banner f={f} start={L("d1").from + 6} text={"ERROR Nº 3:\nPONERSE DE PIE"} y={330} size={96} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
    <Stamp f={f} t0={at("d1", 0.75) + 4} text="¡CRAC!" y={720} />
  </AbsoluteFill>
);
// -- rueda tumbado hasta la orilla (cenital)
const shRoll = (f: number) => {
  const s0 = L("d2").from;
  const k = gz(f, s0 + 10, at("d2", 0.9), 0, 1, "power1.inOut");
  return (
    <TopIce f={f} tracks={1} hx={540} hy={560}>
      <TomasTop x={540} y={gz(f, s0 + 10, at("d2", 0.9), 820, 1250)} rot={90} s={0.75} roll={k * 1440} arms={1} />
      <Tag f={f} t0={at("d2", 0.15)} x={460} y={1000} tx={280} ty={1250} text="RUEDA" c={OK} />
      <Tag f={f} t0={at("d2", 0.6)} x={540} y={1180} tx={600} ty={400} text="LEJOS DEL AGUJERO" c={TEAL} />
    </TopIce>
  );
};
// -- respuesta: regla 1-10-1 y el truco de los brazos congelados
const shAnswer = (f: number) => {
  const s0 = L("z1").from, tr = at("z1", 0.18), fr = gz(f, at("z1", 0.4), at("z1", 0.62), 0, 1);
  return (
    <AbsoluteFill>
      <Frame s={1.55} ox={540} oy={1460}>
        <Lake f={f} hole={540} who={<><InHole f={f} x={540} sink={360} e={f > at("z1", 0.75) ? "sly" : "neutral"} pose="hold" id="an" />
          <rect x={300} y={G - 40} width={150} height={44} rx={20} fill={COAT} stroke={INK} strokeWidth={6} /><rect x={630} y={G - 40} width={150} height={44} rx={20} fill={COAT} stroke={INK} strokeWidth={6} />
          <Frost x={370} y={G - 20} k={fr} r={80} /><Frost x={710} y={G - 20} k={fr} r={80} /></>} />
      </Frame>
      {f < tr ? <Txt x={540} y={520} s={110} c={MUST} f={f} at0={s0 + 4} rot={-4}>¿Y SI NO SALE?</Txt> : null}
      <Banner f={f} start={tr} text="TRUCO FINAL" y={300} size={100} color={MUST} rot={-4} font={DISPLAY} icon={<Badge icon={Snowflake} bg={TEAL} size={110} />} />
      {f > at("z1", 0.3) ? <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", transform: `scale(${pop(f, at("z1", 0.3))})` }}><div style={{ padding: "12px 34px", borderRadius: 26, background: TEAL, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 64, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>BRAZOS QUIETOS SOBRE EL HIELO</div></div> : null}
      {f > at("z1", 0.5) ? <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center", transform: `scale(${pop(f, at("z1", 0.5))})` }}><div style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 30px", borderRadius: 26, background: CREAM, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 56, color: INK }}><Snowflake size={56} color={TEAL} strokeWidth={3} />LA ROPA SE PEGA</div></div> : null}
      <Clock f={f} t0={at("z1", 0.78)} x={540} y={1000} r={150} k={1} label="≈1 HORA" c={OK} />
    </AbsoluteFill>
  );
};
// -- pregunta final
const shAsk = (f: number) => {
  const z = L("z2").from;
  return (
    <AbsoluteFill>
      <Lake f={f} who={<Tomas f={f} x={540} e="sly" pose="shrug" />} />
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["ME LO QUITO", CORAL, 70, ThumbsDown], ["ME LO DEJO", OK, 560, ThumbsUp]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 450, height: 240, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 20px", textAlign: "center", fontFamily: DISPLAY, fontSize: 60, lineHeight: 1.05, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={64} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={z + 20} text="¿Y tú, el abrigo?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

// ======================= escenas =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shCrackOver], [L("h2").from, shSkateOver], [at("h2", 0.7), shTease]]} />;
const Minuto: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shPanicOver], [L("a2").from, shCalm]]} />;
const Diez: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTen], [L("b2").from, shCoat]]} />;
const Salida: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTurnOver], [L("c2").from, shKick]]} />;
const Rueda: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shStandOver], [L("d2").from, shRoll]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shAnswer], [L("z2").from, shAsk]]} />;
const SCENES: Record<string, React.FC<S>> = { hook: Hook, minuto: Minuto, diez: Diez, salida: Salida, rueda: Rueda, final: Final };
const ORDER = ["hook", "minuto", "diez", "salida", "rueda", "final"];

export const HieloShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s17" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#2F6F8F" font={DISPLAY}
      title={<>¿Qué hacer si caes al <span style={{ color: MUST }}>agua helada</span>?</>}
    />
  );
};
export const HieloComposition = () => <Composition id="ShortHielo" component={HieloShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

/** Portada: Tomás en el agujero del hielo y la amenaza en grande. */
const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Frame s={1.5} ox={540} oy={1500}>
        <Lake f={40} hole={540} crack={1} cx={540} red={0.5} who={<InHole f={40} x={540} sink={320} shake={0} id="po" frost={0.4} />} />
      </Frame>
      <AbsoluteFill style={{ background: "linear-gradient(#1C1816cc, #1C181600 38%)" }} />
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 160, lineHeight: 0.95, color: "#BFE0EA", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-4deg)" }}>EL HIELO<br />SE ROMPE…</div>
      <div style={{ position: "absolute", bottom: 120, left: 100, right: 100, padding: "26px 0", borderRadius: 30, background: MUST, border: `10px solid ${INK}`, textAlign: "center", fontFamily: DISPLAY, fontSize: 96, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", transform: "rotate(2deg)" }}>¿QUÉ HACES?</div>
    </AbsoluteFill>
  );
};
export const PortadaHieloComposition = () => <Composition id="PortadaHielo" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
