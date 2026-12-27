// Kit visual v03: personajes con volumen, fondos con profundidad, cámara y efectos.
import React from "react";
import { Easing, interpolate, spring } from "remotion";

export const FPS = 60;
export const W = 1920;
export const H = 1080;
export const FLOOR = 880;
export const FONT = '"Arial Rounded MT Bold", "Arial Black", "Segoe UI", sans-serif';
export const INK = "#2B2238";

// ---------- tiempo y movimiento ----------
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (f: number, a: number, b: number, v0: number, v1: number, e = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
export const pop = (f: number, start: number, damping = 12) =>
  f < start ? 0 : spring({ frame: f - start, fps: FPS, config: { damping, stiffness: 160, mass: 0.8 } });
export const fadeIn = (f: number, start: number, len = 14) => ease(f, start, start + len, 0, 1);

// ---------- paletas ----------
export type Look = { skin: string; hair: string; shirt: string; pants: string; style: "short" | "long" | "curly" | "bun" | "bald" | "spiky" | "bob" | "hood" };
export const LOOKS: Record<string, Look> = {
  tu: { skin: "#F5C6A0", hair: "#3A2418", shirt: "#FF7A59", pants: "#34406B", style: "short" },
  cajero: { skin: "#D99A6C", hair: "#1E1410", shirt: "#3FA796", pants: "#2E3545", style: "curly" },
  senor: { skin: "#F2C29B", hair: "#B9B9B9", shirt: "#8C6BC8", pants: "#4A3F35", style: "bald" },
  nina: { skin: "#FFD3B0", hair: "#E0973A", shirt: "#FF6FA8", pants: "#4C6FD8", style: "bun" },
  cajera: { skin: "#E8B48D", hair: "#5A2E1E", shirt: "#4C8DFF", pants: "#2E3545", style: "bob" },
  rico: { skin: "#F0C49E", hair: "#F2C94C", shirt: "#FFC233", pants: "#3B3355", style: "spiky" },
  timido: { skin: "#F7D2B5", hair: "#4B3A6B", shirt: "#7FA7C9", pants: "#45506B", style: "long" },
  casero: { skin: "#C98C63", hair: "#2A1D17", shirt: "#B5533C", pants: "#3D3428", style: "short" },
  mama: { skin: "#F3BE98", hair: "#6B3A2A", shirt: "#E8667A", pants: "#5B4A7A", style: "long" },
  amigo: { skin: "#B97A55", hair: "#1A1210", shirt: "#56B870", pants: "#33405F", style: "spiky" },
  senora: { skin: "#F1C7A6", hair: "#D9D9E3", shirt: "#C26DC9", pants: "#4D4466", style: "curly" },
  letrero: { skin: "#E6AE85", hair: "#7A4B2A", shirt: "#FFB347", pants: "#3A5A8C", style: "short" },
  ladron: { skin: "#E3B08A", hair: "#5B4B8A", shirt: "#3A3550", pants: "#26222F", style: "hood" },
  vecino: { skin: "#C98C63", hair: "#2A1D17", shirt: "#E2B13C", pants: "#3D3428", style: "curly" },
};

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  const r = c((n >> 16) & 255), g = c((n >> 8) & 255), b = c(n & 255);
  return `rgb(${r},${g},${b})`;
};

// ---------- personaje ----------
export type Expr = "smile" | "happy" | "talk" | "shock" | "sad" | "cry" | "shy" | "love" | "neutral" | "worried";
export type Pose = "idle" | "open" | "hugR" | "hugL" | "wave" | "shy" | "hold" | "cry" | "point" | "sign" | "zombie";
type Arm = [number, number]; // ángulos (grados) brazo/antebrazo, 0 = hacia abajo, + = hacia la derecha
const POSES: Record<Pose, { l: Arm; r: Arm }> = {
  idle: { l: [-8, -4], r: [8, 4] },
  open: { l: [-118, -140], r: [118, 140] },
  hugR: { l: [70, 105], r: [80, 110] },
  hugL: { l: [-80, -110], r: [-70, -105] },
  wave: { l: [-8, -4], r: [140, 175] },
  shy: { l: [18, 70], r: [-18, -70] },
  hold: { l: [-8, -4], r: [30, 95] },
  cry: { l: [-25, -165], r: [25, 165] },
  point: { l: [-8, -4], r: [95, 92] },
  sign: { l: [-150, -178], r: [150, 178] },
  zombie: { l: [-100, -55], r: [100, 55] },
};

