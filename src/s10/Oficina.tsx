// Short 10 (vertical): ¿Y si tu oficina se convirtiera en un juego de supervivencia?
// Fórmula: acción + amenaza en los primeros 5 s, le pasa a alguien (Toño, del que se ríen) y la respuesta al final (el tutorial).
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FONT, FPS, INK, Look, LOOKS, Person, pop } from "../v03/kit";
import { Banner, Bubble, CommentChip, Hud, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Cam, FLOOR, Poly, proj, quad, V3, World } from "../shorts/engine3d";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const { L, at } = timing(LINES);
const RED = "#FF4A4A", ICE = "#9FE4FF", FIRE = "#FFB347", GRN = "#7CFF8A";
const TONO: Look = { skin: "#E8B48D", hair: "#2F5D46", shirt: "#3FA796", pants: "#2E3545", style: "hood" };
const JEFE = LOOKS.senor;

// ======================= OFICINA EN 3D =======================
export const CEIL = -260, TOP = FLOOR - 75; // techo y altura de las mesas
export const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top: string, front: string, side: string, stroke = "#1A1620"): Poly[] => [
  quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], top, stroke),
  quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], front, stroke),
  quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], front, stroke),
  quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], side, stroke),
  quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], side, stroke),
];
export const DESKS: [number, number][] = [[-380, 600], [380, 600], [-380, 1100], [380, 1100], [-380, 1600], [380, 1600]];
const TD: [number, number] = [380, 1100]; // la mesa de Toño
export const BASKET: V3 = [80, FLOOR, 950];
const FRIDGE = { x0: -700, x1: -560, z0: 1820, z1: 1900 };

export const office = (fridgeOpen = 0, wall = ["#C9C2B4", "#C2BBAD", "#BDB6A8"]): Poly[] => {
  const P: Poly[] = [];
  // moqueta a cuadros
  for (let z = 0, i = 0; z < 2200; z += 200, i++)
    for (let x = -720, k = 0; x < 720; x += 240, k++) P.push(quad([x, FLOOR, z], [x + 240, FLOOR, z], [x + 240, FLOOR, z + 200], [x, FLOOR, z + 200], (i + k) % 2 ? "#4A5266" : "#434A5C", "#363C4C"));
  // paredes laterales y techo
  for (let z = 0, i = 0; z < 2200; z += 200, i++) {
    for (const s of [-1, 1]) {
      P.push(quad([s * 720, CEIL, z], [s * 720, 90, z], [s * 720, 90, z + 200], [s * 720, CEIL, z + 200], i % 2 ? wall[0] : wall[1]));
      P.push(quad([s * 720, 90, z], [s * 720, FLOOR, z], [s * 720, FLOOR, z + 200], [s * 720, 90, z + 200], "#7E8696", "#555B68"));
    }
    P.push(quad([-720, CEIL, z], [720, CEIL, z], [720, CEIL, z + 200], [-720, CEIL, z + 200], i % 2 ? "#D8D4CC" : "#D0CCC4", "#B8B4AC"));
  }
  // pared del fondo con tres ventanales (huecos: se ve el cielo y la nieve de detrás)
  const WIN = [[-620, -240], [-180, 180], [240, 620]];
  let xa = -720;
  for (const [a, b] of WIN) {
    P.push(quad([xa, CEIL, 2200], [a, CEIL, 2200], [a, FLOOR, 2200], [xa, FLOOR, 2200], wall[2]));
    P.push(quad([a, CEIL, 2200], [b, CEIL, 2200], [b, -200, 2200], [a, -200, 2200], wall[2]));
    P.push(quad([a, 60, 2200], [b, 60, 2200], [b, FLOOR, 2200], [a, FLOOR, 2200], wall[2]));
    P.push({ pts: [[a, -200, 2199], [b, -200, 2199], [b, 60, 2199], [a, 60, 2199]], color: "#E8E8F0", stroke: "#E8E8F0", hole: true });
    P.push(quad([(a + b) / 2 - 4, -200, 2198], [(a + b) / 2 + 4, -200, 2198], [(a + b) / 2 + 4, 60, 2198], [(a + b) / 2 - 4, 60, 2198], "#E8E8F0"));
    xa = b;
  }
  P.push(quad([xa, CEIL, 2200], [720, CEIL, 2200], [720, FLOOR, 2200], [xa, FLOOR, 2200], wall[2]));
  // mesas con monitor y teclado
  DESKS.forEach(([x, z], i) => {
    P.push(...box(x - 140, x + 140, TOP, TOP + 8, z - 60, z + 60, "#C89A68", "#A87C50", "#9A6E46"));
    P.push(...box(x - 130, x + 130, TOP + 8, FLOOR, z + 40, z + 52, "#8A6A48", "#8A6A48", "#7A5C3C"));
    P.push(...box(x - 55, x + 55, TOP - 70, TOP - 6, z + 10, z + 18, "#222", "#222", "#2A2A2A"));
    P.push({ pts: [[x - 50, TOP - 66, z + 9], [x + 50, TOP - 66, z + 9], [x + 50, TOP - 10, z + 9], [x - 50, TOP - 10, z + 9]], color: i === 3 ? "#3AD07A" : "#5A9BFF", glow: true });
    P.push(...box(x - 8, x + 8, TOP - 6, TOP, z + 12, z + 20, "#333", "#333", "#333"));
    P.push(...box(x - 50, x + 50, TOP - 4, TOP, z - 40, z - 14, "#3A3A44", "#2A2A30", "#2A2A30"));
  });
  // papelera
  P.push(...box(BASKET[0] - 30, BASKET[0] + 30, FLOOR - 62, FLOOR, BASKET[2] - 30, BASKET[2] + 30, "#1A1A20", "#5A5A66", "#4A4A55"));
  // nevera con puerta que gira sobre la bisagra (x0)
  const { x0, x1, z0, z1 } = FRIDGE;
  P.push(...box(x0, x1, FLOOR - 250, FLOOR, z0, z1, "#E8ECF0", "#DDE2E8", "#C9CFD6"));
  const a = fridgeOpen * 1.7, wd = x1 - x0;
  const dx = Math.cos(a) * wd, dz = -Math.sin(a) * wd;
  if (fridgeOpen > 0) P.push({ pts: [[x0 + 4, FLOOR - 244, z0 - 1], [x1 - 4, FLOOR - 244, z0 - 1], [x1 - 4, FLOOR - 6, z0 - 1], [x0 + 4, FLOOR - 6, z0 - 1]], color: "#FFF6D8", glow: true });
  P.push({ pts: [[x0, FLOOR - 250, z0 - 2], [x0 + dx, FLOOR - 250, z0 - 2 + dz], [x0 + dx, FLOOR, z0 - 2 + dz], [x0, FLOOR, z0 - 2]], color: "#F2F5F8", stroke: "#8A929C" });
  // planta
  P.push(...box(560, 640, FLOOR - 70, FLOOR, 300, 380, "#6A4A30", "#8A5A38", "#7A4E30"));
  return P;
};
const OFFICE = office();

