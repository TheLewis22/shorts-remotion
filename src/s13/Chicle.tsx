// Short 13 (vertical), estilo Cartoon Modern (años 50, animación "a cuatros"), Fórmula 2.1:
// ¿Qué pasa si te tragas un chicle? Tomás (8 años) contra el mito de su hermana ("7 años pegado").
// Mejora: un único mundo vertical del cuerpo (boca → esófago → estómago-fábrica → intestino) que la cámara recorre siguiendo al chicle.
import React from "react";
import { AbsoluteFill, Composition, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame, Txt } from "../s11/Sueno";
import { CM, CMLook, Defs, MAMA, NINO, Person, st, Star, TOMAS } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { Bola3D, Tubo3D } from "./Tubo3D";
import { ArrowDown, ArrowRight, CalendarCheck, Check, Citrus, Droplets, Flag, Hospital, MessageCircle, PartyPopper, Ruler, Scale, Stethoscope, ThumbsDown, ThumbsUp, Timer, X } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, MUST2, TEAL, TEAL2, CORAL, CORAL2, INK } = CM;
const PINK = "#EE8FA8", PINK2 = "#C9667F", ACID = "#C8D85A", FLESH = "#5A2622", WALL = "#C46A5A", OK = "#7DBA6A";
const SIS: CMLook = { ...MAMA, shirt: MUST, sleeve: MUST2, pants: MUST2, lips: undefined };
const KID2: CMLook = { ...NINO, shirt: TEAL, sleeve: TEAL2, hair: INK };
const KID3: CMLook = { ...NINO, style: "flip", shirt: CORAL, sleeve: CORAL2, skirt: true, lashes: true, hair: "#7A4A26" };
const DOC: CMLook = { ...TOMAS, shirt: "#F4F1E8", sleeve: "#DCD6C6", stripes: undefined, tie: TEAL2, style: "bald", pants: "#5B6670" };
const tB = (b: number) => (st(b) / 4) % 2; // alterna 0/1 cada 4 fotogramas