let uid = 0;
export const Person: React.FC<{
  x: number;
  ground?: number;
  h: number;
  look: Look;
  f: number;
  expr?: Expr;
  pose?: Pose;
  flip?: boolean;
  seed?: number;
  lean?: number;
  hop?: number;
  pose2?: Pose;
  poseT?: number; // 0..1 mezcla entre pose y pose2
  shadow?: boolean;
  z?: number;
  walk?: number; // velocidad del ciclo de paso (0 = quieto, 0.18 caminar, 0.4 correr)
  tired?: number; // 0..1 ojeras, párpados caídos y ojos rojos
  children?: React.ReactNode; // objeto en la mano derecha
}> = ({ x, ground = FLOOR, h, look, f, expr = "smile", pose = "idle", flip, seed = 0, lean = 0, hop: hop0 = 0, pose2, poseT = 0, shadow = true, walk = 0, tired = 0, children }) => {
  const ph = f * walk + seed;
  const sw = walk ? Math.sin(ph) * Math.min(34, 60 * walk + 14) : 0; // ángulo de pierna
  const hop = hop0 + (walk ? Math.abs(Math.cos(ph)) * h * (0.015 + walk * 0.05) : 0);
  const id = React.useMemo(() => `p${uid++}`, []);
  const breathe = 1 + Math.sin((f + seed * 37) / 28) * 0.012;
  const blinkT = (f + seed * 53) % 230;
  const blink = blinkT < 7 ? Math.abs(blinkT - 3.5) / 3.5 : 1;
  const P = POSES[pose];
  const Q = pose2 ? POSES[pose2] : P;
  const mix = (a: Arm, b: Arm): Arm => [a[0] + (b[0] - a[0]) * poseT, a[1] + (b[1] - a[1]) * poseT];
  const armL0 = mix(P.l, Q.l), armR0 = mix(P.r, Q.r);
  // al caminar los brazos se balancean al revés que las piernas (solo si la pose no los usa)
  const swingArms = walk && (pose === "idle" || pose === "open");
  const armL: Arm = swingArms ? [armL0[0] + sw * 0.8, armL0[1] + sw * 0.5 - 10] : armL0;
  const armR: Arm = swingArms ? [armR0[0] - sw * 0.8, armR0[1] - sw * 0.5 + 10] : armR0;
  const sk = look.skin, sh = look.shirt;
  const w = h * 0.5;

  const arm = (sx: number, sy: number, [a1, a2]: Arm, back: boolean, hand = false) => {
    const r = Math.PI / 180;
    const ex = sx + Math.sin(a1 * r) * 50, ey = sy + Math.cos(a1 * r) * 50;
    const hx = ex + Math.sin(a2 * r) * 46, hy = ey + Math.cos(a2 * r) * 46;
    const d = `M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`;
    return (
      <g opacity={back ? 0.96 : 1}>
        <path d={d} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={`url(#${id}sh)`} strokeWidth={23} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hx} cy={hy} r={14} fill={sk} stroke={INK} strokeWidth={3.5} />
        {children && hand ? <g transform={`translate(${hx} ${hy})`}>{children}</g> : null}
      </g>
    );
  };

  const eyeY = 102;
  const eyes = () => {
    if (expr === "happy" || expr === "love")
      return (
        <g stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d="M66 104 Q78 90 90 104" />
          <path d="M110 104 Q122 90 134 104" />
        </g>
      );
    if (expr === "cry")
      return (
        <g>
          <g stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round">
            <path d="M66 100 Q78 110 90 100" />
            <path d="M110 100 Q122 110 134 100" />
          </g>
          <path d={`M74 110 q-6 ${18 + ((f / 3) % 14)} 0 ${26 + ((f / 3) % 14)} q6 -8 0 -26z`} fill="#7FD0FF" />
          <path d={`M126 110 q-6 ${18 + ((f / 3 + 6) % 14)} 0 ${26 + ((f / 3 + 6) % 14)} q6 -8 0 -26z`} fill="#7FD0FF" />
        </g>
      );
    const big = expr === "shock" ? 1.25 : 1;
    const look2 = expr === "shy" ? 6 : 0;
    return (
      <g>
        {[78, 122].map((cx) => (
          <g key={cx} transform={`translate(${cx} ${eyeY}) scale(${big} ${big * blink})`}>
            <ellipse cx={0} cy={0} rx={13} ry={16} fill="#fff" stroke={INK} strokeWidth={3} />
            {tired > 0.3 ? <path d="M-11 -4 L-5 -1 M-11 6 L-6 3 M11 -5 L5 -1 M10 7 L5 3" stroke="#E0475B" strokeWidth={1.6} opacity={tired} /> : null}
            <circle cx={look2} cy={3 + (expr === "shy" ? 4 : 0)} r={expr === "shock" && tired > 0.5 ? 5 : 8.5} fill="#3B2A55" />
            <circle cx={look2 + 3} cy={-1 + (expr === "shy" ? 4 : 0)} r={3.4} fill="#fff" />
            {/* párpado caído por cansancio */}
            {tired > 0.05 && expr !== "shock" ? <path d={`M-15 -18 L15 -18 L15 ${-16 + tired * 15} Q0 ${-12 + tired * 17} -15 ${-16 + tired * 15}Z`} fill={shade(sk, -0.04)} stroke={INK} strokeWidth={3} /> : null}
          </g>
        ))}
        {/* ojeras */}
        {tired > 0.05 ? (
          <g fill="none" strokeLinecap="round" opacity={Math.min(1, tired * 1.3)}>
            <path d="M64 122 Q78 132 92 122 M108 122 Q122 132 136 122" stroke="#7B4E8E" strokeWidth={5} />
            <path d="M68 129 Q78 136 88 129 M112 129 Q122 136 132 129" stroke="#9A6AA8" strokeWidth={3} opacity={tired} />
          </g>
        ) : null}
      </g>
    );
  };
  const brows = () => {
    const p: Record<string, [string, string]> = {
      worried: ["M64 80 L90 86", "M110 86 L136 80"],
      sad: ["M64 82 L90 86", "M110 86 L136 82"],
      shock: ["M64 74 Q77 66 90 74", "M110 74 Q123 66 136 74"],
      shy: ["M66 86 L90 78", "M110 78 L134 86"],
    };
    const b = p[expr] ?? ["M66 80 Q78 74 90 80", "M110 80 Q122 74 134 80"];
    return (
      <g stroke={look.hair === "#D9D9E3" ? "#8C8C99" : INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85}>
        <path d={b[0]} />
        <path d={b[1]} />
      </g>
    );
  };
  const mouth = () => {
    switch (expr) {
      case "happy":
      case "love":
        return <path d="M82 128 Q100 150 118 128 Z" fill="#7A2E3B" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
      case "talk":
        return <ellipse cx={100} cy={134} rx={10} ry={5 + Math.abs(Math.sin(f / 4)) * 6} fill="#7A2E3B" stroke={INK} strokeWidth={3.5} />;
      case "shock":
        return <ellipse cx={100} cy={138} rx={11} ry={14} fill="#7A2E3B" stroke={INK} strokeWidth={4} />;
      case "sad":
      case "cry":
        return <path d="M86 140 Q100 128 114 140" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "worried":
        return <path d="M86 136 Q93 131 100 136 Q107 141 114 136" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "shy":
        return <path d="M92 136 Q100 140 108 136" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      case "neutral":
        return <path d="M88 134 L112 134" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
      default:
        return <path d="M84 128 Q100 144 116 128" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
    }
  };
  const hairBack = () => {
    if (look.style === "long") return <path d="M40 100 Q34 30 100 26 Q166 30 160 100 L168 220 Q140 232 136 200 L132 120 L68 120 L64 200 Q60 232 32 220Z" fill={`url(#${id}hr)`} stroke={INK} strokeWidth={4} />;
    if (look.style === "hood") return <path d="M24 130 Q16 8 100 6 Q184 8 176 130 L168 214 Q100 226 32 214Z" fill={`url(#${id}hr)`} stroke={INK} strokeWidth={4.5} />;
    if (look.style === "bob") return <path d="M38 110 Q34 30 100 26 Q166 30 162 110 L166 160 Q140 172 130 150 L70 150 Q60 172 34 160Z" fill={`url(#${id}hr)`} stroke={INK} strokeWidth={4} />;
    return null;
  };
  const hairFront = () => {
    switch (look.style) {
      case "hood":
        return (
          <g fill={`url(#${id}hr)`} stroke={INK} strokeWidth={4.5} strokeLinejoin="round">
            <path d="M20 176 Q12 10 100 -8 Q188 10 180 176 L150 182 Q160 70 100 58 Q40 70 50 182Z" />
            <path d="M100 -8 Q112 -30 132 -26 Q118 -12 120 0Z" />
          </g>
        );
      case "bald":
        return <path d="M42 96 Q40 70 52 64 M158 96 Q160 70 148 64" stroke={look.hair} strokeWidth={12} fill="none" strokeLinecap="round" />;
      case "spiky":
        return <path d="M38 92 L44 40 L62 58 L70 18 L90 46 L104 10 L116 44 L136 20 L142 56 L160 40 L162 92 Q130 66 100 70 Q68 66 38 92Z" fill={`url(#${id}hr)`} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
      case "curly":
        return (
          <g fill={`url(#${id}hr)`} stroke={INK} strokeWidth={4}>
            {[[52, 66], [72, 46], [100, 38], [128, 46], [148, 66], [40, 92], [160, 92]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={24} />
            ))}
          </g>
        );
      case "bun":
        return (
          <g fill={`url(#${id}hr)`} stroke={INK} strokeWidth={4}>
            <circle cx={100} cy={20} r={24} />
            <path d="M38 96 Q38 30 100 30 Q162 30 162 96 Q132 62 100 66 Q68 62 38 96Z" />
          </g>
        );
      case "long":
      case "bob":
        return <path d="M38 98 Q38 28 100 28 Q162 28 162 98 Q150 64 118 60 Q100 74 70 64 Q46 70 38 98Z" fill={`url(#${id}hr)`} stroke={INK} strokeWidth={4} />;
      default:
        return <path d="M38 96 Q36 28 100 28 Q164 28 162 96 Q150 60 120 58 Q104 70 84 60 Q52 60 38 96Z" fill={`url(#${id}hr)`} stroke={INK} strokeWidth={4} />;
    }
  };

  const hugLike = pose === "hugR" || pose === "hugL";
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: ground - h - hop,
        width: w,
        height: h,
        transformOrigin: "50% 100%",
        transform: `${flip ? "scaleX(-1) " : ""}rotate(${lean}deg) scaleY(${breathe})`,
      }}
    >
      {shadow ? (
        <div style={{ position: "absolute", left: "8%", width: "84%", bottom: -h * 0.03 - hop, height: h * 0.06, borderRadius: "50%", background: "rgba(30,20,50,0.22)", filter: "blur(4px)", transform: `scale(${Math.max(0.4, 1 - hop / 400)})` }} />
      ) : null}
      <svg viewBox="0 0 200 400" width="100%" height="100%" overflow="visible">
        <defs>
          <linearGradient id={`${id}sh`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={shade(sh, 0.08)} />
            <stop offset="1" stopColor={shade(sh, -0.12)} />
          </linearGradient>
          <linearGradient id={`${id}pn`} x1="0" x2="1">
            <stop offset="0" stopColor={shade(look.pants, 0.06)} />
            <stop offset="1" stopColor={shade(look.pants, -0.1)} />
          </linearGradient>
          <radialGradient id={`${id}sk`} cx="0.4" cy="0.35" r="0.75">
            <stop offset="0" stopColor={shade(sk, 0.07)} />
            <stop offset="1" stopColor={shade(sk, -0.08)} />
          </radialGradient>
          <linearGradient id={`${id}hr`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={shade(look.hair, 0.12)} />
            <stop offset="1" stopColor={shade(look.hair, -0.08)} />
          </linearGradient>
        </defs>
        {/* brazo de atrás */}
        {hugLike ? arm(62, 208, armL, true) : null}
        {hairBack()}
        {/* piernas */}
        {[[81, -sw], [119, sw]].map(([hx, a], i) => (
          <g key={i} transform={`rotate(${a} ${hx} 304)`}>
            <rect x={hx - 15} y={300} width={30} height={84} rx={14} fill={`url(#${id}pn)`} stroke={INK} strokeWidth={4} />
            <ellipse cx={hx - 3 + (i ? 4 : 0)} cy={388} rx={22} ry={11} fill="#3A3248" stroke={INK} strokeWidth={3} />
          </g>
        ))}
        {/* torso */}
        <path d="M54 214 Q54 186 82 182 L118 182 Q146 186 146 214 L150 300 Q150 318 132 318 L68 318 Q50 318 50 300Z" fill={`url(#${id}sh)`} stroke={INK} strokeWidth={4.5} />
        <path d="M84 184 Q100 200 116 184" fill="none" stroke={shade(sh, -0.25)} strokeWidth={4} />
        <path d="M62 300 Q100 312 138 300" fill="none" stroke={shade(sh, -0.18)} strokeWidth={5} opacity={0.6} />
        {/* cuello */}
        <rect x={88} y={164} width={24} height={24} rx={8} fill={shade(sk, -0.1)} />
        {/* cabeza */}
        <ellipse cx={36} cy={112} rx={12} ry={16} fill={sk} stroke={INK} strokeWidth={3.5} />
        <ellipse cx={164} cy={112} rx={12} ry={16} fill={sk} stroke={INK} strokeWidth={3.5} />
        <ellipse cx={100} cy={104} rx={64} ry={66} fill={`url(#${id}sk)`} stroke={INK} strokeWidth={4.5} />
        <ellipse cx={66} cy={126} rx={13} ry={8} fill="#FF7E86" opacity={expr === "shy" || expr === "love" ? 0.75 : 0.35} />
        <ellipse cx={134} cy={126} rx={13} ry={8} fill="#FF7E86" opacity={expr === "shy" || expr === "love" ? 0.75 : 0.35} />
        {hairFront()}
        {brows()}
        {eyes()}
        {mouth()}
        {expr === "worried" || expr === "shock" ? <path d="M156 64 q8 14 0 20 q-8 -6 0 -20z" fill="#8FD8FF" stroke={INK} strokeWidth={2} /> : null}
        {/* brazos */}
        {hugLike ? null : arm(62, 208, armL, false)}
        {arm(138, 208, armR, false, true)}
      </svg>
    </div>
  );
};

