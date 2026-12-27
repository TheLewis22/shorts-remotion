// Short 09 (vertical): ¿Y si despertaras dentro de un juego de terror?
// Escenarios en 3D real: cada pared/suelo/escalón es un polígono proyectado con perspectiva (cámara con posición, giro e inclinación).
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FONT, FPS, INK, LOOKS, Person, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Cam, FLOOR, Poly, proj, quad, V3, World } from "../shorts/engine3d";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const { L, at } = timing(LINES);
const YOU = LOOKS.tu;
const RED = "#FF3B3B", YEL = "#FFD23F";

/** Pasillo de casa embrujada: papel pintado, zócalo de madera, suelo de tablas, techo, cuadros, puertas y lámparas. */
const corridor = (z0: number, z1: number, W = 230, CEIL = -250, opts: { redDoorZ?: number; endWall?: number } = {}): Poly[] => {
  const P: Poly[] = [];
  const st = 90;
  for (let z = z0, i = 0; z < z1; z += st, i++) {
    const e = Math.min(z1, z + st);
    const paper = i % 2 ? "#6B4F7A" : "#62476F";
    for (const s of [-1, 1]) {
      P.push(quad([s * W, CEIL, z], [s * W, 70, z], [s * W, 70, e], [s * W, CEIL, e], paper));
      P.push(quad([s * W, 70, z], [s * W, FLOOR, z], [s * W, FLOOR, e], [s * W, 70, e], i % 2 ? "#5A3424" : "#52301F", "#2A160E"));
    }
    // tablas del suelo: franjas longitudinales con un tono distinto cada una
    for (let x = -W, k = 0; x < W; x += 2 * W / 6, k++) P.push(quad([x, FLOOR, z], [x + 2 * W / 6, FLOOR, z], [x + 2 * W / 6, FLOOR, e], [x, FLOOR, e], (k + i) % 3 === 0 ? "#6E4A30" : k % 2 ? "#64422B" : "#5C3C26", "#3A2618"));
    P.push(quad([-W, CEIL, z], [W, CEIL, z], [W, CEIL, e], [-W, CEIL, e], i % 2 ? "#2E2436" : "#2A2132"));
  }
  // cuadros torcidos y puertas laterales
  for (let z = z0 + 300, k = 0; z < z1 - 200; z += 520, k++) {
    const s = k % 2 ? 1 : -1, x = s * (W - 2);
    if (k % 3 === 2) {
      P.push(quad([x, -110, z], [x, FLOOR, z], [x, FLOOR, z + 130], [x, -110, z + 130], "#3A2218", "#1A0E08"));
      P.push(quad([x - s, -95, z + 12], [x - s, FLOOR - 4, z + 12], [x - s, FLOOR - 4, z + 118], [x - s, -95, z + 118], "#4A2C1E", "#1A0E08"));
    } else {
      const tilt = (rnd(k) - 0.5) * 30;
      P.push(quad([x, -120 + tilt * 0.3, z], [x, -20, z], [x, -20 - tilt * 0.2, z + 110], [x, -120, z + 110], "#8A6A2A", "#2A1E08"));
      P.push(quad([x - s, -108, z + 12], [x - s, -32, z + 12], [x - s, -32, z + 98], [x - s, -108, z + 98], k % 2 ? "#2A3A4A" : "#3A2A3A"));
    }
  }
  if (opts.redDoorZ !== undefined) {
    const z = opts.redDoorZ;
    P.push(quad([-W, CEIL, z], [W, CEIL, z], [W, FLOOR, z], [-W, FLOOR, z], "#4E3A5C"));
    P.push(quad([-85, -150, z - 1], [85, -150, z - 1], [85, FLOOR, z - 1], [-85, FLOOR, z - 1], "#B8242A", "#3A0808"));
  }
  return P;
};

/** Lámparas del techo con parpadeo: halo + bombilla. */
const Lamps: React.FC<{ c: Cam; f: number; zs: number[]; CEIL?: number; dead?: boolean }> = ({ c, f, zs, CEIL = -250, dead }) => (
  <svg width={VW} height={VH} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
    <defs>
      <radialGradient id="lampg"><stop offset="0" stopColor="#FFE6A8" stopOpacity={0.55} /><stop offset="1" stopColor="#FFB060" stopOpacity={0} /></radialGradient>
    </defs>
    {zs.map((z, i) => {
      const p = proj(c, [0, CEIL + 30, z]);
      if (!p) return null;
      const fl = dead ? 0.15 : rnd(i * 7 + Math.floor(f / 5)) > 0.85 ? 0.25 : 1;
      return (
        <g key={i} opacity={fl * Math.min(1, Math.exp(-p.d / 1400) * 1.4)}>
          <circle cx={p.sx} cy={p.sy} r={260 * p.s} fill="url(#lampg)" />
          <circle cx={p.sx} cy={p.sy} r={14 * p.s} fill="#FFF3D0" />
        </g>
      );
    })}
  </svg>
);

