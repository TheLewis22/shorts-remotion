// Canal infantil Tilunino: la pandilla (Tito búho, Lupe jirafa, Nino pez), foto de perfil y banner.
// Estilo Cartoon Modern (formas geométricas, contorno grueso) con paleta infantil más saturada.
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { Star } from "../cm/kitCM";
import { DISPLAY, useFonts } from "../cm/motion";

export const TL = { INK: "#2A1E1A", CREAM: "#FFF4DC", ORANGE: "#F7882F", ORANGE2: "#D96A1A", YELLOW: "#FFC93C", YELLOW2: "#E0A21E", BROWN: "#B8652A", BLUE: "#3BA3E6", BLUE2: "#1F78B8", SKY: "#8FD3F4", SKY2: "#5BB8E8", GREEN: "#7BC65A", GREEN2: "#55A23A", PINK: "#FF8FA3", RED: "#EF4B4B", PURPLE: "#8B6CE0" };
const { INK, CREAM, ORANGE, ORANGE2, YELLOW, YELLOW2, BROWN, BLUE, BLUE2, PINK } = TL;
const SW = 8; // grosor de contorno
const CM_MOUTH = "#B8322E";

const Eye: React.FC<{ x: number; y: number; r: number; lash?: boolean }> = ({ x, y, r, lash }) => (
  <g>
    {lash ? <path d={`M${x - r * 0.7} ${y - r * 0.8} l-10 -16 M${x} ${y - r} l0 -18 M${x + r * 0.7} ${y - r * 0.8} l10 -16`} stroke={INK} strokeWidth={6} strokeLinecap="round" /> : null}
    <circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={SW} />
    <circle cx={x + r * 0.12} cy={y + r * 0.1} r={r * 0.46} fill={INK} />
    <circle cx={x + r * 0.3} cy={y - r * 0.12} r={r * 0.16} fill="#fff" />
  </g>
);

