// 5 estilos de animación de prueba: misma escena (Tomás diminuto frente al gato) en cada estilo.
import React from "react";
import { AbsoluteFill, Still } from "remotion";
import { Estilo6 } from "./Riso";
import { Estilo7 } from "./CartoonModern";

export type Pal = { cat: string; stripe: string; belly: string; eye: string; kid: string; skin: string; hair: string; pants: string; ground: string };
type Look = { stroke: string; sw: number; filter?: string; fillOp?: number; offset?: number };

/** Geometría común: gato grande a la derecha, niño diminuto a la izquierda. */
export const Scene: React.FC<{ p: Pal; l: Look }> = ({ p, l }) => {
  const s = { stroke: l.stroke, strokeWidth: l.sw, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const o = l.offset ?? 0; // relleno desplazado (efecto rotulador)
  const F = (fill: string) => ({ fill, fillOpacity: l.fillOp ?? 1 });
  return (
    <g filter={l.filter}>
      {/* cola */}
      <path d="M1520 930 C 1700 900, 1760 700, 1650 600 C 1620 570, 1600 610, 1630 640 C 1700 720, 1660 860, 1500 880" {...F(p.cat)} {...s} />
      {/* cuerpo */}
      <g transform={`translate(${o},${o})`}><ellipse cx={1300} cy={760} rx={260} ry={230} {...F(p.cat)} /><ellipse cx={1300} cy={800} rx={130} ry={170} {...F(p.belly)} /></g>
      <ellipse cx={1300} cy={760} rx={260} ry={230} fill="none" {...s} />
      <ellipse cx={1300} cy={800} rx={130} ry={170} fill="none" {...s} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${1060 + i * 8} ${660 + i * 70} q 60 10 90 -10`} fill="none" {...s} stroke={p.stripe} strokeWidth={l.sw * 1.6} />)}
      {[0, 1, 2].map((i) => <path key={i} d={`M${1540 - i * 8} ${660 + i * 70} q -60 10 -90 -10`} fill="none" {...s} stroke={p.stripe} strokeWidth={l.sw * 1.6} />)}
      {/* patas */}
      {[1200, 1400].map((x) => <g key={x}><g transform={`translate(${o},${o})`}><ellipse cx={x} cy={960} rx={80} ry={45} {...F(p.cat)} /></g><ellipse cx={x} cy={960} rx={80} ry={45} fill="none" {...s} /></g>)}
      {/* orejas + cabeza */}
      <path d="M1130 330 L1150 130 L1270 270 Z" {...F(p.cat)} {...s} />
      <path d="M1470 330 L1450 130 L1330 270 Z" {...F(p.cat)} {...s} />
      <g transform={`translate(${o},${o})`}><circle cx={1300} cy={420} r={210} {...F(p.cat)} /></g>
      <circle cx={1300} cy={420} r={210} fill="none" {...s} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${1260 + i * 40} 215 l 0 60`} {...s} stroke={p.stripe} strokeWidth={l.sw * 1.6} />)}
      {/* ojos de caza mirando al niño */}
      {[1220, 1380].map((x) => (
        <g key={x}>
          <path d={`M${x - 55} 400 Q ${x} 350 ${x + 55} 400 Q ${x} 450 ${x - 55} 400 Z`} fill={p.eye} {...s} />
          <ellipse cx={x - 18} cy={402} rx={9} ry={26} fill={l.stroke} />
          <path d={`M${x - 60} 385 L ${x + 60} 372`} {...s} />
        </g>
      ))}
      <path d="M1285 470 L1315 470 L1300 490 Z" fill="#F28CA0" {...s} />
      <path d="M1300 490 q -20 30 -50 15 M1300 490 q 20 30 50 15" fill="none" {...s} />
      {[-1, 1].map((d) => [0, 1].map((i) => <path key={d + "" + i} d={`M${1300 + d * 90} ${480 + i * 20} l ${d * 160} ${-15 + i * 25}`} {...s} strokeWidth={l.sw * 0.6} />))}
      {/* niño diminuto */}
      <g transform="translate(470,0)">
        <rect x={-14} y={905} width={11} height={45} rx={4} fill={p.pants} {...s} strokeWidth={l.sw * 0.6} />
        <rect x={3} y={905} width={11} height={45} rx={4} fill={p.pants} {...s} strokeWidth={l.sw * 0.6} />
        <rect x={-22} y={840} width={44} height={75} rx={14} fill={p.kid} {...s} strokeWidth={l.sw * 0.7} />
        <path d="M-20 855 l -30 -35 M20 855 l 30 -35" {...s} stroke={p.kid} strokeWidth={l.sw * 1.4} />
        <circle cx={0} cy={810} r={32} fill={p.skin} {...s} strokeWidth={l.sw * 0.7} />
        <path d="M-32 805 q 0 -40 32 -40 q 32 0 32 40 q -20 -18 -64 0 Z" fill={p.hair} />
        <circle cx={-10} cy={812} r={4} fill={l.stroke} /><circle cx={10} cy={812} r={4} fill={l.stroke} />
        <ellipse cx={0} cy={828} rx={6} ry={8} fill={l.stroke} />
      </g>
    </g>
  );
};