/** Ojos amarillos en la oscuridad, con parpadeo. */
const Eyes: React.FC<{ c: Cam; f: number; p: V3; o?: number; size?: number }> = ({ c, f, p, o = 1, size = 1 }) => {
  const q = proj(c, p);
  if (!q || o <= 0) return null;
  const bl = (f % 150) < 6 ? 0.15 : 1;
  return (
    <div style={{ position: "absolute", left: q.sx, top: q.sy, transform: `translate(-50%,-50%) scale(${q.s * size})`, opacity: o, width: 160, height: 60 }}>
      {[0, 1].map((k) => (
        <div key={k} style={{ position: "absolute", left: k * 96, top: 0, width: 64, height: 64 * bl, marginTop: 32 - 32 * bl, borderRadius: "50%", background: "radial-gradient(circle at 50% 50%, #fff 0 18%, #FFE14A 28%, #E8A800 60%, #E8A80000 72%)", boxShadow: "0 0 40px 12px #FFC80055" }}>
          <div style={{ position: "absolute", left: 26, top: 14, width: 12, height: 36 * bl, background: "#1A0A00", borderRadius: 6 }} />
        </div>
      ))}
    </div>
  );
};

/** El monstruo: alto, flaco, ojos enormes. mood "sad" para el final. */
const Monster: React.FC<{ x: number; ground: number; h: number; f: number; mood?: "scary" | "sad"; run?: number; lean?: number }> = ({ x, ground, h, f, mood = "scary", run = 0, lean = 0 }) => {
  const ph = f * run;
  const sw = run ? Math.sin(ph) * 30 : Math.sin(f / 40) * 4;
  const bob = run ? Math.abs(Math.cos(ph)) * 0.04 * h : Math.sin(f / 30) * 0.008 * h;
  const sad = mood === "sad";
  const bl = (f % 170) < 6 ? 0.1 : 1;
  return (
    <div style={{ position: "absolute", left: x - h * 0.3, top: ground - h - bob, width: h * 0.6, height: h, transformOrigin: "50% 100%", transform: `rotate(${lean}deg)` }}>
      <div style={{ position: "absolute", left: "10%", width: "80%", bottom: -h * 0.02 + bob, height: h * 0.05, borderRadius: "50%", background: "rgba(0,0,0,0.45)", filter: "blur(5px)" }} />
      <svg viewBox="0 0 240 400" width="100%" height="100%" overflow="visible">
        <defs>
          <radialGradient id="mbody" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#3A2F52" /><stop offset="1" stopColor="#120E1C" /></radialGradient>
        </defs>
        {/* piernas */}
        {[[96, -sw], [144, sw]].map(([hx, a], i) => (
          <g key={i} transform={`rotate(${a} ${hx} 300)`}>
            <path d={`M${hx - 10} 290 L${hx - 8} 392 L${hx + 14} 396 L${hx + 10} 290Z`} fill="#16101F" stroke="#05030A" strokeWidth={4} />
          </g>
        ))}
        {/* brazos largos */}
        <path d={`M70 150 Q${30 - sw} 250 ${40 - sw * 1.4} ${sad ? 360 : 330}`} stroke="#16101F" strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d={`M170 150 Q${210 + sw} 250 ${200 + sw * 1.4} ${sad ? 360 : 330}`} stroke="#16101F" strokeWidth={18} fill="none" strokeLinecap="round" />
        {[[40 - sw * 1.4, sad ? 360 : 330], [200 + sw * 1.4, sad ? 360 : 330]].map(([hx, hy], i) => (
          <g key={i} stroke="#16101F" strokeWidth={6} strokeLinecap="round">
            <line x1={hx} y1={hy} x2={hx - 10} y2={hy + 26} /><line x1={hx} y1={hy} x2={hx + 2} y2={hy + 30} /><line x1={hx} y1={hy} x2={hx + 12} y2={hy + 24} />
          </g>
        ))}
        {/* cuerpo */}
        <path d={`M120 20 Q200 30 190 140 Q186 230 170 300 L70 300 Q54 230 50 140 Q40 30 120 20Z`} fill="url(#mbody)" stroke="#05030A" strokeWidth={5} transform={sad ? "rotate(6 120 300)" : undefined} />
        {/* cuernitos */}
        <path d="M78 52 L66 12 L96 40Z M162 52 L174 12 L144 40Z" fill="#241A33" stroke="#05030A" strokeWidth={4} />
        {/* ojos */}
        {[90, 150].map((ex, i) => (
          <g key={i} transform={`translate(${ex} ${sad ? 104 : 98})`}>
            <ellipse rx={26} ry={26 * bl} fill="#FFE14A" stroke="#05030A" strokeWidth={4} />
            <ellipse cx={sad ? 0 : (i ? -4 : 4)} cy={sad ? 8 : 0} rx={7} ry={18 * bl} fill="#140800" />
            {sad ? <path d="M-26 -14 Q0 -30 26 -24" stroke="#05030A" strokeWidth={6} fill="none" transform={i ? "scale(-1,1)" : undefined} /> : <path d="M-28 -30 L26 -14" stroke="#05030A" strokeWidth={7} transform={i ? "scale(-1,1)" : undefined} />}
          </g>
        ))}
        {sad ? <path d="M96 176 Q120 160 144 176" stroke="#E8DCF8" strokeWidth={6} fill="none" strokeLinecap="round" /> : (
          <path d="M76 160 Q120 200 164 160 L156 168 L146 160 L136 172 L126 162 L116 174 L106 162 L96 172 L86 160Z" fill="#E8DCF8" stroke="#05030A" strokeWidth={4} strokeLinejoin="round" />
        )}
        {sad ? <path d={`M152 118 q6 ${10 + (f % 40) * 0.6} 0 ${16 + (f % 40) * 0.6}`} stroke="#8FD8FF" strokeWidth={6} fill="none" opacity={0.9} /> : null}
      </svg>
    </div>
  );
};

