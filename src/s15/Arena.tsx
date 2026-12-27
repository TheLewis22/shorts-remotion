// Short 15 (vertical, ≥ 60 s), Cartoon Modern + Fórmula 2.1: ¿Qué pasa si pisas arena movediza?
// Amenaza en el primer segundo («Pisas arena movediza. ¿Te traga entera?»), enganche fuerte hasta el segundo 25 y la respuesta al final.
// Datos: Khaldoun, Eiser, Wegdam y Bonn, «Liquefaction of quicksand under stress», Nature 437, 635 (2005).
// Mejora: corte 3D con cientos de granos que fluyen (Granos3D) + vista de rayos X de la arena + marea que avanza durante todo el vídeo.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame, Txt } from "../s11/Sueno";
import { CM, Defs, NINO, Person, st, Star, TOMAS } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { Granos3D } from "./Granos3D";
import { Car, Laugh, LifeBuoy, MessageCircle, Snail, ThumbsDown, ThumbsUp, Timer, TriangleAlert, Waves, X } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, MUST2, TEAL, TEAL2, CORAL, INK, ORANGE } = CM;
const SKY = "#F3E3BE", SAND = "#D9B77A", SAND2 = "#C29A5B", MUD = "#8A6A3E", MUD2 = "#6E5230", WET = "#A9824E", OK = "#7DBA6A", RED = "#D9534F";
const SURF = 1500; // altura de la superficie del pozo de arena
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