/** Paneles de luz del techo: blancos con corriente, apagados sin ella; parpadean al cortarse. */
export const Panels: React.FC<{ c: Cam; f: number; power: number }> = ({ c, f, power }) => {
  const on = power >= 1 ? 1 : power <= 0 ? 0 : rnd(Math.floor(f / 3)) < power ? 1 : 0.1;
  return (
    <World c={c} fog={2600} polys={DESKS.map(([x, z]) => ({ pts: [[x - 110, CEIL + 1, z - 40], [x + 110, CEIL + 1, z - 40], [x + 110, CEIL + 1, z + 40], [x - 110, CEIL + 1, z + 40]] as V3[], color: on > 0.5 ? "#FFFDF2" : "#6A6E78", glow: on > 0.5 }))} />
  );
};

/** Cielo de noche con nieve cayendo; solo se ve a través de los ventanales. */
export const Sky: React.FC<{ f: number; snow: number; night?: number }> = ({ f, snow, night = 0 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${night ? "#0A1030" : "#5A7AB0"}, ${night ? "#1A2550" : "#9AB4D8"})` }}>
    {Array.from({ length: Math.round(140 * snow) }).map((_, i) => {
      const sp = 2 + rnd(i) * 4, x = (rnd(i * 3) * 1300 + Math.sin(f / 30 + i) * 30 - f * snow * 3) % 1300;
      return <div key={i} style={{ position: "absolute", left: x < -100 ? x + 1300 : x - 100, top: (rnd(i * 7) * 1920 + f * sp) % 1920, width: 6 + rnd(i * 5) * 8, height: 6 + rnd(i * 5) * 8, borderRadius: "50%", background: "#fff", opacity: 0.5 + 0.5 * rnd(i * 2) }} />;
    })}
  </AbsoluteFill>
);

/** Persona en el mundo 3D con sus barras de supervivencia encima (hambre, sed, frío; 0..10). */
export const Who: React.FC<{ c: Cam; f: number; x: number; z: number; look: Look; floor?: number; expr?: React.ComponentProps<typeof Person>["expr"]; pose?: React.ComponentProps<typeof Person>["pose"]; walk?: number; lean?: number; flip?: boolean; bars?: [number, number, number]; barsO?: number; seed?: number; hand?: React.ReactNode; tired?: number }> = ({ c, f, x, z, look, floor = FLOOR, expr = "neutral", pose = "idle", walk = 0, lean = 0, flip, bars, barsO = 1, seed = 2, hand, tired = 0 }) => {
  const a = proj(c, [x, floor, z]), b = proj(c, [x, floor - 172, z]);
  if (!a || !b) return null;
  const h = a.sy - b.sy;
  return (
    <>
      <Person x={a.sx} ground={a.sy} h={h} look={look} f={f} expr={expr} pose={pose} walk={walk} lean={lean} flip={flip} seed={seed} tired={tired}>{hand}</Person>
      {bars && barsO > 0 ? <Bars x={a.sx} y={b.sy - h * 0.08} s={Math.max(0.45, Math.min(1.3, h / 520))} v={bars} o={barsO} f={f} /> : null}
    </>
  );
};

const BAR_ICONS = ["🍗", "💧", "❄️"], BAR_COL = [FIRE, "#59B8FF", ICE];
export const Bars: React.FC<{ x: number; y: number; s: number; v: [number, number, number]; o: number; f: number }> = ({ x, y, s, v, o, f }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${s * o})`, transformOrigin: "50% 100%", display: "flex", flexDirection: "column", gap: 6, background: "rgba(8,10,20,0.78)", border: "4px solid #fff", borderRadius: 16, padding: "10px 14px" }}>
    {v.map((n, i) => {
      const low = n <= 2;
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, opacity: low && Math.floor(f / 10) % 2 ? 0.45 : 1 }}>
          <span style={{ fontSize: 30, width: 36 }}>{BAR_ICONS[i]}</span>
          <div style={{ width: 150, height: 20, background: "#2A2E3A", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ width: `${Math.max(3, n * 10)}%`, height: "100%", background: low ? RED : BAR_COL[i], borderRadius: 6 }} />
          </div>
          <span style={{ fontFamily: FONT, fontSize: 26, color: low ? RED : "#fff", width: 30 }}>{Math.round(n)}</span>
        </div>
      );
    })}
  </div>
);