/** Persona colocada en el mundo 3D (sus pies en (x, FLOOR, z)). */
const Actor: React.FC<{ c: Cam; f: number; x: number; z: number; floor?: number; expr: React.ComponentProps<typeof Person>["expr"]; pose?: React.ComponentProps<typeof Person>["pose"]; walk?: number; lean?: number; dark?: number }> = ({ c, f, x, z, floor = FLOOR, expr, pose = "idle", walk = 0, lean = 0, dark = 0 }) => {
  const a = proj(c, [x, floor, z]), b = proj(c, [x, floor - 172, z]);
  if (!a || !b) return null;
  return (
    <div style={{ position: "absolute", inset: 0, filter: `brightness(${1 - dark})` }}>
      <Person x={a.sx} ground={a.sy} h={a.sy - b.sy} look={YOU} f={f} expr={expr} pose={pose} walk={walk} lean={lean} seed={1} />
    </div>
  );
};
const MonsterAt: React.FC<{ c: Cam; f: number; x: number; z: number; mood?: "scary" | "sad"; run?: number; lean?: number; floor?: number; hh?: number }> = ({ c, f, x, z, mood, run, lean, floor = FLOOR, hh = 250 }) => {
  const a = proj(c, [x, floor, z]), b = proj(c, [x, floor - hh, z]);
  if (!a || !b) return null;
  return <Monster x={a.sx} ground={a.sy} h={a.sy - b.sy} f={f} mood={mood} run={run} lean={lean} />;
};

/** Linterna: todo oscuro salvo un círculo de luz cálida. bat 0..1 controla tamaño y parpadeo. */
const Flashlight: React.FC<{ f: number; x: number; y: number; r: number; bat: number; seed?: number }> = ({ f, x, y, r, bat, seed = 0 }) => {
  const flick = bat < 0.5 && rnd(Math.floor(f / 3) + seed) > 0.55 + bat ? 0.45 : 1;
  const R = r * (0.6 + 0.4 * bat) * flick;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,230,170,0.16) 0, rgba(255,220,150,0.05) ${R * 0.45}px, rgba(3,2,8,0.55) ${R * 0.85}px, rgba(3,2,8,0.93) ${R * 1.25}px)` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,240,200,0.12) 0, transparent ${R * 0.3}px)`, mixBlendMode: "screen" }} />
    </>
  );
};

