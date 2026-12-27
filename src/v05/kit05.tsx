// Kit visual v05: más detalle (pelaje, luz volumétrica, profundidad, grano y gradación de color).
// Reusa tiempo/cámara/textos del kit v03.
import React from "react";
import { W, H, ease } from "../v03/kit";

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- GATO ----------
export type CatExpr = "neutral" | "shock" | "happy" | "sad" | "annoyed" | "love";
export type CatColors = { base: string; light: string; dark: string; stripe: string; line: string; white: string; iris1: string; iris2: string };
export const NARANJA: CatColors = {
  base: "#F2A65A", light: "#FFDCA8", dark: "#D27631", stripe: "#B4561F", line: "#5E3218", white: "#FFF7EC", iris1: "#FFE680", iris2: "#5E9C2E",
};

let cid = 0;
/** Gato sentado de frente. (x, y) = punto en el suelo bajo el gato; s = escala (1 ≈ 440 px de alto). */
export const Cat: React.FC<{
  x: number; y: number; s?: number; f: number; expr?: CatExpr; lookX?: number; lookY?: number;
  ears?: number; seed?: number; c?: CatColors; flip?: boolean; puff?: number; pose?: "sit" | "hang"; tilt?: number;
}> = ({ x, y, s = 1, f, expr = "neutral", lookX = 0, lookY = 0, ears = 0, seed = 0, c = NARANJA, flip, puff = 0, pose = "sit", tilt = 0 }) => {
  const id = React.useMemo(() => `cat${cid++}`, []);
  const breathe = 1 + Math.sin((f + seed * 31) / 26) * 0.014;
  const bt = (f + seed * 47) % 200;
  const blink = expr === "happy" || expr === "love" ? 1 : bt < 8 ? Math.abs(bt - 4) / 4 : 1;
  const tail = Math.sin((f + seed * 19) / 34) * 9;
  const whisk = Math.sin((f + seed * 11) / 9) * 1.2;
  const earTw = (f + seed * 23) % 170 < 6 ? -6 : 0;
  const shockK = expr === "shock" ? 1 : 0;
  const earRot = ears + earTw + (expr === "shock" ? 22 : expr === "sad" ? 28 : 0);
  const pupil = expr === "shock" ? 22 : expr === "love" ? 16 : expr === "annoyed" ? 4 : 8;
  const eyeS = 1 + shockK * 0.14;

  const eye = (cx: number, mirror: boolean) => {
    if (expr === "happy" || expr === "love")
      return <path d={`M${cx - 26} ${118} Q${cx} ${92} ${cx + 26} ${118}`} stroke={c.line} strokeWidth={7} fill="none" strokeLinecap="round" />;
    const px = lookX * 9, py = lookY * 8;
    const lid = expr === "annoyed" ? 0.5 : expr === "sad" ? 0.32 : 0;
    const lidTilt = expr === "sad" ? (mirror ? -14 : 14) : 0;
    return (
      <g transform={`translate(${cx} 115) scale(${eyeS} ${eyeS * blink}) translate(${-cx} -115)`}>
        <ellipse cx={cx} cy={115} rx={31} ry={33} fill={c.line} />
        <ellipse cx={cx} cy={115} rx={27} ry={29} fill={`url(#${id}iris)`} />
        <ellipse cx={cx + px} cy={115 + py} rx={pupil} ry={25} fill="#170D0A" />
        <circle cx={cx + px + 10} cy={102 + py} r={8} fill="#fff" opacity={0.95} />
        <circle cx={cx + px - 9} cy={127 + py} r={3.5} fill="#fff" opacity={0.8} />
        <ellipse cx={cx} cy={115} rx={27} ry={29} fill={`url(#${id}eyeShade)`} />
        <clipPath id={`${id}eye${cx}`}><ellipse cx={cx} cy={115} rx={31} ry={33} /></clipPath>
        {lid > 0 ? (
          <g clipPath={`url(#${id}eye${cx})`}><g transform={`rotate(${lidTilt} ${cx} 115)`}>
            <rect x={cx - 34} y={80} width={68} height={35 + (lid - 0.3) * 60} fill={`url(#${id}fur)`} />
            <line x1={cx - 30} y1={115 + (lid - 0.3) * 60} x2={cx + 30} y2={115 + (lid - 0.3) * 60} stroke={c.line} strokeWidth={6} strokeLinecap="round" />
          </g></g>
        ) : null}
      </g>
    );
  };

  const fuzz = Array.from({ length: 60 }).map((_, i) => {
    const fx = 95 + rnd(i + seed) * 210;
    const fy = 215 + rnd(i * 3 + seed) * 200;
    const a = (rnd(i * 7) - 0.5) * 40;
    return <path key={i} d={`M${fx} ${fy} l${Math.sin((a * Math.PI) / 180) * 6} 12`} stroke={c.dark} strokeWidth={2} strokeLinecap="round" opacity={0.28} />;
  });

  const legsEl = (
    <>
          {[150, 212].map((lx, i) => (
            <g key={i}>
              <rect x={lx} y={300} width={40} height={128} rx={20} fill={`url(#${id}fur)`} stroke={c.line} strokeWidth={6} />
              <path d={`M${lx + 4} 330 h32 M${lx + 4} 352 h32`} stroke={c.stripe} strokeWidth={7} opacity={0.6} strokeLinecap="round" />
              <ellipse cx={lx + 20} cy={424} rx={27} ry={15} fill={`url(#${id}white)`} stroke={c.line} strokeWidth={6} />
              <path d={`M${lx + 12} 418 v10 M${lx + 20} 416 v12 M${lx + 28} 418 v10`} stroke="#D9C2AA" strokeWidth={2.5} strokeLinecap="round" />
            </g>
          ))}
    </>
  );

  const ear = (
    <g>
      <path d="M90 100 C84 55 90 22 104 2 C128 20 150 40 164 56 Z" fill={`url(#${id}fur)`} stroke={c.line} strokeWidth={6} strokeLinejoin="round" />
      <path d="M104 84 C102 55 106 34 112 22 C127 34 138 46 148 58 Z" fill={`url(#${id}earIn)`} />
      <path d="M110 66 l-6 -18 M118 62 l-2 -20 M126 64 l4 -16" stroke={c.white} strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
    </g>
  );

  return (
    <div style={{ position: "absolute", left: x - 200 * s, top: y - 440 * s, width: 400 * s, height: 460 * s, transformOrigin: "50% 95%", transform: `${flip ? "scaleX(-1) " : ""}rotate(${tilt}deg)` }}>
      <svg viewBox="0 0 400 460" width="100%" height="100%" overflow="visible">
        <defs>
          <radialGradient id={`${id}fur`} cx="38%" cy="28%" r="80%">
            <stop offset="0%" stopColor={c.light} />
            <stop offset="45%" stopColor={c.base} />
            <stop offset="100%" stopColor={c.dark} />
          </radialGradient>
          <radialGradient id={`${id}white`} cx="45%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor={c.white} />
          </radialGradient>
          <radialGradient id={`${id}iris`} cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor={c.iris1} />
            <stop offset="55%" stopColor={c.iris2} />
            <stop offset="100%" stopColor="#2C4A16" />
          </radialGradient>
          <linearGradient id={`${id}eyeShade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000" stopOpacity={0.45} />
            <stop offset="35%" stopColor="#000" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`${id}earIn`} x1="0" y1="1" x2="0.3" y2="0">
            <stop offset="0%" stopColor="#F7A8B4" />
            <stop offset="100%" stopColor="#D9707F" />
          </linearGradient>
          <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="60%" stopColor="#FFF3D1" stopOpacity={0} />
            <stop offset="100%" stopColor="#FFF3D1" stopOpacity={0.75} />
          </linearGradient>
          <linearGradient id={`${id}ao`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="65%" stopColor="#3A1A08" stopOpacity={0} />
            <stop offset="100%" stopColor="#3A1A08" stopOpacity={0.4} />
          </linearGradient>
          <clipPath id={`${id}bodyClip`}>
            <path d="M200 150 C270 150 300 230 310 320 C320 390 300 432 200 434 C100 432 80 390 90 320 C100 230 130 150 200 150 Z" />
            <ellipse cx={108} cy={378} rx={62} ry={56} />
            <ellipse cx={292} cy={378} rx={62} ry={56} />
          </clipPath>
          <filter id={`${id}soft`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={10} />
          </filter>
        </defs>

        {/* sombra en el suelo */}
        <ellipse cx={210} cy={440} rx={170} ry={20} fill="#2A140A" opacity={0.35} filter={`url(#${id}soft)`} />

        {/* cola */}
        <g transform={`rotate(${tail} 280 412)`}>
          <path d="M270 418 C350 430 392 380 378 318 C370 282 384 250 400 242" stroke={c.line} strokeWidth={44} fill="none" strokeLinecap="round" />
          <path d="M270 418 C350 430 392 380 378 318 C370 282 384 250 400 242" stroke={`url(#${id}fur)`} strokeWidth={33} fill="none" strokeLinecap="round" />
          <path d="M270 418 C350 430 392 380 378 318 C370 282 384 250 400 242" stroke={c.stripe} strokeWidth={33} fill="none" strokeDasharray="9 24" opacity={0.7} />
        </g>

        {/* cuerpo (con volumen al respirar) */}
        <g transform={`translate(200 434) scale(${1 + puff * 0.12} ${breathe + puff * 0.06}) translate(-200 -434)`}>
          <g stroke={c.line} strokeWidth={12} strokeLinejoin="round">
            <path d="M200 150 C270 150 300 230 310 320 C320 390 300 432 200 434 C100 432 80 390 90 320 C100 230 130 150 200 150 Z" fill={c.line} />
            <ellipse cx={108} cy={378} rx={62} ry={56} fill={c.line} />
            <ellipse cx={292} cy={378} rx={62} ry={56} fill={c.line} />
          </g>
          <g clipPath={`url(#${id}bodyClip)`}>
            <rect x={0} y={140} width={400} height={300} fill={`url(#${id}fur)`} />
            {/* rayas del cuerpo */}
            <g stroke={c.stripe} strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.75}>
              <path d="M92 262 q30 6 44 -8" />
              <path d="M86 300 q34 8 50 -6" />
              <path d="M84 342 q30 10 46 -4" />
              <path d="M308 262 q-30 6 -44 -8" />
              <path d="M314 300 q-34 8 -50 -6" />
              <path d="M316 342 q-30 10 -46 -4" />
            </g>
            {fuzz}
            {/* pechera blanca */}
            <path d="M200 196 C246 206 256 282 236 344 C220 384 180 384 164 344 C144 282 154 206 200 196 Z" fill={`url(#${id}white)`} />
            <path d="M176 230 l-6 12 M198 226 v14 M222 230 l6 12 M186 262 l-5 11 M214 262 l5 11" stroke="#E9D6C2" strokeWidth={3} strokeLinecap="round" />
            <rect x={0} y={140} width={400} height={300} fill={`url(#${id}rim)`} />
            <rect x={0} y={140} width={400} height={300} fill={`url(#${id}ao)`} />
          </g>
          {pose === "sit" ? legsEl : null}
        </g>

        {/* cabeza */}
        <g transform={`translate(0 ${(breathe - 1) * -120})`}>
          <g transform={`rotate(${-earRot} 125 70)`}>{ear}</g>
          <g transform={`translate(400 0) scale(-1 1) rotate(${-earRot} 125 70)`}>{ear}</g>
          {/* mejillas con pelo */}
          <path d="M84 120 l-26 14 l22 6 l-20 16 l26 2 l-12 18 l30 -6 Z" fill={c.base} stroke={c.line} strokeWidth={5} strokeLinejoin="round" />
          <path d="M316 120 l26 14 l-22 6 l20 16 l-26 2 l12 18 l-30 -6 Z" fill={c.base} stroke={c.line} strokeWidth={5} strokeLinejoin="round" />
          <path d="M200 28 C282 28 322 80 320 130 C318 178 270 208 200 208 C130 208 82 178 80 130 C78 80 118 28 200 28 Z" fill={`url(#${id}fur)`} stroke={c.line} strokeWidth={7} />
          {/* "M" de atigrado y rayas de mejilla */}
          <g stroke={c.stripe} strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.8}>
            <path d="M178 40 q6 18 2 34" />
            <path d="M200 34 v40" />
            <path d="M222 40 q-6 18 -2 34" />
            <path d="M86 126 q22 0 34 10" />
            <path d="M90 150 q20 -2 30 6" />
            <path d="M314 126 q-22 0 -34 10" />
            <path d="M310 150 q-20 -2 -30 6" />
          </g>
          {eye(152, false)}
          {eye(248, true)}
          {/* hocico */}
          <ellipse cx={182} cy={166} rx={27} ry={21} fill={`url(#${id}white)`} />
          <ellipse cx={218} cy={166} rx={27} ry={21} fill={`url(#${id}white)`} />
          <ellipse cx={200} cy={186} rx={20} ry={14} fill={`url(#${id}white)`} />
          <g fill="#C97B4A" opacity={0.7}>
            {[[176, 160], [168, 170], [184, 172], [224, 160], [232, 170], [216, 172]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={2.2} />)}
          </g>
          {/* rubor */}
          <ellipse cx={128} cy={162} rx={20} ry={10} fill="#FF7E95" opacity={expr === "love" || expr === "happy" ? 0.5 : 0.22} />
          <ellipse cx={272} cy={162} rx={20} ry={10} fill="#FF7E95" opacity={expr === "love" || expr === "happy" ? 0.5 : 0.22} />
          {/* nariz y boca */}
          <path d="M188 146 Q200 141 212 146 Q206 158 200 160 Q194 158 188 146 Z" fill="#E86F82" stroke={c.line} strokeWidth={3.5} strokeLinejoin="round" />
          <ellipse cx={196} cy={148} rx={4} ry={2} fill="#fff" opacity={0.7} />
          {expr === "shock" ? (
            <ellipse cx={200} cy={180} rx={11} ry={14} fill="#5A1E22" stroke={c.line} strokeWidth={4} />
          ) : (
            <path
              d={expr === "sad" ? "M200 160 v8 M184 180 q16 -10 32 0" : "M200 160 v8 M200 168 q-10 12 -20 3 M200 168 q10 12 20 3"}
              stroke={c.line} strokeWidth={4} fill="none" strokeLinecap="round"
            />
          )}
          {/* bigotes */}
          <g stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" opacity={0.9}>
            <path d={`M162 166 L78 ${152 + whisk}`} />
            <path d={`M162 172 L74 ${172 + whisk}`} />
            <path d={`M164 178 L82 ${194 + whisk}`} />
            <path d={`M238 166 L322 ${152 - whisk}`} />
            <path d={`M238 172 L326 ${172 - whisk}`} />
            <path d={`M236 178 L318 ${194 - whisk}`} />
          </g>
        </g>
        {pose === "hang" ? (
          <>
            <g transform="rotate(170 200 250) translate(0 170)">{legsEl}</g>
          </>
        ) : null}
      </svg>
    </div>
  );
};