const W = 1920, H = 1080;
const Title: React.FC<{ text: string; style: React.CSSProperties }> = ({ text, style }) => (
  <div style={{ position: "absolute", left: 90, top: 70, width: 900, lineHeight: 1.05, ...style }}>{text}</div>
);
const Label: React.FC<{ n: number; name: string }> = ({ n, name }) => (
  <div style={{ position: "absolute", right: 30, bottom: 24, padding: "10px 22px", background: "rgba(0,0,0,0.75)", color: "#fff", fontFamily: "Arial Black", fontSize: 34, borderRadius: 14 }}>{n} · {name}</div>
);
const ORANGE: Pal = { cat: "#F29A4A", stripe: "#C2642A", belly: "#FFF1DE", eye: "#9BD45A", kid: "#5AA0E0", skin: "#F5C6A0", hair: "#3A2418", pants: "#34406B", ground: "#7A5A3A" };

// 1 · PAPEL RECORTADO: capas de cartulina con sombra, bordes irregulares y textura de papel.
export const Estilo1: React.FC = () => (
  <AbsoluteFill style={{ background: "#E9DCC3" }}>
    <svg width={W} height={H}>
      <defs>
        <filter id="paper" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={6} result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.12 0" result="ga" />
          <feComposite in="ga" in2="d" operator="in" result="gt" />
          <feMerge><feMergeNode in="d" /><feMergeNode in="gt" /></feMerge>
        </filter>
        <filter id="shadow"><feDropShadow dx={8} dy={12} stdDeviation={6} floodOpacity={0.35} /></filter>
      </defs>
      <g filter="url(#shadow)">
        <rect x={0} y={0} width={W} height={H} fill="#BFDDEA" filter="url(#paper)" />
        <circle cx={1700} cy={200} r={110} fill="#FFD35A" filter="url(#paper)" />
        <path d="M-20 760 C 300 620, 600 700, 900 640 C 1200 580, 1600 680, 1960 620 L1960 1100 L-20 1100 Z" fill="#8CC07A" filter="url(#paper)" />
        <path d="M-20 900 C 400 860, 900 920, 1960 870 L1960 1100 L-20 1100 Z" fill="#C79A62" filter="url(#paper)" />
      </g>
      <g filter="url(#shadow)"><Scene p={ORANGE} l={{ stroke: "#A8521E", sw: 5, filter: "url(#paper)" }} /></g>
      <rect x={60} y={50} width={980} height={250} fill="#FFFDF6" transform="rotate(-3 550 175)" filter="url(#paper)" />
    </svg>
    <Title text="¿Qué pasaría si midieras 1 cm?" style={{ fontFamily: "Georgia", fontWeight: 900, fontSize: 84, color: "#2B2B2B", transform: "rotate(-3deg)" }} />
    <Label n={1} name="Papel recortado" />
  </AbsoluteFill>
);

// 2 · PIZARRA DE TIZA: trazos blancos y de colores sobre pizarra verde, con textura polvorienta.
export const Estilo2: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2F4A3C, #16241C)" }}>
    <svg width={W} height={H}>
      <defs>
        <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={2} seed={5} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={5} result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves={1} seed={9} result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.5" result="mask" />
          <feComposite in="d" in2="mask" operator="in" />
        </filter>
        <filter id="dust"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={3} /><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.08 0" /></filter>
      </defs>
      <rect width={W} height={H} filter="url(#dust)" />
      <path d="M40 955 L1880 945" stroke="#F4F1E6" strokeWidth={6} filter="url(#chalk)" />
      <Scene p={{ cat: "#F2A65A", stripe: "#F4F1E6", belly: "#F4F1E6", eye: "#B8E986", kid: "#7FC8FF", skin: "#F7D7BD", hair: "#F4F1E6", pants: "#7FA0FF", ground: "" }} l={{ stroke: "#F4F1E6", sw: 9, filter: "url(#chalk)", fillOp: 0.35 }} />
      <g filter="url(#chalk)" stroke="#FFE27A" strokeWidth={6} fill="none">
        <path d="M470 980 L470 1030 M440 1005 L500 1005" />
        <path d="M600 720 C 700 640, 860 620, 1000 660" /><path d="M985 640 L1005 662 L978 678" />
      </g>
    </svg>
    <div style={{ position: "absolute", left: 560, top: 1000, fontFamily: "'Segoe Print', cursive", fontSize: 40, color: "#FFE27A" }}>1 cm</div>
    <Title text="¿Qué pasaría si midieras 1 cm?" style={{ fontFamily: "'Segoe Print', 'Comic Sans MS', cursive", fontSize: 78, color: "#F4F1E6", textShadow: "0 0 2px #fff" }} />
    <Label n={2} name="Pizarra de tiza" />
  </AbsoluteFill>
);

