// Kit "Cartoon Modern" (años 50): personajes geométricos animables, gato, estrellas atómicas y cocina retro.
// Animación "a cuatros" (st): las poses cambian cada 4 fotogramas (≈15 fps) como el dibujo limitado de los 50.
import React from "react";

export const CM = { CREAM: "#EFE2C4", MUST: "#CFA54A", MUST2: "#B68A34", TEAL: "#4E9C9E", TEAL2: "#2F6E72", CORAL: "#E0704A", CORAL2: "#B9553A", INK: "#1C1816", SKIN: "#E7B07E", SKIN2: "#C98E5E", ORANGE: "#E08A2E", PANTS: "#3A3346" };
const { CREAM, MUST, MUST2, TEAL, TEAL2, CORAL, INK, ORANGE } = CM;

/** Tiempo "a cuatros": congela cada 4 fotogramas. */
export const st = (f: number, n = 4) => f - (f % n);
const rad = (d: number) => (d * Math.PI) / 180;
const blinkAt = (f: number, seed = 0) => ((st(f) + seed * 37) % 170) < 8;

export const Star: React.FC<{ x: number; y: number; r: number; n?: number; c?: string; balls?: boolean; w?: number; rot?: number; f?: number }> = ({ x, y, r, n = 8, c = INK, balls, w = 5, rot = 0, f }) => {
  const tw = f === undefined ? 1 : 1 + Math.sin(st(f) / 9 + x) * 0.12;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot + (f === undefined ? 0 : st(f) * 0.15)}) scale(${tw})`}>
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
};

// ---------------- personas ----------------
export type CMLook = { skin: string; skin2: string; hair: string; style: "quiff" | "flip" | "spiky" | "bald"; shirt: string; sleeve: string; pants: string; stripes?: string; tie?: string; skirt?: boolean; lips?: string; lashes?: boolean };
export const TOMAS: CMLook = { skin: CM.SKIN, skin2: CM.SKIN2, hair: INK, style: "quiff", shirt: CORAL, sleeve: CM.CORAL2, pants: CM.PANTS, stripes: CREAM, tie: TEAL2 };
export const MAMA: CMLook = { skin: "#EDBE92", skin2: "#CF9A6C", hair: INK, style: "flip", shirt: TEAL, sleeve: TEAL2, pants: TEAL2, skirt: true, lips: CORAL, lashes: true };
export const NINO: CMLook = { skin: "#D9A070", skin2: "#B57E52", hair: "#5A3420", style: "spiky", shirt: MUST, sleeve: MUST2, pants: CM.PANTS, stripes: CORAL };

export type Expr = "neutral" | "shock" | "happy" | "sad" | "angry" | "sly";
export type Pose = "idle" | "point" | "wave" | "armsUp" | "think" | "shrug" | "hold";
const POSES: Record<Pose, [number, number, number, number]> = {
  // [atrás: hombro, codo, delante: hombro, codo] — grados desde "hacia abajo", positivo = hacia delante
  idle: [-14, -6, 14, 8], point: [-14, -6, 118, 132], wave: [-14, -6, 150, 200], armsUp: [-160, -175, 160, 175],
  think: [-14, -6, 30, 165], shrug: [-70, -130, 70, 130], hold: [-40, 60, 40, 80],
};

const Arm: React.FC<{ sx: number; sy: number; a1: number; a2: number; sleeve: string; skin: string; back?: boolean }> = ({ sx, sy, a1, a2, sleeve, skin, back }) => {
  const ex = sx + Math.sin(rad(a1)) * 110, ey = sy + Math.cos(rad(a1)) * 110;
  const hx = ex + Math.sin(rad(a2)) * 100, hy = ey + Math.cos(rad(a2)) * 100;
  return (
    <g opacity={back ? 0.92 : 1}>
      <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={sleeve} strokeWidth={30} strokeLinecap="round" />
      <path d={`M${ex} ${ey} L${hx} ${hy}`} stroke={skin} strokeWidth={14} strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={17} fill={skin} />
    </g>
  );
};

const Face: React.FC<{ e: Expr; blink: boolean; lx: number; talk: boolean; l: CMLook }> = ({ e, blink, lx, talk, l }) => {
  const ox = lx * 7;
  const brow = { neutral: ["M-30 -742 L4 -748", "M30 -748 L66 -742"], shock: ["M-32 -762 Q -12 -782 6 -766", "M28 -766 Q 48 -782 68 -760"], happy: ["M-30 -748 Q -12 -760 4 -750", "M30 -750 Q 48 -760 66 -746"], sad: ["M-30 -736 L4 -752", "M30 -752 L66 -736"], angry: ["M-30 -756 L6 -736", "M28 -736 L66 -756"], sly: ["M-30 -742 L4 -746", "M30 -752 L66 -760"] }[e];
  const big = e === "shock";
  return (
    <g>
      <path d={`${brow[0]} ${brow[1]}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
      {blink || e === "happy" ? (
        <path d={e === "happy" && !blink ? `M${-22 + ox} -706 Q ${-10 + ox} -724 ${2 + ox} -706 M${34 + ox} -706 Q ${46 + ox} -724 ${58 + ox} -706` : `M${-22 + ox} -710 L${2 + ox} -710 M${34 + ox} -710 L${58 + ox} -710`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx={-10 + ox} cy={-712} rx={big ? 13 : 10} ry={big ? 17 : 13} fill={INK} />
          <ellipse cx={46 + ox} cy={-712} rx={big ? 13 : 10} ry={big ? 17 : 13} fill={INK} />
          {e === "sly" ? <path d={`M${-24 + ox} -718 L${4 + ox} -716 M${32 + ox} -716 L${60 + ox} -718`} stroke={l.skin} strokeWidth={9} /> : null}
        </>
      )}
      {l.lashes ? <path d={`M${-24 + ox} -724 l -10 -8 M${60 + ox} -724 l 10 -8`} stroke={INK} strokeWidth={5} strokeLinecap="round" /> : null}
      <path d="M22 -706 L48 -662 L24 -656" stroke={l.skin2} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {e === "shock" || talk ? (
        <g><ellipse cx={24} cy={-628} rx={e === "shock" ? 12 : 10} ry={e === "shock" ? 16 : 9} fill={INK} /><ellipse cx={24} cy={-622} rx={6} ry={5} fill={CORAL} /></g>
      ) : e === "happy" ? (
        <path d="M-4 -640 Q 24 -606 54 -642 Z" fill={INK} />
      ) : e === "sad" ? (
        <path d="M6 -622 Q 24 -640 44 -622" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
      ) : e === "angry" ? (
        <rect x={4} y={-638} width={40} height={14} rx={3} fill="#fff" stroke={INK} strokeWidth={5} />
      ) : e === "sly" ? (
        <path d="M4 -632 Q 30 -620 50 -640" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
      ) : (
        <path d="M10 -630 L40 -632" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      )}
      {l.lips && !(e === "shock" || talk) ? <path d="M8 -634 Q 24 -644 42 -634 Q 24 -622 8 -634 Z" fill={l.lips} /> : null}
    </g>
  );
};