// ---------- fondos ----------
export const SkyBG: React.FC<{ top: string; bottom: string; children?: React.ReactNode }> = ({ top, bottom, children }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${top}, ${bottom})`, overflow: "hidden" }}>{children}</div>
);

export const Sun: React.FC<{ x: number; y: number; r?: number; color?: string }> = ({ x, y, r = 110, color = "#FFE08A" }) => (
  <div style={{ position: "absolute", left: x - r * 3, top: y - r * 3, width: r * 6, height: r * 6, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0 ${100 / 6}%, ${color}55 ${100 / 5}%, transparent 60%)` }} />
);

export const Cloud: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 0.95 }) => (
  <svg style={{ position: "absolute", left: x, top: y, width: 320 * s, height: 140 * s, opacity: o }} viewBox="0 0 320 140">
    <g fill="#fff">
      <ellipse cx={90} cy={90} rx={70} ry={44} />
      <ellipse cx={170} cy={70} rx={80} ry={60} />
      <ellipse cx={240} cy={96} rx={64} ry={40} />
      <rect x={40} y={90} width={250} height={44} rx={22} />
    </g>
    <ellipse cx={170} cy={128} rx={130} ry={10} fill="#C9D9F0" opacity={0.6} />
  </svg>
);

/** Silueta de ciudad lejana (capa de fondo) */
export const Skyline: React.FC<{ y: number; color: string; seed?: number; scale?: number; windows?: string }> = ({ y, color, seed = 1, scale = 1, windows }) => {
  const b: React.ReactNode[] = [];
  let x = -40;
  let i = 0;
  while (x < W + 60) {
    const bw = (90 + ((seed * 37 + i * 53) % 90)) * scale;
    const bh = (160 + ((seed * 71 + i * 97) % 260)) * scale;
    b.push(
      <div key={i} style={{ position: "absolute", left: x, top: y - bh, width: bw, height: bh + 400, background: color, borderRadius: "6px 6px 0 0" }}>
        {windows
          ? Array.from({ length: Math.floor(bh / 46) }).map((_, r) =>
              Array.from({ length: Math.floor(bw / 34) }).map((__, c) =>
                (r * 7 + c * 3 + i) % 4 === 0 ? null : (
                  <div key={`${r}-${c}`} style={{ position: "absolute", left: 12 + c * 34, top: 18 + r * 46, width: 16, height: 22, borderRadius: 3, background: windows, opacity: (r + c + i) % 3 === 0 ? 0.35 : 0.8 }} />
                ),
              ),
            )
          : null}
      </div>,
    );
    x += bw + 8 * scale;
    i++;
  }
  return <>{b}</>;
};