/** Fuego de la papelera: llamas que bailan + resplandor cálido. */
export const Fire: React.FC<{ c: Cam; f: number; on: number }> = ({ c, f, on }) => {
  const p = proj(c, [BASKET[0], FLOOR - 62, BASKET[2]]);
  if (!p || on <= 0) return null;
  const s = p.s * 0.5 * on;
  return (
    <div style={{ position: "absolute", left: p.sx, top: p.sy, transform: `translate(-50%,-100%) scale(${s})`, transformOrigin: "50% 100%", width: 200, height: 260 }}>
      <svg viewBox="0 0 200 260" width={200} height={260} overflow="visible">
        {[["#FF5A1F", 1], ["#FFB347", 0.72], ["#FFF2A8", 0.42]].map(([col, k], j) => {
          const w = 90 * (k as number), t = f / 5 + j;
          const d = `M${100 - w} 260 Q${100 - w * 1.1} ${200 - 40 * Math.sin(t)} ${100 - w * 0.4 + 10 * Math.sin(t * 1.3)} ${150 - 30 * (k as number)} Q${100 + 8 * Math.sin(t * 2)} ${40 + 80 * (1 - (k as number)) + 18 * Math.sin(t * 1.7)} ${100 + w * 0.45 + 10 * Math.cos(t)} ${150 - 30 * (k as number)} Q${100 + w * 1.1} ${200 - 40 * Math.cos(t)} ${100 + w} 260Z`;
          return <path key={j} d={d} fill={col as string} opacity={0.95} />;
        })}
        {Array.from({ length: 6 }).map((_, i) => {
          const y = 240 - ((f * 3 + i * 47) % 240);
          return <circle key={i} cx={100 + Math.sin(f / 9 + i) * 40} cy={y} r={4} fill="#FFD27A" opacity={y / 240} />;
        })}
      </svg>
    </div>
  );
};
export const Warm: React.FC<{ c: Cam; o: number; f: number }> = ({ c, o, f }) => {
  const p = proj(c, [BASKET[0], FLOOR - 90, BASKET[2]]);
  if (!p || o <= 0) return null;
  const r = 1100 * Math.min(1.6, p.s * 2.2) * (1 + 0.04 * Math.sin(f / 4));
  return <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: o, background: `radial-gradient(circle at ${p.sx}px ${p.sy}px, rgba(255,170,80,0.55) 0, rgba(255,120,40,0.18) ${r * 0.45}px, transparent ${r}px)` }} />;
};