const Hair: React.FC<{ l: CMLook }> = ({ l }) => {
  if (l.style === "quiff") return <path d="M-96 -712 L-104 -800 L-46 -876 L60 -892 L136 -846 L150 -812 L96 -800 L64 -818 L44 -790 L8 -806 L-30 -780 L-66 -790 L-76 -712 Z" fill={l.hair} />;
  if (l.style === "flip")
    return <path d="M-92 -610 C -160 -600, -160 -652, -122 -664 L -116 -770 C -100 -872, 96 -880, 110 -772 L 112 -690 C 150 -676, 156 -626, 104 -622 L 98 -700 C 80 -760, 20 -770, -40 -766 Q -76 -760 -84 -700 Z" fill={l.hair} />;
  if (l.style === "spiky") return <path d="M-92 -720 L-110 -790 L-70 -780 L-60 -850 L-20 -800 L10 -870 L40 -806 L90 -850 L84 -790 L130 -800 L96 -740 L60 -770 L-20 -770 L-70 -740 Z" fill={l.hair} />;
  return null;
};

/** Persona Cartoon Modern. Mira a la derecha (flip = izquierda). Altura ≈ 900·s. */
export const Person: React.FC<{ x: number; g: number; s?: number; f: number; l?: CMLook; e?: Expr; pose?: Pose; walk?: number; flip?: boolean; lx?: number; talk?: boolean; seed?: number; tilt?: number; shake?: number }> = ({
  x, g, s = 1, f, l = TOMAS, e = "neutral", pose = "idle", walk = 0, flip, lx = 0, talk = false, seed = 0, tilt = 0, shake = 0,
}) => {
  const t = st(f);
  const ph = t * walk * 0.09;
  const sw = walk ? Math.sin(ph) * 24 : 0;
  const bob = walk ? -Math.abs(Math.sin(ph)) * 12 : Math.sin(t / 30 + seed) * 3;
  const [b1, b2, f1, f2] = POSES[pose];
  const wv = pose === "wave" ? Math.sin(t / 5) * 22 : 0;
  const sh = shake ? Math.sin(t * 1.7) * shake : 0;
  const leg = (px: number, a: number) => (
    <g transform={`translate(${px},-330) rotate(${-a})`}>
      <path d="M-21 0 L21 0 L9 302 L-9 302 Z" fill={l.pants} />
      <path d="M-16 296 L60 304 Q72 286 46 274 L-16 272 Z" fill={INK} />
    </g>
  );
  return (
    <g transform={`translate(${x + sh},${g}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={4} rx={110} ry={13} fill={INK} opacity={0.18} />
      <g transform={`translate(0,${bob})`}>
        {l.skirt ? (
          <>
            {leg(-22, sw * 0.6)}{leg(22, -sw * 0.6)}
            <path d="M-60 -470 L60 -470 L120 -250 L-120 -250 Z" fill={l.shirt} />
            <path d="M-120 -250 L120 -250" stroke={INK} strokeWidth={6} />
          </>
        ) : (
          <>{leg(-27, sw)}{leg(27, -sw)}</>
        )}
        <Arm sx={-62} sy={-545} a1={b1 - sw * 0.8} a2={b2 - sw * 0.6} sleeve={l.sleeve} skin={l.skin2} back />
        <path d="M-82 -570 L82 -570 L56 -320 L-56 -320 Z" fill={l.shirt} />
        {l.stripes ? [0, 1, 2, 3].map((i) => <path key={i} d={`M${-78 + i * 6} ${-520 + i * 55} L${78 - i * 6} ${-520 + i * 55}`} stroke={l.stripes} strokeWidth={6} opacity={0.75} />) : null}
        {!l.skirt ? <path d="M-56 -320 L56 -320 L52 -296 L-52 -296 Z" fill={INK} /> : <path d="M-62 -470 L62 -470 L58 -450 L-58 -450 Z" fill={INK} />}
        <rect x={-14} y={-600} width={28} height={36} fill={l.skin2} />
        {l.tie ? <><path d="M-34 -585 L-30 -555 L0 -570 Z M34 -585 L30 -555 L0 -570 Z" fill={l.tie} /><circle cx={0} cy={-570} r={8} fill={l.tie} /></> : <path d="M-40 -572 L0 -540 L40 -572" stroke={CREAM} strokeWidth={8} fill="none" />}
        <Arm sx={66} sy={-545} a1={f1 + sw * 0.8} a2={f2 + sw * 0.6 + wv} sleeve={l.sleeve} skin={l.skin} />
        <g transform={`rotate(${tilt} 0 -600)`}>
          <path d="M-86 -760 Q -100 -660 -52 -612 L22 -588 Q 84 -610 92 -690 Q 98 -790 4 -804 Q -70 -806 -86 -760 Z" fill={l.skin} />
          <path d="M-86 -700 q -26 4 -20 30 q 6 22 24 14" fill={l.skin2} />
          <Hair l={l} />
          <Face e={e} blink={blinkAt(f, seed)} lx={lx} talk={talk && st(f, 8) % 16 === 0} l={l} />
        </g>
      </g>
    </g>
  );
};

// ---------------- gato ----------------
export type CatExpr = "hunt" | "happy" | "shock" | "neutral";
/** Michi: cuerpo de pera, cabeza hexagonal. Mira de frente; lx mueve las pupilas. Altura ≈ 590·s. */
export const Cat: React.FC<{ x: number; g: number; s?: number; f: number; e?: CatExpr; lx?: number; crouch?: number; seed?: number }> = ({ x, g, s = 1, f, e = "neutral", lx = 0, crouch = 0, seed = 0 }) => {
  const t = st(f);
  const tail = Math.sin(t / 14 + seed) * (e === "hunt" ? 14 : 6);
  const blink = blinkAt(f, seed + 3) && e !== "shock";
  const sq = 1 - crouch * 0.12;
  const butt = e === "hunt" ? Math.sin(t / 3) * 8 * crouch : 0;
  return (
    <g transform={`translate(${x},${g}) scale(${s},${s * sq})`}>
      <ellipse cx={0} cy={4} rx={170} ry={16} fill={INK} opacity={0.18} />
      <g transform={`rotate(${tail} 120 -24)`}>
        <path d="M120 -24 C 270 -40, 280 -260, 180 -310 C 146 -326, 120 -296, 146 -276" stroke={ORANGE} strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d="M220 -200 l 30 -12 M236 -250 l 26 -22" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      </g>
      <g transform={`translate(${butt},0)`}>
        <path d="M-130 0 Q -170 -190 -70 -300 L 70 -306 Q 160 -190 136 0 Z" fill={ORANGE} />
        <path d="M-50 -10 Q -80 -150 0 -250 Q 80 -150 50 -10 Z" fill={CREAM} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${100 + i * 4} ${-220 + i * 60} L${150 - i * 2} ${-200 + i * 60} L${108 + i * 4} ${-190 + i * 60} Z`} fill={INK} />)}
      </g>
      <path d="M-110 -10 Q -120 -50 -70 -46 L -40 -10 Z M110 -10 Q 120 -50 70 -46 L 40 -10 Z" fill={CREAM} />
      <g transform={`translate(0,${crouch * 30})`}>
        <path d="M-150 -310 L-168 -390 L-120 -470 L110 -474 L160 -396 L140 -312 L0 -282 Z" fill={ORANGE} />
        <g transform={`rotate(${e === "hunt" ? -10 : e === "shock" ? 8 : 0} -100 -470)`}><path d="M-130 -456 L-150 -580 L-50 -472 Z" fill={ORANGE} /><path d="M-124 -470 L-136 -550 L-76 -476 Z" fill={CORAL} /></g>
        <g transform={`rotate(${e === "hunt" ? 10 : e === "shock" ? -8 : 0} 110 -470)`}><path d="M80 -472 L140 -584 L148 -440 Z" fill={ORANGE} /><path d="M96 -472 L134 -548 L136 -460 Z" fill={CORAL} /></g>
        {[0, 1, 2].map((i) => <path key={i} d={`M${-40 + i * 40} -474 L${-30 + i * 40} -430 L${-20 + i * 40} -474 Z`} fill={INK} />)}
        {[-70, 50].map((ex) => (
          <g key={ex}>
            {blink ? (
              <path d={`M${ex - 46} -388 L${ex + 46} -392`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
            ) : e === "happy" ? (
              <path d={`M${ex - 40} -380 Q ${ex} -420 ${ex + 40} -380`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
            ) : e === "shock" ? (
              <g><circle cx={ex} cy={-392} r={40} fill="#B9D35A" /><circle cx={ex + lx * 14} cy={-392} r={9} fill={INK} /></g>
            ) : (
              <g>
                <path d={`M${ex - 46} -384 Q ${ex} -424 ${ex + 46} -392 Q ${ex} -356 ${ex - 46} -384 Z`} fill="#B9D35A" />
                <ellipse cx={ex + lx * 22} cy={-388} rx={7} ry={e === "hunt" ? 22 : 16} fill={INK} />
                {e === "hunt" ? <path d={`M${ex - 52} -404 L${ex + 50} -410`} stroke={INK} strokeWidth={9} strokeLinecap="round" /> : null}
              </g>
            )}
          </g>
        ))}
        <path d="M-22 -338 L6 -338 L-8 -320 Z" fill={INK} />
        {e === "shock" ? <ellipse cx={-8} cy={-300} rx={14} ry={18} fill={INK} /> : <path d="M-8 -320 Q -30 -296 -60 -312 M-8 -320 Q 20 -300 44 -318" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />}
        {[-1, 1].map((d) => [0, 1, 2].map((i) => <path key={d + "" + i} d={`M${-8 + d * 70} ${-330 + i * 14} l ${d * 150} ${-24 + i * 22 + Math.sin(t / 7 + i) * 3}`} stroke={INK} strokeWidth={3.5} />))}
      </g>
    </g>
  );
};