// 3 · PLASTILINA: volumen blando, brillos especulares y huellas de dedo, como stop-motion.
export const Estilo3: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#F6D9B8,#E9B98A)" }}>
    <svg width={W} height={H}>
      <defs>
        <filter id="clay" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={3} seed={2} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={8} result="d" />
          <feGaussianBlur in="d" stdDeviation={6} result="b" />
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={7} result="fp" />
          <feComposite in="fp" in2="b" operator="arithmetic" k2={0.6} k3={0.4} result="h" />
          <feSpecularLighting in="h" surfaceScale={10} specularConstant={0.9} specularExponent={18} lightingColor="#fff" result="spec">
            <fePointLight x={600} y={-200} z={500} />
          </feSpecularLighting>
          <feComposite in="spec" in2="d" operator="in" result="specIn" />
          <feDiffuseLighting in="h" surfaceScale={4} diffuseConstant={1.05} lightingColor="#fff" result="diff">
            <feDistantLight azimuth={235} elevation={55} />
          </feDiffuseLighting>
          <feComposite in="d" in2="diff" operator="arithmetic" k1={1} result="lit" />
          <feComposite in="specIn" in2="lit" operator="arithmetic" k2={0.5} k3={1} />
        </filter>
        <filter id="soft"><feGaussianBlur stdDeviation={18} /></filter>
      </defs>
      <ellipse cx={1300} cy={1000} rx={420} ry={50} fill="#000" opacity={0.25} filter="url(#soft)" />
      <ellipse cx={470} cy={955} rx={50} ry={10} fill="#000" opacity={0.3} filter="url(#soft)" />
      <path d="M-20 940 C 500 900, 1400 960, 1960 920 L1960 1100 L-20 1100 Z" fill="#7FB86A" filter="url(#clay)" />
      <Scene p={{ ...ORANGE, cat: "#F0903C", eye: "#A6DA5C" }} l={{ stroke: "#5A3418", sw: 4, filter: "url(#clay)" }} />
      <g filter="url(#soft)" style={{ mixBlendMode: "screen" }} opacity={0.55}>
        <ellipse cx={1220} cy={330} rx={90} ry={55} fill="#FFF4E0" />
        <ellipse cx={1180} cy={640} rx={80} ry={110} fill="#FFF4E0" />
        <ellipse cx={462} cy={795} rx={12} ry={8} fill="#fff" />
      </g>
      <g filter="url(#soft)" style={{ mixBlendMode: "multiply" }} opacity={0.5}>
        <ellipse cx={1420} cy={520} rx={110} ry={120} fill="#B0582A" />
        <ellipse cx={1460} cy={860} rx={110} ry={130} fill="#B0582A" />
      </g>
    </svg>
    <Title text="¿Qué pasaría si midieras 1 cm?" style={{ fontFamily: "Arial Rounded MT Bold, Arial Black", fontSize: 86, color: "#FFF6E8", WebkitTextStroke: "10px #8A4A22", paintOrder: "stroke fill", textShadow: "0 12px 18px rgba(90,40,10,0.45)" }} />
    <Label n={3} name="Plastilina (stop-motion)" />
  </AbsoluteFill>
);