// ---------- ATMÓSFERA ----------
/** Haces de luz volumétrica que entran por una ventana. */
export const LightShafts: React.FC<{ f: number; from: [number, number][]; to: [number, number][]; color?: string; o?: number }> = ({ f, from, to, color = "#FFE9B8", o = 0.4 }) => {
  const flick = 0.85 + Math.sin(f / 40) * 0.08 + Math.sin(f / 13) * 0.04;
  const pts = [...from, ...to.slice().reverse()].map((p) => p.join(",")).join(" ");
  return (
    <svg style={{ position: "absolute", inset: 0, mixBlendMode: "screen", filter: "blur(6px)", opacity: o * flick }} width={W} height={H}>
      <defs>
        <linearGradient id="shaftG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.9} />
          <stop offset="100%" stopColor={color} stopOpacity={0.15} />
        </linearGradient>
      </defs>
      <polygon points={pts} fill="url(#shaftG)" />
      {[0.25, 0.55, 0.8].map((t, i) => {
        const a = from[0][0] + (from[1][0] - from[0][0]) * t, b = to[0][0] + (to[1][0] - to[0][0]) * t;
        return <line key={i} x1={a} y1={from[0][1]} x2={b} y2={to[0][1]} stroke={color} strokeWidth={18 + i * 8} opacity={0.35} />;
      })}
    </svg>
  );
};