const Gulls: React.FC<{ f: number }> = ({ f }) => (
  <>{[[200, 300, 0], [330, 250, 9], [760, 380, 17]].map(([x, y, o], i) => {
    const w = Math.sin((st(f) + o) / 6) * 18;
    const dx = ((f * 1.2 + i * 300) % 1300) - 120;
    return <path key={i} d={`M${x + dx - 40} ${y + w} Q${x + dx - 20} ${y - 16} ${x + dx} ${y} Q${x + dx + 20} ${y - 16} ${x + dx + 40} ${y + w}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  })}</>
);

/** Ondas en la superficie del pozo (cuando se mueve). */
const Ripples: React.FC<{ f: number; x: number; y: number; on: number }> = ({ f, x, y, on }) => (
  <>{on > 0 ? [0, 1, 2].map((i) => {
    const t = ((f + i * 14) % 42) / 42;
    return <ellipse key={i} cx={x} cy={y} rx={110 + t * 170} ry={22 + t * 34} fill="none" stroke={MUD2} strokeWidth={6} opacity={(1 - t) * on} />;
  }) : null}</>
);

/**
 * Playa con marea baja y el pozo de arena movediza.
 * tide 0 = mar lejos, 1 = el agua llega al pozo. Los hijos `who` se dibujan entre la parte de atrás y la de delante del pozo.
 */
const Beach: React.FC<{ f: number; tide?: number; who?: React.ReactNode; front?: React.ReactNode; stir?: number; red?: number; xray?: boolean }> = ({ f, tide = 0, who, front, stir = 0, red = 0, xray }) => {
  const ty = 900 + tide * 520;
  const foam = Array.from({ length: 13 }).map((_, i) => `${i * 90} ${ty + Math.sin(f / 14 + i * 1.3) * 12 + (i % 2 ? 14 : -4)}`).join(" L");
  return (
    <V bg={SKY}>
      <Star x={860} y={250} r={150} n={14} c={MUST} w={10} f={f} />
      <circle cx={860} cy={250} r={90} fill={ORANGE} stroke={INK} strokeWidth={8} />
      <Gulls f={f} />
      <rect y={760} width={1080} height={ty - 760} fill={TEAL} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${80 + i * 330 + Math.sin(f / 30 + i) * 30} ${820 + i * 30} q 40 -22 80 0`} stroke={CREAM} strokeWidth={6} fill="none" opacity={0.7} />)}
      <rect y={ty} width={1080} height={1920 - ty} fill={SAND} />
      <path d={`M0 ${ty - 30} L${foam} L1080 ${ty} L1080 ${ty + 26} L0 ${ty + 26} Z`} fill={CREAM} stroke={INK} strokeWidth={6} />
      <path d={`M0 ${ty - 60} L1080 ${ty - 60} L1080 ${ty - 20} L0 ${ty - 20} Z`} fill={TEAL2} opacity={0.35} />
      {/* conchas y huellas */}
      {[[120, 1640], [930, 1720], [240, 1820]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q 24 -40 48 0 Z`} fill={CORAL} stroke={INK} strokeWidth={5} />)}
      {/* pozo: mitad de atrás */}
      <ellipse cx={540} cy={SURF} rx={320} ry={74} fill={MUD} stroke={INK} strokeWidth={8} />
      <path d={`M300 ${SURF - 20} q 60 -16 120 0 M640 ${SURF - 30} q 70 -16 130 0`} stroke={WET} strokeWidth={6} fill="none" />
      {who}
      {/* pozo: mitad de delante (tapa todo lo que queda por debajo de la superficie) */}
      <g opacity={xray ? 0.3 : 1}>
      <path d={`M${540 - 320} ${SURF} A320 74 0 0 0 ${540 + 320} ${SURF} Z`} fill={MUD} />
      <path d={`M${540 - 320} ${SURF} A320 74 0 0 0 ${540 + 320} ${SURF}`} fill="none" stroke={INK} strokeWidth={8} />
      <rect y={SURF + 70} width={1080} height={1920 - SURF} fill={SAND} />
      </g>
      <path d={`M0 ${SURF + 70} L${540 - 150} ${SURF + 70} A320 74 0 0 0 ${540 + 150} ${SURF + 70} L1080 ${SURF + 70}`} fill="none" stroke={SAND2} strokeWidth={4} />
      <Ripples f={f} x={540} y={SURF} on={stir} />
      {front}
      {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
    </V>
  );
};

/** Tomás hundido d px (0 = de pie sobre la superficie). */
const Tomas: React.FC<{ f: number; d: number; e?: any; pose?: any; shake?: number; lean?: number; x?: number }> = ({ f, d, e = "shock", pose = "armsUp", shake = 0, lean = 0, x = 540 }) => (
  <g transform={`rotate(${lean} ${x} ${SURF})`}>
    <Person x={x} g={SURF + d} s={0.78} f={f} l={TOMAS} e={e} pose={pose} seed={1} shake={shake} />
  </g>
);
const Primo: React.FC<{ f: number; e?: any; pose?: any; x?: number; g?: number; s?: number }> = ({ f, e = "happy", pose = "point", x = 880, g = 1700, s = 0.6 }) => (
  <Person x={x} g={g} s={s} f={f} l={NINO} e={e} pose={pose} flip seed={4} shake={e === "happy" ? 2 : 0} />
);
/** Salpicadura de barro (t0 = inicio). */
const Splash: React.FC<{ f: number; t0: number; x?: number; y?: number }> = ({ f, t0, x = 540, y = SURF }) => {
  const t = (f - t0) / 22;
  if (t < 0 || t > 1) return null;
  return <>{Array.from({ length: 9 }).map((_, i) => {
    const a = -Math.PI * (0.15 + 0.7 * (i / 8)), v = 170 + rnd(i + 2) * 120;
    return <circle key={i} cx={x + Math.cos(a) * v * t} cy={y + Math.sin(a) * v * t + 320 * t * t} r={20 * (1 - t) + 6} fill={MUD} stroke={INK} strokeWidth={4} />;
  })}</>;
};
/** Corte de rayos X: arena por delante semitransparente con granos; liquid 0..1 = cuánto se ha vuelto líquida. */
const XRay: React.FC<{ f: number; liquid: number; top?: number }> = ({ f, liquid, top = SURF }) => (
  <g>
    <rect x={150} y={top} width={780} height={1920 - top} fill={liquid > 0.5 ? WET : SAND2} opacity={0.62} />
    {Array.from({ length: 110 }).map((_, i) => {
      const jx = liquid * Math.sin(f / 4 + i) * 10, jy = liquid * ((f * 3 + i * 37) % 60);
      return <circle key={i} cx={170 + rnd(i) * 740 + jx} cy={top + 30 + ((rnd(i + 50) * (1920 - top - 60) + jy) % (1920 - top - 40))} r={7 + rnd(i + 9) * 5} fill={MUD2} opacity={0.55} />;
    })}
    {liquid > 0.2 ? [0, 1, 2, 3].map((i) => <path key={i} d={`M170 ${top + 80 + i * 90} q 90 ${-24 * liquid} 185 0 t 185 0 t 185 0 t 185 0`} stroke={TEAL} strokeWidth={8} fill="none" opacity={liquid * 0.8} transform={`translate(${Math.sin(f / 10 + i) * 30},0)`} />) : null}
    <rect x={150} y={top} width={780} height={1920 - top} fill="none" stroke={INK} strokeWidth={10} strokeDasharray="34 20" />
  </g>
);

// ======================= planos =======================
// -- 0 s: el pie ya se hunde en el primer fotograma (salpicón + zoom)
const shStep = (f: number) => {
  const d = gz(f, 0, 50, 200, 280, "power2.out");
  return (
    <Frame s={gz(f, 0, 60, 1.9, 1.35, "power2.out")} ox={540} oy={1300}>
      <Beach f={f} stir={1} who={<Tomas f={f} d={d} e="shock" pose="armsUp" shake={5} />} front={<Splash f={f} t0={0} />} />
    </Frame>
  );
};
// -- primer plano de la cara mientras se hunde (corte rápido)
const shFace = (f: number) => {
  const s0 = at("h1", 0.4);
  return (
    <Frame s={gz(f, s0, s0 + 40, 2.2, 2.6)} ox={540} oy={1200}>
      <Beach f={f} stir={1} who={<Tomas f={f} d={gz(f, s0, s0 + 90, 260, 320)} e="shock" pose="armsUp" shake={7} />}
        front={<>{[0, 1, 2].map((i) => { const t = ((f + i * 11) % 33) / 33; return <circle key={i} cx={470 + i * 70} cy={SURF - t * 40} r={10 + t * 12} fill="none" stroke={MUD2} strokeWidth={5} opacity={1 - t} />; })}</>} />
    </Frame>
  );
};
const shFaceOver = (f: number) => (
  <AbsoluteFill>
    {shFace(f)}
    <Banner f={f} start={at("h1", 0.5)} text="¿TE TRAGA ENTERA?" y={430} size={110} color={CORAL} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
const shStepOver = (f: number) => (
  <AbsoluteFill>
    {shStep(f)}
    <Banner f={f} start={at("h1", 0.5)} text="¿TE TRAGA ENTERA?" y={430} size={110} color={CORAL} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
// -- el primo se ríe
const shCousin = (f: number) => {
  const s0 = L("h2").from;
  return (
    <Frame s={gz(f, s0, s0 + 80, 1.05, 1.15)} ox={700} oy={1400}>
      <Beach f={f} stir={0.6}
        who={<Tomas f={f} d={gz(f, s0, s0 + 120, 220, 280)} e="angry" pose="shrug" />}
        front={<>
          <Primo f={f} x={880} g={1760} s={0.62} />
          {[0, 1, 2].map((i) => <text key={i} paintOrder="stroke" x={760 + i * 90} y={1060 - ((f - s0 + i * 10) % 50) * 1.6} fontFamily={DISPLAY} fontSize={70} fill={MUST} stroke={INK} strokeWidth={6} opacity={f > s0 + 6 + i * 6 ? 1 : 0}>JA</text>)}
        </>} />
    </Frame>
  );
};
const shCousinOver = (f: number) => (
  <AbsoluteFill>
    {shCousin(f)}
    <CommentChip f={f} start={L("h2").from + 30} text="¡Como en las pelis!" y={1000} font={DISPLAY} icon={<Laugh size={56} color={INK} strokeWidth={3} />} />
  </AbsoluteFill>
);
// -- promesa: «lo peor llega al final» (ola oscura con interrogación)
const shTease = (f: number) => {
  const s0 = at("h2", 0.72);
  const up = gz(f, s0, s0 + 30, 400, 0, "power3.out");
  return (
    <V bg={TEAL2}>
      <Star x={540} y={960} r={480} n={16} c={TEAL} w={14} f={f} />
      <g transform={`translate(0,${up})`}>
        <path d="M80 1500 Q200 900 600 820 Q980 760 1000 1060 Q860 940 760 1040 Q900 1080 880 1220 Q760 1100 640 1180 L640 1500 Z" fill={INK} />
        <path d="M200 1500 Q320 1100 560 1000" stroke={TEAL} strokeWidth={14} fill="none" opacity={0.6} />
      </g>
      <text paintOrder="stroke" x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontSize={260} fill={CREAM} stroke={INK} strokeWidth={10} transform={`scale(${pop(f, s0 + 10)})`} style={{ transformOrigin: "540px 680px" }}>?</text>
      <g opacity={ease(f, s0 + 22, s0 + 32, 0, 1)}><text paintOrder="stroke" x={540} y={1700} textAnchor="middle" fontFamily={BLOCK} fontSize={86} fill={CREAM} stroke={INK} strokeWidth={5}>LO PEOR… AL FINAL</text></g>
    </V>
  );
};
// -- error nº 1: patalear (rayos X, la arena se licúa)
const shKick = (f: number) => {
  const s0 = L("a1").from;
  const liq = gz(f, s0 + 30, s0 + 150, 0, 1, "power1.in");
  const d = gz(f, s0, at("a1", 1), 280, 380, "power1.in");
  const kick = Math.sin(st(f, 2) / 3) * 30;
  return (
    <Frame s={1.25} ox={540} oy={1500}>
      <Beach f={f} stir={1}
        who={<g transform={`rotate(${kick * 0.15} 540 ${SURF})`}><Tomas f={f} d={d} e="shock" pose="armsUp" shake={8} /></g>}
        xray front={<XRay f={f} liquid={liq} top={SURF + 10} />} />
    </Frame>
  );
};
const shKickOver = (f: number) => (
  <AbsoluteFill>
    {shKick(f)}
    <Banner f={f} start={L("a1").from + 6} text={"ERROR Nº 1:\nPATALEAR"} y={380} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={120} />} />
  </AbsoluteFill>
);
// -- la arena lo chupa: remolino alrededor de la cintura
const shSuck = (f: number) => {
  const s0 = at("a1", 0.6);
  return (
    <Frame s={2.0} ox={540} oy={1420}>
      <Beach f={f} stir={1}
        who={<Tomas f={f} d={gz(f, s0, s0 + 60, 380, 420)} e="shock" pose="armsUp" shake={6} />}
        front={<>{[0, 1, 2, 3].map((i) => {
          const a = (f / 6 + i * 1.57);
          return <path key={i} d={`M${540 + Math.cos(a) * 240} ${SURF + Math.sin(a) * 50} q 40 30 ${-Math.cos(a) * 80} ${30}`} stroke={MUD2} strokeWidth={10} fill="none" strokeLinecap="round" />;
        })}</>} />
    </Frame>
  );
};
const shSuckOver = (f: number) => (
  <AbsoluteFill>
    {shSuck(f)}
    <Txt x={540} y={560} s={170} c={CORAL} f={f} at0={at("a1", 0.66)} rot={-6}>¡CHUP!</Txt>
  </AbsoluteFill>
);
// -- 3D: los granos fluyen un millón de veces más rápido
const shGrains = (f: number) => {
  const a = L("a2").from - 8, press = 40;
  const k = Math.max(0, f - a - press);
  const val = Math.min(1e6, Math.round(Math.pow(10, Math.min(6, k / 18))));
  return (
    <AbsoluteFill>
      <Granos3D f={f} a={a} press={press} />
      {f > a + press ? <Txt x={540} y={1180} s={150} c={MUST} rot={-4}>×{val.toLocaleString("es-ES")}</Txt> : null}
      <Banner f={f} start={a + 14} text="UN POQUITO DE PRESIÓN…" y={360} size={84} color={CREAM} rot={-3} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={110} />} />
    </AbsoluteFill>
  );
};
// -- hundido hasta la cintura: tira del pie y nada
const shWaist = (f: number) => {
  const s0 = L("b1").from, pull = at("b1", 0.55);
  const tug = f > pull ? Math.abs(Math.sin(st(f, 2) / 4)) * 16 : 0;
  return (
    <Frame s={gz(f, s0, s0 + 60, 1.1, 1.35)} ox={540} oy={1350}>
      <Beach f={f} stir={f > pull ? 0.7 : 0.3} who={<Tomas f={f} d={420 - tug} e={f > pull ? "angry" : "shock"} pose={f > pull ? "hold" : "armsUp"} shake={f > pull ? 4 : 0} />} />
    </Frame>
  );
};
const shWaistOver = (f: number) => (
  <AbsoluteFill>
    {shWaist(f)}
    <Banner f={f} start={L("b1").from + 10} text="HASTA LA CINTURA" y={400} size={100} color={MUST} rot={-3} font={DISPLAY} icon={<Badge icon={Waves} bg={TEAL} size={120} />} />
    <Txt x={540} y={760} s={130} c={RED} f={f} at0={at("b1", 0.82)} rot={5}>¡NO SE MUEVE!</Txt>
  </AbsoluteFill>
);
// -- sacar el pie = levantar un coche (gato hidráulico)
const shCar = (f: number) => {
  const s0 = L("b2").from, lift = gz(f, at("b2", 0.45), at("b2", 0.9), 0, 150, "power2.inOut");
  return (
    <V bg={MUST}>
      <Star x={540} y={1000} r={560} n={18} c={MUST2} w={12} f={f} />
      {/* izquierda: pie atrapado con flecha y 1 cm/s */}
      <g transform={`translate(260,${gz(f, s0, s0 + 16, 900, 0, "back.out(1.5)")})`}>
        <rect x={-180} y={700} width={360} height={620} rx={24} fill={MUD} stroke={INK} strokeWidth={8} />
        {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={-160 + rnd(i) * 320} cy={720 + rnd(i + 30) * 580} r={9} fill={MUD2} />)}
        <path d="M-36 600 L36 600 L36 1100 L-36 1100 Z" fill={CM.PANTS} stroke={INK} strokeWidth={6} />
        <path d="M-40 1090 L90 1100 Q110 1150 60 1160 L-40 1160 Z" fill={INK} />
        <path d="M110 1000 L110 700 M80 740 L110 690 L140 740" stroke={CREAM} strokeWidth={14} fill="none" strokeLinecap="round" />
        <text paintOrder="stroke" x={0} y={560} textAnchor="middle" fontFamily={BLOCK} fontSize={70} fill={CREAM} stroke={INK} strokeWidth={5}>1 cm/s</text>
      </g>
      <text paintOrder="stroke" x={540} y={1060} textAnchor="middle" fontFamily={DISPLAY} fontSize={200} fill={CREAM} stroke={INK} strokeWidth={9} opacity={ease(f, s0 + 20, s0 + 30, 0, 1)}>=</text>
      {/* derecha: coche levantado */}
      <g transform={`translate(810,${gz(f, s0 + 10, s0 + 26, 900, 0, "back.out(1.5)")})`}>
        <rect x={-30} y={1260 - lift} width={60} height={lift + 40} fill="#8C8C8C" stroke={INK} strokeWidth={6} />
        <rect x={-110} y={1280} width={220} height={40} rx={8} fill={RED} stroke={INK} strokeWidth={6} />
        <g transform={`translate(0,${-lift}) rotate(${-lift / 30})`}>
          <path d="M-220 1220 L-220 1130 Q-200 1080 -120 1070 L-80 1000 L90 1000 L150 1070 L220 1090 L220 1220 Z" fill={TEAL} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-60 1015 L-90 1070 L10 1070 L10 1015 Z M30 1015 L30 1070 L120 1070 L80 1015 Z" fill={CREAM} stroke={INK} strokeWidth={5} />
          {[-140, 140].map((x) => <g key={x}><circle cx={x} cy={1225} r={48} fill={INK} /><circle cx={x} cy={1225} r={18} fill="#8C8C8C" /></g>)}
        </g>
      </g>
    </V>
  );
};
const shCarOver = (f: number) => (
  <AbsoluteFill>
    {shCar(f)}
    <Banner f={f} start={at("b2", 0.5)} text={"= LEVANTAR\nUN COCHE"} y={380} size={100} color={CREAM} rot={-3} font={DISPLAY} icon={<Badge icon={Car} bg={TEAL} size={120} />} />
  </AbsoluteFill>
);
// -- lo peor: el mar vuelve (plano abierto, la marea avanza)
const tideAt = (f: number) => gz(f, L("c1").from, L("d2").from + 40, 0, 0.75, "power1.in");
const shTide = (f: number) => {
  const s0 = L("c1").from;
  return (
    <Frame s={gz(f, s0, s0 + 90, 1.45, 1.0, "power2.inOut")} ox={540} oy={1400}>
      <Beach f={f} tide={tideAt(f)} red={f > at("c1", 0.55) ? 1 : 0} stir={0.4}
        who={<Tomas f={f} d={420} e="shock" pose="armsUp" />}
        front={<Primo f={f} x={880} g={1760} s={0.62} e={f > at("c1", 0.6) ? "shock" : "happy"} pose={f > at("c1", 0.6) ? "armsUp" : "point"} />} />
    </Frame>
  );
};
const shTideOver = (f: number) => (
  <AbsoluteFill>
    {shTide(f)}
    <Banner f={f} start={at("c1", 0.55)} text="¡LA MAREA!" y={420} size={130} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={Waves} bg={TEAL} size={120} />} />
  </AbsoluteFill>
);
// -- el primo ya no se ríe, el agua se acerca
const shScared = (f: number) => {
  const s0 = L("c2").from;
  return (
    <Frame s={gz(f, s0, s0 + 120, 1.15, 1.3)} ox={700} oy={1500}>
      <Beach f={f} tide={tideAt(f)} red={1} stir={0.5}
        who={<Tomas f={f} d={420} e="sad" pose="armsUp" shake={3} />}
        front={<Primo f={f} x={860} g={1760} s={0.62} e="shock" pose="armsUp" />} />
    </Frame>
  );
};
const shScaredOver = (f: number) => (
  <AbsoluteFill>
    {shScared(f)}
    <CommentChip f={f} start={L("c2").from + 20} text="¡Sal de ahí YA!" y={1000} font={DISPLAY} icon={<Timer size={56} color={INK} strokeWidth={3} />} />
  </AbsoluteFill>
);
// -- el truco: hacia atrás y despacio (rayos X: entra agua)
const shFloat = (f: number) => {
  const s0 = L("d1").from;
  const lean = gz(f, s0 + 20, at("d1", 0.45), 0, -58, "power2.inOut");
  const d = gz(f, at("d1", 0.45), at("d1", 1), 420, 300);
  return (
    <Frame s={1.2} ox={540} oy={1500}>
      <Beach f={f} tide={tideAt(f)} stir={0.3} xray
        who={<Tomas f={f} d={d} e="sly" pose="armsUp" lean={lean} />}
        front={<>
          <XRay f={f} liquid={0.6 + Math.sin(f / 20) * 0.1} top={SURF + 10} />
          {f > at("d1", 0.6) ? [0, 1, 2].map((i) => {
            const t = ((f + i * 16) % 48) / 48;
            return <path key={i} d={`M${470 + i * 70} ${SURF + 20 + t * 220} q 12 26 0 40 q -12 -14 0 -40`} fill="#9FD3D6" stroke={INK} strokeWidth={4} opacity={1 - t} />;
          }) : null}
        </>} />
    </Frame>
  );
};
const shFloatOver = (f: number) => (
  <AbsoluteFill>
    {shFloat(f)}
    <Banner f={f} start={L("d1").from + 30} text={"HACIA ATRÁS\nY DESPACIO"} y={380} size={100} color={OK} rot={-3} font={DISPLAY} icon={<Badge icon={Snail} bg={CREAM} size={120} />} />
  </AbsoluteFill>
);
// -- sale rodando justo antes de que llegue el agua
const shOut = (f: number) => {
  const s0 = L("d2").from, p1 = at("d2", 0.15), p2 = at("d2", 0.35), r0 = at("d2", 0.5);
  const d = f < p1 ? 300 : f < p2 ? 200 : gz(f, p2, r0, 200, 0);
  const rx = gz(f, r0, at("d2", 0.85), 540, 150, "power2.out");
  const rot = gz(f, r0, at("d2", 0.85), -58, -360 - 58, "power1.inOut");
  const wave = gz(f, at("d2", 0.75), at("d2", 1), tideAt(s0), 1.08, "power2.in");
  const out = f >= r0;
  return (
    <Beach f={f} tide={wave} stir={0.5}
      who={!out ? <Tomas f={f} d={d} e="sly" pose="armsUp" lean={-58} /> : null}
      front={<>
        {out ? <g transform={`rotate(${rot} ${rx} ${SURF - 120})`}><Person x={rx} g={SURF + 160} s={0.62} f={f} l={TOMAS} e="happy" pose="armsUp" seed={1} /></g> : null}
        <Primo f={f} x={880} g={1760} s={0.62} e={out ? "happy" : "shock"} pose={out ? "wave" : "armsUp"} />
        <Splash f={f} t0={p1} x={500} /><Splash f={f} t0={p2} x={600} />
        {f > p1 && f < p1 + 30 ? <text paintOrder="stroke" x={420} y={1250} fontFamily={DISPLAY} fontSize={110} fill={CREAM} stroke={INK} strokeWidth={7}>¡PLOP!</text> : null}
      </>} />
  );
};
const shOutOver = (f: number) => (
  <AbsoluteFill>
    {shOut(f)}
    <Txt x={540} y={560} s={160} c={OK} f={f} at0={at("d2", 0.6)} rot={-6}>¡FUERA!</Txt>
  </AbsoluteFill>
);
// -- la respuesta: ¡NUNCA! + la balanza (arena 2× más densa) + flotador
const shAnswer = (f: number) => {
  const s0 = L("z1").from, b = at("z1", 0.25);
  const tilt = gz(f, b + 10, b + 50, 0, -12, "elastic.out(1,0.5)");
  return (
    <V bg={TEAL}>
      <Star x={540} y={1000} r={560} n={18} c={TEAL2} w={12} f={f} />
      {f > b ? (
        <g transform={`rotate(${tilt} 540 1060)`}>
          <path d="M540 1060 L540 1500" stroke={INK} strokeWidth={0} />
          <rect x={140} y={1040} width={800} height={30} rx={14} fill={INK} />
          {/* platillo izq: bloque de arena 2× */}
          <rect x={170} y={860} width={280} height={180} rx={16} fill={MUD} stroke={INK} strokeWidth={8} />
          {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={190 + rnd(i) * 240} cy={880 + rnd(i + 20) * 140} r={9} fill={MUD2} />)}
          <text paintOrder="stroke" x={310} y={830} textAnchor="middle" fontFamily={DISPLAY} fontSize={110} fill={CREAM} stroke={INK} strokeWidth={6}>2×</text>
          {/* platillo dcho: Tomás 1× */}
          <g transform="translate(790,1040) scale(0.3)"><Person x={0} g={0} s={1} f={f} l={TOMAS} e="happy" pose="wave" seed={1} /></g>
          <text paintOrder="stroke" x={790} y={720} textAnchor="middle" fontFamily={DISPLAY} fontSize={110} fill={CREAM} stroke={INK} strokeWidth={6}>1×</text>
        </g>
      ) : null}
      {f > b ? <path d="M540 1070 L470 1560 L610 1560 Z" fill={MUST} stroke={INK} strokeWidth={8} /> : null}
      {/* sello ¡NUNCA! */}
      <g transform={`translate(540,520) rotate(-8) scale(${gz(f, s0 + 30, s0 + 44, 3, 1, "back.out(1.6)")})`} opacity={gz(f, s0 + 30, s0 + 36, 0, 1)}>
        <rect x={-330} y={-110} width={660} height={220} rx={30} fill="none" stroke={RED} strokeWidth={20} />
        <text x={0} y={60} textAnchor="middle" fontFamily={DISPLAY} fontSize={170} fill={RED}>¡NUNCA!</text>
      </g>
    </V>
  );
};
// -- «no pasas de la cintura»: Tomás flotando con flotador (chiste visual) y la marea como verdadero peligro
const shWaistFloat = (f: number) => {
  return (
    <Frame s={1.25} ox={540} oy={1450}>
      <Beach f={f} tide={0.55} red={f > at("z1", 0.78) ? 1 : 0}
        who={<Tomas f={f} d={320 + Math.sin(f / 18) * 10} e="happy" pose="wave" />}
        front={<g transform={`translate(540,${SURF - 10 + Math.sin(f / 18) * 10})`}>
          <ellipse rx={150} ry={46} fill={CORAL} stroke={INK} strokeWidth={8} />
          <ellipse rx={92} ry={22} fill={MUD} stroke={INK} strokeWidth={6} />
          {[-110, 0, 110].map((x) => <rect key={x} x={x - 14} y={-44} width={28} height={88} fill={CREAM} opacity={0.9} />)}
        </g>} />
    </Frame>
  );
};
const shWaistFloatOver = (f: number) => (
  <AbsoluteFill>
    {shWaistFloat(f)}
    <Banner f={f} start={at("z1", 0.56)} text="FLOTAS" y={400} size={130} color={OK} rot={-3} font={DISPLAY} icon={<Badge icon={LifeBuoy} bg={CORAL} size={120} />} />
    <Banner f={f} start={at("z1", 0.8)} text={"LO QUE MATA:\nLA MAREA"} y={720} size={96} color={RED} rot={3} font={DISPLAY} icon={<Badge icon={Waves} bg={TEAL} size={110} />} />
  </AbsoluteFill>
);
// -- pregunta final: ¿quieto o patalear? (vuelve al pozo del principio)
const shAsk = (f: number) => {
  const z = L("z2").from;
  return (
    <AbsoluteFill>
      <Beach f={f} stir={0.5} who={<Tomas f={f} d={220} e="sly" pose="shrug" />} />
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["QUIETO", OK, 120, ThumbsUp], ["PATALEO", CORAL, 560, ThumbsDown]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 400, height: 220, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: DISPLAY, fontSize: 70, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={64} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={z + 20} text="¿Tú qué harías?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

// ======================= escenas =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shStepOver], [at("h1", 0.4), shFaceOver], [L("h2").from, shCousinOver], [at("h2", 0.72), shTease]]} />;
const Patalea: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shKickOver], [at("a1", 0.6), shSuckOver]]} />;
const Millon: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shGrains]]} />;
const Cintura: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shWaistOver]]} />;
const Coche: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shCarOver]]} />;
const Marea: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTideOver], [L("c2").from, shScaredOver]]} />;
const Truco: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shFloatOver], [L("d2").from, shOutOver]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shAnswer], [at("z1", 0.55), shWaistFloatOver], [L("z2").from, shAsk]]} />;
const SCENES: Record<string, React.FC<S>> = { hook: Hook, patalea: Patalea, millon: Millon, cintura: Cintura, coche: Coche, marea: Marea, truco: Truco, final: Final };
const ORDER = ["hook", "patalea", "millon", "cintura", "coche", "marea", "truco", "final"];

export const ArenaShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s15" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#2F6E72" font={DISPLAY}
      title={<>¿Qué pasa si pisas <span style={{ color: MUST }}>arena movediza</span>?</>}
    />
  );
};
export const ArenaComposition = () => <Composition id="ShortArena" component={ArenaShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

/** Portada: la amenaza en grande y Tomás hundido hasta el pecho, con la ola detrás. */
const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Frame s={1.35} ox={540} oy={1500}>
        <Beach f={40} tide={0.5} stir={1} who={<Tomas f={40} d={360} e="shock" pose="armsUp" shake={0} />} front={<Splash f={8} t0={0} />} />
      </Frame>
      <AbsoluteFill style={{ background: "linear-gradient(#1C1816cc, #1C181600 38%)" }} />
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 190, lineHeight: 0.95, color: CORAL, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-4deg)" }}>¿TE TRAGA<br />ENTERA?</div>
      <div style={{ position: "absolute", bottom: 120, left: 90, right: 90, padding: "26px 0", borderRadius: 30, background: MUST, border: `10px solid ${INK}`, textAlign: "center", fontFamily: DISPLAY, fontSize: 96, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", transform: "rotate(2deg)" }}>ARENA MOVEDIZA</div>
    </AbsoluteFill>
  );
};
export const PortadaArenaComposition = () => <Composition id="PortadaArena" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