// 4 · NEÓN: líneas luminosas sobre negro, suelo en rejilla con perspectiva.
export const Estilo4: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 80%, #2A0A4A, #07020F 70%)" }}>
    <svg width={W} height={H}>
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={10} result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation={3} result="b2" />
          <feMerge><feMergeNode in="b1" /><feMergeNode in="b1" /><feMergeNode in="b2" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g stroke="#B04CFF" strokeWidth={2} opacity={0.7} filter="url(#glow)">
        {Array.from({ length: 13 }).map((_, i) => <path key={"h" + i} d={`M0 ${980 + Math.pow(i / 12, 2) * 100} L${W} ${980 + Math.pow(i / 12, 2) * 100}`} />)}
        {Array.from({ length: 25 }).map((_, i) => <path key={"v" + i} d={`M${960 + (i - 12) * 40} 980 L${960 + (i - 12) * 260} 1080`} />)}
      </g>
      <circle cx={1650} cy={230} r={120} fill="none" stroke="#FF4FD8" strokeWidth={5} filter="url(#glow)" />
      <Scene p={{ cat: "#000", stripe: "#FF9A3C", belly: "#000", eye: "#38FF9C", kid: "#000", skin: "#000", hair: "#3CE0FF", pants: "#000", ground: "" }} l={{ stroke: "#FF9A3C", sw: 6, filter: "url(#glow)", fillOp: 0.0 }} />
      <g filter="url(#glow)" fill="none" strokeWidth={5}>
        <circle cx={470} cy={810} r={32} stroke="#3CE0FF" /><rect x={448} y={840} width={44} height={75} rx={14} stroke="#3CE0FF" />
        <circle cx={470} cy={870} r={120} stroke="#FFE14F" strokeDasharray="14 12" />
      </g>
    </svg>
    <Title text="¿QUÉ PASARÍA SI MIDIERAS 1 CM?" style={{ fontFamily: "Arial Black", fontSize: 74, color: "#fff", textShadow: "0 0 8px #FF4FD8, 0 0 24px #FF4FD8, 0 0 48px #B04CFF" }} />
    <Label n={4} name="Neón" />
  </AbsoluteFill>
);

// 5 · CUADERNO: boli azul con sombreado a rayas y rotulador fosforito desplazado, sobre hoja de libreta.
export const Estilo5: React.FC = () => (
  <AbsoluteFill style={{ background: "#FBFAF4" }}>
    <svg width={W} height={H}>
      <defs>
        <filter id="pen" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="turbulence" baseFrequency="0.03" numOctaves={2} seed={8} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={7} />
        </filter>
        <pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0 L0 14" stroke="#1F3FA8" strokeWidth={2} opacity={0.5} /></pattern>
      </defs>
      {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M0 ${60 + i * 36} L${W} ${60 + i * 36}`} stroke="#A9C8EC" strokeWidth={2} />)}
      <path d="M150 0 L150 1080" stroke="#F08A8A" strokeWidth={3} />
      <g opacity={0.9}><Scene p={{ cat: "#FFB347", stripe: "#1F3FA8", belly: "#FFF59A", eye: "#9DF08A", kid: "#7FD6FF", skin: "#FFD1B0", hair: "#1F3FA8", pants: "#7FD6FF", ground: "" }} l={{ stroke: "transparent", sw: 0, offset: 14, fillOp: 0.75 }} /></g>
      <ellipse cx={1300} cy={760} rx={250} ry={220} fill="url(#hatch)" opacity={0.5} filter="url(#pen)" />
      <Scene p={{ cat: "transparent", stripe: "#1F3FA8", belly: "transparent", eye: "transparent", kid: "transparent", skin: "transparent", hair: "#1F3FA8", pants: "transparent", ground: "" }} l={{ stroke: "#1F3FA8", sw: 5, filter: "url(#pen)" }} />
      <g filter="url(#pen)" stroke="#1F3FA8" strokeWidth={4} fill="none">
        <path d="M300 990 L1800 985" />
        <path d="M600 700 C 650 640, 760 640, 820 690" /><path d="M800 670 L822 692 L795 705" />
      </g>
    </svg>
    <div style={{ position: "absolute", left: 520, top: 590, fontFamily: "'Segoe Print', cursive", fontSize: 40, color: "#1F3FA8", transform: "rotate(-6deg)" }}>¡¡yo!! (1 cm)</div>
    <Title text="¿Qué pasaría si midieras 1 cm?" style={{ left: 190, fontFamily: "'Segoe Print', 'Comic Sans MS', cursive", fontWeight: 700, fontSize: 74, color: "#1F3FA8", background: "linear-gradient(transparent 55%, rgba(255,240,90,0.8) 55%)" }} />
    <Label n={5} name="Cuaderno (boli y fosforito)" />
  </AbsoluteFill>
);

export const EstilosStills: React.FC = () => (
  <>
    {[Estilo1, Estilo2, Estilo3, Estilo4, Estilo5, Estilo6, Estilo7].map((C, i) => <Still key={i} id={`Estilo${i + 1}`} component={C} width={W} height={H} />)}
  </>
);
