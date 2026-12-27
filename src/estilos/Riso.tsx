// Estilo 6 · RISOGRAFÍA: imprenta de tintas planas (rosa flúor, azul, amarillo, verde), tramas de puntos,
// tintas que se solapan (multiply), registro desplazado y grano de papel. Escena cargada: la cocina de Tomás.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene } from "./Estilos";

const PINK = "#FF48B0", BLUE = "#3255A4", YEL = "#FFE800", TEAL = "#00A95C", ORANGE = "#FF7A2E", PAPER = "#F4EFE4";
const W = 1920, H = 1080;
const M: React.CSSProperties = { mixBlendMode: "multiply" };

const Defs = () => (
  <defs>
    {([["dPink", PINK, 3.2], ["dBlue", BLUE, 2.6], ["dYel", YEL, 4], ["dTeal", TEAL, 3], ["dOr", ORANGE, 3.4]] as const).map(([id, c, r]) => (
      <pattern key={id} id={id} width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(22)"><circle cx={5} cy={5} r={r} fill={c} /></pattern>
    ))}
    <pattern id="lines" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><path d="M0 0 L0 9" stroke={BLUE} strokeWidth={2.4} /></pattern>
    <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.6 1.25" result="m" />
      <feComposite in="SourceGraphic" in2="m" operator="in" result="g" />
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={1} seed={11} result="w" />
      <feDisplacementMap in="g" in2="w" scale={3} />
    </filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={3} seed={1} /><feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.22 0" /></filter>
  </defs>
);

/** Capa de tinta: todo lo de dentro se imprime con ese color, con desplazamiento de registro. */
const Ink: React.FC<{ dx?: number; dy?: number; children: React.ReactNode }> = ({ dx = 0, dy = 0, children }) => (
  <g transform={`translate(${dx},${dy})`} style={M} filter="url(#ink)">{children}</g>
);