/** Interfaz de juego: batería y aviso. */
const Battery: React.FC<{ f: number; pct: number; start: number }> = ({ f, pct, start }) => {
  if (f < start) return null;
  const low = pct <= 3;
  const on = !low || Math.floor(f / 14) % 2 === 0;
  return (
    <div style={{ position: "absolute", right: 60, top: 470, transform: `scale(${pop(f, start, 12)})`, transformOrigin: "100% 50%", display: "flex", alignItems: "center", gap: 14, fontFamily: "Consolas, monospace", fontSize: 52, color: low ? RED : "#fff", opacity: on ? 1 : 0.35, textShadow: `0 0 16px ${low ? RED : "#fff"}` }}>
      <div style={{ width: 120, height: 54, border: `6px solid ${low ? RED : "#fff"}`, borderRadius: 10, position: "relative" }}>
        <div style={{ position: "absolute", left: 4, top: 4, bottom: 4, width: Math.max(4, 104 * pct / 100), background: low ? RED : "#7CFF8A", borderRadius: 3 }} />
        <div style={{ position: "absolute", right: -16, top: 12, width: 10, height: 18, background: low ? RED : "#fff", borderRadius: 3 }} />
      </div>
      {pct}%
    </div>
  );
};
const RuleText: React.FC<{ f: number; start: number; endF: number; text: string; y?: number }> = ({ f, start, endF, text, y = 1180 }) => {
  if (f < start || f > endF) return null;
  const g = rnd(Math.floor(f / 3)) > 0.8 ? (rnd(f) - 0.5) * 30 : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "Consolas, monospace", fontWeight: 900, fontSize: 70, color: RED, opacity: Math.min(ease(f, start, start + 8, 0, 1), ease(f, endF - 8, endF, 1, 0)), transform: `translateX(${g}px)`, textShadow: `${4 + Math.abs(g) / 3}px 0 #00E5FF, ${-4 - Math.abs(g) / 3}px 0 #FF00A8, 0 0 30px ${RED}`, letterSpacing: 4, whiteSpace: "pre-line", lineHeight: 1.15 }}>{text}</div>
  );
};

// ======================= ESCENAS =======================
const CORR = corridor(-400, 3400, 230, -250, { redDoorZ: -350 });
const LAMPZ = [200, 900, 1600, 2300, 3000];

const Hook: React.FC<S> = ({ f }) => {
  // vista en primera persona: despiertas, miras a los lados, avanzas un poco
  const c: Cam = { x: Math.sin(f / 70) * 10, y: Math.sin(f / 25) * 3, z: 300 + f * 0.8, yaw: Math.sin(f / 55) * 0.28 + ease(f, at("h1", 0.6), at("h1", 0.75), 0, -0.1), pitch: 0.04 + ease(f, 0, 70, 0.25, 0) };
  const bat = f < L("h2").from ? 1 : ease(f, L("h2").from, L("h2").from + 40, 1, 0.35);
  return (
    <AbsoluteFill style={{ background: "#020104", overflow: "hidden" }}>
      <World c={c} polys={CORR} fog={700} />
      <Lamps c={c} f={f} zs={LAMPZ} dead />
      <Eyes c={c} f={f} p={[40, -40, 2600]} o={ease(f, at("h1", 0.55), at("h1", 0.75), 0, 1) * ease(f, at("h1", 0.95), at("h1", 1), 1, 0)} size={2.4} />
      <Flashlight f={f} x={540 + Math.sin(f / 33) * 120} y={980 + Math.cos(f / 47) * 60} r={620} bat={bat} />
      <RuleText f={f} start={at("h1", 0.5)} endF={L("h2").from + 20} text={"REGLA Nº1:\nSI CORRES,\nTE OYE"} />
      <Battery f={f} pct={f < at("h2", 0.4) ? 100 : 3} start={L("h2").from} />
      {f >= at("h2", 0.4) && f < at("h2", 0.4) + 10 ? <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: ease(f, at("h2", 0.4), at("h2", 0.4) + 10, 0.35, 0) }} /> : null}
    </AbsoluteFill>
  );
};

