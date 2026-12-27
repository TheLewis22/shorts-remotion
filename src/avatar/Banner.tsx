// Banner del canal (2048x1152). Zona segura de YouTube en móvil: 1235x338 centrada (x 406-1641, y 407-745).
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { CM, Star } from "../cm/kitCM";
import { DISPLAY, RETRO, useFonts } from "../cm/motion";
import { Personaje } from "./Avatar";

const { CREAM, MUST, TEAL, TEAL2, CORAL, INK } = CM;
const Boomerang: React.FC<{ x: number; y: number; r: number; c: string; rot: number }> = ({ x, y, r, c, rot }) => (
  <path transform={`translate(${x},${y}) rotate(${rot}) scale(${r / 100})`} d="M-100 20 Q-60 -70 0 -40 Q60 -70 100 20 Q60 -10 0 0 Q-60 -10 -100 20 Z" fill={c} />
);

const Banner: React.FC<{ guide?: boolean }> = ({ guide }) => {
  useFonts();
  const title = (t: string, y: number) => (
    <g>
      <text x={776} y={y + 10} fontFamily={DISPLAY} fontSize={112} fill={INK}>{t}</text>
      <text x={770} y={y} fontFamily={DISPLAY} fontSize={112} fill={CREAM} stroke={INK} strokeWidth={6} paintOrder="stroke">{t}</text>
    </g>
  );
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 2048 1152" width={2048} height={1152}>
        <defs>
          <pattern id="bdots" width={30} height={30} patternUnits="userSpaceOnUse"><circle cx={15} cy={15} r={3.5} fill={INK} opacity={0.13} /></pattern>
          <clipPath id="badge"><circle cx={565} cy={576} r={146} /></clipPath>
        </defs>
        <rect width={2048} height={1152} fill={TEAL} />
        <rect width={2048} height={1152} fill="url(#bdots)" />
        {/* franja coral inclinada detrás del título */}
        <path d="M0 430 L2048 360 L2048 800 L0 860 Z" fill={CORAL} />
        <path d="M0 430 L2048 360 L2048 380 L0 452 Z M0 838 L2048 778 L2048 800 L0 860 Z" fill={INK} opacity={0.85} />
        {/* decoración fuera de la zona segura (se ve en ordenador y TV) */}
        <Star x={170} y={200} r={150} n={10} c={MUST} w={10} balls rot={10} />
        <Star x={1880} y={980} r={170} n={10} c={MUST} w={10} balls rot={-6} />
        <Star x={1820} y={170} r={90} n={8} c={CREAM} w={7} />
        <Star x={260} y={1000} r={80} n={8} c={CREAM} w={7} />
        <Boomerang x={1450} y={170} r={120} c={MUST} rot={-12} />
        <Boomerang x={620} y={1010} r={110} c={TEAL2} rot={8} />
        <Boomerang x={1120} y={1030} r={90} c={CORAL} rot={-20} />
        <Boomerang x={820} y={150} r={90} c={TEAL2} rot={14} />
        {/* insignia con el personaje */}
        <circle cx={565} cy={576} r={158} fill={INK} />
        <g clipPath="url(#badge)">
          <rect x={400} y={410} width={330} height={330} fill={MUST} />
          <Star x={565} y={565} r={200} n={12} c={CREAM} w={10} balls rot={8} />
          <g transform="translate(400,385) scale(0.43)"><Personaje v="e" /></g>
        </g>
        {title("HISTORIAS", 552)}
        {title("ABSURDAS", 668)}
        <g transform="rotate(-5 1470 600)" fontFamily={RETRO} fontSize={62} fill={MUST} stroke={INK} strokeWidth={4} paintOrder="stroke">
          <text x={1312} y={575}>¿Qué pasaría</text>
          <text x={1400} y={655}>si…?</text>
        </g>
        {guide ? <rect x={406} y={407} width={1235} height={338} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="16 10" /> : null}
      </svg>
    </AbsoluteFill>
  );
};

export const BannerComposition = () => <Composition id="Banner" component={Banner} durationInFrames={1} fps={30} width={2048} height={1152} defaultProps={{ guide: false }} />;