/** Escarcha en los bordes (0..1) + tinte azul. */
export const Frost: React.FC<{ k: number; f: number }> = ({ k, f }) =>
  k <= 0 ? null : (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#3A6AB0", mixBlendMode: "multiply", opacity: 0.35 * k }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 50%, transparent ${70 - 25 * k}%, rgba(220,245,255,${0.75 * k}) 100%)` }} />
      {Array.from({ length: 18 }).map((_, i) => {
        const edge = i % 4, t = rnd(i * 3);
        const x = edge === 0 ? 0 : edge === 1 ? 1080 : t * 1080, y = edge === 2 ? 0 : edge === 3 ? 1920 : t * 1920;
        return <div key={i} style={{ position: "absolute", left: x - 90, top: y - 90, fontSize: 120 + rnd(i) * 80, opacity: 0.5 * k, transform: `rotate(${i * 37 + f * 0.1}deg) scale(${k})`, color: "#fff", filter: "blur(0.5px)" }}>❄</div>;
      })}
    </>
  );

export const Glitch: React.FC<{ f: number; a: number; len?: number }> = ({ f, a, len = 14 }) =>
  f < a || f > a + len ? null : (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: rnd(i + f) * 1920, height: 20 + rnd(i * 3 + f) * 90, background: i % 2 ? "#00E5FF55" : "#FF00A855", transform: `translateX(${(rnd(f + i) - 0.5) * 200}px)` }} />
      ))}
    </AbsoluteFill>
  );

const Flame: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-10} y={-8} width={20} height={30} rx={4} fill="#C0C4CC" stroke={INK} strokeWidth={3} />
    <path d={`M0 -10 Q-14 -30 0 ${-56 - 6 * Math.sin(f / 3)} Q14 -30 0 -10Z`} fill="#FFB347" stroke="#FF6A1F" strokeWidth={3} />
    <path d={`M0 -14 Q-6 -26 0 ${-38 - 4 * Math.sin(f / 2)} Q6 -26 0 -14Z`} fill="#FFF2A8" />
  </g>
);


// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => {
  // contrapicado alrededor de Toño subido a su mesa, con el mechero en alto
  const orb = -0.35 + f * 0.0011;
  const push = ease(f, L("h2").from, L("h2").from + 160, 0, 1);
  const R = 400 - push * 150;
  const c: Cam = { x: TD[0] + Math.sin(orb) * R, y: 60 - push * 40, z: TD[1] - Math.cos(orb) * R, yaw: -orb, pitch: -0.32 + push * 0.12 };
  const laugh = f >= L("h2").from;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sky f={f} snow={1} night={1} />
      <World c={c} polys={OFFICE} fog={1600} />
      <Fire c={c} f={f} on={0} />
      {[[60, 860, LOOKS.cajera, 1], [620, 900, LOOKS.rico, 2], [120, 1350, LOOKS.amigo, 3], [-120, 1100, JEFE, 4]].map(([x, z, lk, s]) => (
        <Who key={s as number} c={c} f={f} x={x as number} z={z as number} look={lk as Look} expr={laugh ? "happy" : "shock"} lean={laugh ? Math.sin(f / 4 + (s as number)) * 4 : 0} bars={[6, 5, 3]} barsO={0} seed={s as number} />
      ))}
      <Who c={c} f={f} x={TD[0]} z={TD[1] - 10} floor={TOP} look={TONO} expr={laugh ? "worried" : "shock"} pose="point" lean={Math.sin(f / 13) * 2} bars={[5, 4, Math.max(1, 3 - f / 300)]} seed={1} hand={<Flame f={f} s={1.4} />} />
      <Frost k={0.55} f={f} />
      <Banner f={f} start={at("h1", 0.62)} endF={L("h2").from + 30} text={"SI LLEGA A 0…\n❄️ NOS CONGELAMOS"} y={1180} size={88} color={ICE} rot={-4} />
      {laugh ? <Banner f={f} start={L("h2").from + 4} endF={at("h2", 0.5)} text="JAJAJAJA" y={700} size={110} color="#fff" rot={5} /> : null}
      {f >= at("h2", 0.55) ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1210, display: "flex", justifyContent: "center", transform: `scale(${pop(f, at("h2", 0.55), 12)})` }}>
          <div style={{ background: "#12101A", border: `6px solid ${FIRE}`, borderRadius: 26, padding: "14px 34px", fontFamily: FONT, fontSize: 56, color: FIRE }}>LO QUE LO SALVÓ: AL FINAL 👀</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Oficina: React.FC<S> = ({ f }) => {
  const a1 = L("a1").from, a2 = L("a2").from;
  const gl = at("a1", 0.3);
  // travelling hacia delante entre las mesas; en a2 se acerca a Toño
  const toT = ease(f, a2, a2 + 70, 0, 1);
  const c: Cam = { x: -40 + toT * 230 + Math.sin(f / 70) * 15, y: -20 + toT * 10, z: 80 + (f - a1) * 1.1 * (1 - toT) + toT * 640, yaw: 0.06 + toT * 0.32 + Math.sin(f / 90) * 0.03, pitch: 0.08 };
  const barsO = (k: number) => pop(f, at("a1", 0.6) + k * 7, 12);
  const jefeX = ease(f, a2 + 30, at("a2", 0.45), -60, 230);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sky f={f} snow={0} />
      <World c={c} polys={OFFICE} fog={2400} />
      <Panels c={c} f={f} power={1} />
      <Who c={c} f={f} x={-380} z={540} look={LOOKS.cajera} expr={f > gl ? "shock" : "smile"} bars={[8, 7, 9]} barsO={barsO(0)} seed={3} />
      <Who c={c} f={f} x={420} z={560} look={LOOKS.rico} expr={f > gl ? "shock" : "talk"} bars={[7, 8, 9]} barsO={barsO(1)} seed={4} flip />
      <Who c={c} f={f} x={-330} z={1560} look={LOOKS.amigo} expr={f > gl ? "shock" : "smile"} bars={[8, 6, 9]} barsO={barsO(2)} seed={5} />
      <Who c={c} f={f} x={TD[0] - 10} z={TD[1] - 90} look={TONO} expr={f >= at("a2", 0.55) ? "sad" : f > gl ? "shock" : "happy"} bars={[8, 8, 9]} barsO={barsO(3)} seed={1} />
      {f >= a2 ? <Who c={c} f={f} x={jefeX} z={TD[1] - 140} look={JEFE} expr="talk" pose={f >= at("a2", 0.45) ? "point" : "idle"} walk={f < at("a2", 0.45) ? 0.16 : 0} bars={[9, 9, 9]} barsO={1} seed={6} /> : null}
      <Glitch f={f} a={gl} len={18} />
      <Hud f={f} start={gl + 6} text="🎮 MODO SUPERVIVENCIA" color={GRN} />
      {f >= at("a2", 0.5) ? <Bubble f={f} start={at("a2", 0.5)} x={430} y={760} text="¡Eso no sirve para nada!" size={52} /> : null}
      {f < a2 ? <Banner f={f} start={at("a1", 0.62)} endF={a2 - 4} text={"🍗 HAMBRE  💧 SED  ❄️ FRÍO"} y={1190} size={64} color="#fff" rot={0} /> : null}
    </AbsoluteFill>
  );
};