const Pasillo: React.FC<S> = ({ f }) => {
  const a1 = L("a1").from, a2 = L("a2").from;
  // tú caminas hacia la cámara; la cámara retrocede delante de ti
  const charZ = 2200 - (f - a1) * 2.1;
  const turn = ease(f, at("a1", 0.62), at("a1", 0.68), 0, Math.PI) * ease(f, at("a1", 0.9), at("a1", 0.98), 1, 0);
  const push = ease(f, a2, a2 + 140, 0, 1);
  const c: Cam = { x: Math.sin(f / 60) * 18 + push * 10, y: -10 - push * 25, z: charZ - 520 + push * 300, yaw: turn + Math.sin(f / 90) * 0.04, pitch: 0.06 };
  const scared = f >= a2;
  const trembl = scared ? Math.sin(f * 1.7) * 2.5 : 0;
  const breath = scared ? ease(f, at("a2", 0.05), at("a2", 0.2), 0, 1) : 0;
  return (
    <AbsoluteFill style={{ background: "#020104", overflow: "hidden" }}>
      <World c={c} polys={CORR} fog={650} />
      <Lamps c={c} f={f} zs={LAMPZ} />
      <Eyes c={c} f={f} p={[60, -10, charZ + 520]} o={breath} size={1.3} />
      <Actor c={c} f={f} x={0} z={charZ} expr={scared ? "shock" : "worried"} pose={scared ? "shy" : "idle"} walk={scared ? 0 : 0.14} lean={trembl} />
      <Flashlight f={f} x={540} y={turn > 1 ? 900 : 1020} r={700} bat={0.35} seed={3} />
      {turn > 2.5 ? <Banner f={f} start={at("a1", 0.7)} endF={at("a1", 0.9)} text="🔒 PUERTA ROJA" y={1150} size={84} color={RED} /> : null}
      {scared ? <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: FONT, fontSize: 104, color: "#fff", opacity: 0.85 * breath * (0.6 + 0.4 * Math.sin(f / 9)), WebkitTextStroke: "10px #0A0812", paintOrder: "stroke fill", transform: `scale(${1 + 0.05 * Math.sin(f / 9)})` }}>NO CORRAS</div> : null}
      <Battery f={f} pct={3} start={0} />
    </AbsoluteFill>
  );
};

// sótano: escalera en 3D vista en primera persona
const STEPS = 12, RISE = 34, RUN = 52;
const SOT: Poly[] = (() => {
  const P: Poly[] = [];
  const W = 150;
  for (let i = 0; i < STEPS; i++) {
    const y = FLOOR + i * RISE, z = i * RUN;
    P.push(quad([-W, y, z], [W, y, z], [W, y, z + RUN], [-W, y, z + RUN], i % 2 ? "#6A4A34" : "#5E412C", "#2A1A10"));
    P.push(quad([-W, y, z + RUN], [W, y, z + RUN], [W, y + RISE, z + RUN], [-W, y + RISE, z + RUN], "#3E2A1C", "#1E120A"));
  }
  const yb = FLOOR + STEPS * RISE, zb = STEPS * RUN;
  // paredes de ladrillo a lo largo de toda la bajada y del sótano
  for (let z = -100, k = 0; z < zb + 900; z += 60, k++) {
    for (const s of [-1, 1]) {
      for (let y = -260, r = 0; y < yb; y += 40, r++) {
        const off = r % 2 ? 30 : 0;
        P.push(quad([s * (z < zb ? W : 420), y, z + off], [s * (z < zb ? W : 420), y + 40, z + off], [s * (z < zb ? W : 420), y + 40, z + off + 60], [s * (z < zb ? W : 420), y, z + off + 60], (k + r) % 3 ? "#6A3A30" : "#5A3028", "#2A1410"));
      }
    }
  }
  // suelo del sótano y pared del fondo
  for (let z = zb, i = 0; z < zb + 900; z += 100, i++) P.push(quad([-420, yb, z], [420, yb, z], [420, yb, z + 100], [-420, yb, z + 100], i % 2 ? "#3A3A40" : "#34343A", "#202026"));
  P.push(quad([-420, -260, zb + 900], [420, -260, zb + 900], [420, yb, zb + 900], [-420, yb, zb + 900], "#4A2A24"));
  // caja con la llave
  const bz = zb + 520, by = yb;
  P.push(quad([-40, by - 90, bz], [100, by - 90, bz], [100, by, bz], [-40, by, bz], "#8A6038", "#3A2410"));
  P.push(quad([-40, by - 90, bz], [100, by - 90, bz], [100, by - 90, bz + 100], [-40, by - 90, bz + 100], "#A07444", "#3A2410"));
  return P;
})();