/** Polvo flotando dentro de la luz. */
export const Dust: React.FC<{ f: number; x: number; y: number; w: number; h: number; n?: number; color?: string }> = ({ f, x, y, w, h, n = 40, color = "#FFF4D6" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", mixBlendMode: "screen" }}>
    {Array.from({ length: n }).map((_, i) => {
      const px = (rnd(i) * w + Math.sin((f + i * 50) / 70) * 30 + f * 0.15 * (rnd(i + 9) - 0.5)) % w;
      const py = (rnd(i + 3) * h - f * (0.12 + rnd(i + 5) * 0.2) + h * 4) % h;
      const sz = 2 + rnd(i + 7) * 5;
      const op = 0.3 + 0.6 * Math.abs(Math.sin((f + i * 37) / 45));
      return <div key={i} style={{ position: "absolute", left: px, top: py, width: sz, height: sz, borderRadius: "50%", background: color, opacity: op, boxShadow: `0 0 ${sz * 2}px ${color}` }} />;
    })}
  </div>
);

/** Grano de película + gradación de color + viñeta suave. */
export const Grade: React.FC<{ f: number; warm?: string; cool?: string; vignette?: number; grain?: number }> = ({ f, warm = "rgba(255,170,90,0.18)", cool = "rgba(40,30,90,0.22)", vignette = 0.45, grain = 0.07 }) => (
  <>
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "soft-light", background: `linear-gradient(135deg, ${warm}, transparent 45%, ${cool})` }} />
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse at 50% 48%, transparent 50%, rgba(18,8,30,${vignette}) 100%)` }} />
    <svg style={{ position: "absolute", inset: 0, opacity: grain, mixBlendMode: "overlay", pointerEvents: "none" }} width={W} height={H}>
      <filter id={`grain${f % 6}`}>
        <feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={f % 6} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter={`url(#grain${f % 6})`} />
    </svg>
  </>
);

/** Capa con desenfoque de profundidad. */
export const Depth: React.FC<{ blur: number; children: React.ReactNode; dx?: number }> = ({ blur, children, dx = 0 }) => (
  <div style={{ position: "absolute", inset: 0, filter: blur ? `blur(${blur}px)` : undefined, transform: `translateX(${dx}px)` }}>{children}</div>
);

// ---------- ESCENARIOS ----------
const FLOOR5 = 800;