const Frio: React.FC<S> = ({ f }) => {
  const b1 = L("b1").from, b2 = L("b2").from;
  const off = at("b1", 0.22);
  const power = f < off ? 1 : ease(f, off, off + 24, 0.8, 0);
  const cold = ease(f, off, b2, 0, 0.8);
  const fireOn = ease(f, at("b2", 0.78), at("b2", 0.86), 0, 1);
  // b1: plano general hacia los ventanales; b2: bajada a la papelera
  const toB = ease(f, b2, b2 + 60, 0, 1);
  const c: Cam = { x: 120 * toB + Math.sin(f / 60) * 20, y: -40 + toB * 70, z: 300 + (f - b1) * 0.6 * (1 - toB) + toB * 420, yaw: toB * 0.05 + Math.sin(f / 80) * 0.03, pitch: 0.02 + toB * 0.12 };
  const fr = (v: number) => Math.max(1, v - cold * 6);
  const toss = (k: number) => {
    const t0 = at("b2", 0.15 + k * 0.17), t = (f - t0) / 28;
    if (t < 0 || t > 1) return null;
    const x = 260 + (BASKET[0] - 260) * t, y = FLOOR - 140 - Math.sin(t * Math.PI) * 120 + t * 80, z = 980 + (BASKET[2] - 980) * t;
    const p = proj(c, [x, y, z]);
    return p ? <div key={k} style={{ position: "absolute", left: p.sx, top: p.sy, transform: `translate(-50%,-50%) scale(${p.s * 0.6}) rotate(${f * 12}deg)`, fontSize: 90 }}>{k === 2 ? "📊" : "📄"}</div> : null;
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sky f={f} snow={ease(f, b1, off + 60, 0.2, 1)} night={1} />
      <World c={c} polys={OFFICE} fog={ease(f, off, off + 30, 2400, 1500)} />
      <Panels c={c} f={f} power={power} />
      <Fire c={c} f={f} on={fireOn} />
      <Who c={c} f={f} x={-300} z={1150} look={JEFE} expr="worried" lean={Math.sin(f * 1.8) * 2 * cold} bars={[8, 8, fr(9)]} seed={6} />
      <Who c={c} f={f} x={-80} z={1450} look={LOOKS.cajera} expr="worried" lean={Math.sin(f * 1.6) * 2 * cold} bars={[7, 7, fr(8)]} seed={3} />
      <Who c={c} f={f} x={260} z={980} look={TONO} expr={fireOn > 0.5 ? "happy" : "neutral"} pose={f >= b2 && fireOn < 1 ? "point" : "idle"} bars={[7, 7, fr(8) + fireOn * 3]} seed={1} hand={f >= b2 ? <Flame f={f} /> : undefined} />
      {[0, 1, 2].map(toss)}
      <Warm c={c} o={fireOn} f={f} />
      <Frost k={cold * (1 - fireOn * 0.6)} f={f} />
      <Hud f={f} start={b1 + 4} text="⏱️ MINUTO 20" color={ICE} />
      {f >= off && f < off + 40 ? <Banner f={f} start={off} endF={off + 40} text="CALEFACCIÓN: OFF" y={700} size={84} color={RED} rot={-3} /> : null}
      <Banner f={f} start={at("b1", 0.7)} endF={b2 - 6} text="JEFE: 🧥🧥🧥" y={1180} size={86} color="#fff" rot={3} />
      {f >= at("b2", 0.5) && f < at("b2", 0.78) ? <Banner f={f} start={at("b2", 0.5)} endF={at("b2", 0.78)} text={"PRESENTACIÓN\nDEL JEFE 📊"} y={720} size={72} color={FIRE} rot={-4} /> : null}
      <Banner f={f} start={at("b2", 0.84)} text="🔥 +3 FRÍO" y={1190} size={90} color={FIRE} rot={-3} />
    </AbsoluteFill>
  );
};