export const Estilo6: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <svg width={W} height={H}>
      <Defs />
      {/* ---- TINTA AMARILLA: luz, sol, suelo ---- */}
      <Ink dx={-3} dy={2}>
        <rect x={0} y={640} width={W} height={440} fill="url(#dYel)" />
        <circle cx={700} cy={250} r={90} fill={YEL} />
        <path d="M560 420 L380 1080 L1100 1080 L860 420 Z" fill={YEL} opacity={0.55} />
        <rect x={1040} y={150} width={140} height={140} rx={70} fill={YEL} />
        <ellipse cx={1300} cy={760} rx={260} ry={230} fill={YEL} />
        <circle cx={1300} cy={420} r={210} fill={YEL} />
        <path d="M1130 330 L1150 130 L1270 270 Z M1470 330 L1450 130 L1330 270 Z" fill={YEL} />
        <path d="M1520 930 C 1700 900, 1760 700, 1650 600 C 1620 570, 1600 610, 1630 640 C 1700 720, 1660 860, 1500 880" fill={YEL} />
        {[1200, 1400].map((x) => <ellipse key={x} cx={x} cy={960} rx={80} ry={45} fill={YEL} />)}
      </Ink>
      {/* ---- TINTA ROSA: pared, mantel, gato (mezcla con amarillo = naranja) ---- */}
      <Ink dx={3} dy={-2}>
        <rect x={0} y={0} width={W} height={640} fill="url(#dPink)" opacity={0.55} />
        <rect x={520} y={120} width={360} height={300} fill={PAPER} />
        <path d="M40 560 L440 560 L470 700 L10 700 Z" fill={PINK} />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={30 + i * 72} y={560} width={34} height={140} fill={PAPER} opacity={0.6} />)}
        <g opacity={0.9}><Scene p={{ cat: PINK, stripe: PINK, belly: "transparent", eye: "transparent", kid: "transparent", skin: PINK, hair: "transparent", pants: "transparent", ground: "" }} l={{ stroke: "transparent", sw: 0, fillOp: 0.75 }} /></g>
        <circle cx={1110} cy={220} r={58} fill="none" stroke={PINK} strokeWidth={10} />
        <path d="M600 980 q 60 -50 130 -10 q 40 30 -20 40 q -80 10 -110 -30 Z" fill={PINK} opacity={0.6} />
      </Ink>
      {/* ---- TINTA VERDE: plantas, ojos del gato, tomás ---- */}
      <Ink dx={-2} dy={-3}>
        <path d="M300 560 C 260 470, 330 420, 320 380 C 380 430, 360 500, 330 560 Z" fill={TEAL} />
        <path d="M330 560 C 380 480, 450 470, 470 430 C 470 500, 420 540, 350 565 Z" fill="url(#dTeal)" />
        {[1220, 1380].map((x) => <path key={x} d={`M${x - 55} 400 Q ${x} 350 ${x + 55} 400 Q ${x} 450 ${x - 55} 400 Z`} fill={TEAL} />)}
        <rect x={448} y={840} width={44} height={75} rx={14} fill={TEAL} />
      </Ink>
      {/* ---- TINTA AZUL: líneas, nevera, móvil, sombras rayadas ---- */}
      <Ink dx={0} dy={0}>
        <rect x={1640} y={130} width={280} height={840} rx={30} fill="url(#lines)" opacity={0.75} />
        <rect x={1640} y={130} width={280} height={840} rx={30} fill="none" stroke={BLUE} strokeWidth={6} />
        <path d="M1640 420 L1920 420 M1670 200 L1670 360 M1670 470 L1670 620" stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
        <rect x={520} y={120} width={360} height={300} fill="none" stroke={BLUE} strokeWidth={7} />
        <path d="M700 120 L700 420 M520 270 L880 270" stroke={BLUE} strokeWidth={5} />
        <path d="M40 560 L440 560 M80 700 L60 980 M400 700 L420 980" stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
        <rect x={150} y={528} width={110} height={30} rx={8} fill={BLUE} />
        <rect x={160} y={533} width={90} height={20} rx={4} fill={PAPER} />
        <path d="M300 560 L285 500 L355 500 L340 560 Z" fill="url(#lines)" stroke={BLUE} strokeWidth={4} />
        <circle cx={1110} cy={220} r={58} fill="none" stroke={BLUE} strokeWidth={4} />
        <path d="M1110 220 L1110 180 M1110 220 L1135 232" stroke={BLUE} strokeWidth={6} strokeLinecap="round" />
        <path d="M0 640 L1050 640 M1550 640 L1920 640" stroke={BLUE} strokeWidth={4} />
        {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${960 + (i - 4) * 120} 640 L${960 + (i - 4) * 420} 1080`} stroke={BLUE} strokeWidth={2} opacity={0.5} />)}
        <ellipse cx={1300} cy={1000} rx={330} ry={30} fill="url(#lines)" />
        <ellipse cx={470} cy={955} rx={46} ry={8} fill="url(#lines)" />
        <Scene p={{ cat: "transparent", stripe: BLUE, belly: "transparent", eye: "transparent", kid: "transparent", skin: "transparent", hair: BLUE, pants: BLUE, ground: "" }} l={{ stroke: BLUE, sw: 5 }} />
        {/* gota cayendo, miga, arroz, hormiga */}
        <path d="M560 560 C 590 610, 600 640, 580 660 C 560 680, 530 668, 532 640 C 534 615, 548 600, 560 560 Z" fill="url(#dBlue)" stroke={BLUE} strokeWidth={4} />
        <path d="M555 520 l0 22 M545 500 l0 14" stroke={BLUE} strokeWidth={3} strokeLinecap="round" />
        <path d="M600 980 q 60 -50 130 -10 q 40 30 -20 40 q -80 10 -110 -30 Z" fill="none" stroke={BLUE} strokeWidth={4} />
        <ellipse cx={360} cy={950} rx={26} ry={10} fill="none" stroke={BLUE} strokeWidth={4} transform="rotate(-12 360 950)" />
        <g transform="translate(820,960)">
          <ellipse cx={0} cy={-10} rx={16} ry={11} fill={BLUE} /><ellipse cx={22} cy={-10} rx={9} ry={8} fill={BLUE} /><circle cx={38} cy={-12} r={8} fill={BLUE} />
          <path d="M-6 -2 l-8 12 M10 -2 l0 13 M24 -2 l8 12 M40 -18 l10 -14" stroke={BLUE} strokeWidth={3} strokeLinecap="round" />
        </g>
        <rect x={400} y={1000} width={240} height={34} fill="none" stroke={BLUE} strokeWidth={4} />
        {Array.from({ length: 13 }).map((_, i) => <path key={i} d={`M${410 + i * 18} 1000 l0 ${i % 5 === 0 ? 18 : 10}`} stroke={BLUE} strokeWidth={3} />)}
      </Ink>
      {/* ---- TINTA NARANJA (sobreimpresión): sol, título ---- */}
      <Ink dx={4} dy={3}>
        <circle cx={700} cy={250} r={60} fill="url(#dOr)" />
      </Ink>
      <rect width={W} height={H} filter="url(#grain)" />
    </svg>
    {/* título en dos tintas desplazadas */}
    {[[PINK, 7, 5], [BLUE, 0, 0]].map(([c, dx, dy], i) => (
      <div key={"t" + i} style={{ position: "absolute", left: 40 + Number(dx), top: 20 + Number(dy), fontFamily: "Impact, 'Arial Black'", fontSize: 92, lineHeight: 0.95, color: String(c), mixBlendMode: "multiply", letterSpacing: 2, transform: "rotate(-2deg)" }}>
        ¿QUÉ PASARÍA SI<br />MIDIERAS 1 CM?
      </div>
    ))}
    <div style={{ position: "absolute", left: 520, top: 1040, fontFamily: "Courier New", fontWeight: 700, fontSize: 26, color: BLUE }}>1 cm</div>
    <div style={{ position: "absolute", left: 1250, top: 90, padding: "6px 16px", border: `4px solid ${BLUE}`, fontFamily: "Courier New", fontWeight: 700, fontSize: 30, color: BLUE, transform: "rotate(4deg)", mixBlendMode: "multiply" }}>7:14 · LA COCINA</div>
    <div style={{ position: "absolute", right: 30, bottom: 24, padding: "10px 22px", background: "rgba(0,0,0,0.75)", color: "#fff", fontFamily: "Arial Black", fontSize: 34, borderRadius: 14 }}>6 · Risografía</div>
  </AbsoluteFill>
);