// ---------------- escenario ----------------
export const Defs = () => (
  <defs>
    <filter id="cmGrain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={3} seed={3} /><feColorMatrix type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0 0.12  0 0 0 0.18 0" /></filter>
    <pattern id="cmDots" width={22} height={22} patternUnits="userSpaceOnUse"><circle cx={11} cy={11} r={3} fill={MUST2} opacity={0.5} /></pattern>
  </defs>
);
export const Grain = () => <rect width={1920} height={1080} filter="url(#cmGrain)" />;

/** Cocina retro (pared + suelo + muebles). time = texto del reloj (horas, minutos). */
export const Kitchen: React.FC<{ f: number; h?: number; m?: number }> = ({ f, h = 7, m = 14 }) => {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  return (
    <g>
      <rect width={1920} height={1080} fill={CREAM} />
      <rect x={0} y={0} width={1920} height={820} fill="url(#cmDots)" />
      <rect x={250} y={70} width={640} height={520} fill={TEAL} transform="rotate(-4 570 330)" />
      <rect x={980} y={40} width={600} height={430} fill={MUST} transform="rotate(3 1280 255)" />
      <path d="M0 210 L1920 120 M140 0 L330 820 M1720 0 L1500 820 M0 520 L760 470" stroke={CORAL} strokeWidth={9} />
      <g transform="rotate(-4 570 330)">
        <rect x={360} y={140} width={330} height={300} fill={CREAM} />
        <circle cx={600} cy={230} r={54} fill={MUST} />
        <path d="M360 380 L460 300 L540 360 L620 290 L690 350 L690 440 L360 440 Z" fill={TEAL2} />
        <path d="M360 140 L690 140 L690 440 L360 440 Z M525 140 L525 440 M360 290 L690 290" stroke={INK} strokeWidth={10} fill="none" />
      </g>
      <g transform={`rotate(${Math.sin(st(f) / 25) * 3} 800 0)`}>
        <path d="M800 0 L800 150" stroke={INK} strokeWidth={5} />
        <path d="M740 230 L800 140 L860 230 Z" fill={CORAL} />
        <path d="M770 240 L830 240 L800 270 Z" fill="#FFF3B0" opacity={0.9} />
      </g>
      <Star x={1330} y={200} r={130} n={12} w={7} balls />
      <circle cx={1330} cy={200} r={62} fill={CREAM} stroke={INK} strokeWidth={8} />
      <path d={`M1330 200 L${1330 + Math.sin(rad(ha)) * 34} ${200 - Math.cos(rad(ha)) * 34} M1330 200 L${1330 + Math.sin(rad(ma)) * 50} ${200 - Math.cos(rad(ma)) * 50}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <Star x={150} y={110} r={70} f={f} />
      <Star x={1060} y={560} r={40} c={CORAL} f={f + 30} />
      <Star x={980} y={120} r={30} w={4} f={f + 60} />
      <path d="M1590 300 Q 1590 230 1660 230 L1820 230 Q 1890 230 1890 300 L1890 860 L1590 860 Z" fill={CREAM} stroke={INK} strokeWidth={8} />
      <path d="M1590 470 L1890 470" stroke={INK} strokeWidth={6} />
      <rect x={1610} y={330} width={16} height={100} rx={8} fill={INK} /><rect x={1610} y={500} width={16} height={150} rx={8} fill={INK} />
      <circle cx={1820} cy={560} r={16} fill={CORAL} /><path d="M1740 600 l30 -40 l30 40 Z" fill={TEAL} />
      <rect x={0} y={820} width={1920} height={260} fill={MUST2} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${i * 150} 820 L${i * 150 - 80} 1080`} stroke={MUST} strokeWidth={6} />)}
      <path d="M260 930 C 300 860, 700 850, 900 900 C 1100 950, 1300 880, 1500 920 C 1650 950, 1560 1040, 1300 1030 C 1000 1020, 800 1060, 500 1040 C 260 1030, 220 980, 260 930 Z" fill={TEAL} />
      <g transform="translate(700,0)">
        <path d="M110 800 L210 800 L190 880 L130 880 Z" fill={CORAL} />
        <path d="M120 880 L110 930 M200 880 L210 930" stroke={INK} strokeWidth={6} />
        {[[-40, -170], [-10, -230], [20, -200], [50, -150], [-60, -110]].map(([dx, hh], i) => <path key={i} d={`M${160 + dx * 0.3} 800 L${160 + dx - 14 + Math.sin(st(f) / 20 + i) * 4} ${800 + hh} L${160 + dx + 10} 800 Z`} fill={TEAL2} />)}
      </g>
      <path d="M980 700 L940 880 M1180 712 L1200 880 M1420 700 L1460 880" stroke={INK} strokeWidth={8} />
      <path d="M940 690 C 1050 640, 1180 700, 1260 680 C 1360 650, 1480 650, 1500 690 C 1510 720, 1400 735, 1260 720 C 1140 712, 1030 740, 960 728 C 920 720, 915 702, 940 690 Z" fill={CREAM} stroke={INK} strokeWidth={7} />
      <rect x={1240} y={662} width={90} height={24} rx={6} fill={INK} transform="rotate(-4 1285 674)" />
      <rect x={1250} y={666} width={70} height={14} rx={3} fill={TEAL} transform="rotate(-4 1285 674)" />
      <path d="M1060 640 L1110 640 L1102 690 L1068 690 Z" fill={CORAL} /><path d="M1110 652 q 22 6 0 26" stroke={CORAL} strokeWidth={7} fill="none" />
      <path d="M1400 600 L1440 600 L1450 676 L1390 676 Z" fill={TEAL2} />
      <path d="M1410 600 L1380 520 M1420 600 L1424 500 M1430 600 L1470 530" stroke={INK} strokeWidth={4} />
      <circle cx={1380} cy={520} r={10} fill={CORAL} /><circle cx={1424} cy={500} r={10} fill={MUST} /><circle cx={1470} cy={530} r={10} fill={CREAM} />
    </g>
  );
};