export const Ground: React.FC<{ y?: number; top: string; bottom: string }> = ({ y = FLOOR, top, bottom }) => (
  <div style={{ position: "absolute", left: -200, right: -200, top: y, bottom: -400, background: `linear-gradient(180deg, ${top}, ${bottom})` }} />
);

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.35 }) => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(20,10,40,${strength}) 100%)` }} />
);

/** Partículas que flotan (polvo de luz) */
export const Sparkles: React.FC<{ f: number; n?: number; color?: string; seed?: number }> = ({ f, n = 24, color = "#FFFFFF", seed = 3 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const sx = (i * 397 + seed * 131) % W;
      const sy = (i * 223 + seed * 71) % 900;
      const y = (sy - f * (0.25 + (i % 5) * 0.08) + 2000) % 1000;
      const x = sx + Math.sin((f + i * 40) / 60) * 20;
      const s = 3 + (i % 4) * 2;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: color, opacity: 0.25 + 0.35 * Math.abs(Math.sin((f + i * 30) / 50)) }} />;
    })}
  </>
);

/** Cámara: acerca/aleja y desplaza con suavidad */
export const Cam: React.FC<{ f: number; a: number; b: number; z0?: number; z1?: number; x0?: number; x1?: number; y0?: number; y1?: number; ox?: number; oy?: number; children: React.ReactNode }> = ({
  f, a, b, z0 = 1, z1 = 1.06, x0 = 0, x1 = 0, y0 = 0, y1 = 0, ox = W / 2, oy = H / 2, children,
}) => {
  const e = Easing.inOut(Easing.sin);
  const z = ease(f, a, b, z0, z1, e);
  const tx = ease(f, a, b, x0, x1, e);
  const ty = ease(f, a, b, y0, y1, e);
  return <div style={{ position: "absolute", inset: 0, transformOrigin: `${ox}px ${oy}px`, transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>{children}</div>;
};

// ---------- textos y etiquetas ----------
export const Title: React.FC<{ f: number; start: number; text: string; x?: number; y?: number; size?: number; color?: string; bg?: string; rot?: number }> = ({
  f, start, text, x = W / 2, y = 200, size = 110, color = "#fff", bg, rot = -2,
}) => {
  if (f < start) return null;
  const s = pop(f, start, 11);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`,
        fontFamily: FONT, fontSize: size, color, whiteSpace: "pre", textAlign: "center", lineHeight: 1.05,
        WebkitTextStroke: bg ? undefined : `${size / 9}px ${INK}`, paintOrder: "stroke fill",
        textShadow: bg ? undefined : `0 ${size / 12}px 0 rgba(43,34,56,0.35)`,
        background: bg, padding: bg ? `${size * 0.18}px ${size * 0.45}px` : undefined, borderRadius: bg ? size * 0.3 : undefined,
        boxShadow: bg ? `0 ${size / 10}px 0 rgba(43,34,56,0.25)` : undefined, border: bg ? `${size / 16}px solid ${INK}` : undefined,
      }}
    >
      {text}
    </div>
  );
};

