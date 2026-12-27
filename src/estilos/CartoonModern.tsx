// Estilo 7 · CARTOON MODERN (años 50): personajes geométricos y angulosos, pelo en bloque negro, ojos de punto,
// paleta mostaza / turquesa / coral / crema, estrellas atómicas y muebles boomerang. Personajes rediseñados desde cero.
import React from "react";
import { AbsoluteFill } from "remotion";

const CREAM = "#EFE2C4", MUST = "#CFA54A", MUST2 = "#B68A34", TEAL = "#4E9C9E", TEAL2 = "#2F6E72", CORAL = "#E0704A", INK = "#1C1816", SKIN = "#E7B07E", SKIN2 = "#C98E5E", ORANGE = "#E08A2E";
const W = 1920, H = 1080;

/** Estrella atómica: rayos finos con bolitas, o rayos gruesos. */
const Star: React.FC<{ x: number; y: number; r: number; n?: number; c?: string; balls?: boolean; w?: number; rot?: number }> = ({ x, y, r, n = 8, c = INK, balls, w = 5, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2, L = i % 2 ? r * 0.55 : r;
      return (
        <g key={i}>
          <path d={`M0 0 L${Math.cos(a) * L} ${Math.sin(a) * L}`} stroke={c} strokeWidth={i % 2 ? w * 0.6 : w} strokeLinecap="round" />
          {balls && !(i % 2) ? <circle cx={Math.cos(a) * L} cy={Math.sin(a) * L} r={w * 1.6} fill={c} /> : null}
        </g>
      );
    })}
    <path d={`M0 ${-r * 0.35} L${r * 0.1} 0 L0 ${r * 0.35} L${-r * 0.1} 0 Z M${-r * 0.35} 0 L0 ${r * 0.1} L${r * 0.35} 0 L0 ${-r * 0.1} Z`} fill={c} />
  </g>
);

/** Tomás rediseñado: cráneo grande, barbilla en punta, tupé negro anguloso, corbata de lazo, piernas de palillo. */
const Tomas: React.FC<{ x: number; g: number; s?: number }> = ({ x, g, s = 1 }) => (
  <g transform={`translate(${x},${g}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={120} ry={14} fill={INK} opacity={0.18} />
    {/* zapatos */}
    <path d="M-40 -8 L-110 0 Q-120 -18 -96 -28 L-30 -30 Z" fill={INK} />
    <path d="M34 -8 L104 -2 Q116 -20 90 -30 L28 -30 Z" fill={INK} />
    {/* piernas */}
    <path d="M-48 -330 L-6 -330 L-28 -28 L-46 -28 Z" fill="#3A3346" />
    <path d="M6 -330 L48 -330 L46 -28 L28 -28 Z" fill="#3A3346" />
    {/* brazo de atrás */}
    <path d="M-62 -540 L-104 -430 L-92 -350" stroke={SKIN2} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={-92} cy={-344} r={18} fill={SKIN2} />
    {/* torso */}
    <path d="M-82 -570 L82 -570 L56 -320 L-56 -320 Z" fill={CORAL} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-78 + i * 6} ${-520 + i * 55} L${78 - i * 6} ${-520 + i * 55}`} stroke={CREAM} strokeWidth={6} opacity={0.75} />)}
    <path d="M-56 -320 L56 -320 L52 -296 L-52 -296 Z" fill={INK} />
    {/* cuello y pajarita */}
    <rect x={-14} y={-600} width={28} height={36} fill={SKIN2} />
    <path d="M-34 -585 L-30 -555 L0 -570 Z M34 -585 L30 -555 L0 -570 Z" fill={TEAL2} />
    <circle cx={0} cy={-570} r={8} fill={TEAL2} />
    {/* brazo delantero, señalando */}
    <path d="M66 -545 L150 -600 L215 -680" stroke="#B9553A" strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M150 -600 L215 -680" stroke={SKIN} strokeWidth={14} strokeLinecap="round" />
    <path d="M210 -676 l18 -22 M216 -690 l28 -20" stroke={SKIN} strokeWidth={13} strokeLinecap="round" />
    {/* cabeza: cráneo grande y barbilla en punta */}
    <path d="M-86 -760 Q -100 -660 -52 -612 L22 -588 Q 84 -610 92 -690 Q 98 -790 4 -804 Q -70 -806 -86 -760 Z" fill={SKIN} />
    <path d="M-86 -700 q -26 4 -20 30 q 6 22 24 14" fill={SKIN2} />
    {/* tupé */}
    <path d="M-96 -712 L-104 -800 L-46 -876 L60 -892 L136 -846 L150 -812 L96 -800 L64 -818 L44 -790 L8 -806 L-30 -780 L-66 -790 L-76 -712 Z" fill={INK} />
    {/* cara */}
    <path d="M-30 -742 L4 -752 M30 -752 L66 -740" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <ellipse cx={-10} cy={-712} rx={10} ry={13} fill={INK} />
    <ellipse cx={46} cy={-712} rx={10} ry={13} fill={INK} />
    <path d="M22 -706 L48 -662 L24 -656" stroke={SKIN2} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <ellipse cx={24} cy={-628} rx={11} ry={14} fill={INK} />
    <ellipse cx={24} cy={-622} rx={6} ry={6} fill={CORAL} />
  </g>
);