// ======================= piezas =======================
/** Lienzo vertical Cartoon Modern con grano. */
const V: React.FC<{ children: React.ReactNode; bg?: string; sepia?: boolean }> = ({ children, bg = CREAM, sepia }) => (
  <AbsoluteFill style={{ filter: sepia ? "sepia(0.75) contrast(1.05)" : undefined }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      <rect width={1080} height={1920} fill={bg} />
      {children}
      <rect width={1080} height={1920} filter="url(#cmGrain)" />
    </svg>
  </AbsoluteFill>
);

/** El chicle protagonista: goma rosa con cara. e: happy | shock | sly | sad. sq = aplastado (−1..1). */
export const Gum: React.FC<{ x: number; y: number; s?: number; f: number; e?: "happy" | "shock" | "sly" | "sad"; sq?: number; rot?: number; wave?: boolean }> = ({ x, y, s = 1, f, e = "happy", sq = 0, rot = 0, wave }) => {
  const t = st(f), blink = (t % 150) < 8 && e !== "shock";
  const arm = wave ? Math.sin(t / 4) * 30 : 0;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s * (1 + sq * 0.35)},${s * (1 - sq * 0.35)})`}>
      <path d={`M-96 -10 Q -150 ${-60 - arm} -150 ${-110 - arm}`} stroke={PINK2} strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d="M96 -10 Q 140 20 150 60" stroke={PINK2} strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d="M-96 -30 Q -104 -92 -40 -98 Q 6 -112 54 -94 Q 104 -86 98 -28 Q 108 34 70 62 Q 20 82 -30 72 Q -98 66 -96 -30 Z" fill={PINK} stroke={INK} strokeWidth={7} />
      <path d="M-62 -60 Q -40 -80 -10 -78" stroke="#FFD3DE" strokeWidth={12} fill="none" strokeLinecap="round" />
      {[-30, 30].map((ex) =>
        blink ? <path key={ex} d={`M${ex - 14} -18 L${ex + 14} -18`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        : e === "happy" ? <path key={ex} d={`M${ex - 14} -14 Q ${ex} -32 ${ex + 14} -14`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        : <ellipse key={ex} cx={ex} cy={-18} rx={e === "shock" ? 13 : 10} ry={e === "shock" ? 17 : 13} fill={INK} />)}
      {e === "sly" ? <path d="M-46 -30 L-14 -26 M14 -26 L46 -34" stroke={PINK} strokeWidth={12} /> : null}
      {e === "happy" ? <path d="M-26 14 Q 0 46 26 14 Z" fill={INK} />
        : e === "shock" ? <ellipse cx={0} cy={26} rx={14} ry={18} fill={INK} />
        : e === "sad" ? <path d="M-20 30 Q 0 14 20 30" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        : <path d="M-22 22 Q 4 34 28 12" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />}
      <circle cx={-52} cy={8} r={11} fill={CORAL} opacity={0.5} /><circle cx={52} cy={8} r={11} fill={CORAL} opacity={0.5} />
    </g>
  );
};

/** Salón retro vertical. Reloj de estrella a las h:m. */
const Living: React.FC<{ f: number; h?: number; m?: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ f, h = 4, m = 15, children, front }) => {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6, r = (d: number) => (d * Math.PI) / 180;
  return (
    <V>
      <rect x={0} y={0} width={1080} height={1400} fill="url(#cmDots)" />
      <rect x={60} y={430} width={520} height={560} fill={TEAL} transform="rotate(-4 320 710)" />
      <rect x={560} y={400} width={480} height={360} fill={MUST} transform="rotate(3 800 580)" />
      <path d="M0 640 L1080 560 M120 380 L300 1400 M1000 380 L860 1400" stroke={CORAL} strokeWidth={9} />
      <g transform="rotate(-4 320 710)">
        <rect x={150} y={520} width={300} height={260} fill={CREAM} />
        <circle cx={370} cy={600} r={44} fill={MUST} />
        <path d="M150 730 L240 650 L310 700 L380 640 L450 700 L450 780 L150 780 Z" fill={TEAL2} />
        <path d="M150 520 L450 520 L450 780 L150 780 Z" stroke={INK} strokeWidth={9} fill="none" />
      </g>
      <Star x={800} y={600} r={130} n={12} w={7} balls />
      <circle cx={800} cy={600} r={62} fill={CREAM} stroke={INK} strokeWidth={8} />
      <path d={`M800 600 L${800 + Math.sin(r(ha)) * 34} ${600 - Math.cos(r(ha)) * 34} M800 600 L${800 + Math.sin(r(ma)) * 50} ${600 - Math.cos(r(ma)) * 50}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <g transform={`rotate(${Math.sin(st(f) / 25) * 3} 220 360)`}>
        <path d="M220 360 L220 450" stroke={INK} strokeWidth={5} />
        <path d="M160 530 L220 440 L280 530 Z" fill={CORAL} />
      </g>
      <Star x={980} y={1000} r={46} c={CORAL} f={f} />
      <Star x={90} y={1120} r={34} f={f + 40} />
      <rect x={0} y={1400} width={1080} height={520} fill={MUST2} />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${i * 150} 1400 L${i * 150 - 90} 1920`} stroke={MUST} strokeWidth={6} />)}
      <path d="M80 1520 C 160 1440, 560 1440, 760 1480 C 960 1520, 1060 1500, 1040 1580 C 1000 1660, 700 1640, 420 1660 C 160 1680, 40 1600, 80 1520 Z" fill={TEAL} />
      {children}
      {front}
    </V>
  );
};

// ======================= EL CUERPO (un solo mundo vertical) =======================
// Intestino: zigzag de 6 filas; el chicle lo recorre por estos puntos.
const GUT: [number, number][] = [[860, 5300], [860, 5520]];
for (let i = 0; i < 6; i++) { const y = 5520 + i * 300, l = i % 2 === 0; GUT.push([l ? 200 : 860, y], [l ? 200 : 860, y + 300]); }
const gutAt = (p: number): [number, number] => {
  const seg = GUT.slice(1).map((q, i) => Math.hypot(q[0] - GUT[i][0], q[1] - GUT[i][1]));
  let d = Math.max(0, Math.min(1, p)) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) { const k = d / seg[i]; return [GUT[i][0] + (GUT[i + 1][0] - GUT[i][0]) * k, GUT[i][1] + (GUT[i + 1][1] - GUT[i][1]) * k]; }
    d -= seg[i];
  }
  return GUT[GUT.length - 1];
};

/** Dónde está el chicle en cada fotograma global (x, y, aplastado, rotación). */
const gumPos = (f: number): [number, number, number, number] => {
  const a1 = L("a1").from, a2 = L("a2").from, b1 = L("b1").from, b2 = L("b2").from;
  if (f < at("a1", 0.86)) {
    const chew = f < at("a1", 0.5) ? Math.abs(Math.sin((st(f) - a1) / 7)) : 0;
    return [540, 860 + chew * 40, chew * 0.9, 0];
  }
  if (f < a2) return [540, gz(f, at("a1", 0.86), a2, 860, 1600, "power2.in"), -0.3, 0];
  if (f < at("a2", 0.5)) {
    const y = ease(f, a2, at("a2", 0.42), 1600, 3480);
    return [540 + Math.sin(f / 3) * 8, f < at("a2", 0.42) ? y : gz(f, at("a2", 0.42), at("a2", 0.56), 3480, 4440, "bounce.out"), -0.4, Math.sin(f / 2) * 8];
  }
  if (f < at("b1", 0.72)) return [540 + Math.sin(st(f) / 40) * 60, 4440 + Math.sin(st(f) / 12) * 10, 0, Math.sin(st(f) / 20) * 6];
  if (f < b1 + L("b1").dur) return [ease(f, at("b1", 0.72), at("b1", 0.98), 540, 860), ease(f, at("b1", 0.72), at("b1", 0.98), 4440, 5300), 0, 0];
  const [x, y] = gutAt(ease(f, b2, b2 + L("b2").dur, 0, 1, (t) => t));
  return [x, y, 0, 0];
};

const Worker: React.FC<{ x: number; g: number; f: number; pose: "hold" | "shrug" | "armsUp"; seed: number; flip?: boolean; e?: "angry" | "sad" | "shock" }> = ({ x, g, f, pose, seed, flip, e = "angry" }) => (
  <g>
    <Person x={x} g={g} s={0.3} f={f} l={{ ...NINO, shirt: TEAL, sleeve: TEAL2, style: "bald" }} e={e} pose={pose} seed={seed} flip={flip} />
    <path d={`M${x - 32} ${g - 252} Q ${x} ${g - 300} ${x + 32} ${g - 252} Z`} fill={MUST} stroke={INK} strokeWidth={4} />
  </g>
);

/** Corte del cuerpo de arriba abajo (≈7500 px de alto). camY = y del mundo en lo alto de la pantalla. */
const Body: React.FC<{ f: number; camY: number; gum?: boolean; chew?: number; over?: React.ReactNode; workers?: "pour" | "quit" }> = ({ f, camY, gum = true, chew = 0, over, workers = "pour" }) => {
  const [gx, gy, sq, rot] = gumPos(f);
  const t = st(f);
  const jaw = chew * 120;
  return (
    <V bg="#3A1E1C">
      <g transform={`translate(0,${-camY})`}>
        {/* BOCA */}
        <rect x={0} y={0} width={1080} height={1600} fill={FLESH} />
        <path d="M440 0 Q 540 260 640 0 Z" fill={WALL} />
        <ellipse cx={540} cy={250} rx={40} ry={70} fill={CORAL} />
        <g transform={`translate(0,${jaw})`}>
          <path d="M0 0 L1080 0 L1080 420 Q 540 520 0 420 Z" fill={PINK2} />
          {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={70 + i * 120} y={360 + Math.abs(i - 3.5) * -10} width={100} height={150} rx={30} fill="#F6EFDC" stroke={INK} strokeWidth={6} />)}
        </g>
        <path d="M0 1300 Q 540 1180 1080 1300 L1080 1600 L0 1600 Z" fill={PINK2} />
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={70 + i * 120} y={1180 + Math.abs(i - 3.5) * 10} width={100} height={150} rx={30} fill="#F6EFDC" stroke={INK} strokeWidth={6} />)}
        <path d="M150 1200 Q 540 900 930 1200 Q 540 1280 150 1200 Z" fill={CORAL} />
        <path d="M540 1000 L540 1220" stroke={CORAL2} strokeWidth={8} />
        {/* gotas de saliva que rebotan */}
        {f < at("a1", 0.86) ? Array.from({ length: 5 }).map((_, i) => {
          const p = ((t + i * 23) % 60) / 60;
          return <path key={i} transform={`translate(${380 + i * 80},${640 + p * 200}) scale(${1 - p * 0.5})`} d="M0 -26 C 0 -26 18 0 18 10 A18 18 0 0 1 -18 10 C -18 0 0 -26 0 -26 Z" fill="#CDEBF0" stroke={INK} strokeWidth={4} opacity={1 - p} />;
        }) : null}
        {/* GARGANTA Y ESÓFAGO */}
        <path d="M0 1600 L1080 1600 L660 1800 L420 1800 Z" fill={WALL} />
        <rect x={420} y={1780} width={240} height={1760} fill={FLESH} />
        <path d="M420 1780 L420 3540 M660 1780 L660 3540" stroke={WALL} strokeWidth={50} />
        {Array.from({ length: 15 }).map((_, i) => {
          const y = 1840 + i * 115, near = Math.max(0, 1 - Math.abs(y - gy) / 260);
          return <path key={i} d={`M${420 + near * 40} ${y} Q 540 ${y + 50} ${660 - near * 40} ${y}`} stroke={WALL} strokeWidth={14 + near * 14} fill="none" opacity={0.8} />;
        })}
        {/* ESTÓMAGO-FÁBRICA */}
        <path d="M420 3520 C 120 3560, 60 4100, 140 4600 C 220 5100, 700 5300, 860 5260 C 1040 5200, 1060 4700, 980 4300 C 900 3900, 760 3560, 660 3520 Z" fill={FLESH} stroke={WALL} strokeWidth={46} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${200 + i * 40} ${3800 + i * 300} q 60 -40 120 0 q 60 40 120 0`} stroke={CORAL2} strokeWidth={9} fill="none" />)}
        <path d={`M120 ${4470 + Math.sin(t / 6) * 8} Q 330 ${4430 + Math.sin(t / 5) * 10} 540 ${4470} T 1000 ${4470 + Math.cos(t / 6) * 8} L 980 5120 Q 700 5320 300 5100 L 140 4700 Z`} fill={ACID} opacity={0.92} />
        {Array.from({ length: 9 }).map((_, i) => {
          const p = ((t + i * 17) % 70) / 70;
          return <circle key={i} cx={220 + rnd(i) * 660} cy={5000 - p * 520} r={10 + rnd(i * 3) * 14} fill="none" stroke="#EEF5B0" strokeWidth={5} opacity={1 - p} />;
        })}
        {/* limón (= lo ácido que es) */}
        <g transform={`translate(260,${4470 + Math.sin(t / 9) * 12}) rotate(${Math.sin(t / 15) * 10})`}>
          <ellipse rx={70} ry={52} fill="#F2D64A" stroke={INK} strokeWidth={6} />
          <path d="M-70 0 l -16 -6 M70 0 l 16 -6" stroke={INK} strokeWidth={6} />
          <path d="M-30 -10 L-14 -4 M30 -10 L14 -4" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M-14 18 Q 0 8 14 18" stroke={INK} strokeWidth={6} fill="none" />
        </g>
        {/* pasarela con obreros */}
        <rect x={180} y={4090} width={720} height={24} fill={MUST2} stroke={INK} strokeWidth={5} />
        {[260, 540, 820].map((x) => <path key={x} d={`M${x} 4114 L${x} 4240`} stroke={INK} strokeWidth={8} />)}
        {[[330, 1], [560, 2], [760, 3]].map(([x, sd], i) => {
          const pour = workers === "pour", tip = pour ? (tB(f + i * 4) ? 40 : 10) : 0;
          return (
            <g key={i}>
              <Worker x={x} g={4090} f={f} pose={pour ? "hold" : "shrug"} seed={sd} flip={x > 540} e={pour ? "angry" : "sad"} />
              {pour ? <g transform={`translate(${x + (x > 540 ? -30 : 30)},3990) rotate(${x > 540 ? -tip : tip})`}>
                <path d="M-26 -30 L26 -30 L20 30 L-20 30 Z" fill={TEAL2} stroke={INK} strokeWidth={5} />
                <path d={`M${x > 540 ? -26 : 26} -30 Q ${x > 540 ? -60 : 60} 120 ${x > 540 ? -40 : 40} 440`} stroke={ACID} strokeWidth={14} fill="none" opacity={tip > 20 ? 0.9 : 0} />
              </g> : null}
            </g>
          );
        })}
        {/* válvula de salida */}
        <g transform="translate(860,5230)">
          <circle r={90} fill={TEAL2} stroke={INK} strokeWidth={8} />
          <g transform={`rotate(${workers === "quit" ? Math.min(80, (f - at("b1", 0.62)) * 4) : 0})`}><path d="M-70 0 L70 0 M0 -70 L0 70" stroke={CREAM} strokeWidth={16} strokeLinecap="round" /></g>
          {f >= at("b1", 0.6) ? <g transform={`scale(${pop(f, at("b1", 0.6))})`} style={{ transformBox: "fill-box" }}><rect x={-130} y={-200} width={260} height={70} rx={10} fill={CORAL} stroke={INK} strokeWidth={6} />
          <text paintOrder="stroke" x={-30} y={-150} textAnchor="middle" fontFamily={BLOCK} fontSize={44} fill={CREAM}>SALIDA</text><ArrowRight x={62} y={-192} size={54} color={CREAM} strokeWidth={3.5} /></g> : null}
        </g>
        {/* INTESTINO DELGADO */}
        <path d={"M" + GUT.map((p) => p.join(" ")).join(" L")} stroke={WALL} strokeWidth={190} fill="none" strokeLinejoin="round" />
        <path d={"M" + GUT.map((p) => p.join(" ")).join(" L")} stroke="#E8A08A" strokeWidth={150} fill="none" strokeLinejoin="round" />
        <path d={"M" + GUT.map((p) => p.join(" ")).join(" L")} stroke="#F4C6B0" strokeWidth={60} fill="none" strokeLinejoin="round" strokeDasharray="30 50" strokeDashoffset={-t * 2} />
        {gum ? <Gum x={gx} y={gy} f={f} s={gy > 5300 ? 0.55 : 1} sq={sq} rot={rot} e={f >= at("a2", 0.42) && f < at("a2", 0.6) ? "shock" : gy > 4300 && gy < 5000 ? "sly" : "happy"} wave={f < L("a1").from + 60} /> : null}
      </g>
      {over}
    </V>
  );
};
const camFor = (f: number) => Math.max(0, gumPos(f)[1] - 950);