const Comida: React.FC<S> = ({ f }) => {
  const c1 = L("c1").from, c2 = L("c2").from;
  const open = ease(f, at("c1", 0.3), at("c1", 0.45), 0, 1);
  const polys = React.useMemo(() => office(open), [open]);
  // primer plano de la nevera; en c2 se abre para ver al jefe y a Toño
  const wide = ease(f, c2, c2 + 50, 0, 1);
  const c: Cam = { x: -440 + wide * 160 + Math.sin(f / 50) * 10, y: -40 + wide * 10, z: 1450 - wide * 250, yaw: -0.5 + wide * 0.18, pitch: 0.1 };
  const yog = proj(c, [-630, FLOOR - 150, FRIDGE.z0 + 20]);
  const ate = f >= at("c2", 0.3);
  const hit = at("c2", 0.36);
  const eatJ = ease(f, at("c2", 0.05), at("c2", 0.3), 0, 1);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sky f={f} snow={1} night={1} />
      <World c={c} polys={polys} fog={1500} />
      <Fire c={c} f={f} on={1} />
      <Warm c={c} o={0.6} f={f} />
      {yog && f < c2 + 20 ? (
        <div style={{ position: "absolute", left: yog.sx, top: yog.sy, transform: `translate(-50%,-50%) scale(${yog.s * 0.9 * pop(f, at("c1", 0.5), 14)})`, textAlign: "center", filter: `drop-shadow(0 0 ${20 + 8 * Math.sin(f / 6)}px #B8FF6A)` }}>
          <div style={{ width: 120, height: 150, background: "linear-gradient(#F8F8F0,#E0E4D8)", border: `6px solid ${INK}`, borderRadius: "12px 12px 28px 28px", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 34, color: INK }}>YOGUR</div>
          <div style={{ marginTop: 8, background: RED, color: "#fff", fontFamily: FONT, fontSize: 40, padding: "4px 16px", borderRadius: 10, border: `4px solid ${INK}` }}>CAD. 2019</div>
          {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 20 + i * 40, top: -60 - ((f + i * 20) % 60), fontSize: 40, opacity: 0.8, color: "#9AE06A" }}>〰</div>)}
        </div>
      ) : null}
      {f >= c2 ? (
        <>
          <Who c={c} f={f} x={-520} z={1560} look={JEFE} expr={f >= hit ? "cry" : "happy"} pose="hold" lean={f >= hit ? Math.sin(f) * 3 : 0} bars={[ate ? 9 : 2, 6, 7]} seed={6} hand={!ate ? <g transform={`translate(0 ${-30 * eatJ})`}><rect x={-14} y={-18} width={28} height={34} rx={6} fill="#F8F8F0" stroke={INK} strokeWidth={3} /></g> : undefined} />
          <Who c={c} f={f} x={-250} z={1500} look={TONO} expr="worried" lean={f >= at("c2", 0.45) ? Math.sin(f / 5) * 7 : 0} bars={[3, 6, 8]} seed={1} />
        </>
      ) : null}
      <Hud f={f} start={c1 + 4} text="⏱️ MINUTO 40" color={FIRE} />
      {f >= hit ? <Banner f={f} start={hit} endF={hit + 70} text="−30 ❤️ VIDA" y={640} size={110} color={RED} rot={-6} /> : null}
      {f >= hit && f < hit + 8 ? <div style={{ position: "absolute", inset: 0, background: RED, opacity: 0.35 }} /> : null}
      {f >= at("c2", 0.6) ? <Banner f={f} start={at("c2", 0.6)} text={"🤢 COMIDA PODRIDA\n= MENOS VIDA"} y={1170} size={70} color="#B8FF6A" rot={2} /> : null}
    </AbsoluteFill>
  );
};