/** Michi rediseñado: cuerpo de pera, cabeza hexagonal, ojos almendrados de caza, rayas en triángulo. */
const Cat: React.FC<{ x: number; g: number; s?: number }> = ({ x, g, s = 1 }) => (
  <g transform={`translate(${x},${g}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={170} ry={16} fill={INK} opacity={0.18} />
    <path d="M120 -24 C 270 -40, 280 -260, 180 -310 C 146 -326, 120 -296, 146 -276" stroke={ORANGE} strokeWidth={34} fill="none" strokeLinecap="round" />
    <path d="M220 -200 l 30 -12 M236 -250 l 26 -22" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d="M-130 0 Q -170 -190 -70 -300 L 70 -306 Q 160 -190 136 0 Z" fill={ORANGE} />
    <path d="M-50 -10 Q -80 -150 0 -250 Q 80 -150 50 -10 Z" fill={CREAM} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${100 + i * 4} ${-220 + i * 60} L${150 - i * 2} ${-200 + i * 60} L${108 + i * 4} ${-190 + i * 60} Z`} fill={INK} />)}
    <path d="M-110 -10 Q -120 -50 -70 -46 L -40 -10 Z M110 -10 Q 120 -50 70 -46 L 40 -10 Z" fill={CREAM} />
    {/* cabeza */}
    <path d="M-150 -310 L-168 -390 L-120 -470 L110 -474 L160 -396 L140 -312 L0 -282 Z" fill={ORANGE} />
    <path d="M-130 -456 L-150 -580 L-50 -472 Z M80 -472 L140 -584 L148 -440 Z" fill={ORANGE} />
    <path d="M-124 -470 L-136 -550 L-76 -476 Z M96 -472 L134 -548 L136 -460 Z" fill={CORAL} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${-40 + i * 40} -474 L${-30 + i * 40} -430 L${-20 + i * 40} -474 Z`} fill={INK} />)}
    {/* ojos de caza mirando a Tomás */}
    {[-70, 50].map((ex) => (
      <g key={ex}>
        <path d={`M${ex - 46} -384 Q ${ex} -424 ${ex + 46} -392 Q ${ex} -356 ${ex - 46} -384 Z`} fill="#B9D35A" />
        <ellipse cx={ex - 16} cy={-388} rx={7} ry={20} fill={INK} />
        <path d={`M${ex - 52} -404 L${ex + 50} -410`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      </g>
    ))}
    <path d="M-22 -338 L6 -338 L-8 -320 Z" fill={INK} />
    <path d="M-8 -320 Q -30 -296 -60 -312 M-8 -320 Q 20 -300 44 -318" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    {[-1, 1].map((d) => [0, 1, 2].map((i) => <path key={d + "" + i} d={`M${-8 + d * 70} ${-330 + i * 14} l ${d * 150} ${-24 + i * 22}`} stroke={INK} strokeWidth={3.5} />))}
  </g>
);

export const Estilo7: React.FC = () => (
  <AbsoluteFill style={{ background: CREAM }}>
    <svg width={W} height={H}>
      <defs>
        <filter id="cmGrain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={3} seed={3} /><feColorMatrix type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0 0.12  0 0 0 0.18 0" /></filter>
        <pattern id="cmDots" width={22} height={22} patternUnits="userSpaceOnUse"><circle cx={11} cy={11} r={3} fill={MUST2} opacity={0.5} /></pattern>
      </defs>
      {/* --- pared: bloques y líneas cruzadas --- */}
      <rect x={0} y={0} width={W} height={820} fill="url(#cmDots)" />
      <rect x={250} y={70} width={640} height={520} fill={TEAL} transform="rotate(-4 570 330)" />
      <rect x={980} y={40} width={600} height={430} fill={MUST} transform="rotate(3 1280 255)" />
      <path d="M0 210 L1920 120 M140 0 L330 820 M1720 0 L1500 820 M0 520 L760 470" stroke={CORAL} strokeWidth={9} />
      {/* ventana con paisaje abstracto */}
      <g transform="rotate(-4 570 330)">
        <rect x={360} y={140} width={330} height={300} fill={CREAM} />
        <circle cx={600} cy={230} r={54} fill={MUST} />
        <path d="M360 380 L460 300 L540 360 L620 290 L690 350 L690 440 L360 440 Z" fill={TEAL2} />
        <path d="M360 140 L690 140 L690 440 L360 440 Z M525 140 L525 440 M360 290 L690 290" stroke={INK} strokeWidth={10} fill="none" />
      </g>
      {/* lámpara colgante */}
      <path d="M800 0 L800 150" stroke={INK} strokeWidth={5} />
      <path d="M740 230 L800 140 L860 230 Z" fill={CORAL} />
      <path d="M770 240 L830 240 L800 270 Z" fill="#FFF3B0" opacity={0.9} />
      {/* reloj atómico 7:14 */}
      <Star x={1330} y={200} r={130} n={12} w={7} balls />
      <circle cx={1330} cy={200} r={62} fill={CREAM} stroke={INK} strokeWidth={8} />
      <path d="M1330 200 L1300 228 M1330 200 L1338 150" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      {/* estrellas sueltas */}
      <Star x={150} y={110} r={70} />
      <Star x={1060} y={560} r={40} c={CORAL} />
      <Star x={980} y={120} r={30} c={INK} w={4} />
      {/* nevera redondeada */}
      <path d="M1590 300 Q 1590 230 1660 230 L1820 230 Q 1890 230 1890 300 L1890 860 L1590 860 Z" fill={CREAM} stroke={INK} strokeWidth={8} />
      <path d="M1590 470 L1890 470" stroke={INK} strokeWidth={6} />
      <rect x={1610} y={330} width={16} height={100} rx={8} fill={INK} /><rect x={1610} y={500} width={16} height={150} rx={8} fill={INK} />
      <circle cx={1820} cy={560} r={16} fill={CORAL} /><path d="M1740 600 l30 -40 l30 40 Z" fill={TEAL} />
      {/* --- suelo --- */}
      <rect x={0} y={820} width={W} height={260} fill={MUST2} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${i * 150} 820 L${i * 150 - 80} 1080`} stroke={MUST} strokeWidth={6} />)}
      <path d="M260 930 C 300 860, 700 850, 900 900 C 1100 950, 1300 880, 1500 920 C 1650 950, 1560 1040, 1300 1030 C 1000 1020, 800 1060, 500 1040 C 260 1030, 220 980, 260 930 Z" fill={TEAL} />
      {/* planta en maceta cónica */}
      <g transform="translate(700,0)">
      <path d="M110 800 L210 800 L190 880 L130 880 Z" fill={CORAL} />
      <path d="M120 880 L110 930 M200 880 L210 930" stroke={INK} strokeWidth={6} />
      {[[-40, -170], [-10, -230], [20, -200], [50, -150], [-60, -110]].map(([dx, h], i) => <path key={i} d={`M${160 + dx * 0.3} 800 L${160 + dx - 14} ${800 + h} L${160 + dx + 10} 800 Z`} fill={TEAL2} />)}
      </g>
      {/* mesa boomerang con el móvil, taza y jarrón */}
      <path d="M980 700 L940 880 M1180 712 L1200 880 M1420 700 L1460 880" stroke={INK} strokeWidth={8} />
      <path d="M940 690 C 1050 640, 1180 700, 1260 680 C 1360 650, 1480 650, 1500 690 C 1510 720, 1400 735, 1260 720 C 1140 712, 1030 740, 960 728 C 920 720, 915 702, 940 690 Z" fill={CREAM} stroke={INK} strokeWidth={7} />
      <rect x={1240} y={662} width={90} height={24} rx={6} fill={INK} transform="rotate(-4 1285 674)" />
      <rect x={1250} y={666} width={70} height={14} rx={3} fill={TEAL} transform="rotate(-4 1285 674)" />
      <path d="M1060 640 L1110 640 L1102 690 L1068 690 Z" fill={CORAL} /><path d="M1110 652 q 22 6 0 26" stroke={CORAL} strokeWidth={7} fill="none" />
      <path d="M1400 600 L1440 600 L1450 676 L1390 676 Z" fill={TEAL2} />
      <path d="M1410 600 L1380 520 M1420 600 L1424 500 M1430 600 L1470 530" stroke={INK} strokeWidth={4} />
      <circle cx={1380} cy={520} r={10} fill={CORAL} /><circle cx={1424} cy={500} r={10} fill={MUST} /><circle cx={1470} cy={530} r={10} fill={CREAM} />
      {/* personajes */}
      <Tomas x={560} g={930} s={0.95} />
      <Cat x={1230} g={960} s={1.05} />
      {/* Tomás a 1 cm junto a la pata del gato */}
      <Tomas x={1040} g={955} s={0.09} />
      <path d="M1010 990 L1070 990" stroke={INK} strokeWidth={4} />
      <rect width={W} height={H} filter="url(#cmGrain)" />
    </svg>
    <div style={{ position: "absolute", left: 50, top: 900, fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: 700, fontSize: 64, color: CREAM, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-6deg)", lineHeight: 1 }}>
      ¿Qué pasaría<br />si midieras 1 cm?
    </div>
    <div style={{ position: "absolute", left: 1005, top: 1000, fontFamily: "Georgia", fontStyle: "italic", fontWeight: 700, fontSize: 26, color: INK }}>1 cm</div>
    <div style={{ position: "absolute", right: 30, bottom: 24, padding: "10px 22px", background: "rgba(0,0,0,0.75)", color: "#fff", fontFamily: "Arial Black", fontSize: 34, borderRadius: 14 }}>7 · Cartoon Modern (años 50)</div>
  </AbsoluteFill>
);