export const Chip: React.FC<{ text: string; color?: string; f: number; start?: number }> = ({ text, color = INK, f, start = 0 }) => (
  <div
    style={{
      position: "absolute", top: 40, left: 48, background: color, color: "#fff", fontFamily: FONT, fontSize: 46,
      padding: "10px 32px", borderRadius: 999, boxShadow: "0 8px 0 rgba(43,34,56,0.25)",
      transform: `translateX(${(1 - pop(f, start, 14)) * -400}px)`,
    }}
  >
    {text}
  </div>
);

export const Speech: React.FC<{ f: number; start: number; end?: number; x: number; y: number; text: string; size?: number; tail?: "left" | "right" | "down"; color?: string }> = ({
  f, start, end, x, y, text, size = 54, tail = "down", color = "#fff",
}) => {
  if (f < start || (end !== undefined && f > end)) return null;
  const s = pop(f, start, 11) * (end !== undefined ? ease(f, end - 8, end, 1, 0) : 1);
  const tx = tail === "left" ? "0%" : tail === "right" ? "-100%" : "-50%";
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(${tx}, -100%) scale(${s})`,
        transformOrigin: tail === "left" ? "0% 100%" : tail === "right" ? "100% 100%" : "50% 100%",
        background: color, border: `5px solid ${INK}`, borderRadius: 40, padding: "16px 34px", fontFamily: FONT,
        fontSize: size, color: INK, whiteSpace: "nowrap", boxShadow: "0 10px 0 rgba(43,34,56,0.2)",
      }}
    >
      {text}
      <div style={{ position: "absolute", bottom: -20, left: tail === "left" ? 34 : tail === "right" ? undefined : "50%", right: tail === "right" ? 34 : undefined, width: 34, height: 34, background: color, borderRight: `5px solid ${INK}`, borderBottom: `5px solid ${INK}`, transform: tail === "down" ? "translateX(-50%) rotate(45deg)" : "rotate(45deg)" }} />
    </div>
  );
};

/** Corazón con brillo */
export const Heart: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#FF5C8A" }) => (
  <svg style={{ position: "absolute", left: x - 40 * s, top: y - 40 * s, width: 80 * s, height: 80 * s, overflow: "visible" }} viewBox="0 0 80 80">
    <path d="M40 70 C10 50 4 30 16 18 C26 8 38 12 40 24 C42 12 54 8 64 18 C76 30 70 50 40 70Z" fill={color} stroke={INK} strokeWidth={4} />
    <ellipse cx={26} cy={26} rx={7} ry={4} fill="#fff" opacity={0.7} transform="rotate(-30 26 26)" />
  </svg>
);

/** Ficha de "abrazo" (la nueva moneda) */
export const HugCoin: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <div style={{ position: "absolute", left: x - 50 * s, top: y - 50 * s, width: 100 * s, height: 100 * s, transform: `rotate(${rot}deg)` }}>
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <circle cx={50} cy={50} r={46} fill="#FFC93C" stroke={INK} strokeWidth={5} />
      <circle cx={50} cy={50} r={36} fill="#FFDA6B" stroke="#E0A520" strokeWidth={3} />
      <path d="M50 70 C30 58 26 46 33 39 C39 33 47 36 50 43 C53 36 61 33 67 39 C74 46 70 58 50 70Z" fill="#FF5C8A" stroke={INK} strokeWidth={3} />
    </svg>
  </div>
);

/** Etiqueta de precio colgante */
export const PriceTag: React.FC<{ f: number; start: number; x: number; y: number; text: string; size?: number; color?: string }> = ({ f, start, x, y, text, size = 64, color = "#FFF6D8" }) => {
  if (f < start) return null;
  const sw = Math.sin((f - start) / 14) * 6 * Math.exp(-(f - start) / 90);
  return (
    <div style={{ position: "absolute", left: x, top: y, transformOrigin: "50% -60px", transform: `translate(-50%,0) rotate(${sw}deg) scale(${pop(f, start, 10)})` }}>
      <div style={{ position: "absolute", left: "50%", top: -60, width: 4, height: 62, background: INK }} />
      <div style={{ background: color, border: `5px solid ${INK}`, borderRadius: 18, padding: "10px 30px", fontFamily: FONT, fontSize: size, color: INK, whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(43,34,56,0.25)" }}>{text}</div>
    </div>
  );
};

/** Taza de café con vapor */
export const Coffee: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <div style={{ position: "absolute", left: x - 60 * s, top: y - 150 * s, width: 120 * s, height: 150 * s }}>
    <svg viewBox="0 0 120 150" width="100%" height="100%" overflow="visible">
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${38 + i * 18} 44 q-10 -14 0 -26 q10 -12 0 -24`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.35 + 0.3 * Math.sin((f + i * 20) / 20)} transform={`translate(0 ${-((f / 2 + i * 8) % 10)})`} />
      ))}
      <path d="M96 70 Q122 70 118 96 Q114 118 92 116" stroke={INK} strokeWidth={9} fill="none" />
      <path d="M10 56 L102 56 L94 140 Q92 148 84 148 L28 148 Q20 148 18 140Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />
      <path d="M14 70 L98 70 L96 84 L16 84Z" fill="#C98B5A" opacity={0.8} />
      <ellipse cx={56} cy={58} rx={44} ry={7} fill="#6B3E1E" />
    </svg>
  </div>
);