/** Tito, el búho naranja. Centro del cuerpo en (0,0); alto ≈ -260..230. */
export const Tito: React.FC<{ wave?: number; blink?: boolean; sing?: number }> = ({ wave = 0, blink, sing = 0 }) => (
  <g strokeLinejoin="round">
    <path d="M-120 -150 L-82 -258 L-30 -180 Z M120 -150 L82 -258 L30 -180 Z" fill={ORANGE2} stroke={INK} strokeWidth={SW} />
    <path d="M-150 -10 Q-230 90 -125 165 Q-110 70 -150 -10 Z" fill={ORANGE2} stroke={INK} strokeWidth={SW} />
    <path transform={`rotate(${-wave} 150 -10)`} d="M150 -10 Q230 90 125 165 Q110 70 150 -10 Z" fill={ORANGE2} stroke={INK} strokeWidth={SW} />
    <ellipse cx={0} cy={0} rx={155} ry={205} fill={ORANGE} stroke={INK} strokeWidth={SW} />
    <ellipse cx={0} cy={80} rx={98} ry={112} fill={CREAM} />
    {[[-40, 50], [10, 50], [-15, 95], [35, 95], [-40, 140], [10, 140]].map(([x, y], i) => (
      <path key={i} d={`M${x} ${y} q15 14 30 0`} stroke={ORANGE2} strokeWidth={6} fill="none" strokeLinecap="round" />
    ))}
    <circle cx={-108} cy={-6} r={18} fill={PINK} opacity={0.75} />
    <circle cx={108} cy={-6} r={18} fill={PINK} opacity={0.75} />
    {blink ? <path d="M-110 -78 Q-58 -50 -6 -78 M6 -78 Q58 -50 110 -78" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" /> : <><Eye x={-58} y={-78} r={56} /><Eye x={58} y={-78} r={56} /></>}
    {sing > 0 ? <path d={`M-18 -14 L18 -14 L0 ${10 + sing * 22} Z`} fill={CM_MOUTH} stroke={INK} strokeWidth={6} /> : null}
    <path d={`M-22 -22 L22 -22 L0 ${16 - sing * 6} Z`} fill={YELLOW} stroke={INK} strokeWidth={6} />
    {[-55, 55].map((x) => (
      <path key={x} d={`M${x - 30} 200 q10 22 20 0 q10 22 20 0 q10 22 20 0`} fill={YELLOW} stroke={INK} strokeWidth={6} />
    ))}
  </g>
);

/** Lupe, la jirafa amarilla. Centro del cuerpo en (0,120); alto ≈ -370..270. */
export const Lupe: React.FC = () => (
  <g strokeLinejoin="round">
    {[-85, -35, 35, 85].map((x) => (
      <g key={x}>
        <rect x={x - 16} y={150} width={32} height={110} rx={14} fill={YELLOW} stroke={INK} strokeWidth={SW} />
        <rect x={x - 18} y={248} width={36} height={22} rx={8} fill={BROWN} stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <ellipse cx={0} cy={120} rx={135} ry={95} fill={YELLOW} stroke={INK} strokeWidth={SW} />
    <path d="M128 100 q40 -10 40 40" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    <rect x={-38} y={-230} width={76} height={300} rx={30} fill={YELLOW} stroke={INK} strokeWidth={SW} />
    {[[-60, 100, 26], [30, 80, 22], [75, 145, 18], [-20, 160, 18], [-10, -150, 15], [12, -90, 13], [-14, -30, 14], [14, 30, 12]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={BROWN} opacity={0.85} />
    ))}
    {[-36, 36].map((x) => (
      <g key={x}>
        <path d={`M${x * 0.9} -300 L${x * 1.2} -350`} stroke={YELLOW2} strokeWidth={14} strokeLinecap="round" />
        <circle cx={x * 1.2} cy={-354} r={15} fill={BROWN} stroke={INK} strokeWidth={6} />
        <ellipse cx={x * 2.6} cy={-282} rx={34} ry={16} transform={`rotate(${x > 0 ? 25 : -25} ${x * 2.6} -282)`} fill={YELLOW2} stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <ellipse cx={0} cy={-262} rx={88} ry={72} fill={YELLOW} stroke={INK} strokeWidth={SW} />
    <ellipse cx={0} cy={-218} rx={60} ry={40} fill="#FFE39A" stroke={INK} strokeWidth={6} />
    <circle cx={-18} cy={-226} r={6} fill={INK} />
    <circle cx={18} cy={-226} r={6} fill={INK} />
    <path d="M-26 -204 Q0 -186 26 -204" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    <circle cx={-62} cy={-230} r={13} fill={PINK} opacity={0.75} />
    <circle cx={62} cy={-230} r={13} fill={PINK} opacity={0.75} />
    <Eye x={-34} y={-285} r={22} lash />
    <Eye x={34} y={-285} r={22} lash />
  </g>
);

/** Nino, el pez azul. Centro en (0,0), mira a la izquierda; ancho ≈ -175..265. */
export const Nino: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M150 0 L262 -95 Q240 0 262 95 Z" fill={BLUE2} stroke={INK} strokeWidth={SW} />
    <path d="M-50 -100 Q10 -195 95 -88 Z" fill={BLUE2} stroke={INK} strokeWidth={SW} />
    <path d="M10 95 Q40 150 90 88 Z" fill={BLUE2} stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={0} rx={172} ry={118} fill={BLUE} stroke={INK} strokeWidth={SW} />
    <path d="M-120 50 Q0 120 140 40 Q0 95 -120 50 Z" fill="#9BD6FA" />
    {[40, 90].map((x) => (
      <path key={x} d={`M${x} -95 Q${x + 28} 0 ${x} 95`} stroke={BLUE2} strokeWidth={14} fill="none" strokeLinecap="round" />
    ))}
    <Eye x={-82} y={-28} r={40} />
    <circle cx={-40} cy={30} r={15} fill={PINK} opacity={0.75} />
    <path d="M-152 28 Q-125 58 -95 34" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);

const Note: React.FC<{ x: number; y: number; s: number; c: string; rot?: number }> = ({ x, y, s, c, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M0 0 L0 -110 L70 -130 L70 -20" fill="none" stroke={INK} strokeWidth={12} />
    <path d="M0 -110 L70 -130 L70 -100 L0 -80 Z" fill={INK} />
    <ellipse cx={-18} cy={4} rx={26} ry={20} fill={c} transform="rotate(-20 -18 4)" />
    <ellipse cx={52} cy={-16} rx={26} ry={20} fill={c} transform="rotate(-20 52 -16)" />
  </g>
);
const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="#fff" stroke={INK} strokeWidth={6}>
    <path d="M-110 30 Q-130 -20 -80 -30 Q-60 -80 -5 -60 Q40 -95 80 -45 Q130 -45 120 30 Z" />
  </g>
);
const Bubble: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g><circle cx={x} cy={y} r={r} fill="#E6F6FF" stroke={INK} strokeWidth={5} /><circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#fff" /></g>
);

const Rainbow: React.FC<{ cx: number; cy: number; r: number; w: number }> = ({ cx, cy, r, w }) => (
  <g fill="none">
    {[TL.RED, ORANGE, YELLOW, TL.GREEN, BLUE, TL.PURPLE].map((c, i) => (
      <path key={c} d={`M${cx - r + i * w} ${cy} A${r - i * w} ${r - i * w} 0 0 1 ${cx + r - i * w} ${cy}`} stroke={c} strokeWidth={w} />
    ))}
  </g>
);

// ---------------- Foto de perfil (800x800, YouTube la recorta en círculo) ----------------
const Perfil: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <rect width={800} height={800} fill={TL.SKY} />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2, b = a + Math.PI / 16;
        return <path key={i} d={`M400 420 L${400 + Math.cos(a) * 700} ${420 + Math.sin(a) * 700} L${400 + Math.cos(b) * 700} ${420 + Math.sin(b) * 700} Z`} fill={TL.SKY2} opacity={0.45} />;
      })}
      <Note x={150} y={250} s={0.7} c={YELLOW} rot={-12} />
      <Note x={600} y={230} s={0.6} c={PINK} rot={10} />
      <g transform="translate(400,440) scale(1.25)"><Tito /></g>
    </svg>
  </AbsoluteFill>
);