// ======================= PLANOS =======================
// -- gancho: 4:15, burbuja, ¡GLUP!
const shGulp = (f: number) => {
  const g = at("h1", 0.36);
  const bub = f < g ? ease(f, at("h1", 0.12), g - 6, 0, 1) : 0;
  const z = gz(f, 0, g, 1.25, 1.55, "power1.inOut");
  return (
    <Frame s={f < g ? z : 1.7} ox={430} oy={940}>
      <Living f={f}>
        <Person x={380} g={1560} s={0.95} f={f} l={TOMAS} e={f < g ? "sly" : "shock"} pose={f < g ? "idle" : "armsUp"} talk={f < at("h1", 0.12)} seed={1} shake={f >= g && f < g + 30 ? 6 : 0} />
        {bub > 0 ? <circle cx={410 + 60 * bub} cy={965} r={20 + 70 * bub} fill={PINK} stroke={INK} strokeWidth={6} opacity={0.95} /> : null}
        {f >= g && f < g + 50 ? <Star x={420} y={900} r={90 * pop(f, g)} n={10} c={CORAL} w={9} balls /> : null}
      </Living>
      {f >= g ? <Txt x={600} y={700} s={120} c={PINK} f={f} at0={g} rot={-8}>¡GLUP!</Txt> : null}
    </Frame>
  );
};
const shSister = (f: number) => {
  const s0 = at("h1", 0.55);
  return (
    <Living f={f}>
      <Person x={300} g={1560} s={0.9} f={f} l={TOMAS} e="shock" pose="shrug" seed={1} shake={4} />
      <Person x={gz(f, s0, s0 + 24, 1200, 800, "back.out(1.6)")} g={1580} s={1.05} f={f} l={SIS} e="angry" pose="point" flip talk={f > s0 + 20} walk={f < s0 + 24 ? 1 : 0} seed={5} />
      {f > s0 + 26 ? <g transform={`translate(${tB(f) * 4},0)`}><Star x={830} y={720} r={60} c={CORAL} f={f} /></g> : null}
    </Living>
  );
};
const shSisterOver = (f: number) => (
  <AbsoluteFill>
    {shSister(f)}
    <Banner f={f} start={at("h1", 0.62)} text={"¡7 AÑOS\nPEGADO!"} y={430} size={128} color={CORAL} rot={-4} font={DISPLAY} />
  </AbsoluteFill>
);
// -- todo el colegio se ríe
const shLaugh = (f: number) => {
  const s0 = L("h2").from;
  const kids: [number, number, CMLook, boolean][] = [[140, 1480, NINO, false], [340, 1430, KID2, false], [760, 1430, KID3, true], [950, 1480, NINO, true]];
  return (
    <V>
      <rect x={60} y={420} width={960} height={520} fill={TEAL2} stroke={MUST2} strokeWidth={24} />
      <text paintOrder="stroke" x={540} y={640} textAnchor="middle" fontFamily={BLOCK} fontSize={110} fill={CREAM} opacity={0.85}>7 AÑOS</text>
      <Gum x={540} y={800} s={0.6} f={f} e="happy" />
      <rect x={0} y={1300} width={1080} height={620} fill={MUST2} />
      {kids.map(([x, g, l, fl], i) => <Person key={i} x={x} g={g - (tB(f + i * 4) ? 14 : 0)} s={0.62} f={f} l={l} e="happy" pose="point" flip={fl} seed={i + 2} />)}
      <Person x={540} g={1560} s={0.7} f={f} l={TOMAS} e="sad" pose="idle" seed={1} tilt={6} />
      {[[200, 820], [880, 860], [300, 1050], [800, 1080]].map(([x, y], i) => f > s0 + 6 + i * 6 ? <text paintOrder="stroke" key={i} x={x + (tB(f + i * 4) ? 6 : -6)} y={y} textAnchor="middle" fontFamily={BLOCK} fontSize={70} fill={CORAL} stroke={INK} strokeWidth={4} transform={`rotate(${i % 2 ? 8 : -8} ${x} ${y})`}>JA JA</text> : null)}
    </V>
  );
};
// -- buceamos dentro de la boca
const shDive = (f: number) => {
  const s0 = at("h2", 0.3), z = gz(f, s0, s0 + 50, 1, 9, "expo.in");
  if (f < s0 + 50)
    return (
      <Frame s={z} ox={403} oy={965}>
        <Living f={f}><Person x={380} g={1560} s={0.95} f={f} l={TOMAS} e="shock" pose="idle" seed={1} talk /></Living>
      </Frame>
    );
  return (
    <AbsoluteFill>
      <Body f={L("a1").from + 2} camY={200} />
      <Banner f={f} start={s0 + 54} text="SIGAMOS AL CHICLE" y={430} size={82} color={PINK} rot={-3} font={DISPLAY} icon={<Badge icon={ArrowDown} bg={PINK} />} />
    </AbsoluteFill>
  );
};
// -- promesa: un caso real terminó en el hospital
const shTease = (f: number) => {
  const s0 = at("h2", 0.62);
  return (
    <V bg={TEAL2}>
      <Star x={540} y={900} r={420} n={16} c={TEAL} w={14} f={f} />
      <circle cx={540} cy={900} r={250} fill={MUST} stroke={INK} strokeWidth={10} />
      <g transform={`rotate(${gz(f, s0 - 30, s0, -12, 0, "elastic.out(1,0.35)")} 540 900)`}>
        <circle cx={540} cy={860} r={170} fill={CREAM} stroke={INK} strokeWidth={8} />
        <Hospital x={420} y={740} size={240} color={INK} strokeWidth={1.9} />
      </g>
      <text paintOrder="stroke" x={720} y={760} textAnchor="middle" fontFamily={DISPLAY} fontSize={170} fill={CORAL} stroke={INK} strokeWidth={8} opacity={tB(f) ? 1 : 0.6}>?</text>
      <g opacity={ease(f, s0, s0 + 10, 0, 1)}><text paintOrder="stroke" x={540} y={1330} textAnchor="middle" fontFamily={BLOCK} fontSize={86} fill={CREAM} stroke={INK} strokeWidth={5}>1 CASO REAL</text></g>
    </V>
  );
};
// -- el cuerpo
const shBody = (over?: (f: number) => React.ReactNode, workers?: "pour" | "quit") => (f: number) => <Body f={f} camY={camFor(f)} chew={f < at("a1", 0.5) ? Math.abs(Math.sin((st(f) - L("a1").from) / 7)) * 0.4 : 0} workers={workers} over={over ? over(f) : null} />;
const SpeedLines: React.FC<{ f: number }> = ({ f }) => (
  <>{Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${120 + rnd(i) * 840} ${((f * 40 + i * 300) % 2200) - 200} l 0 260`} stroke={CREAM} strokeWidth={8} opacity={0.5} strokeLinecap="round" />)}</>
);
const shSaliva = shBody();
const shSlide = (f: number) => (
  <AbsoluteFill>
    {shBody()(f)}
    {f < at("a2", 0.42) ? <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><SpeedLines f={f} /></svg> : null}
  </AbsoluteFill>
);
const shStomach = shBody(undefined, "pour");
const shQuit = shBody(undefined, "quit");
// -- jirafa
const Giraffe: React.FC<{ x: number; g: number; h: number; f: number }> = ({ x, g, h, f }) => {
  const k = h / 1000, t = st(f);
  return (
    <g transform={`translate(${x},${g}) scale(${k})`}>
      {[-80, -30, 40, 90].map((lx, i) => <rect key={i} x={lx} y={-360} width={26} height={360} fill={MUST} stroke={INK} strokeWidth={5} />)}
      <ellipse cx={5} cy={-430} rx={150} ry={100} fill={MUST} stroke={INK} strokeWidth={6} />
      <path d="M80 -480 L60 -900 L120 -910 L150 -470 Z" fill={MUST} stroke={INK} strokeWidth={6} />
      {[[-60, -450], [10, -400], [70, -460], [-20, -480], [90, -600], [95, -740]].map(([px, py], i) => <rect key={i} x={px} y={py} width={40} height={34} fill={CORAL2} transform={`rotate(${i * 20} ${px} ${py})`} />)}
      <g transform={`rotate(${Math.sin(t / 20) * 4} 90 -900)`}>
        <path d="M40 -960 L180 -940 L190 -890 L60 -880 Z" fill={MUST} stroke={INK} strokeWidth={6} />
        <path d="M70 -960 L64 -1000 M100 -962 L100 -1004" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <circle cx={110} cy={-930} r={8} fill={INK} />
      </g>
    </g>
  );
};
const shGiraffe = (f: number) => {
  const s0 = at("b2", 0.45), M = 175, g = 1450;
  const grow = gz(f, s0 + 6, s0 + 60, 0, 1, "elastic.out(1,0.5)");
  return (
    <V>
      <rect x={0} y={0} width={1080} height={g} fill="url(#cmDots)" />
      <rect x={0} y={g} width={1080} height={470} fill={MUST2} />
      <Giraffe x={300} g={g} h={5.5 * M} f={f} />
      <rect x={680} y={g - 6 * M * grow} width={110} height={6 * M * grow} rx={50} fill="#E8A08A" stroke={WALL} strokeWidth={14} />
      <Gum x={735} y={g - 6 * M * grow - 40} s={0.4} f={f} e="happy" wave />
      {[0, 1, 2, 3, 4, 5, 6].map((m) => <g key={m}><path d={`M840 ${g - m * M} l 40 0`} stroke={INK} strokeWidth={6} /><text paintOrder="stroke" x={900} y={g - m * M + 14} fontFamily={BLOCK} fontSize={40} fill={INK}>{m}</text></g>)}
      <path d={`M860 ${g} L860 ${g - 6 * M}`} stroke={INK} strokeWidth={6} />
      <text paintOrder="stroke" x={150} y={800} textAnchor="middle" fontFamily={BLOCK} fontSize={64} fill={CREAM} stroke={INK} strokeWidth={4}>5,5 m</text>
      <text paintOrder="stroke" x={735} y={g - 3 * M * grow + 22} textAnchor="middle" fontFamily={BLOCK} fontSize={64} fill={CREAM} stroke={INK} strokeWidth={6} opacity={grow} transform={`rotate(-90 735 ${g - 3 * M * grow})`}>6 m</text>
    </V>
  );
};
// -- la verdad: no son 7 años
const shMyth = (f: number) => {
  const s0 = L("c1").from, d = Math.min(3, Math.max(1, Math.floor(ease(f, at("c1", 0.42), at("c1", 0.62), 1, 3.99, (t) => t))));
  const late = f >= at("c1", 0.4);
  return (
    <V bg={TEAL}>
      <Star x={540} y={900} r={480} n={14} c={TEAL2} w={16} f={f} />
      <g transform={`translate(540,900) rotate(${late ? 0 : -3}) scale(${late ? gz(f, at("c1", 0.4), at("c1", 0.4) + 40, 0, 1, "elastic.out(1,0.45)") : 1})`}>
        <rect x={-260} y={-300} width={520} height={560} rx={24} fill={CREAM} stroke={INK} strokeWidth={10} />
        <rect x={-260} y={-300} width={520} height={110} rx={24} fill={CORAL} stroke={INK} strokeWidth={10} />
        {late ? <CalendarCheck x={-230} y={-286} size={84} color={CREAM} strokeWidth={2.6} /> : null}
        <text paintOrder="stroke" x={late ? 40 : 0} y={-222} textAnchor="middle" fontFamily={BLOCK} fontSize={56} fill={CREAM}>{late ? "SALE EN" : "MITO"}</text>
        <text paintOrder="stroke" x={0} y={30} textAnchor="middle" fontFamily={BLOCK} fontSize={late ? 200 : 150} fill={INK}>{late ? d : "7"}</text>
        <text paintOrder="stroke" x={0} y={170} textAnchor="middle" fontFamily={BLOCK} fontSize={70} fill={INK}>{late ? (d === 1 ? "DÍA" : "DÍAS") : "AÑOS"}</text>
      </g>
      {!late && f > s0 + 20 ? <g transform={`translate(540,900) scale(${gz(f, s0 + 20, s0 + 34, 2.2, 1, "back.out(3)")})`} opacity={ease(f, s0 + 20, s0 + 24, 0, 1)}>
        <path d="M-300 -300 L300 300 M300 -300 L-300 300" stroke={CORAL2} strokeWidth={50} strokeLinecap="round" />
      </g> : null}
    </V>
  );
};
const shToilet = (f: number) => {
  const s0 = at("c1", 0.7), t = st(f), sp = gz(f, s0 + 20, s0 + 90, 0, 1, "power2.in");
  return (
    <V bg={TEAL}>
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M0 ${400 + i * 110} L1080 ${400 + i * 110}`} stroke={TEAL2} strokeWidth={6} />)}
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${i * 110} 400 L${i * 110} 1400`} stroke={TEAL2} strokeWidth={6} />)}
      <rect x={0} y={1400} width={1080} height={520} fill={CREAM} />
      <rect x={380} y={620} width={320} height={260} rx={20} fill={CREAM} stroke={INK} strokeWidth={8} />
      <rect x={640} y={650} width={40} height={20} rx={8} fill={MUST} stroke={INK} strokeWidth={4} transform={`rotate(${f > s0 ? 20 : 0} 680 660)`} />
      <path d="M320 900 L760 900 Q 760 1150 600 1200 L 620 1400 L 460 1400 L 480 1200 Q 320 1150 320 900 Z" fill={CREAM} stroke={INK} strokeWidth={8} />
      <ellipse cx={540} cy={920} rx={200} ry={56} fill="#9FD0D2" stroke={INK} strokeWidth={8} />
      {f > s0 ? Array.from({ length: 4 }).map((_, i) => <path key={i} d={`M${540 - 150 + i * 30} 920 A ${150 - i * 30} ${40 - i * 8} 0 0 1 ${540 + 150 - i * 30} 920`} stroke={CREAM} strokeWidth={6} fill="none" transform={`rotate(${t * 6 + i * 40} 540 920)`} />) : null}
      <g opacity={1 - sp}><Gum x={540} y={900 + sp * 40} s={0.55 * (1 - sp * 0.6)} f={f} e="happy" wave rot={sp * 720} /></g>
      <Star x={860} y={520} r={60} c={MUST} f={f} />
    </V>
  );
};
// -- Tomás sale del baño triunfante
const shWin = (f: number) => {
  const s0 = L("c2").from;
  return (
    <Living f={f} h={4} m={20}>
      <rect x={60} y={760} width={300} height={640} fill={TEAL2} stroke={INK} strokeWidth={8} />
      <rect x={60} y={760} width={ease(f, s0, s0 + 12, 300, 60)} height={640} fill={CORAL} stroke={INK} strokeWidth={8} />
      <Person x={gz(f, s0, s0 + 30, 210, 380, "back.out(1.3)")} g={1560} s={0.95} f={f} l={TOMAS} e="happy" pose="armsUp" walk={f < s0 + 30 ? 1 : 0} seed={1} />
      <Person x={820} g={1580} s={1.05} f={f} l={SIS} e="shock" pose="shrug" flip seed={5} shake={f > s0 + 30 && f < s0 + 60 ? 5 : 0} />
      <Star x={380} y={620} r={70} c={MUST} f={f} balls />
    </Living>
  );
};
const shWinOver = (f: number) => (
  <AbsoluteFill>
    {shWin(f)}
    <Banner f={f} start={L("c2").from + 30} text="¡2 DÍAS, NO 7 AÑOS!" y={430} size={80} color={MUST} rot={-3} font={DISPLAY} icon={<Badge icon={PartyPopper} bg={MUST} />} />
  </AbsoluteFill>
);
const shSly = (f: number) => {
  const s0 = at("c2", 0.6);
  return (
    <AbsoluteFill>
      <Frame s={ease(f, s0, s0 + 60, 2.2, 2.6)} ox={820} oy={930}>
        <Living f={f} h={4} m={20}><Person x={820} g={1580} s={1.05} f={f} l={SIS} e="sly" pose="think" flip seed={5} /></Living>
      </Frame>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 35%, #1C1816cc 90%)" }} />
      <Banner f={f} start={s0 + 14} text="PERO…" y={1180} size={130} color={CORAL} rot={-4} font={DISPLAY} />
    </AbsoluteFill>
  );
};
// -- el caso real (1998)
const shJournal = (f: number) => {
  const s0 = L("d1").from;
  return (
    <V bg={MUST2} sepia>
      <g transform={`translate(540,920) rotate(${gz(f, s0, s0 + 40, -12, -4, "power3.out")}) scale(${gz(f, s0, s0 + 34, 0.3, 1, "elastic.out(1,0.5)")})`}>
        <rect x={-330} y={-460} width={660} height={860} fill={CREAM} stroke={INK} strokeWidth={10} />
        <rect x={-330} y={-460} width={660} height={170} fill={TEAL2} />
        <text paintOrder="stroke" x={0} y={-350} textAnchor="middle" fontFamily={BLOCK} fontSize={66} fill={CREAM}>PEDIATRICS</text>
        <text paintOrder="stroke" x={0} y={-180} textAnchor="middle" fontFamily={BLOCK} fontSize={130} fill={INK}>1998</text>
        <text paintOrder="stroke" x={0} y={-70} textAnchor="middle" fontFamily={BLOCK} fontSize={42} fill={INK}>REVISTA DE MÉDICOS</text>
        <text paintOrder="stroke" x={0} y={-20} textAnchor="middle" fontFamily={BLOCK} fontSize={42} fill={INK}>DE NIÑOS</text>
        <Gum x={0} y={190} s={0.9} f={f} e="sly" />
      </g>
    </V>
  );
};
const shKid = (f: number) => {
  return (
    <Living f={f} h={8} m={0}>
      <rect x={540} y={1240} width={420} height={30} fill={CORAL} stroke={INK} strokeWidth={6} />
      <path d="M580 1270 L560 1420 M920 1270 L940 1420" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={590 + i * 58} y={1170 - (i % 2) * 30} width={50} height={70} rx={8} fill={i % 2 ? PINK : TEAL} stroke={INK} strokeWidth={5} transform={`rotate(${i * 9 - 20} ${615 + i * 58} 1205)`} />)}
      <Person x={380} g={1560} s={0.6} f={f} l={NINO} e="happy" pose={tB(f) ? "hold" : "idle"} seed={7} />
      {tB(f) ? <circle cx={400} cy={1190} r={16} fill={PINK} stroke={INK} strokeWidth={4} /> : null}
    </Living>
  );
};
const shKidOver = (f: number) => {
  const s0 = at("d1", 0.45), n = Math.floor(ease(f, s0 + 10, s0 + 220, 6, 420, (t) => t));
  return (
    <AbsoluteFill>
      {shKid(f)}
      <Banner f={f} start={s0 + 6} text="5 A 7 CHICLES AL DÍA" y={430} size={80} color={PINK} rot={-3} font={DISPLAY} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center" }}><div style={{ background: INK, border: `6px solid ${PINK}`, borderRadius: 24, padding: "8px 30px", fontFamily: BLOCK, fontSize: 58, color: CREAM }}>TRAGADOS: {n}</div></div>
    </AbsoluteFill>
  );
};
const shBall = (f: number) => {
  const s0 = L("d2").from, g = ease(f, s0, at("d2", 0.45), 0.2, 1);
  return (
    <AbsoluteFill>
    <V bg="#1E3A4A">
      <g opacity={0.35}><Person x={540} g={1700} s={1.5} f={f} l={{ ...NINO, shirt: "#9FD0D2", sleeve: "#9FD0D2", pants: "#9FD0D2", skin: "#9FD0D2", skin2: "#7FB0B2", hair: "#9FD0D2" }} e="sad" seed={7} /></g>
      <circle cx={540} cy={1060} r={260 * g} fill="none" stroke={CORAL} strokeWidth={10} strokeDasharray="30 20" opacity={tB(f) ? 1 : 0.4} />
      <text paintOrder="stroke" x={540} y={1440} textAnchor="middle" fontFamily={BLOCK} fontSize={60} fill={CORAL} stroke={INK} strokeWidth={4} opacity={g > 0.8 ? 1 : 0}>INTESTINO TAPADO</text>
    </V>
    <Bola3D f={f} a={s0} />
    </AbsoluteFill>
  );
};
const shDoctors = (f: number) => {
  const s0 = at("d2", 0.55), pull = ease(f, s0 + 20, s0 + 70, 0, 1);
  return (
    <V bg={CREAM}>
      <rect x={0} y={0} width={1080} height={1400} fill="url(#cmDots)" />
      <rect x={0} y={1400} width={1080} height={520} fill={TEAL} />
      <rect x={140} y={1240} width={800} height={60} fill={CREAM} stroke={INK} strokeWidth={8} />
      <path d="M300 1240 Q 330 1150 560 1160 Q 760 1150 800 1240 Z" fill={TEAL2} stroke={INK} strokeWidth={6} />
      <circle cx={250} cy={1190} r={50} fill={NINO.skin} stroke={INK} strokeWidth={5} />
      <path d="M210 1160 L200 1120 L230 1140 L245 1105 L262 1140 L290 1118 L285 1165 Z" fill={NINO.hair} />
      <path d="M232 1188 l 14 0 M262 1188 l 14 0" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <Person x={260} g={1560} s={0.85} f={f} l={DOC} e="angry" pose="hold" seed={2} />
      <Person x={820} g={1560} s={0.85} f={f} l={{ ...DOC, style: "flip", lashes: true }} e="shock" pose="armsUp" flip seed={4} />
      <path d={`M380 1080 L${520 + pull * 20} ${1000 - pull * 300}`} stroke="#9AA8B4" strokeWidth={16} strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={560 + pull * 20 + Math.sin(i * 2) * 30} cy={960 - pull * 300 + Math.cos(i * 2) * 30} r={60 - i * 8} fill={i % 2 ? PINK : PINK2} stroke={INK} strokeWidth={5} />)}
      {pull > 0.95 ? <Star x={560} y={660} r={120 * pop(f, s0 + 70)} n={12} c={MUST} w={8} balls /> : null}
    </V>
  );
};
const shDoctorsOver = (f: number) => (
  <AbsoluteFill>{shDoctors(f)}<Banner f={f} start={at("d2", 0.6)} text="¡SE LA SACARON!" y={430} size={84} color={CORAL} rot={-3} font={DISPLAY} icon={<Badge icon={Stethoscope} bg={CORAL} />} /></AbsoluteFill>
);
// -- final: la dosis
const shScale = (f: number) => {
  const tilt = gz(f, at("f1", 0.3), at("f1", 0.52), 0, 14, "elastic.out(1,0.3)");
  const pile = Math.floor(ease(f, at("f1", 0.3), at("f1", 0.5), 0, 14));
  return (
    <V bg={MUST}>
      <Star x={540} y={900} r={460} n={16} c={MUST2} w={14} f={f} />
      <path d="M540 1400 L540 760" stroke={INK} strokeWidth={22} />
      <path d="M380 1400 L700 1400" stroke={INK} strokeWidth={26} strokeLinecap="round" />
      <g transform={`rotate(${tilt} 540 760)`}>
        <path d="M160 760 L920 760" stroke={INK} strokeWidth={20} strokeLinecap="round" />
        {[[200, false], [880, true]].map(([x, right]) => (
          <g key={String(x)} transform={`translate(${x},760) rotate(${-tilt} 0 0)`}>
            <path d="M0 0 L-120 260 M0 0 L120 260" stroke={INK} strokeWidth={6} />
            <path d="M-150 260 Q 0 340 150 260 Z" fill={right ? CORAL : TEAL} stroke={INK} strokeWidth={8} />
            {right ? Array.from({ length: pile }).map((_, i) => <ellipse key={i} cx={-80 + (i % 5) * 40} cy={240 - Math.floor(i / 5) * 40} rx={30} ry={22} fill={PINK} stroke={INK} strokeWidth={4} />) : <Gum x={0} y={200} s={0.5} f={f} e="happy" />}
          </g>
        ))}
      </g>
      <text paintOrder="stroke" x={170} y={1250} textAnchor="middle" fontFamily={DISPLAY} fontSize={76} fill={CREAM} stroke={INK} strokeWidth={5}>1</text>
      <Check x={210} y={1180} size={84} color={OK} strokeWidth={4.5} />
      <g opacity={pile > 6 ? 1 : 0}><text paintOrder="stroke" x={830} y={1250} textAnchor="middle" fontFamily={DISPLAY} fontSize={76} fill={CREAM} stroke={INK} strokeWidth={5}>100s</text>
      <X x={920} y={1180} size={84} color={CORAL2} strokeWidth={4.5} /></g>
    </V>
  );
};
const shScaleOver = (f: number) => <AbsoluteFill>{shScale(f)}<Banner f={f} start={at("f1", 0.62)} text={"LA DOSIS\nLO CAMBIA TODO"} y={420} size={90} color={CREAM} rot={-3} font={DISPLAY} icon={<Badge icon={Scale} bg={CREAM} size={120} />} /></AbsoluteFill>;

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shGulp], [at("h1", 0.55), shSisterOver], [L("h2").from, shLaugh], [at("h2", 0.3), shDive], [at("h2", 0.62), shTease]]} />;
const Boca: React.FC<S> = ({ f }) => <AbsoluteFill>{shSaliva(f)}<Banner f={f} start={at("a1", 0.6)} text="NI LA SALIVA" y={430} size={86} color={CREAM} rot={-3} font={DISPLAY} icon={<Badge icon={Droplets} bg="#CDEBF0" />} /></AbsoluteFill>;
const Esofago: React.FC<S> = ({ f }) => <AbsoluteFill>{shSlide(f)}<Banner f={f} start={at("a2", 0.62)} text="ÁCIDO = LIMÓN" y={430} size={86} color="#F2D64A" rot={-3} font={DISPLAY} icon={<Badge icon={Citrus} bg="#F2D64A" />} /></AbsoluteFill>;
const Estomago: React.FC<S> = ({ f }) => (
  <AbsoluteFill>
    {f < at("b1", 0.55) ? shStomach(f) : shQuit(f)}
    <Banner f={f} start={L("b1").from + 10} endF={at("b1", 0.52)} text={`${1 + Math.floor(ease(f, L("b1").from, at("b1", 0.5), 0, 3.9, (t) => t))} HORAS`} y={430} size={90} color={CREAM} rot={-3} font={DISPLAY} icon={<Badge icon={Timer} bg={CREAM} />} />
    <Banner f={f} start={at("b1", 0.56)} text="¡NOS RENDIMOS!" y={430} size={86} color={CREAM} rot={3} font={DISPLAY} icon={<Badge icon={Flag} bg={CREAM} />} />
  </AbsoluteFill>
);
const shTubo = (g: number) => (
  <AbsoluteFill>
    <Tubo3D f={g} a={L("b2").from - 14} b={at("b2", 0.45)} />
    <Banner f={g} start={L("b2").from + 30} text="6 METROS DE TUBO" y={430} size={86} color={PINK} rot={-3} font={DISPLAY} icon={<Badge icon={Ruler} bg={PINK} />} />
  </AbsoluteFill>
);
const Intestino: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTubo], [at("b2", 0.45), shGiraffe]]} />;
const Verdad: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shMyth], [at("c1", 0.7), (g) => <AbsoluteFill>{shToilet(g)}<Banner f={g} start={at("c1", 0.86)} text="¡ENTERO!" y={430} size={120} color={PINK} rot={-4} font={DISPLAY} /></AbsoluteFill>], [L("c2").from, shWinOver], [at("c2", 0.6), shSly]]} />;
const Caso: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shJournal], [at("d1", 0.45), shKidOver], [L("d2").from, shBall], [at("d2", 0.55), shDoctorsOver]]} />;
const Final: React.FC<S> = ({ f }) => shScaleOver(f);
const Cierre: React.FC<S> = ({ f }) => {
  const z = L("z1").from;
  return (
    <AbsoluteFill>
      <Living f={f} h={4} m={30}>
        <Person x={300} g={1560} s={0.9} f={f} l={TOMAS} e="happy" pose="wave" seed={1} />
        <Person x={800} g={1580} s={1.0} f={f} l={SIS} e="sly" pose="point" flip seed={5} />
      </Living>
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["SÍ", OK, 220, ThumbsUp], ["NO", CORAL, 600, ThumbsDown]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 260, height: 220, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: DISPLAY, fontSize: 78, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={70} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={at("z1", 0.5)} text="¿Te tragaste uno?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, boca: Boca, esofago: Esofago, estomago: Estomago, intestino: Intestino, verdad: Verdad, caso: Caso, final: Final, cierre: Cierre };
const ORDER = ["hook", "boca", "esofago", "estomago", "intestino", "verdad", "caso", "final", "cierre"];

export const ChicleShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s13" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#E0704A" font={DISPLAY}
      title={<>¿Qué pasa si te <span style={{ color: PINK }}>tragas un chicle</span>?</>}
    />
  );
};

export const ChicleComposition = () => <Composition id="ShortChicle" component={ChicleShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

/** Portada diseñada en Penpot (public/s13/portada.svg, optimizada con SVGO); se pinta en línea para que use las fuentes de Fontsource. */
const Portada: React.FC = () => {
  useFonts();
  const [svg, setSvg] = React.useState("");
  const [h] = React.useState(() => delayRender("portada"));
  React.useEffect(() => { fetch(staticFile("s13/portada.svg")).then((r) => r.text()).then((t) => { setSvg(t); continueRender(h); }); }, [h]);
  return <AbsoluteFill dangerouslySetInnerHTML={{ __html: svg }} />;
};
export const PortadaChicleComposition = () => <Composition id="PortadaChicle" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