const Sotano: React.FC<S> = ({ f }) => {
  const b1 = L("b1").from, b2 = L("b2").from;
  const steps = Math.min(STEPS, Math.max(0, (f - b1 - 10) / 16)); // un escalón cada 16 frames
  const k = Math.floor(steps), fr = steps - k;
  const bob = Math.sin(fr * Math.PI) * 10;
  const yb = FLOOR + STEPS * RISE, zb = STEPS * RUN;
  const walkOn = ease(f, b1 + 10 + STEPS * 16, b2 + 60, 0, 1);
  const c: Cam = { x: Math.sin(f / 50) * 8, y: steps * RISE - 40 + bob + walkOn * 10, z: -110 + steps * RUN + walkOn * 260, yaw: Math.sin(f / 70) * 0.08, pitch: 0.42 - walkOn * 0.3 };
  const close = f >= at("b2", 0.82);
  const eyesO = ease(f, at("b2", 0.45), at("b2", 0.55), 0, 1);
  const key = proj(c, [60, yb - 100, zb + 560]);
  if (close) {
    // primer plano: tu cara con los ojos amarillos reflejados
    const z = ease(f, at("b2", 0.82), at("b2", 0.82) + 40, 1.0, 1.15);
    return (
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #3A2A1A, #050308 70%)", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: "50% 40%" }}>
          <Person x={540} ground={2900} h={2300} look={YOU} f={f} expr="shock" pose="idle" seed={1} lean={Math.sin(f * 1.9) * 0.8} />
          {[400, 680].map((x, i) => <div key={i} style={{ position: "absolute", left: x - 8, top: 840, width: 26, height: 26, borderRadius: "50%", background: YEL, boxShadow: `0 0 30px ${YEL}` }} />)}
        </div>
        <Flashlight f={f} x={540} y={860} r={900} bat={0.3} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#020104", overflow: "hidden" }}>
      <World c={c} polys={SOT} fog={520} />
      {key && f >= b2 - 30 ? <div style={{ position: "absolute", left: key.sx, top: key.sy, transform: `translate(-50%,-50%) scale(${key.s * 0.7}) rotate(${Math.sin(f / 20) * 8}deg)`, fontSize: 120, filter: `drop-shadow(0 0 ${20 + 10 * Math.sin(f / 8)}px #FFD23F)` }}>🗝️</div> : null}
      <Eyes c={c} f={f} p={[-110, yb - 130, zb + 620]} o={eyesO} size={1.3} />
      <Flashlight f={f} x={540 + Math.sin(f / 40) * 60} y={key && f >= b2 ? Math.min(1300, key.sy) : 1150} r={640} bat={0.3} seed={7} />
      {/* manos con la linterna en primer plano */}
      <div style={{ position: "absolute", left: 760 + Math.sin(f / 40) * 20, top: 1600 + bob * 2, width: 170, height: 420, transform: `rotate(${-18 + Math.sin(f / 40) * 4}deg)`, transformOrigin: "50% 100%" }}>
        <div style={{ position: "absolute", left: 40, top: 0, width: 90, height: 260, borderRadius: 18, background: "linear-gradient(90deg,#2A2A34,#555564,#2A2A34)", border: `6px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 30, top: -20, width: 110, height: 40, borderRadius: 12, background: "#777788", border: `6px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 10, top: 150, width: 150, height: 130, borderRadius: 60, background: YOU.skin, border: `6px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 20, top: 250, width: 130, height: 200, background: YOU.shirt, border: `6px solid ${INK}`, borderRadius: 20 }} />
      </div>
      <Battery f={f} pct={2} start={0} />
    </AbsoluteFill>
  );
};

const Huida: React.FC<S> = ({ f }) => {
  const c1 = L("c1").from;
  const go = at("c1", 0.72);
  const running = f >= go;
  const t = f - go;
  const charZ = 3000 - Math.max(0, t) * 7.5;
  const shake = running ? 1 : 0;
  const c: Cam = { x: Math.sin(f * 0.9) * 6 * shake + Math.sin(f / 30) * 20, y: -15 + Math.abs(Math.sin(f * 0.42)) * 10 * shake, z: charZ - (running ? 430 + Math.sin(f / 40) * 40 : 330 + (f - c1) * 0.4), yaw: Math.sin(f / 37) * 0.05 * shake, pitch: 0.05 };
  const monZ = charZ + 330 - Math.min(150, Math.max(0, t) * 0.6) + Math.sin(f / 23) * 40;
  const bat = f >= at("c2", 0.75) ? 0.05 : 0.25;
  return (
    <AbsoluteFill style={{ background: "#020104", overflow: "hidden" }}>
      <World c={c} polys={CORR} fog={650} />
      <Lamps c={c} f={f} zs={LAMPZ} />
      {running ? <MonsterAt c={c} f={f} x={Math.sin(f / 18) * 40} z={monZ} run={0.42} lean={-8} hh={290} /> : <Eyes c={c} f={f} p={[0, -60, charZ + 420]} o={1} size={1.3} />}
      <Actor c={c} f={f} x={Math.sin(f / 25) * 20} z={charZ} expr={running ? "shock" : "worried"} pose="idle" walk={running ? 0.44 : 0} lean={running ? 9 : Math.sin(f * 1.7) * 2} />
      {/* líneas de velocidad */}
      {running ? Array.from({ length: 14 }).map((_, i) => {
        const a = rnd(i) * Math.PI * 2, r0 = 380 + ((f * 40 + i * 97) % 600);
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * r0, top: 900 + Math.sin(a) * r0, width: 140, height: 5, background: "#ffffff40", transform: `rotate(${a}rad)`, transformOrigin: "0 50%" }} />;
      }) : null}
      <Flashlight f={f} x={540 + Math.sin(f / 9) * 40} y={950} r={760} bat={bat} seed={11} />
      <Battery f={f} pct={f >= at("c2", 0.75) ? 1 : 2} start={0} />
      <Banner f={f} start={go} endF={go + 70} text="¡CORRE!" y={1180} size={150} color={RED} rot={-6} />
      {f >= go && f < go + 8 ? <div style={{ position: "absolute", inset: 0, background: RED, opacity: 0.25 }} /> : null}
    </AbsoluteFill>
  );
};

const Puerta: React.FC<S> = ({ f }) => {
  const f1 = L("f1").from, f2 = L("f2").from;
  const open = ease(f, at("f1", 0.4), at("f1", 0.52), 0, 1);
  const orbit = ease(f, f1, at("f1", 0.4), -0.5, 0) + ease(f, f2, f2 + 200, 0, 0.18);
  const dist = ease(f, f1, at("f1", 0.4), 900, 650) + ease(f, f2, f2 + 240, 0, -40);
  const c: Cam = { x: Math.sin(orbit) * dist, y: -40 + Math.sin(f / 50) * 4, z: -Math.cos(orbit) * dist, yaw: -orbit, pitch: 0.08 };
  // pared del fondo con la puerta (z = 0) que gira sobre su bisagra (x = -85)
  const a = open * 1.9;
  const hx = -85, wd = 170;
  const P: Poly[] = [];
  for (let x = -600, i = 0; x < 600; x += 100, i++) {
    if (x >= -100 && x < 100) {
      P.push(quad([x, -250, 0], [x + 100, -250, 0], [x + 100, -150, 0], [x, -150, 0], i % 2 ? "#6B4F7A" : "#62476F"));
    } else P.push(quad([x, -250, 0], [x + 100, -250, 0], [x + 100, FLOOR, 0], [x, FLOOR, 0], i % 2 ? "#6B4F7A" : "#62476F"));
  }
  P.push(quad([-100, -150, 0], [-85, -150, 0], [-85, FLOOR, 0], [-100, FLOOR, 0], "#62476F"));
  P.push(quad([85, -150, 0], [100, -150, 0], [100, FLOOR, 0], [85, FLOOR, 0], "#62476F"));
  for (let z = -1400, i = 0; z < 0; z += 100, i++) P.push(quad([-600, FLOOR, z], [600, FLOOR, z], [600, FLOOR, z + 100], [-600, FLOOR, z + 100], i % 2 ? "#64422B" : "#5C3C26", "#3A2618"));
  const dz = -Math.sin(a) * wd, dx = Math.cos(a) * wd;
  P.push({ pts: [[hx, -150, -1], [hx + dx, -150, dz - 1], [hx + dx, FLOOR, dz - 1], [hx, FLOOR, -1]], color: "#B8242A", stroke: "#3A0808" });
  const sign = proj(c, [0, -10, 30]);
  const sitting = ease(f, at("f2", 0.3), at("f2", 0.45), 0, 1);
  return (
    <AbsoluteFill style={{ background: "#020104", overflow: "hidden" }}>
      {/* luz fría que sale por la puerta */}
      <World c={c} polys={P} fog={1100} />
      {sign && open > 0.4 ? (
        <div style={{ position: "absolute", left: sign.sx, top: sign.sy, transform: `translate(-50%,-50%) scale(${sign.s * 0.6 * pop(f, at("f1", 0.55), 14)})`, width: 520, padding: "30px 20px", background: "#FFF6D8", border: `10px solid ${INK}`, borderRadius: 20, textAlign: "center", fontFamily: FONT, color: INK, boxShadow: "0 0 120px 30px #FFF6D877" }}>
          <div style={{ fontSize: 64 }}>CONTINUARÁ…</div>
          <div style={{ fontSize: 46, marginTop: 10 }}>EN LA PARTE 2</div>
          <div style={{ fontSize: 90, color: RED, marginTop: 10 }}>$9,99</div>
        </div>
      ) : null}
      <Actor c={c} f={f} x={-110} z={-220 + sitting * 40} floor={FLOOR + sitting * 60} expr={open > 0.5 ? (f >= f2 ? "sad" : "shock") : "worried"} pose={open > 0.5 && f < f2 ? "open" : "idle"} walk={f < at("f1", 0.3) ? 0.16 : 0} />
      {f >= f2 ? <MonsterAt c={c} f={f} x={ease(f, f2, at("f2", 0.3), 420, 120)} z={-220 + sitting * 40} floor={FLOOR + sitting * 60} mood="sad" run={f < at("f2", 0.3) ? 0.2 : 0} hh={250} /> : null}
      {/* banco: tapa las piernas cuando se sientan */}
      {sitting > 0 ? (() => {
        // el borde de arriba queda justo bajo la cadera de los sentados: solo tapa las piernas
        const p = proj(c, [0, FLOOR + 25 + (1 - sitting) * 200, -175]);
        return p ? <div style={{ position: "absolute", left: p.sx - 330 * p.s, top: p.sy, width: 660 * p.s, height: 1920, background: "linear-gradient(180deg,#7A5034,#4A2E1C)", border: `${6 * p.s}px solid ${INK}`, borderRadius: 14 * p.s }} /> : null;
      })() : null}
      <Flashlight f={f} x={540} y={900} r={1100} bat={0.6} seed={13} />
      {f >= at("f1", 0.55) && f < at("f1", 0.55) + 12 ? <div style={{ position: "absolute", inset: 0, background: "#FFF6D8", opacity: ease(f, at("f1", 0.55), at("f1", 0.55) + 12, 0.6, 0) }} /> : null}
    </AbsoluteFill>
  );
};

const Cierre: React.FC<S> = ({ f }) => {
  const z = L("z1").from;
  const opts = [["🕯️", "PASILLO"], ["🪜", "SÓTANO"], ["🚪", "PUERTA"]];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #2A1E3A, #050308 75%)", overflow: "hidden", perspective: 1200 }}>
      {opts.map(([e, t], i) => {
        const s = pop(f, z + 10 + i * 10);
        const ry = Math.sin(f / 40 + i * 2) * 22 + (1 - s) * 90;
        return (
          <div key={t} style={{ position: "absolute", left: 90 + i * 310, top: 640 + Math.sin(f / 25 + i) * 14, width: 280, height: 360, transform: `rotateY(${ry}deg) rotateX(${Math.cos(f / 33 + i) * 10}deg) scale(${s})`, borderRadius: 26, background: "linear-gradient(160deg,#3A2E52,#1A1426)", border: `7px solid ${i === 2 ? RED : "#B9A8E8"}`, boxShadow: `0 30px 60px #000a, 0 0 40px ${i === 2 ? RED + "66" : "#B9A8E833"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 130 }}>{e}</div>
            <div style={{ fontFamily: FONT, fontSize: 46, color: "#fff", marginTop: 10 }}>{t}</div>
          </div>
        );
      })}
      <Monster x={900} ground={1500 + ease(f, z, z + 30, 300, 0)} h={420} f={f} mood="sad" />
      <CommentChip f={f} start={at("z1", 0.55)} text="💬 yo llegaría hasta…" y={1120} />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, pasillo: Pasillo, sotano: Sotano, huida: Huida, puerta: Puerta, cierre: Cierre };
const ORDER = ["hook", "pasillo", "sotano", "huida", "puerta", "cierre"];

export const TerrorShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ShortShell
      f={f} S="s09" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={at("h1", 0.3)} mixed cam total={TOTAL_FRAMES} tint="#6B8BFF"
      title={<>¿Y si despertaras en un <span style={{ color: RED }}>juego de terror</span>?</>}
    />
  );
};

export const TerrorComposition = () => <Composition id="ShortTerror" component={TerrorShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;