/** Pared con papel tapiz, zócalo y piso de madera en perspectiva (vista baja, de gato). */
export const Room: React.FC<{ wallTop?: string; wallBottom?: string; floorTop?: string; floorBottom?: string; floorY?: number; children?: React.ReactNode }> = ({
  wallTop = "#F7E4C9", wallBottom = "#E7C49C", floorTop = "#B8764A", floorBottom = "#7E4728", floorY = FLOOR5, children,
}) => {
  const vp = { x: 960, y: floorY - 520 };
  const lines = Array.from({ length: 31 }).map((_, i) => -1400 + i * 160);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        <defs>
          <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={wallTop} />
            <stop offset="100%" stopColor={wallBottom} />
          </linearGradient>
          <pattern id="paper" width={60} height={60} patternUnits="userSpaceOnUse">
            <path d="M30 6 L36 30 L30 54 L24 30 Z" fill="#B07A4A" opacity={0.09} />
            <circle cx={0} cy={0} r={3} fill="#B07A4A" opacity={0.12} />
            <circle cx={60} cy={60} r={3} fill="#B07A4A" opacity={0.12} />
          </pattern>
          <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={floorTop} />
            <stop offset="100%" stopColor={floorBottom} />
          </linearGradient>
          <linearGradient id="aoWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B1E0E" stopOpacity={0} />
            <stop offset="100%" stopColor="#3B1E0E" stopOpacity={0.35} />
          </linearGradient>
          <clipPath id="floorClip"><rect x={0} y={floorY} width={W} height={H - floorY} /></clipPath>
        </defs>
        <rect width={W} height={floorY} fill="url(#wallG)" />
        <rect width={W} height={floorY} fill="url(#paper)" />
        <rect y={floorY - 160} width={W} height={160} fill="url(#aoWall)" />
        <rect y={floorY} width={W} height={H - floorY} fill="url(#floorG)" />
        <g clipPath="url(#floorClip)">
          {lines.map((bx, i) => (
            <polygon
              key={i}
              points={`${vp.x + (bx - vp.x) * 0.3},${floorY} ${vp.x + (bx + 160 - vp.x) * 0.3},${floorY} ${bx + 160},${H + 300} ${bx},${H + 300}`}
              fill={i % 3 === 0 ? "#000" : "#fff"}
              opacity={i % 3 === 0 ? 0.06 : (rnd(i) * 0.06)}
            />
          ))}
          {lines.map((bx, i) => (
            <line key={`l${i}`} x1={vp.x + (bx - vp.x) * 0.3} y1={floorY} x2={bx} y2={H + 300} stroke="#4A2412" strokeWidth={2.5} opacity={0.35} />
          ))}
          {[0.18, 0.42, 0.75].map((t, i) => (
            <line key={`h${i}`} x1={0} y1={floorY + (H - floorY) * t * t * 1.4} x2={W} y2={floorY + (H - floorY) * t * t * 1.4} stroke="#4A2412" strokeWidth={1.5} opacity={0.18} />
          ))}
          <rect y={floorY} width={W} height={60} fill="#2A1206" opacity={0.18} />
        </g>
        {/* zócalo */}
        <rect y={floorY - 34} width={W} height={34} fill="#FFF4E2" />
        <rect y={floorY - 34} width={W} height={5} fill="#FFFFFF" />
        <rect y={floorY - 4} width={W} height={6} fill="#5A3018" opacity={0.35} />
      </svg>
      {children}
    </div>
  );
};

/** Ventana con cielo, tejados lejanos y cortinas con pliegues. */
export const Window: React.FC<{ x: number; y: number; w: number; h: number; f: number; sky?: [string, string, string]; sun?: [number, number] }> = ({
  x, y, w, h, f, sky = ["#8EC3FF", "#FFD2A6", "#FFB27F"], sun = [0.7, 0.62],
}) => (
  <>
    <div style={{ position: "absolute", left: x - 26, top: y - 26, width: w + 52, height: h + 52, background: "#FFF8EE", borderRadius: 10, boxShadow: "0 18px 40px rgba(60,30,10,0.35), inset 0 -8px 0 #E6D3BC" }} />
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", background: `linear-gradient(180deg, ${sky[0]}, ${sky[1]} 65%, ${sky[2]})` }}>
      <div style={{ position: "absolute", left: w * sun[0] - 160, top: h * sun[1] - 160, width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle, #FFF6D0 0 18%, rgba(255,230,160,0.6) 30%, transparent 68%)" }} />
      <svg style={{ position: "absolute", left: 0, bottom: 0 }} width={w} height={h * 0.45} viewBox={`0 0 ${w} 200`} preserveAspectRatio="none">
        <path d={`M0 120 L40 120 L40 80 L90 50 L140 80 L140 110 L200 110 L200 70 L260 70 L260 100 L320 100 L340 60 L380 60 L400 100 L${w} 100 L${w} 200 L0 200 Z`} fill="#C9898A" opacity={0.75} />
        <path d={`M0 160 L60 160 L60 120 L130 120 L170 90 L210 120 L210 150 L300 150 L300 130 L380 130 L380 160 L${w} 160 L${w} 200 L0 200 Z`} fill="#9E6474" />
      </svg>
      <div style={{ position: "absolute", left: 60 + ((f * 0.3) % (w + 300)) - 150, top: h * 0.18, width: 160, height: 40, borderRadius: 30, background: "rgba(255,255,255,0.8)", filter: "blur(2px)" }} />
      {/* reflejo del vidrio */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.28) 38%, transparent 46%, transparent 60%, rgba(255,255,255,0.18) 64%, transparent 70%)" }} />
    </div>
    {/* marcos */}
    <div style={{ position: "absolute", left: x + w / 2 - 10, top: y, width: 20, height: h, background: "#FFF8EE", boxShadow: "4px 0 6px rgba(0,0,0,0.15)" }} />
    <div style={{ position: "absolute", left: x, top: y + h / 2 - 10, width: w, height: 20, background: "#FFF8EE", boxShadow: "0 4px 6px rgba(0,0,0,0.15)" }} />
    <div style={{ position: "absolute", left: x - 50, top: y + h + 14, width: w + 100, height: 30, background: "#FFFDF8", borderRadius: 6, boxShadow: "0 12px 20px rgba(60,30,10,0.3)" }} />
    {/* cortinas */}
    {[-1, 1].map((side) => (
      <div
        key={side}
        style={{
          position: "absolute", left: side < 0 ? x - 190 : x + w + 30, top: y - 70, width: 160, height: h + 260,
          background: "repeating-linear-gradient(90deg, #6F8FD6 0px, #8EAAE8 18px, #5C7BC4 36px, #6F8FD6 48px)",
          borderRadius: side < 0 ? "0 0 60px 10px" : "0 0 10px 60px", boxShadow: "inset 0 -40px 60px rgba(20,20,60,0.35), 0 20px 30px rgba(30,20,60,0.3)",
          transform: `skewX(${side * Math.sin(f / 60) * 1.2}deg)`, transformOrigin: "top",
        }}
      />
    ))}
    <div style={{ position: "absolute", left: x - 230, top: y - 86, width: w + 460, height: 16, borderRadius: 8, background: "linear-gradient(180deg,#C8A06A,#8E6A3A)", boxShadow: "0 6px 10px rgba(0,0,0,0.25)" }} />
  </>
);

/** Cama gigante vista desde el suelo. */
export const Bed: React.FC<{ x: number; floorY?: number; w?: number }> = ({ x, floorY = FLOOR5, w = 1000 }) => (
  <div style={{ position: "absolute", left: x, top: floorY - 560, width: w, height: 600 }}>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 0, height: 60, background: "radial-gradient(ellipse at 50% 30%, rgba(40,15,5,0.55), transparent 70%)", filter: "blur(8px)" }} />
    {[60, w - 120].map((lx, i) => (
      <div key={i} style={{ position: "absolute", left: lx, bottom: 10, width: 60, height: 170, background: "linear-gradient(90deg,#6B3B1E,#9A5E34 40%,#5A2F16)", borderRadius: "6px 6px 10px 10px" }} />
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 170, height: 70, background: "linear-gradient(180deg,#A86A3E,#7A4524)", borderRadius: 10, boxShadow: "inset 0 6px 0 rgba(255,255,255,0.2)" }} />
    <div style={{ position: "absolute", left: -20, right: -20, bottom: 230, height: 140, background: "linear-gradient(180deg,#FFFFFF,#E8E4F2)", borderRadius: "30px 30px 14px 14px" }} />
    <div
      style={{
        position: "absolute", left: -40, right: 120, bottom: 150, height: 300,
        background: "repeating-linear-gradient(100deg, #E5707A 0 40px, #D85E69 40px 46px, #EC8A92 46px 90px)",
        borderRadius: "40px 120px 60px 30px",
        boxShadow: "inset 0 -30px 40px rgba(90,20,40,0.35), inset 0 20px 30px rgba(255,255,255,0.25), 0 20px 30px rgba(40,10,20,0.35)",
        clipPath: "polygon(0 0, 100% 0, 100% 70%, 92% 100%, 80% 86%, 66% 100%, 52% 88%, 38% 100%, 24% 88%, 10% 100%, 0 90%)",
      }}
    />
    <div style={{ position: "absolute", right: 40, bottom: 380, width: 260, height: 120, borderRadius: 60, background: "radial-gradient(ellipse at 40% 35%, #FFFFFF, #DCD6EA)", boxShadow: "0 10px 20px rgba(40,30,60,0.25)" }} />
  </div>
);