// ---------------- Banner (2048x1152). Zona segura móvil: x 406-1641, y 407-745 ----------------
const Banner: React.FC<{ guide?: boolean }> = ({ guide }) => {
  useFonts();
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 2048 1152" width={2048} height={1152}>
        <rect width={2048} height={1152} fill={TL.SKY} />
        <Rainbow cx={1024} cy={1000} r={900} w={42} />
        <rect x={0} y={0} width={2048} height={1152} fill={TL.SKY} opacity={0.25} />
        <path d="M0 860 Q300 760 620 850 Q950 940 1250 840 Q1600 730 2048 860 L2048 1152 L0 1152 Z" fill={TL.GREEN} stroke={INK} strokeWidth={8} />
        <path d="M0 960 Q400 880 800 960 Q1200 1040 1600 950 Q1850 900 2048 950 L2048 1152 L0 1152 Z" fill={TL.GREEN2} />
        <Cloud x={230} y={200} s={1.3} />
        <Cloud x={1800} y={240} s={1.1} />
        <Cloud x={1250} y={150} s={0.8} />
        <Star x={560} y={170} r={60} n={8} c={YELLOW} w={9} balls />
        <Star x={1600} y={1020} r={70} n={8} c={YELLOW} w={9} balls />
        <Note x={300} y={620} s={0.9} c={YELLOW} rot={-10} />
        <Note x={1800} y={640} s={0.9} c={PINK} rot={12} />
        {/* zona segura: Tito · título · Lupe y Nino */}
        <g transform="translate(540,592) scale(0.62)"><Tito /></g>
        <g transform="rotate(-3 960 560)">
          <text x={960} y={590} textAnchor="middle" fontFamily={DISPLAY} fontSize={135} fill={INK} transform="translate(8,8)">TILUNINO</text>
          <text x={960} y={590} textAnchor="middle" fontFamily={DISPLAY} fontSize={135} fill={YELLOW} stroke={INK} strokeWidth={8} paintOrder="stroke">TILUNINO</text>
          <text x={960} y={668} textAnchor="middle" fontFamily={DISPLAY} fontSize={50} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke">¡Canta y aprende!</text>
        </g>
        <g transform="translate(1540,600) scale(0.48)"><Lupe /></g>
        <circle cx={1345} cy={640} r={92} fill="#CDEFFF" stroke={INK} strokeWidth={7} />
        <path d="M1275 600 Q1295 570 1325 562" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />
        <g transform="translate(1335,650) scale(0.36)"><Nino /></g>
        <Bubble x={1300} y={505} r={14} /><Bubble x={1325} y={472} r={10} />
        {guide ? <rect x={406} y={407} width={1235} height={338} fill="none" stroke="#f0f" strokeWidth={4} strokeDasharray="16 10" /> : null}
      </svg>
    </AbsoluteFill>
  );
};

export const TiluninoCompositions = () => (
  <>
    <Composition id="TiluninoPerfil" component={Perfil} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="TiluninoBanner" component={Banner} durationInFrames={1} fps={30} width={2048} height={1152} defaultProps={{ guide: false }} />
  </>
);
