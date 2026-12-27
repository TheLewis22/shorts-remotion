// Foto de perfil del canal en estilo Cartoon Modern: busto grande y legible a 48 px. Tres variantes (a/b/c).
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { CM, Star } from "../cm/kitCM";

const { CREAM, MUST, TEAL, TEAL2, CORAL, INK, SKIN, SKIN2 } = CM;
type V = "a" | "b" | "c" | "d" | "e";
const LOOK: Record<V, { bg: string; star: string; shirt: string; tie: string }> = {
  a: { bg: TEAL, star: MUST, shirt: CORAL, tie: TEAL2 },
  b: { bg: CORAL, star: CREAM, shirt: TEAL, tie: MUST },
  c: { bg: MUST, star: TEAL2, shirt: CREAM, tie: CORAL },
  d: { bg: TEAL, star: MUST, shirt: INK, tie: INK },
  e: { bg: CORAL, star: MUST, shirt: INK, tie: INK },
};

// Versión del creador (d/e): pelo despeinado con flequillo, gafas de aviador doradas, cadena y chaqueta de cuero.
const LSK = "#D9A070", LSK2 = "#B57E52", TEE = "#F4EFE6", LEATHER = "#2B2522";
const LENS_L = "M-122 -58 L-4 -58 Q2 -12 -34 18 Q-70 34 -106 14 Q-132 -12 -122 -58 Z";
const LENS_R = "M10 -58 L132 -58 Q142 -12 112 14 Q76 34 40 18 Q4 -12 10 -58 Z";
const Q = (x: number) => (
  <g>
    <path d={`M${x - 15} -32 Q${x - 15} -48 ${x} -48 Q${x + 15} -48 ${x + 15} -35 Q${x + 15} -24 ${x} -18 L${x} -6`} stroke={CREAM} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={x} cy={8} r={5} fill={CREAM} />
  </g>
);
export const Personaje: React.FC<{ v: V }> = ({ v }) => (
  <g transform="translate(400,488) scale(0.84)">
    <rect x={-36} y={170} width={72} height={130} fill={LSK2} />
    <path d="M-80 262 L80 262 L0 440 Z" fill={TEE} />
    <path d="M-60 245 Q0 330 60 245" stroke={MUST} strokeWidth={7} fill="none" />
    <path d="M-310 300 L-80 262 L-10 440 L-340 520 Z M310 300 L80 262 L10 440 L340 520 Z" fill={INK} />
    <path d="M-80 262 L-160 296 L-40 440 L-10 440 Z M80 262 L160 296 L40 440 L10 440 Z" fill={LEATHER} />
    <path d="M-150 300 L-60 420 M150 300 L60 420" stroke={CREAM} strokeWidth={5} opacity={0.35} />
    <path d="M-270 330 L-230 470 M260 335 L230 450" stroke={CREAM} strokeWidth={8} opacity={0.18} strokeLinecap="round" />
    <path d="M-160 10 q-44 6 -36 48 q8 32 36 18" fill={LSK2} />
    <path d={HEAD} fill={LSK} />
    <path d="M-182 -10 L-204 -140 L-150 -236 L-60 -280 L40 -286 L134 -252 L194 -180 L204 -80 L176 -36 L162 -108 L124 -92 L132 -150 L82 -106 L42 -150 L12 -86 L-22 -138 L-62 -78 L-84 -140 L-122 -96 L-142 -36 Z" fill={INK} />
    <path d="M-140 -232 L-112 -292 L-56 -262 L-6 -306 L44 -272 L114 -296 L134 -252 Z" fill={INK} />
    <path d="M-104 -84 L-30 -92 M46 -92 L118 -82" stroke={INK} strokeWidth={15} strokeLinecap="round" />
    <path d="M22 10 L48 52 L22 58" stroke={LSK2} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx={-100} cy={70} r={26} fill={CORAL} opacity={0.3} />
    <circle cx={130} cy={62} r={22} fill={CORAL} opacity={0.3} />
    <path d="M-22 116 Q36 142 98 100" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M98 100 L108 88" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    {/* gafas de aviador */}
    <path d={LENS_L} fill="#231D1B" stroke={MUST} strokeWidth={7} />
    <path d={LENS_R} fill="#231D1B" stroke={MUST} strokeWidth={7} />
    <path d="M-122 -60 L134 -60 M-4 -50 Q3 -66 10 -50 M-122 -48 L-176 -36" stroke={MUST} strokeWidth={7} fill="none" strokeLinecap="round" />
    {v === "e" ? <g>{Q(-60)}{Q(72)}</g> : (
      <path d="M-104 -44 L-74 -2 M-88 -50 L-66 -20 M28 -44 L58 -2 M44 -50 L66 -20" stroke={CREAM} strokeWidth={8} opacity={0.55} strokeLinecap="round" />
    )}
  </g>
);
const HEAD = "M-165 -40 Q-175 120 -80 190 L20 235 Q150 190 168 30 Q178 -150 0 -185 Q-150 -190 -165 -40 Z";
const QUIFF = "M-182 -23 L-198 -190 L-87 -334 L114 -365 L258 -277 L285 -213 L182 -190 L122 -224 L84 -171 L15 -201 L-57 -152 L-125 -171 L-144 -23 Z";
const CAP = "M-182 -23 L-190 -130 L-120 -200 L0 -215 L120 -195 L170 -120 L172 -60 L130 -120 L60 -140 L0 -125 L-70 -140 L-130 -100 L-145 -23 Z";