/** Planta en maceta. */
export const Plant: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <svg style={{ position: "absolute", left: x - 150 * s, top: y - 380 * s, width: 300 * s, height: 380 * s }} viewBox="0 0 300 380">
    <defs>
      <linearGradient id="potG" x1="0" x2="1">
        <stop offset="0%" stopColor="#B45A35" />
        <stop offset="45%" stopColor="#E08A5C" />
        <stop offset="100%" stopColor="#8E3F22" />
      </linearGradient>
      <linearGradient id="leafG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8BD37A" />
        <stop offset="100%" stopColor="#2F7A3C" />
      </linearGradient>
    </defs>
    {Array.from({ length: 9 }).map((_, i) => {
      const a = -70 + i * 17 + Math.sin((f + i * 20) / 50) * 3;
      return (
        <g key={i} transform={`rotate(${a} 150 250)`}>
          <path d="M150 250 C140 180 150 120 150 60 C175 110 175 190 150 250 Z" fill="url(#leafG)" stroke="#1F4F27" strokeWidth={3} />
          <path d="M150 240 C152 180 152 120 150 70" stroke="#CFF0B8" strokeWidth={2} fill="none" opacity={0.7} />
        </g>
      );
    })}
    <path d="M80 250 H220 L204 370 H96 Z" fill="url(#potG)" stroke="#5E2A14" strokeWidth={4} />
    <rect x={72} y={238} width={156} height={26} rx={8} fill="#C86B42" stroke="#5E2A14" strokeWidth={4} />
  </svg>
);

/** Aspiradora robot con luz roja (vista baja, dramática). */
export const Vacuum: React.FC<{ x: number; y: number; s?: number; f: number; evil?: number }> = ({ x, y, s = 1, f, evil = 1 }) => {
  const pulse = 0.6 + 0.4 * Math.abs(Math.sin(f / 10));
  return (
    <svg style={{ position: "absolute", left: x - 300 * s, top: y - 200 * s, width: 600 * s, height: 260 * s, overflow: "visible" }} viewBox="0 0 600 260">
      <defs>
        <linearGradient id="vacTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5C6273" />
          <stop offset="100%" stopColor="#23262F" />
        </linearGradient>
        <radialGradient id="vacGlow">
          <stop offset="0%" stopColor="#FF3B3B" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#FF3B3B" stopOpacity={0} />
        </radialGradient>
        <filter id="vacBlur"><feGaussianBlur stdDeviation={14} /></filter>
      </defs>
      <ellipse cx={300} cy={235} rx={300} ry={32} fill="#000" opacity={0.45} filter="url(#vacBlur)" />
      <ellipse cx={300} cy={250} rx={420 * evil} ry={70} fill="url(#vacGlow)" opacity={0.6 * pulse * evil} />
      <path d="M20 150 Q20 70 300 60 Q580 70 580 150 L580 190 Q580 235 300 238 Q20 235 20 190 Z" fill="url(#vacTop)" stroke="#111" strokeWidth={6} />
      <path d="M40 150 Q300 120 560 150" stroke="#8A93A8" strokeWidth={6} fill="none" opacity={0.7} />
      <path d="M60 100 Q300 62 540 100" stroke="#B9C2D6" strokeWidth={4} fill="none" opacity={0.5} />
      <rect x={210} y={170} width={180} height={30} rx={15} fill="#0E0F14" />
      <circle cx={300} cy={110} r={22} fill="#FF3B3B" opacity={pulse * evil + (1 - evil) * 0.3} />
      <circle cx={300} cy={110} r={60} fill="url(#vacGlow)" opacity={pulse * evil} />
      <circle cx={293} cy={103} r={6} fill="#fff" opacity={0.8} />
    </svg>
  );
};

