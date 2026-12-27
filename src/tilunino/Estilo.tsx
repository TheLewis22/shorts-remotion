// Muestra de estilo del canal Tilunino (9 s, 1920x1080): saludo, escena del color rojo y estribillo.
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Star } from "../cm/kitCM";
import { DISPLAY, useFonts } from "../cm/motion";
import { Lupe, Nino, TL, Tito } from "./Pandilla";

const { INK, CREAM, RED, YELLOW, BLUE, GREEN, GREEN2, SKY, PINK } = TL;
const BEAT = (30 * 60) / 108; // fotogramas por pulso (108 bpm)
const bounce = (f: number, amp = 1) => Math.abs(Math.sin((Math.PI * f) / BEAT)) * amp;
const sing = (f: number) => (Math.floor(f / 5) % 3 === 0 ? 0 : 0.5 + 0.5 * Math.abs(Math.sin(f / 3)));
const blink = (f: number) => f % 95 < 4;

const Pop: React.FC<{ at: number; children: React.ReactNode; x: number; y: number; s?: number }> = ({ at, children, x, y, s = 1 }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const k = spring({ frame: f - at, fps, config: { damping: 9, stiffness: 160 } });
  return <g transform={`translate(${x},${y}) scale(${k * s})`}>{children}</g>;
};
const Word: React.FC<{ t: string; x: number; y: number; size: number; fill: string; at?: number }> = ({ t, x, y, size, fill, at = 0 }) => (
  <Pop at={at} x={x} y={y}>
    <text y={size * 0.35} textAnchor="middle" fontFamily={DISPLAY} fontSize={size} fill={INK} transform="translate(8,8)">{t}</text>
    <text y={size * 0.35} textAnchor="middle" fontFamily={DISPLAY} fontSize={size} fill={fill} stroke={INK} strokeWidth={size / 16} paintOrder="stroke">{t}</text>
  </Pop>
);

// ------- objetos rojos -------
const Fresa = () => (
  <g stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <path d="M0 110 Q-95 20 -80 -40 Q0 -70 80 -40 Q95 20 0 110 Z" fill={RED} />
    {[[-35, -10], [10, -20], [40, 10], [-15, 30], [20, 55], [-40, 40]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={5} ry={8} fill={YELLOW} strokeWidth={0} />)}
    <path d="M-50 -48 L-20 -60 L0 -90 L20 -60 L50 -48 L20 -40 L0 -50 L-20 -40 Z" fill={GREEN} />
  </g>
);
const Tomate = () => (
  <g stroke={INK} strokeWidth={7}>
    <ellipse cx={0} cy={0} rx={95} ry={80} fill={RED} />
    <ellipse cx={-35} cy={-30} rx={18} ry={10} fill="#fff" opacity={0.5} strokeWidth={0} />
    <path d="M-40 -72 L0 -60 L40 -72 L15 -82 L0 -100 L-15 -82 Z" fill={GREEN} strokeLinejoin="round" />
  </g>
);
const Globo = () => (
  <g stroke={INK} strokeWidth={7}>
    <path d="M0 95 Q-20 160 10 230" fill="none" strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={80} ry={98} fill={RED} />
    <path d="M-10 95 L10 95 L0 110 Z" fill={RED} />
    <ellipse cx={-30} cy={-40} rx={14} ry={24} fill="#fff" opacity={0.55} strokeWidth={0} />
  </g>
);

const Fondo: React.FC<{ c1: string; c2: string; f: number }> = ({ c1, c2, f }) => (
  <>
    <rect width={1920} height={1080} fill={c1} />
    <g transform={`rotate(${f * 0.25} 960 540)`}>
      {Array.from({ length: 18 }).map((_, i) => {
        const a = (i / 18) * Math.PI * 2, b = a + Math.PI / 18;
        return <path key={i} d={`M960 540 L${960 + Math.cos(a) * 1500} ${540 + Math.sin(a) * 1500} L${960 + Math.cos(b) * 1500} ${540 + Math.sin(b) * 1500} Z`} fill={c2} opacity={0.5} />;
      })}
    </g>
  </>
);