const Face: React.FC<{ v: V }> = ({ v }) => {
  const eye = (x: number, rx: number, ry: number) => (
    <g>
      <ellipse cx={x} cy={-30} rx={rx} ry={ry} fill={INK} />
      <circle cx={x + rx * 0.35} cy={-30 - ry * 0.4} r={rx * 0.3} fill={CREAM} />
    </g>
  );
  const nose = <path d="M20 -20 L55 45 L22 52" stroke={SKIN2} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />;
  const blush = [<circle key="l" cx={-95} cy={65} r={28} fill={CORAL} opacity={0.35} />, <circle key="r" cx={128} cy={58} r={24} fill={CORAL} opacity={0.35} />];
  if (v === "a")
    return (
      <g>
        <path d="M-100 -82 L-30 -102 M40 -104 L108 -86" stroke={INK} strokeWidth={17} strokeLinecap="round" />
        {eye(-58, 21, 28)}{eye(70, 21, 28)}{nose}{blush}
        <ellipse cx={22} cy={118} rx={27} ry={35} fill={INK} />
        <ellipse cx={22} cy={133} rx={16} ry={13} fill={CORAL} />
      </g>
    );
  if (v === "b")
    return (
      <g>
        <path d="M-110 -80 Q-70 -140 -15 -100" stroke={INK} strokeWidth={17} strokeLinecap="round" fill="none" />
        <path d="M45 -70 L110 -60" stroke={INK} strokeWidth={17} strokeLinecap="round" />
        {eye(-58, 32, 40)}{eye(74, 13, 16)}{nose}{blush}
        <path d="M-50 92 Q30 178 118 78 Q44 118 -50 92 Z" fill={INK} />
        <path d="M-34 100 Q36 124 100 92 L96 104 Q36 134 -30 110 Z" fill={CREAM} />
      </g>
    );
  return (
    <g>
      <path d="M-100 -66 L-30 -76" stroke={INK} strokeWidth={17} strokeLinecap="round" />
      <path d="M38 -112 Q80 -140 112 -96" stroke={INK} strokeWidth={17} strokeLinecap="round" fill="none" />
      <path d="M-82 -30 Q-56 -8 -30 -30" stroke={INK} strokeWidth={12} strokeLinecap="round" fill="none" />
      {eye(72, 21, 28)}{nose}{blush}
      <path d="M-30 110 Q40 140 100 92" stroke={INK} strokeWidth={14} strokeLinecap="round" fill="none" />
      <Star x={-150} y={-60} r={34} n={8} c={CREAM} w={6} />
    </g>
  );
};

const Avatar: React.FC<{ v: V }> = ({ v }) => {
  const L = LOOK[v];
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 800 800" width={800} height={800}>
        <defs>
          <pattern id="dots" width={28} height={28} patternUnits="userSpaceOnUse"><circle cx={14} cy={14} r={3.5} fill={INK} opacity={0.12} /></pattern>
        </defs>
        <rect width={800} height={800} fill={L.bg} />
        <rect width={800} height={800} fill="url(#dots)" />
        <Star x={400} y={430} r={370} n={12} c={L.star} w={16} balls rot={8} />
        {v === "d" || v === "e" ? <Personaje v={v} /> : <g transform={v === "a" ? "translate(400,505) scale(0.8)" : v === "b" ? "translate(395,530) scale(0.92)" : "translate(400,540) scale(0.88)"}>
          {/* cuello, camisa a rayas y pajarita */}
          <rect x={-34} y={170} width={68} height={130} fill={SKIN2} />
          <path d="M-270 290 L270 290 L310 520 L-310 520 Z" fill={L.shirt} />
          {[0, 1, 2].map((i) => <path key={i} d={`M${-262 - i * 10} ${330 + i * 55} L${262 + i * 10} ${330 + i * 55}`} stroke={v === "c" ? CORAL : CREAM} strokeWidth={12} opacity={0.7} />)}
          <path d="M-80 270 L-74 340 L0 305 Z M80 270 L74 340 L0 305 Z" fill={L.tie} />
          <circle cx={0} cy={305} r={18} fill={L.tie} />
          {/* oreja y cabeza */}
          <path d="M-160 10 q-44 6 -36 48 q8 32 36 18" fill={SKIN2} />
          <path d={HEAD} fill={SKIN} />
          {/* pelo: interrogación (a), tupé (b), chistera (c) */}
          {v === "a" ? (
            <g>
              <path d={CAP} fill={INK} />
              <path d="M30 -200 L170 -300 L190 -410 L120 -490 L-10 -500 L-100 -440 L-110 -380" stroke={INK} strokeWidth={66} fill="none" strokeLinejoin="miter" strokeLinecap="butt" />
            </g>
          ) : v === "b" ? (
            <path d={QUIFF} fill={INK} />
          ) : (
            <g>
              <path d={CAP} fill={INK} />
              <g transform="rotate(-12 10 -190)">
                <ellipse cx={10} cy={-190} rx={200} ry={34} fill={INK} />
                <path d="M-110 -196 L-96 -470 L124 -470 L134 -196 Z" fill={INK} />
                <path d="M-106 -270 L130 -270 L132 -222 L-108 -222 Z" fill={CORAL} />
              </g>
            </g>
          )}
          <Face v={v} />
        </g>}
        <circle cx={400} cy={400} r={393} fill="none" stroke={INK} strokeWidth={14} />
      </svg>
    </AbsoluteFill>
  );
};

export const AvatarComposition = () => <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={30} width={800} height={800} defaultProps={{ v: "a" as V }} />;