/** Reloj grande con la hora (tarjeta de capítulo). */
export const ClockCard: React.FC<{ f: number; start: number; time: string; label: string }> = ({ f, start, time, label }) => {
  if (f < start) return null;
  const t = ease(f, start, start + 18, 0, 1);
  return (
    <div style={{ position: "absolute", left: 70, top: 60, display: "flex", alignItems: "center", gap: 18, transform: `translateX(${(1 - t) * -60}px)`, opacity: t }}>
      <div style={{ width: 92, height: 92, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFFFFF, #F1E6D8)", border: "6px solid #2B2238", boxShadow: "0 10px 24px rgba(0,0,0,0.35)", position: "relative" }}>
        <div style={{ position: "absolute", left: 40, top: 16, width: 6, height: 32, background: "#2B2238", borderRadius: 3, transformOrigin: "3px 30px", transform: `rotate(${f * 2}deg)` }} />
        <div style={{ position: "absolute", left: 40, top: 26, width: 6, height: 22, background: "#E8505B", borderRadius: 3, transformOrigin: "3px 20px", transform: `rotate(${f * 0.2}deg)` }} />
      </div>
      <div style={{ background: "rgba(30,20,50,0.72)", backdropFilter: "blur(6px)", borderRadius: 22, padding: "10px 26px", border: "2px solid rgba(255,255,255,0.25)", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: '"Arial Rounded MT Bold","Arial Black",sans-serif', fontSize: 58, color: "#FFE7A8", lineHeight: 1 }}>{time}</div>
        <div style={{ fontFamily: '"Arial Rounded MT Bold","Arial Black",sans-serif', fontSize: 28, color: "#FFFFFF", opacity: 0.9 }}>{label}</div>
      </div>
    </div>
  );
};

export { FLOOR5 };

// ---------- MÁS PERSONAJES Y PROPS ----------
/** Gato dormido, enroscado (vista lateral). */
export const CatSleep: React.FC<{ x: number; y: number; s?: number; f: number; c?: CatColors }> = ({ x, y, s = 1, f, c = NARANJA }) => {
  const br = 1 + Math.sin(f / 30) * 0.03;
  return (
    <svg style={{ position: "absolute", left: x - 230 * s, top: y - 230 * s, width: 460 * s, height: 250 * s, overflow: "visible" }} viewBox="0 0 460 250">
      <defs>
        <radialGradient id="slF" cx="40%" cy="25%" r="80%">
          <stop offset="0%" stopColor={c.light} />
          <stop offset="50%" stopColor={c.base} />
          <stop offset="100%" stopColor={c.dark} />
        </radialGradient>
        <filter id="slB"><feGaussianBlur stdDeviation={9} /></filter>
      </defs>
      <ellipse cx={230} cy={238} rx={210} ry={16} fill="#2A140A" opacity={0.35} filter="url(#slB)" />
      <g transform={`translate(230 236) scale(1 ${br}) translate(-230 -236)`}>
        <path d="M40 220 C20 140 110 70 240 70 C360 70 440 130 430 200 C426 226 400 236 230 236 C110 236 50 236 40 220 Z" fill="url(#slF)" stroke={c.line} strokeWidth={7} />
        <g stroke={c.stripe} strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.7}>
          <path d="M200 74 q14 30 4 60" /><path d="M250 72 q16 32 6 64" /><path d="M300 78 q14 30 4 58" /><path d="M350 92 q12 26 2 52" />
        </g>
        <path d="M410 200 C430 240 300 248 170 236 C120 232 100 222 120 214 C200 226 330 230 400 196 Z" fill="url(#slF)" stroke={c.line} strokeWidth={6} />
        <path d="M150 222 l20 2 M200 226 l20 1 M250 228 l20 0 M300 226 l20 -2" stroke={c.stripe} strokeWidth={10} strokeLinecap="round" opacity={0.7} />
      </g>
      {/* cabeza apoyada */}
      <g>
        <path d="M60 120 L66 66 L100 96 Z" fill="url(#slF)" stroke={c.line} strokeWidth={6} strokeLinejoin="round" />
        <path d="M130 100 L160 60 L172 110 Z" fill="url(#slF)" stroke={c.line} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={115} cy={170} rx={88} ry={70} fill="url(#slF)" stroke={c.line} strokeWidth={7} />
        <path d="M74 170 q14 10 28 0 M128 170 q14 10 28 0" stroke={c.line} strokeWidth={5} fill="none" strokeLinecap="round" />
        <ellipse cx={115} cy={196} rx={26} ry={16} fill={c.white} />
        <path d="M108 186 q7 -4 14 0 q-7 8 -14 0z" fill="#E86F82" />
        <path d="M90 196 l-50 -6 M90 202 l-50 6 M140 196 l50 -6 M140 202 l50 6" stroke="#fff" strokeWidth={2.2} opacity={0.85} />
      </g>
      {/* Zzz */}
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 40) % 120) / 120;
        return <text key={i} x={190 + t * 60} y={60 - t * 70} fontSize={30 + i * 6} fontFamily="Arial Black" fill="#fff" opacity={Math.sin(t * Math.PI)}>z</text>;
      })}
    </svg>
  );
};

/** Puerta de entrada con rendija inferior. open: 0..1. */
export const Door: React.FC<{ x: number; floorY?: number; w?: number; h?: number; open?: number; light?: string; children?: React.ReactNode }> = ({ x, floorY = FLOOR5, w = 420, h = 700, open = 0, light = "#FFE3A8", children }) => (
  <div style={{ position: "absolute", left: x, top: floorY - h, width: w, height: h }}>
    <div style={{ position: "absolute", left: -30, top: -30, width: w + 60, height: h + 30, background: "linear-gradient(90deg,#E9DCCB,#FFF6EA 30%,#D9C7B0)", borderRadius: "8px 8px 0 0", boxShadow: "0 20px 40px rgba(40,20,10,0.3)" }} />
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 60%, #FFFFFF, ${light} 40%, #F0A050)`, overflow: "hidden" }}>{children}</div>
    {/* rendija de luz bajo la puerta */}
    <div style={{ position: "absolute", left: 10, right: 10, bottom: -4, height: 10, background: light, filter: "blur(3px)", opacity: 0.9 }} />
    <div
      style={{
        position: "absolute", inset: 0, transformOrigin: "0% 50%", transform: `perspective(1400px) rotateY(${-open * 78}deg)`,
        background: "linear-gradient(90deg,#8A4E2C,#A9663C 40%,#7A4123)", borderRadius: 4,
        boxShadow: "inset 0 0 0 10px rgba(60,25,10,0.25)",
      }}
    >
      {[[40, 40, w - 80, h * 0.38], [40, h * 0.5, w - 80, h * 0.42]].map(([l, t, ww, hh], i) => (
        <div key={i} style={{ position: "absolute", left: l, top: t, width: ww, height: hh, borderRadius: 6, boxShadow: "inset 6px 6px 12px rgba(40,15,5,0.45), inset -4px -4px 10px rgba(255,220,180,0.25)" }} />
      ))}
      <div style={{ position: "absolute", right: 34, top: h * 0.48, width: 26, height: 26, borderRadius: 13, background: "radial-gradient(circle at 35% 35%,#FFF3B0,#C9962E 60%,#7A5410)", boxShadow: "0 4px 6px rgba(0,0,0,0.4)" }} />
    </div>
  </div>
);