// ------- escenas -------
const Saludo = () => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      <rect width={1920} height={1080} fill={SKY} />
      <path d="M0 800 Q480 690 960 790 Q1440 890 1920 780 L1920 1080 L0 1080 Z" fill={GREEN} stroke={INK} strokeWidth={8} />
      <path d="M0 920 Q600 850 1200 930 Q1600 980 1920 920 L1920 1080 L0 1080 Z" fill={GREEN2} />
      {[[300, 180, 1.2], [1550, 230, 1]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x + Math.sin(f / 40 + i) * 20},${y}) scale(${s})`} fill="#fff" stroke={INK} strokeWidth={6}><path d="M-110 30 Q-130 -20 -80 -30 Q-60 -80 -5 -60 Q40 -95 80 -45 Q130 -45 120 30 Z" /></g>
      ))}
      <g transform={`translate(960,${640 - bounce(f, 30)}) scale(${1.25 + bounce(f, 0.03)},${1.25 - bounce(f, 0.03)})`}>
        <Tito wave={40 + Math.sin(f / 3) * 35} blink={blink(f)} sing={f > 15 ? sing(f) : 0} />
      </g>
      <Word t="¡HOLA, AMIGOS!" x={960} y={150} size={120} fill={YELLOW} at={8} />
    </svg>
  );
};

const Rojo = () => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      <Fondo c1="#FFB3B3" c2="#FF9A9A" f={f} />
      <Word t="ROJO" x={960} y={170} size={200} fill={RED} at={4} />
      <Pop at={16} x={560} y={560 - bounce(f + 4, 25)}><Fresa /></Pop>
      <Pop at={34} x={960} y={600 - bounce(f + 8, 25)}><Tomate /></Pop>
      <g transform={`translate(0,${-interpolate(f, [50, 90], [0, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`}>
        <Pop at={50} x={1360} y={560}><g transform={`rotate(${Math.sin(f / 10) * 6})`}><Globo /></g></Pop>
      </g>
      <g transform={`translate(230,${860 - bounce(f, 18)}) scale(0.7)`}><Tito blink={blink(f + 30)} sing={sing(f)} wave={20} /></g>
    </svg>
  );
};

const Estribillo = () => {
  const f = useCurrentFrame();
  const cols: [string, number][] = [[RED, 0], [YELLOW, 1], [BLUE, 2]];
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      <Fondo c1={CREAM} c2="#FFE7B0" f={f} />
      {cols.map(([c, i]) => (
        <Pop key={c} at={i * 10} x={560 + i * 400} y={300 - bounce(f + i * 5, 40)}>
          <circle r={120} fill={c} stroke={INK} strokeWidth={9} />
          <ellipse cx={-40} cy={-45} rx={28} ry={16} fill="#fff" opacity={0.5} />
          {blink(f + i * 20) ? <path d="M-50 -5 q15 10 30 0 M20 -5 q15 10 30 0" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" /> : <><circle cx={-35} cy={-5} r={13} fill={INK} /><circle cx={35} cy={-5} r={13} fill={INK} /></>}
          <path d={`M-38 35 Q0 ${70 + sing(f + i * 7) * 15} 38 35`} stroke={INK} strokeWidth={8} fill={sing(f + i * 7) > 0.6 ? "#B8322E" : "none"} strokeLinecap="round" />
        </Pop>
      ))}
      <Star x={260} y={180} r={60} n={8} c={PINK} w={9} balls f={f} />
      <Star x={1680} y={200} r={60} n={8} c={PINK} w={9} balls f={f} />
      <g transform={`translate(430,${820 - bounce(f, 22)}) scale(0.62)`}><Tito wave={30 + Math.sin(f / 4) * 30} blink={blink(f)} sing={sing(f)} /></g>
      <g transform={`translate(960,${730 - bounce(f + 8, 16)})`}>
        <circle r={125} fill="#CDEFFF" stroke={INK} strokeWidth={8} />
        <path d="M-90 -40 Q-70 -85 -25 -98" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" />
        <g transform={`translate(${Math.sin(f / 12) * 14},10) scale(0.42)`}><Nino /></g>
      </g>
      <g transform={`translate(1480,${770 - bounce(f + 4, 18)}) scale(0.5) rotate(${Math.sin(f / 8) * 4})`}><Lupe /></g>
      <Word t="ROJO, AMARILLO Y AZUL" x={960} y={1000} size={86} fill="#fff" at={20} />
    </svg>
  );
};

const Muestra = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {/* cada escena suena con su momento real de la canción: 1.0 s, 10.6 s y 28.9 s */}
      <Sequence durationInFrames={90}><Audio src={staticFile("tilunino/k01.mp3")} startFrom={30} /><Saludo /></Sequence>
      <Sequence from={90} durationInFrames={95}><Audio src={staticFile("tilunino/k01.mp3")} startFrom={318} /><Rojo /></Sequence>
      <Sequence from={185}><Audio src={staticFile("tilunino/k01.mp3")} startFrom={867} /><Estribillo /></Sequence>
    </AbsoluteFill>
  );
};

export const EstiloComposition = () => <Composition id="TiluninoEstilo" component={Muestra} durationInFrames={280} fps={30} width={1920} height={1080} />;