const Noche: React.FC<S> = ({ f }) => {
  const d1 = L("d1").from;
  const give = at("d1", 0.68);
  const g = ease(f, give, give + 26, 0, 1);
  const orb = 0.35 - (f - d1) * 0.0014;
  const c: Cam = { x: BASKET[0] + Math.sin(orb) * 520, y: -30, z: BASKET[2] - Math.cos(orb) * 520, yaw: -orb, pitch: 0.1 };
  const jx = BASKET[0] - 190, tx = BASKET[0] + 190;
  const jc = f < give + 26 ? 1 : ease(f, give + 26, give + 70, 1, 9);
  const jk = proj(c, [tx + (jx - tx) * g, FLOOR - 130 - Math.sin(g * Math.PI) * 90, BASKET[2] + 40]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sky f={f} snow={1} night={1} />
      <World c={c} polys={OFFICE} fog={900} />
      <Fire c={c} f={f} on={1} />
      <Warm c={c} o={1} f={f} />
      <Who c={c} f={f} x={jx} z={BASKET[2] + 40} look={JEFE} expr={f >= give + 26 ? "cry" : "worried"} pose={f >= give + 20 ? "hugR" : "shy"} lean={f < give ? Math.sin(f * 1.9) * 3 : 0} bars={[6, 5, jc]} seed={6} />
      <Who c={c} f={f} x={tx} z={BASKET[2] + 40} look={TONO} expr="smile" pose={f >= give - 10 && f < give + 20 ? "point" : "idle"} bars={[4, 5, 6]} seed={1} flip />
      {jk && g > 0 && g < 1 ? <div style={{ position: "absolute", left: jk.sx, top: jk.sy, transform: `translate(-50%,-50%) scale(${jk.s * 1.6}) rotate(${-g * 200}deg)`, fontSize: 110 }}>🧥</div> : null}
      <Frost k={0.35} f={f} />
      <Hud f={f} start={d1 + 4} text="🌙 MEDIANOCHE" color="#B9A8FF" />
      {f < give ? <Banner f={f} start={at("d1", 0.2)} endF={give - 4} text="JEFE: ❄️ 1" y={680} size={96} color={RED} rot={-3} /> : null}
      {f >= give + 26 ? <Banner f={f} start={give + 26} text={"🧥 +8 FRÍO"} y={1180} size={96} color={GRN} rot={-3} /> : null}
    </AbsoluteFill>
  );
};

/** Pantalla de tutorial en 3D (tarjeta con perspectiva). */
const Screen: React.FC<{ f: number; x: number; y: number; w: number; ry: number; pick: "skip" | "see"; t: number; start: number; mine?: boolean }> = ({ f, x, y, w, ry, pick, t, start, mine }) => {
  const s = pop(f, start, 14);
  const cur = ease(f, start + 10, start + 34, 0, 1);
  const clicked = f >= start + 36;
  const bx = pick === "skip" ? 0.27 : 0.73;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: w * 0.68, transform: `perspective(1400px) rotateY(${ry}deg) scale(${s})`, background: "#0E1428", border: `${w / 45}px solid ${mine ? GRN : "#6A7A9A"}`, borderRadius: w / 22, boxShadow: mine ? `0 0 60px ${GRN}88` : "0 20px 40px #0008", overflow: "hidden", opacity: t }}>
      <div style={{ fontFamily: FONT, color: "#fff", fontSize: w / 11, textAlign: "center", marginTop: w * 0.07 }}>TUTORIAL</div>
      <div style={{ fontFamily: FONT, color: "#9AB0D8", fontSize: w / 20, textAlign: "center" }}>18 minutos</div>
      {["SALTAR ⏭️", "VER 📖"].map((b, i) => {
        const on = clicked && (i === 0) === (pick === "skip");
        return <div key={b} style={{ position: "absolute", left: w * (i ? 0.53 : 0.07), top: w * 0.4, width: w * 0.4, padding: `${w * 0.035}px 0`, textAlign: "center", fontFamily: FONT, fontSize: w / 15, color: on ? INK : "#fff", background: on ? (i ? GRN : RED) : "#24304E", borderRadius: w / 30, border: `${w / 110}px solid #fff` }}>{b}</div>;
      })}
      <div style={{ position: "absolute", left: w * (0.5 + (bx - 0.5) * cur) , top: w * (0.62 - 0.12 * cur), fontSize: w / 9 }}>👆</div>
    </div>
  );
};