/** Calle del barrio (vista desde la ventana). */
export const Street: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(180deg,#7EC2FF,#CFEAFF 60%,#FFF1D6)" }}>
    <div style={{ position: "absolute", left: 1500, top: 60, width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle,#FFF8D8 0 20%,rgba(255,240,180,0.5) 34%,transparent 68%)" }} />
    {[0, 1].map((k) => (
      <div key={k} style={{ position: "absolute", left: ((k * 900 + 200 - f * 0.2) % 2300) - 200, top: 90 + k * 70, width: 260, height: 60, borderRadius: 40, background: "rgba(255,255,255,0.9)", filter: "blur(1.5px)", boxShadow: "60px -20px 0 10px rgba(255,255,255,0.9)" }} />
    ))}
    {[
      ["#F2B880", "#B5553A", 0], ["#A8D5C2", "#3E6E8E", 380], ["#F4D27A", "#9B4A3A", 760], ["#E8A6B8", "#5A4E8A", 1140], ["#BFD39A", "#8E4A30", 1520],
    ].map(([wall, roof, x], i) => (
      <div key={i} style={{ position: "absolute", left: x as number, top: 330, width: 360, height: 420 }}>
        <div style={{ position: "absolute", left: -20, top: 0, width: 400, height: 140, background: `linear-gradient(180deg,${roof},${roof}cc)`, clipPath: "polygon(50% 0,100% 100%,0 100%)", filter: "drop-shadow(0 8px 6px rgba(0,0,0,0.3))" }} />
        <div style={{ position: "absolute", left: 10, top: 140, width: 340, height: 280, background: `linear-gradient(180deg,${wall},${wall}dd)`, boxShadow: "inset -30px 0 40px rgba(0,0,0,0.12)" }}>
          {[[40, 40], [210, 40]].map(([wx, wy], j) => (
            <div key={j} style={{ position: "absolute", left: wx, top: wy, width: 90, height: 90, background: "linear-gradient(160deg,#DFF3FF,#8EC0E8)", border: "8px solid #FFF8EE", boxShadow: "0 6px 8px rgba(0,0,0,0.2)" }} />
          ))}
          <div style={{ position: "absolute", left: 135, top: 160, width: 80, height: 120, background: "linear-gradient(90deg,#7A4123,#A9663C)", borderRadius: "40px 40px 0 0" }} />
        </div>
      </div>
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: 750, height: 70, background: "linear-gradient(180deg,#D9D2C8,#B9B0A4)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, bottom: 0, background: "linear-gradient(180deg,#5D6270,#3B3F4A)" }} />
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: i * 260 + 40, top: 940, width: 140, height: 14, background: "#F6E7B0", opacity: 0.85, borderRadius: 4 }} />
    ))}
    {children}
  </div>
);

/** Auto rojo con brillo. */
export const Car: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg style={{ position: "absolute", left: x - 330 * s, top: y - 250 * s, width: 660 * s, height: 270 * s, overflow: "visible" }} viewBox="0 0 660 270">
    <defs>
      <linearGradient id="carB" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FF6B6B" />
        <stop offset="55%" stopColor="#D92F3A" />
        <stop offset="100%" stopColor="#8E1622" />
      </linearGradient>
      <linearGradient id="carG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#E6F6FF" />
        <stop offset="100%" stopColor="#7FA8C8" />
      </linearGradient>
      <filter id="carS"><feGaussianBlur stdDeviation={10} /></filter>
    </defs>
    <ellipse cx={330} cy={258} rx={320} ry={18} fill="#000" opacity={0.4} filter="url(#carS)" />
    <path d="M30 200 Q30 140 90 132 L170 128 Q220 50 320 46 Q430 44 490 120 L590 136 Q640 146 640 200 L640 220 Q640 236 620 236 L40 236 Q30 236 30 220 Z" fill="url(#carB)" stroke="#5A0E16" strokeWidth={6} />
    <path d="M190 124 Q230 66 320 62 L330 124 Z" fill="url(#carG)" stroke="#5A0E16" strokeWidth={5} />
    <path d="M350 124 L346 62 Q430 62 470 122 Z" fill="url(#carG)" stroke="#5A0E16" strokeWidth={5} />
    <path d="M80 150 Q330 130 600 152" stroke="#FFB3B3" strokeWidth={6} fill="none" opacity={0.7} />
    {[150, 520].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy={236} r={46} fill="#1E1E24" />
        <circle cx={wx} cy={236} r={22} fill="#B9BEC9" />
      </g>
    ))}
    <rect x={600} y={160} width={30} height={18} rx={6} fill="#FFF3B0" />
  </svg>
);

/** Pájaro aleteando. */
export const Bird: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const w = Math.sin(f / 3) * 30;
  return (
    <svg style={{ position: "absolute", left: x - 60 * s, top: y - 50 * s, width: 120 * s, height: 100 * s, overflow: "visible" }} viewBox="0 0 120 100">
      <path d={`M60 50 Q30 ${30 - w} 6 ${40 - w * 1.2}`} stroke="#3B5BA8" strokeWidth={10} fill="none" strokeLinecap="round" />
      <ellipse cx={62} cy={56} rx={26} ry={18} fill="#5B84D8" stroke="#2A3F78" strokeWidth={4} />
      <circle cx={84} cy={46} r={13} fill="#5B84D8" stroke="#2A3F78" strokeWidth={4} />
      <circle cx={88} cy={43} r={3} fill="#111" />
      <path d="M96 46 l12 3 l-12 4 Z" fill="#FFB33A" />
      <path d={`M60 50 Q90 ${30 - w} 110 ${42 - w * 1.2}`} stroke="#4A6FC4" strokeWidth={10} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Nevera gigante. */
export const Fridge: React.FC<{ x: number; floorY?: number; h?: number }> = ({ x, floorY = FLOOR5, h = 820 }) => (
  <div style={{ position: "absolute", left: x, top: floorY - h, width: 440, height: h, borderRadius: 26, background: "linear-gradient(90deg,#C9D3DF,#F4F8FC 35%,#DCE4EE 70%,#AEB9C8)", boxShadow: "0 30px 50px rgba(20,30,50,0.35), inset 0 0 0 4px rgba(255,255,255,0.6)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.36, height: 8, background: "#8E9AAD" }} />
    <div style={{ position: "absolute", right: 36, top: h * 0.08, width: 22, height: h * 0.22, borderRadius: 11, background: "linear-gradient(90deg,#9AA6B8,#E8EEF6,#8894A8)" }} />
    <div style={{ position: "absolute", right: 36, top: h * 0.42, width: 22, height: h * 0.3, borderRadius: 11, background: "linear-gradient(90deg,#9AA6B8,#E8EEF6,#8894A8)" }} />
    {[["#FF6B6B", 70, 120], ["#FFD166", 140, 190], ["#6BCB77", 90, 260]].map(([cl, l, t], i) => (
      <div key={i} style={{ position: "absolute", left: l as number, top: t as number, width: 46, height: 46, borderRadius: 10, background: cl as string, transform: `rotate(${i * 12 - 10}deg)`, boxShadow: "0 4px 6px rgba(0,0,0,0.25)" }} />
    ))}
  </div>
);

/** Plato de croquetas. */
export const Bowl: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg style={{ position: "absolute", left: x - 140 * s, top: y - 110 * s, width: 280 * s, height: 120 * s, overflow: "visible" }} viewBox="0 0 280 120">
    <ellipse cx={140} cy={112} rx={130} ry={10} fill="#000" opacity={0.3} />
    {Array.from({ length: 18 }).map((_, i) => (
      <ellipse key={i} cx={60 + rnd(i) * 160} cy={34 + rnd(i + 4) * 18} rx={14} ry={10} fill={i % 2 ? "#B06A32" : "#8E4E22"} stroke="#5A2E10" strokeWidth={2} />
    ))}
    <path d="M10 46 H270 L240 108 H40 Z" fill="#4FA3E0" stroke="#1F4F7A" strokeWidth={5} />
    <path d="M30 60 H250" stroke="#9AD4FF" strokeWidth={6} opacity={0.6} />
    <text x={140} y={94} textAnchor="middle" fontFamily="Arial Black" fontSize={22} fill="#fff">MICHI</text>
  </svg>
);

/** Celular con pantalla personalizable. */
export const Phone: React.FC<{ x: number; y: number; s?: number; rot?: number; children?: React.ReactNode }> = ({ x, y, s = 1, rot = 0, children }) => (
  <div style={{ position: "absolute", left: x - 230 * s, top: y - 460 * s, width: 460 * s, height: 920 * s, transform: `rotate(${rot}deg)` }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 70 * s, background: "linear-gradient(135deg,#3A3F4E,#14161D)", boxShadow: "0 40px 80px rgba(0,0,0,0.5), inset 0 0 0 4px #5A6070" }} />
    <div style={{ position: "absolute", left: 22 * s, top: 22 * s, right: 22 * s, bottom: 22 * s, borderRadius: 52 * s, background: "linear-gradient(180deg,#FDFBFF,#ECE9F6)", overflow: "hidden" }}>
      <div style={{ width: 416, height: 876, transform: `scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
    </div>
    <div style={{ position: "absolute", left: "50%", top: 34 * s, width: 120 * s, height: 30 * s, marginLeft: -60 * s, borderRadius: 15 * s, background: "#14161D" }} />
  </div>
);

/** Mesita de entrada. */
export const SideTable: React.FC<{ x: number; floorY?: number; w?: number; h?: number }> = ({ x, floorY = FLOOR5, w = 520, h = 330 }) => (
  <div style={{ position: "absolute", left: x, top: floorY - h, width: w, height: h }}>
    <div style={{ position: "absolute", left: 20, right: 20, bottom: -6, height: 30, background: "radial-gradient(ellipse,rgba(40,15,5,0.5),transparent 70%)", filter: "blur(6px)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 44, borderRadius: 10, background: "linear-gradient(180deg,#C98A55,#8E5428)", boxShadow: "0 10px 16px rgba(40,15,5,0.35)" }} />
    {[30, w - 70].map((lx) => (
      <div key={lx} style={{ position: "absolute", left: lx, top: 40, width: 40, height: h - 40, background: "linear-gradient(90deg,#7A4123,#A9663C,#6B3418)" }} />
    ))}
  </div>
);

export const Keys: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <svg style={{ position: "absolute", left: x - 70 * s, top: y - 50 * s, width: 140 * s, height: 70 * s, overflow: "visible", transform: `rotate(${rot}deg)` }} viewBox="0 0 140 70">
    <circle cx={30} cy={35} r={22} fill="none" stroke="#C9CED8" strokeWidth={8} />
    <path d="M48 30 H120 v10 h-8 v8 h-8 v-8 h-8 v8 h-8 v-8 H48 Z" fill="url(#keyG)" stroke="#6E6A50" strokeWidth={3} />
    <defs>
      <linearGradient id="keyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFF0A8" /><stop offset="100%" stopColor="#C9A13A" /></linearGradient>
    </defs>
  </svg>
);

export const Feather: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <svg style={{ position: "absolute", left: x - 90 * s, top: y - 30 * s, width: 180 * s, height: 60 * s, overflow: "visible", transform: `rotate(${rot}deg)` }} viewBox="0 0 180 60">
    <path d="M10 40 Q90 -10 170 20 Q90 60 10 40 Z" fill="#8EC7FF" stroke="#3A6EA8" strokeWidth={4} />
    <path d="M10 40 Q90 20 170 20" stroke="#E9F5FF" strokeWidth={4} fill="none" />
    {[40, 70, 100, 130].map((px) => <path key={px} d={`M${px} ${32 - (px - 40) * 0.08} l14 -14 M${px} ${32 - (px - 40) * 0.08} l14 12`} stroke="#5E98D6" strokeWidth={3} />)}
  </svg>
);

/** Reloj de pared con manecillas. */
export const WallClock: React.FC<{ x: number; y: number; r?: number; h: number; m: number }> = ({ x, y, r = 90, h, m }) => (
  <svg style={{ position: "absolute", left: x - r - 10, top: y - r - 10, width: 2 * r + 20, height: 2 * r + 20 }} viewBox={`${-r - 10} ${-r - 10} ${2 * r + 20} ${2 * r + 20}`}>
    <circle r={r + 4} fill="#5A3A22" />
    <circle r={r - 6} fill="#FFFBF2" />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-(r - 14)} x2={0} y2={-(r - 26)} stroke="#3A2A1E" strokeWidth={5} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={6} x2={0} y2={-r * 0.45} stroke="#2B2238" strokeWidth={9} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={8} x2={0} y2={-r * 0.7} stroke="#2B2238" strokeWidth={6} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={8} fill="#E8505B" />
  </svg>
);

/** Despertador. ring: 0..1 vibra. */
export const AlarmClock: React.FC<{ x: number; y: number; s?: number; f: number; ring?: number }> = ({ x, y, s = 1, f, ring = 1 }) => (
  <svg style={{ position: "absolute", left: x - 140 * s, top: y - 280 * s, width: 280 * s, height: 290 * s, overflow: "visible", transform: `rotate(${Math.sin(f * 1.8) * 6 * ring}deg)`, transformOrigin: "50% 100%" }} viewBox="0 0 280 290">
    <circle cx={70} cy={60} r={40} fill="#FFC83D" stroke="#7A5410" strokeWidth={6} />
    <circle cx={210} cy={60} r={40} fill="#FFC83D" stroke="#7A5410" strokeWidth={6} />
    <circle cx={140} cy={160} r={110} fill="#E8505B" stroke="#7A1E26" strokeWidth={8} />
    <circle cx={140} cy={160} r={86} fill="#FFFBF2" />
    <line x1={140} y1={160} x2={140} y2={100} stroke="#2B2238" strokeWidth={9} strokeLinecap="round" />
    <line x1={140} y1={160} x2={185} y2={160} stroke="#2B2238" strokeWidth={9} strokeLinecap="round" />
    <path d="M60 260 l-20 26 M220 260 l20 26" stroke="#7A1E26" strokeWidth={12} strokeLinecap="round" />
    {ring > 0.5 ? <path d="M10 40 q-14 30 0 60 M270 40 q14 30 0 60" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} /> : null}
  </svg>
);

/** Destello (cambio de cuerpo). */
export const Flash: React.FC<{ f: number; at: number; len?: number; color?: string }> = ({ f, at, len = 30, color = "#FFF6D8" }) => {
  const t = (f - at) / len;
  if (t < 0 || t > 1) return null;
  const o = Math.sin(t * Math.PI);
  return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 50%, #FFFFFF, ${color} 40%, rgba(255,200,120,0) 80%)`, opacity: o, mixBlendMode: "screen" }} />;
};