const Final: React.FC<S> = ({ f }) => {
  const f1 = L("f1").from;
  const mine = at("f1", 0.6);
  const rev = at("f1", 0.82);
  const tips = [["🔥", "Cómo hacer fuego"], ["🤢", "No comas comida caducada"], ["🧥", "Abrigar a un aliado: +1 equipo"]];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #1E2A50, #070912 75%)", overflow: "hidden" }}>
      {/* flashback: todas las pantallas saltan el tutorial */}
      {f < mine + 10 ? [[230, 640, 16], [850, 640, -16], [230, 1060, 12], [850, 1060, -12]].map(([x, y, r], i) => (
        <Screen key={i} f={f} x={x} y={y} w={400} ry={r + Math.sin(f / 40 + i) * 5} pick="skip" t={ease(f, mine - 10, mine + 10, 1, 0)} start={f1 + 20 + i * 18} />
      )) : null}
      {f >= mine ? <Screen f={f} x={540} y={650} w={800} ry={Math.sin(f / 50) * 8} pick="see" t={1} start={mine} mine /> : null}
      {f >= mine ? <Banner f={f} start={mine} endF={rev - 4} text="TOÑO 👇" y={470} size={84} color={GRN} rot={-3} /> : null}
      {f >= rev ? (
        <>
          {tips.map(([e, t], i) => (
            <div key={t} style={{ position: "absolute", left: 120, right: 120, top: 1215 + i * 92, transform: `perspective(900px) rotateX(${(1 - pop(f, rev + 10 + i * 12, 14)) * 80}deg)`, opacity: pop(f, rev + 10 + i * 12, 14), background: "#F8F4E8", border: `6px solid ${INK}`, borderRadius: 20, padding: "10px 24px", fontFamily: FONT, fontSize: 40, color: INK }}>{e} {t}</div>
          ))}
          <Banner f={f} start={rev} text={"NO SE SALTÓ\nEL TUTORIAL"} y={420} size={92} color={GRN} rot={-3} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const Cierre: React.FC<S> = ({ f }) => {
  const z = L("z1").from;
  const opts = [["⏭️", "SÍ, ME LO SALTO", RED], ["📖", "NO, LO LEO", GRN]];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #22305A, #070912 75%)", overflow: "hidden" }}>
      {opts.map(([e, t, col], i) => {
        const s = pop(f, z + 8 + i * 10);
        const ry = Math.sin(f / 40 + i * 2) * 20 + (1 - s) * 90;
        return (
          <div key={t} style={{ position: "absolute", left: 90 + i * 470, top: 560 + Math.sin(f / 25 + i) * 14, width: 430, height: 420, transform: `perspective(1200px) rotateY(${ry}deg) rotateX(${Math.cos(f / 33 + i) * 8}deg) scale(${s})`, borderRadius: 30, background: "linear-gradient(160deg,#2E3A64,#141A30)", border: `8px solid ${col}`, boxShadow: `0 30px 60px #000a, 0 0 50px ${col}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 150 }}>{e}</div>
            <div style={{ fontFamily: FONT, fontSize: 48, color: "#fff", marginTop: 14, textAlign: "center" }}>{t}</div>
          </div>
        );
      })}
      <Person x={540} ground={1500 + ease(f, z, z + 30, 300, 0)} h={420} look={TONO} f={f} expr="happy" pose="wave" seed={1} />
      <CommentChip f={f} start={at("z1", 0.5)} text="💬 ¿Sí o no?" y={1060} />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, oficina: Oficina, frio: Frio, comida: Comida, noche: Noche, final: Final, cierre: Cierre };
const ORDER = ["hook", "oficina", "frio", "comida", "noche", "final", "cierre"];

export const OficinaShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ShortShell
      f={f} S="s10" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={at("h1", 0.25)} mixed cam total={TOTAL_FRAMES} tint="#7FB8FF"
      title={<>Tu oficina se vuelve un <span style={{ color: ICE }}>juego de supervivencia</span></>}
    />
  );
};

export const OficinaComposition = () => <Composition id="ShortOficina" component={OficinaShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;
