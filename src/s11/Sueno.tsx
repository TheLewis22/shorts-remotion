// Short 11 (vertical), Fórmula 2.1: ¿Y si dejaras de dormir para siempre?
// v2: ~30 planos cortos en 7 lugares (dormitorio, cerebro-edificio, oficina 3D, laboratorio, calle de 1964 en sepia,
// cuarto que se derrite, tarjetas finales) y un protagonista que se ve cada vez más cansado (Person.tired).
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FONT, FPS, INK, Look, LOOKS, Person, pop, Skyline } from "../v03/kit";
import { Banner, CommentChip, Hud, rnd, shake, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Cam, FLOOR, Poly, proj, Sprite, V3, World } from "../shorts/engine3d";
import { CEIL, DESKS, office, Panels, Sky, Who } from "../s10/Oficina";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
type Shot = [number, (f: number) => React.ReactNode];
const { L, at } = timing(LINES);
const RED = "#FF4A4A", YEL = "#FFD23F", GRN = "#7CFF8A", PINK = "#FF8FB8", SEPIA = "#F2E3C2", CYAN = "#9FE4FF";
const BRAIN = office(0, ["#E9B9C6", "#E2ADBB", "#D9A0B0"]); // paredes rosadas: estamos dentro de tu cabeza
const LIGHT: V3 = [-0.45, -1, -0.55];
const HERO: Look = { skin: "#F7D2B5", hair: "#4B3A6B", shirt: "#9B7BFF", pants: "#45506B", style: "long" };
const RANDY: Look = { skin: "#F2C29B", hair: "#5A3A22", shirt: "#E8E0C8", pants: "#3A4A6A", style: "short" };
const CREW: Look = { skin: "#C98C63", hair: "#1A1210", shirt: "#FFB020", pants: "#3A3F55", style: "short" };
const CREW2: Look = { ...CREW, style: "bun", skin: "#F1C7A6" };
const TEAM: [number, number, Look, number][] = [[-380, 520, LOOKS.cajera, 3], [420, 540, LOOKS.rico, 4], [-330, 1030, LOOKS.amigo, 5], [-330, 1530, LOOKS.nina, 7], [420, 1530, LOOKS.vecino, 8]];
const SEP = "sepia(0.85) contrast(1.08)";

// ======================= utilidades de plano =======================
/** Corta entre planos dentro de una escena: golpe de zoom + destello en cada corte. */
export const Shots: React.FC<{ f: number; list: Shot[] }> = ({ f, list }) => {
  let k = 0;
  list.forEach(([s], i) => { if (f >= s) k = i; });
  const s0 = list[k][0];
  const t = k ? ease(f, s0, s0 + 9, 0, 1) : 1;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1.1 - 0.1 * t})` }}>{list[k][1](f)}</AbsoluteFill>
      {k && t < 1 ? <AbsoluteFill style={{ background: "#fff", opacity: (1 - t) * 0.55 }} /> : null}
    </AbsoluteFill>
  );
};
/** Encuadre: acerca la cámara a un punto (zoom s centrado en ox,oy). */
export const Frame: React.FC<{ s: number; ox: number; oy: number; children: React.ReactNode; rot?: number }> = ({ s, ox, oy, children, rot = 0 }) => (
  <AbsoluteFill style={{ transformOrigin: `${ox}px ${oy}px`, transform: `scale(${s}) rotate(${rot}deg)` }}>{children}</AbsoluteFill>
);
export const Txt: React.FC<{ x: number; y: number; s: number; c?: string; children: React.ReactNode; rot?: number; f?: number; at0?: number }> = ({ x, y, s, c = "#fff", children, rot = 0, f, at0 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${f !== undefined && at0 !== undefined ? pop(f, at0, 11) : 1})`, fontFamily: FONT, fontSize: s, color: c, WebkitTextStroke: `${Math.max(4, s / 9)}px ${INK}`, paintOrder: "stroke fill", whiteSpace: "pre", textAlign: "center", lineHeight: 1 }}>{children}</div>
);
const ZZZ: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <>
    {[0, 1, 2].map((i) => {
      const t = ((f + i * 20) % 60) / 60;
      return <div key={i} style={{ position: "absolute", left: x + t * 90 * s, top: y - t * 160 * s, fontFamily: FONT, fontSize: (40 + i * 14) * s, color: "#fff", opacity: 1 - t, WebkitTextStroke: `${5 * s}px ${INK}`, paintOrder: "stroke fill" }}>Z</div>;
    })}
  </>
);
export const Sparkles: React.FC<{ f: number; x: number; y: number; r: number; n?: number }> = ({ f, x, y, r, n = 9 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + f / 50, t = ((f + i * 11) % 40) / 40;
      return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * r, top: y + Math.sin(a) * r * 0.8, fontSize: 60, transform: `translate(-50%,-50%) scale(${Math.sin(t * Math.PI)})` }}>✨</div>;
    })}
  </>
);

// ======================= DORMITORIO =======================
export const Stars: React.FC<{ f: number; n: number; w: number; h: number; o?: number }> = ({ f, n, w, h, o = 1 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: rnd(i * 3) * w, top: rnd(i * 7) * h, width: 3 + rnd(i) * 4, height: 3 + rnd(i) * 4, borderRadius: "50%", background: "#fff", opacity: o * (0.4 + 0.6 * Math.abs(Math.sin(f / 30 + i))) }} />
    ))}
  </>
);
/** Dormitorio de noche (dawn 0..1 = amanece por la ventana). Cama, mesita con lámpara y despertador, póster, cortinas. */
const Bedroom: React.FC<{ f: number; dawn?: number; clock?: string; clockC?: string; lamp?: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ f, dawn = 0, clock = "3:17", clockC = RED, lamp = 1, children, front }) => {
  const sky = `linear-gradient(180deg, ${dawn > 0.5 ? "#7EC8FF" : "#0B1238"}, ${dawn > 0.5 ? "#FFD7A0" : "#2B2A6B"})`;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* pared */}
      <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(90deg, #00000000 0 70px, #0000000F 70px 140px), linear-gradient(180deg, ${dawn > 0.5 ? "#9A8FC9" : "#2A2552"}, ${dawn > 0.5 ? "#C8B8E8" : "#3B3370"})` }} />
      {/* ventana */}
      <div style={{ position: "absolute", left: 90, top: 360, width: 430, height: 540, background: sky, border: "22px solid #E8D8C0", borderRadius: 10, overflow: "hidden", boxShadow: "inset 0 0 40px #0006, 0 20px 40px #0005" }}>
        <Stars f={f} n={40} w={430} h={400} o={1 - dawn} />
        <div style={{ position: "absolute", left: 250 - dawn * 60, top: 60 + dawn * 240, width: 110, height: 110, borderRadius: "50%", background: dawn > 0.5 ? "radial-gradient(circle,#FFF4B0,#FFB347)" : "radial-gradient(circle at 35% 35%,#FFFBE8,#E8E0B8)", boxShadow: `0 0 70px ${dawn > 0.5 ? "#FFB347" : "#FFF7C8"}` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 160 }}>
          <div style={{ position: "absolute", inset: 0, transform: "scale(0.35)", transformOrigin: "0 100%" }}><Skyline y={460} color={dawn > 0.5 ? "#6A6FA8" : "#141A3A"} seed={4} windows="#FFE08A" /></div>
        </div>
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 14, background: "#E8D8C0" }} />
        <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 14, background: "#E8D8C0" }} />
      </div>
      {/* luz de luna en la pared */}
      <div style={{ position: "absolute", left: 200, top: 700, width: 700, height: 900, background: `linear-gradient(160deg, ${dawn > 0.5 ? "#FFD7A055" : "#BFD4FF22"}, transparent 70%)`, transform: "skewX(-18deg)", mixBlendMode: "screen" }} />
      {/* cortinas */}
      {[30, 450].map((x, i) => (
        <div key={x} style={{ position: "absolute", left: x + Math.sin(f / 70 + i) * 4, top: 320, width: 130, height: 680, background: "repeating-linear-gradient(90deg,#7A3B6B 0 18px,#913F7E 18px 34px,#6A2F5C 34px 44px)", borderRadius: "0 0 40px 40px", boxShadow: "0 20px 30px #0005" }} />
      ))}
      <div style={{ position: "absolute", left: 10, top: 300, width: 600, height: 34, borderRadius: 17, background: "#C9A26A", border: `5px solid ${INK}` }} />
      {/* póster */}
      <div style={{ position: "absolute", left: 650, top: 420, width: 270, height: 360, background: "linear-gradient(160deg,#2B1B5A,#E2557A)", border: "12px solid #F2E6D0", transform: "rotate(3deg)", boxShadow: "0 16px 30px #0006", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 150 }}>🚀</div>
      {/* suelo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1480, bottom: 0, background: "repeating-linear-gradient(90deg,#5A3A2A 0 120px,#6B4632 120px 240px)", borderTop: `8px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1560, height: 260, borderRadius: "50%", background: "radial-gradient(ellipse,#8E4A6E,#6B3355 70%)", opacity: 0.85 }} />
      {/* cabecero y colchón */}
      <div style={{ position: "absolute", left: 40, top: 960, width: 720, height: 340, background: "linear-gradient(180deg,#8A5A3C,#6B4229)", border: `8px solid ${INK}`, borderRadius: "60px 60px 0 0" }} />
      <div style={{ position: "absolute", left: 120, top: 1100, width: 300, height: 120, background: "linear-gradient(180deg,#FFFFFF,#D8D8EE)", border: `6px solid ${INK}`, borderRadius: 50 }} />
      {/* mesita, lámpara, despertador */}
      <div style={{ position: "absolute", left: 790, top: 1200, width: 250, height: 300, background: "linear-gradient(180deg,#7A4E34,#5E3B26)", border: `7px solid ${INK}`, borderRadius: 14 }}>
        <div style={{ position: "absolute", left: 20, right: 20, top: 110, height: 70, border: `5px solid ${INK}`, borderRadius: 8, background: "#6B4430" }} />
      </div>
      <div style={{ position: "absolute", left: 820, top: 1010, width: 120, height: 110, background: "linear-gradient(180deg,#FFE7A8,#F2B95A)", clipPath: "polygon(20% 0,80% 0,100% 100%,0 100%)", boxShadow: `0 0 ${80 * lamp}px #FFD27A` }} />
      <div style={{ position: "absolute", left: 870, top: 1120, width: 20, height: 80, background: INK }} />
      <div style={{ position: "absolute", left: 720, top: 900, width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle,#FFD27A55,transparent 65%)", opacity: lamp }} />
      <div style={{ position: "absolute", left: 930, top: 1120, padding: "4px 12px", background: "#120A10", border: `5px solid ${INK}`, borderRadius: 12, fontFamily: "Consolas, monospace", fontWeight: 900, fontSize: 46, color: clockC, textShadow: `0 0 14px ${clockC}` }}>{clock}</div>
      {children}
      {/* manta (delante del personaje) */}
      <div style={{ position: "absolute", left: 40, top: 1250, width: 760, height: 280, background: "repeating-linear-gradient(100deg,#4F6BD8 0 60px,#5B78E6 60px 120px)", border: `8px solid ${INK}`, borderRadius: "40px 60px 20px 20px", boxShadow: "inset 0 30px 40px #ffffff22" }} />
      {front}
      {/* tono nocturno */}
      <AbsoluteFill style={{ background: "#0A0830", opacity: 0.28 * (1 - dawn), mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};
/** Persona tumbada en la cama (cabeza en la almohada). */
const Lying: React.FC<{ f: number; look: Look; expr?: React.ComponentProps<typeof Person>["expr"]; tired?: number }> = ({ f, look, expr = "neutral", tired = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(940px,1190px) rotate(-90deg)" }}>
    <Person x={0} ground={0} h={640} look={look} f={f} expr={expr} tired={tired} shadow={false} seed={2} />
  </div>
);

// ======================= CEREBRO-EDIFICIO =======================
const BRAIN_PATH = "M180 420 C120 380 120 260 200 220 C210 140 300 100 370 130 C420 70 520 70 570 120 C640 80 740 110 770 180 C860 190 900 290 860 360 C910 430 870 530 790 540 C770 610 680 640 620 610 C570 660 470 660 430 620 C360 650 260 630 240 560 C160 550 130 470 180 420 Z";
const WIN = Array.from({ length: 8 * 6 }).map((_, i) => [230 + (i % 8) * 78, 170 + Math.floor(i / 8) * 72] as [number, number]);
/** Tu cerebro como edificio de oficinas de noche. off(i) apaga ventanas. */
export const BrainHQ: React.FC<{ f: number; off?: (i: number) => boolean; children?: React.ReactNode; sign?: boolean }> = ({ f, off = () => false, children, sign = true }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#070B2A,#24205A 60%,#3B2A6A)", overflow: "hidden" }}>
    <Stars f={f} n={60} w={1080} h={900} />
    <div style={{ position: "absolute", left: 800, top: 230, width: 130, height: 130, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%,#FFFBE8,#E0D8B0)", boxShadow: "0 0 90px #FFF7C866" }} />
    <div style={{ position: "absolute", inset: 0, transform: "scale(0.56)", transformOrigin: "0 0" }}><Skyline y={2300} color="#15183F" seed={7} windows="#FFE08A" /></div>
    <svg viewBox="0 0 1000 800" style={{ position: "absolute", left: 20, top: 430, width: 1040, height: 832, overflow: "visible" }}>
      <defs>
        <radialGradient id="bhq" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFC2D4" /><stop offset="1" stopColor="#D9708F" /></radialGradient>
        <clipPath id="bclip"><path d={BRAIN_PATH} /></clipPath>
      </defs>
      {/* tronco = torre de entrada */}
      <path d="M540 590 L640 590 L660 800 L520 800Z" fill="#C9607E" stroke={INK} strokeWidth={8} />
      <rect x={560} y={700} width={60} height={100} rx={8} fill="#2A1830" stroke={INK} strokeWidth={6} />
      <path d={BRAIN_PATH} fill="url(#bhq)" stroke={INK} strokeWidth={10} />
      <g clipPath="url(#bclip)">
        {WIN.map(([x, y], i) => {
          const o = off(i);
          return <rect key={i} x={x} y={y} width={46} height={40} rx={6} fill={o ? "#3A2340" : rnd(i) > 0.15 ? "#FFE58A" : "#FFB86B"} stroke="#8E3B5A" strokeWidth={4} opacity={0.95} />;
        })}
        {/* surcos del cerebro */}
        <path d="M300 160 Q360 220 320 300 Q280 380 360 440 M520 120 Q500 220 560 280 Q620 340 560 440 Q520 520 600 590 M720 190 Q680 280 760 340 Q820 400 760 480" stroke="#B4506F" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />
      </g>
      <path d={BRAIN_PATH} fill="none" stroke="#FFE3EC" strokeWidth={6} opacity={0.4} transform="translate(-6 -6)" />
      {/* antena */}
      <path d="M520 80 L520 10" stroke={INK} strokeWidth={8} />
      <circle cx={520} cy={6} r={14} fill={Math.floor(f / 20) % 2 ? RED : "#7A1E1E"} />
    </svg>
    {sign ? (
      <div style={{ position: "absolute", left: 260, top: 400, width: 560, textAlign: "center", fontFamily: FONT, fontSize: 58, color: "#FFF", background: "#1A0E24", border: `7px solid ${PINK}`, borderRadius: 22, padding: "8px 0", boxShadow: `0 0 30px ${PINK}`, opacity: Math.floor(f / 7) % 31 === 0 ? 0.4 : 1 }}>🧠 TU CEREBRO S.A.</div>
    ) : null}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1262, bottom: 0, background: "linear-gradient(180deg,#2A2440,#141022)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1380, height: 14, background: "repeating-linear-gradient(90deg,#FFE58A 0 80px,transparent 80px 160px)", opacity: 0.6 }} />
    {children}
  </AbsoluteFill>
);
const Van: React.FC<{ x: number; f: number }> = ({ x, f }) => (
  <div style={{ position: "absolute", left: x, top: 1130 + Math.abs(Math.sin(f / 4)) * 3, width: 440, height: 230 }}>
    <div style={{ position: "absolute", left: 0, top: 30, width: 440, height: 160, background: "linear-gradient(180deg,#FFFFFF,#D8E2F0)", border: `8px solid ${INK}`, borderRadius: "30px 70px 20px 20px" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, height: 26, background: "#3FA7FF" }} />
      <div style={{ position: "absolute", left: 30, top: 18, fontFamily: FONT, fontSize: 40, color: INK }}>🧹 LIMPIEZA</div>
      <div style={{ position: "absolute", right: 20, top: 14, width: 90, height: 56, background: "#9FD6FF", border: `6px solid ${INK}`, borderRadius: "10px 40px 6px 6px" }} />
    </div>
    {[70, 330].map((wx) => <div key={wx} style={{ position: "absolute", left: wx, top: 160, width: 74, height: 74, borderRadius: "50%", background: "radial-gradient(circle,#999 0 30%,#222 32%)", border: `7px solid ${INK}`, transform: `rotate(${f * 12}deg)` }} />)}
  </div>
);

// ======================= OFICINA 3D (dentro de la cabeza) =======================
// suelo, techo y paredes siempre detrás de las personas; mesas y monitores se ordenan con ellas por profundidad
const isBg = (p: Poly) => p.pts.every((q) => q[1] >= FLOOR) || p.pts.every((q) => q[1] <= CEIL) || p.pts.every((q) => Math.abs(q[0]) >= 719) || p.pts.every((q) => q[2] >= 2197);
const Brain: React.FC<{ c: Cam; fog?: number; sprites?: (Sprite | null)[] }> = ({ c, fog = 2600, sprites }) => <World c={c} polys={BRAIN} fog={fog} light={LIGHT} amb={0.5} sprites={sprites} bg={isBg} />;
/** Sprite en el punto (x, y, z) del mundo; un poco adelantado para quedar delante de su propia mesa. */
const at3 = (c: Cam, x: number, z: number, node: React.ReactNode, y = FLOOR): Sprite | null => { const p = proj(c, [x, y, z]); return p ? [p.d - 25, node] : null; };
const who = (c: Cam, f: number, x: number, z: number, look: Look, o: Omit<React.ComponentProps<typeof Who>, "c" | "f" | "x" | "z" | "look"> = {}) => at3(c, x, z, <Who c={c} f={f} x={x} z={z} look={look} {...o} />);
const Clock3D: React.FC<{ c: Cam; f: number; text: string; color?: string }> = ({ c, f, text, color = RED }) => {
  const p = proj(c, [0, -235, 2195]);
  if (!p) return null;
  return <div style={{ position: "absolute", left: p.sx, top: p.sy, transform: `translate(-50%,-50%) scale(${p.s * 1.1})`, background: "#120A10", border: `8px solid ${INK}`, borderRadius: 18, padding: "8px 26px", fontFamily: "Consolas, monospace", fontWeight: 900, fontSize: 96, color, textShadow: `0 0 18px ${color}`, opacity: Math.floor(f / 30) % 2 ? 1 : 0.92 }}>{text}</div>;
};
const BAGS: V3[] = Array.from({ length: 26 }).map((_, i) => [(rnd(i * 3) - 0.5) * 1200, FLOOR, 750 + rnd(i * 7) * 1300]);
const bags = (c: Cam, n: number, f: number, fall = 0): (Sprite | null)[] =>
  BAGS.slice(0, Math.floor(n)).map((b, i) => {
    const p = proj(c, b);
    if (!p) return null;
    const drop = fall ? Math.max(0, 1 - (f - fall - i * 4) / 14) : 0; // cae desde el techo
    return [p.d - 25, (
      <div style={{ position: "absolute", left: p.sx, top: p.sy - drop * 900 * p.s, transform: `translate(-50%,-100%) scale(${p.s * (0.8 + rnd(i) * 0.5)})`, transformOrigin: "50% 100%", width: 120, height: 130 }}>
        <div style={{ position: "absolute", left: 4, top: 26, width: 112, height: 104, borderRadius: "46% 46% 30% 30%", background: "radial-gradient(circle at 35% 30%, #4E5A44, #1E241A 70%)", border: `5px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 44, top: 0, width: 32, height: 34, background: "#2E3628", border: `5px solid ${INK}`, borderRadius: "40% 40% 10% 10%" }} />
      </div>
    )];
  });
const OfficeView: React.FC<{ f: number; c: Cam; power?: number; sprites?: (Sprite | null)[]; children?: React.ReactNode }> = ({ f, c, power = 1, sprites, children }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Sky f={f} snow={0} night={1} />
    <Brain c={c} sprites={sprites} />
    <Panels c={c} f={f} power={power} />
    {children}
  </AbsoluteFill>
);

// ======================= OTROS LUGARES =======================
const Lab: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg,#00000010 0 2px,transparent 2px 90px), repeating-linear-gradient(90deg,#00000010 0 2px,transparent 2px 90px), linear-gradient(180deg,#BFE6E8,#8FC9CF)", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1480, bottom: 0, background: "linear-gradient(180deg,#E8EEF2,#B8C4CC)", borderTop: `8px solid ${INK}` }} />
    <div style={{ position: "absolute", left: 140, top: 300, width: 800, textAlign: "center", fontFamily: FONT, fontSize: 52, color: "#fff", background: "#2E6F86", border: `7px solid ${INK}`, borderRadius: 20, padding: "10px 0" }}>🧪 PRUEBA DE REFLEJOS</div>
    <div style={{ position: "absolute", left: 470, top: 420, width: 140, height: 60, background: "#555", border: `6px solid ${INK}`, borderRadius: "0 0 30px 30px" }} />
    {children}
  </AbsoluteFill>
);
/** Copa de vino que se llena (k 0..1). */
const WineGlass: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => (
  <svg viewBox="0 0 200 360" style={{ position: "absolute", left: x - 100 * s, top: y - 180 * s, width: 200 * s, height: 360 * s, overflow: "visible" }}>
    <defs><clipPath id={`wg${x}`}><path d="M30 20 Q20 150 100 190 Q180 150 170 20Z" /></clipPath></defs>
    <path d="M30 20 Q20 150 100 190 Q180 150 170 20Z" fill="#FFFFFF22" />
    <rect x={0} y={190 - 170 * k} width={200} height={200} fill="#9E1B3E" clipPath={`url(#wg${x})`} />
    <ellipse cx={100} cy={190 - 170 * k} rx={70 * Math.min(1, 0.4 + k)} ry={8} fill="#C9345C" clipPath={`url(#wg${x})`} />
    <path d="M30 20 Q20 150 100 190 Q180 150 170 20Z" fill="none" stroke={INK} strokeWidth={7} />
    <path d="M100 190 L100 320 M50 330 Q100 310 150 330" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M52 40 Q44 110 70 150" stroke="#fff" strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" />
  </svg>
);
/** Película vieja: grano, rayas, parpadeo y viñeta. */
export const Film: React.FC<{ f: number }> = ({ f }) => (
  <>
    {[0, 1, 2].map((i) => (rnd(Math.floor(f / 3) * 7 + i) > 0.55 ? <div key={i} style={{ position: "absolute", left: rnd(Math.floor(f / 3) + i * 13) * 1080, top: 0, bottom: 0, width: 2, background: "#fff8", opacity: 0.5 }} /> : null))}
    {Array.from({ length: 10 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(f * 3 + i) * 1080, top: rnd(f * 5 + i * 2) * 1920, width: 5, height: 5, borderRadius: "50%", background: "#2A1E10", opacity: 0.6 }} />)}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 45%, #1A1006cc 100%)", opacity: 0.9 + Math.sin(f * 1.7) * 0.06 }} />
    <AbsoluteFill style={{ background: "#FFF3D0", opacity: 0.04 + rnd(f) * 0.05, mixBlendMode: "overlay" }} />
  </>
);
/** Calle de San Diego en 1964 (se tiñe de sepia desde fuera). */
const Street64: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#9FCBEA,#F2DDB0)", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 700, top: 360, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle,#FFF4B0,#FFD27A)", boxShadow: "0 0 80px #FFE9A0" }} />
    {[[-40, 760, "#E8C9A0"], [300, 800, "#D9B48A"], [640, 770, "#E2C2A8"]].map(([x, y, c], i) => (
      <div key={i} style={{ position: "absolute", left: x as number, top: y as number, width: 380, height: 520 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, borderLeft: "190px solid transparent", borderRight: "190px solid transparent", borderBottom: `150px solid #8A5A3C` }} />
        <div style={{ position: "absolute", left: 30, top: 150, width: 320, height: 370, background: c as string, border: `6px solid ${INK}` }}>
          <div style={{ position: "absolute", left: 40, top: 60, width: 90, height: 90, background: "#7FB2D8", border: `6px solid ${INK}` }} />
          <div style={{ position: "absolute", right: 40, top: 60, width: 90, height: 90, background: "#7FB2D8", border: `6px solid ${INK}` }} />
          <div style={{ position: "absolute", left: 125, bottom: 0, width: 70, height: 140, background: "#6B4229", border: `6px solid ${INK}` }} />
        </div>
      </div>
    ))}
    {[180, 900].map((x, i) => <div key={x} style={{ position: "absolute", left: x, top: 560 + i * 30, fontSize: 300, transform: `rotate(${Math.sin(f / 40 + i) * 3}deg)`, transformOrigin: "50% 100%" }}>🌴</div>)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1290, bottom: 0, background: "linear-gradient(180deg,#9A9080,#6E6658)", borderTop: `8px solid ${INK}` }} />
    {/* coche de los 60 */}
    <div style={{ position: "absolute", left: ease(f, 0, 400, 1100, -500), top: 1180, width: 460, height: 170 }}>
      <div style={{ position: "absolute", left: 90, top: 0, width: 260, height: 80, background: "#7FC8C0", border: `7px solid ${INK}`, borderRadius: "60px 60px 0 0" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 460, height: 80, background: "#5FB0A6", border: `7px solid ${INK}`, borderRadius: "40px 60px 20px 20px" }} />
      {[60, 330].map((wx) => <div key={wx} style={{ position: "absolute", left: wx, top: 110, width: 70, height: 70, borderRadius: "50%", background: "radial-gradient(circle,#ddd 0 30%,#222 32%)", border: `6px solid ${INK}` }} />)}
    </div>
    {children}
  </AbsoluteFill>
);
const Analog: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => (
  <svg viewBox="-110 -110 220 220" style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2 }}>
    <circle r={100} fill="#FFF8EC" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-82} x2={0} y2={-70} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-48} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${t * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-72} stroke={RED} strokeWidth={6} strokeLinecap="round" transform={`rotate(${t * 360})`} />
    <circle r={8} fill={INK} />
  </svg>
);
/** Filtro que "derrite" lo que envuelve (alucinación). */
const Melt: React.FC<{ f: number; amt: number; children: React.ReactNode }> = ({ f, amt, children }) => (
  <AbsoluteFill>
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <filter id="melt"><feTurbulence type="turbulence" baseFrequency="0.004 0.012" numOctaves={2} seed={Math.floor(f / 5) % 40} /><feDisplacementMap in="SourceGraphic" scale={amt} /></filter>
    </svg>
    <AbsoluteFill style={{ filter: amt > 1 ? "url(#melt)" : undefined }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);
const Elephant: React.FC<{ f: number; x: number; y: number; s: number }> = ({ f, x, y, s }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${s}) rotate(${Math.sin(f / 8) * 4}deg)`, transformOrigin: "50% 100%", fontSize: 300, filter: `drop-shadow(0 0 30px #FF6FD8) drop-shadow(${8 + Math.sin(f / 5) * 6}px 0 0 #00E5FF88)` }}>
    <div style={{ transform: "scaleX(-1)" }}>🐘</div>
  </div>
);
export const Calendar: React.FC<{ f: number; x: number; y: number; n: number; label: string; top?: string; s?: number; sepia?: boolean }> = ({ f, x, y, n, label, top = "CALENDARIO", s = 1, sepia }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 520, height: 520, transform: `translate(-50%,-50%) scale(${s}) perspective(1300px) rotateY(${Math.sin(f / 45) * 10}deg) rotateX(${8 + Math.cos(f / 60) * 3}deg)`, background: "linear-gradient(160deg,#FFF8EC,#F0E2C8)", border: `10px solid ${INK}`, borderRadius: 30, boxShadow: "0 40px 80px #000a", filter: sepia ? SEP : undefined }}>
    <div style={{ background: RED, borderRadius: "20px 20px 0 0", padding: 14, textAlign: "center", fontFamily: FONT, fontSize: 50, color: "#fff" }}>{top}</div>
    <div style={{ textAlign: "center", fontFamily: FONT, fontSize: 170, color: INK, marginTop: 30 }}>{n}</div>
    <div style={{ textAlign: "center", fontFamily: FONT, fontSize: label.length > 11 ? 42 : 60, color: INK }}>{label}</div>
  </div>
);

// ======================= PLANOS =======================
// -- hook
const shBedStare = (f: number) => { // cerca: tú en la cama con los ojos como platos y el despertador en rojo
  const z = ease(f, 0, 200, 1.5, 1.75);
  return (
    <Frame s={z} ox={600} oy={1000}>
      <Bedroom f={f}>
        <Person x={430} ground={1520} h={760} look={HERO} f={f} expr="shock" tired={0.15} shadow={false} seed={1} />
      </Bedroom>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 960px 1150px, ${RED}33, transparent 30%)` }} />
    </Frame>
  );
};
const shBedDecide = (f: number) => {
  const s0 = at("h1", 0.24);
  return (
    <Bedroom f={f}>
      <Person x={430} ground={1560 - pop(f, s0, 9) * 60} h={820} look={HERO} f={f} expr="happy" pose="wave" tired={0.15} shadow={false} seed={1} lean={Math.sin(f / 9) * 3} />
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 830 + i * 70, top: 1080 - pop(f, s0 + 10 + i * 6) * 20, fontSize: 90, transform: `scale(${pop(f, s0 + 10 + i * 6)}) rotate(${(i - 1) * 12}deg)` }}>🥤</div>)}
      <div style={{ position: "absolute", left: 140, top: 560, width: 800, transform: `scale(${pop(f, s0 + 6, 10)}) rotate(-3deg)`, background: "#fff", border: `8px solid ${INK}`, borderRadius: 40, padding: "20px 0", textAlign: "center", fontFamily: FONT, fontSize: 64, color: INK }}>¡NUNCA MÁS<br />VOY A DORMIR!</div>
    </Bedroom>
  );
};
const shDive = (f: number) => { // la cámara se mete en tu cabeza y aparece tu cerebro-edificio
  const s0 = at("h1", 0.47);
  const k = ease(f, s0, s0 + 34, 0, 1);
  if (k < 1) {
    return (
      <Frame s={1 + k * 3.2} ox={430} oy={880}>
        <Bedroom f={f}><Person x={430} ground={1520} h={760} look={HERO} f={f} expr="neutral" tired={0.2} shadow={false} seed={1} /></Bedroom>
        <AbsoluteFill style={{ background: "#FFB8CC", opacity: ease(k, 0.75, 1, 0, 0.6) }} />
      </Frame>
    );
  }
  return <Frame s={ease(f, s0 + 34, s0 + 110, 0.75, 1.15)} ox={540} oy={800}><BrainHQ f={f} /></Frame>;
};
const shKeyboard = (f: number) => {
  const drop = at("h1", 0.77);
  const sleep = ease(f, drop, drop + 10, 0, 1);
  const c: Cam = { x: 300 + Math.sin(f / 60) * 8, y: -40, z: 870, yaw: 0.02, pitch: 0.13 };
  const p = proj(c, [285, FLOOR - 120, 1185]);
  return (
    <OfficeView f={f} c={c} sprites={[at3(c, 0, 2190, <Clock3D c={c} f={f} text="3:17" />, -235), ...TEAM.map(([x, z, lk, s]) => who(c, f, x, z, lk, { expr: "worried", seed: s })), who(c, f, 285, 1185, HERO, { floor: FLOOR + 24 + sleep * 20, expr: sleep > 0.5 ? "neutral" : "worried", tired: 0.3 + sleep * 0.7, lean: sleep * 9, seed: 1 })]}>
      {sleep > 0.5 && p ? <ZZZ x={p.sx + 40} y={p.sy - 40} f={f} s={Math.min(0.9, p.s * 0.8)} /> : null}
      <Hud f={f} start={at("h1", 0.63)} text="🧠 DENTRO DE TU CABEZA" color={PINK} />
      {sleep > 0.5 ? <Banner f={f} start={drop + 4} text="⌨️ aaaaaaaaaaaaaa" y={1180} size={58} color={CYAN} rot={0} /> : null}
    </OfficeView>
  );
};
const shPlus8 = (f: number) => {
  const s0 = L("h2").from;
  return (
    <Bedroom f={f} clock="+8 H" clockC={GRN}>
      <Person x={430} ground={1520 + Math.abs(Math.sin(f / 7)) * -40} h={780} look={HERO} f={f} expr="happy" pose="open" tired={0.2} shadow={false} seed={1} />
      {Array.from({ length: 24 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: ((f - s0) * (4 + rnd(i * 2) * 5) + rnd(i * 3) * 900) % 1600, width: 22, height: 34, background: ["#FFD23F", "#7CFF8A", "#FF8FB8", "#9FE4FF"][i % 4], transform: `rotate(${f * 6 + i * 40}deg)` }} />)}
      <Analog x={540} y={620} r={190 * pop(f, s0 + 4)} t={(f - s0) / 12} />
      <Banner f={f} start={at("h2", 0.1)} text="+8 HORAS AL DÍA" y={1170} size={80} color={GRN} rot={-3} />
    </Bedroom>
  );
};
const shPlus122 = (f: number) => {
  const s0 = at("h2", 0.32);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #2E5A3A, #0B1A10 75%)" }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const t = ((f - s0) * 0.02 + rnd(i)) % 1;
        return <div key={i} style={{ position: "absolute", left: 540 + (rnd(i * 5) - 0.5) * 1300 * t, top: 820 - t * 700 + (rnd(i * 7) - 0.5) * 400, width: 150, height: 170, background: "#FFF8EC", border: `5px solid ${INK}`, borderTop: `30px solid ${RED}`, transform: `rotate(${t * 400 + i * 30}deg) scale(${0.4 + t})`, opacity: 1 - t, fontFamily: FONT, fontSize: 70, color: INK, textAlign: "center" }}>{1 + ((i * 37) % 31)}</div>;
      })}
      <Calendar f={f} x={540} y={820} n={Math.round(ease(f, s0, s0 + 50, 0, 122))} label="DÍAS MÁS AL AÑO" s={pop(f, s0, 12)} />
    </AbsoluteFill>
  );
};
const shMystery = (f: number) => {
  const s0 = at("h2", 0.58);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #3A2E22, #0E0A06 75%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 140, top: 450, width: 800, height: 800, transform: `scale(${pop(f, s0)})`, filter: "brightness(0) drop-shadow(0 0 30px #FFD27A)" }}>
        <Person x={400} ground={800} h={760} look={RANDY} f={f} expr="neutral" shadow={false} seed={6} />
      </div>
      <Txt x={540} y={700} s={260} c={YEL} f={f} at0={s0 + 10}>?</Txt>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", transform: `scale(${pop(f, s0 + 16, 12)})` }}>
        <div style={{ background: "#12101A", border: `6px solid ${YEL}`, borderRadius: 26, padding: "14px 30px", fontFamily: FONT, fontSize: 52, color: YEL }}>EL RÉCORD REAL: AL FINAL 👀</div>
      </div>
      <Film f={f} />
    </AbsoluteFill>
  );
};
// -- limpieza
const shHQ = (f: number) => <Frame s={ease(f, L("a1").from, at("a1", 0.25), 1.15, 0.95)} ox={540} oy={900}><BrainHQ f={f} /></Frame>;
const shVan = (f: number) => {
  const s0 = at("a1", 0.2);
  return (
    <Frame s={1.35} ox={560} oy={1250}>
      <BrainHQ f={f} sign={false}>
        <Van x={ease(f, s0, s0 + 50, 1200, 640)} f={f} />
        {[0, 1].map((i) => <Person key={i} x={ease(f, s0 + 50, s0 + 100, 900, 520 + i * 90)} ground={1330} h={260} look={i ? CREW2 : CREW} f={f} expr="happy" pose={i ? "idle" : "hold"} walk={0.3} seed={9 + i}>{i ? null : <text x={-20} y={30} fontSize={70}>🧹</text>}</Person>)}
      </BrainHQ>
    </Frame>
  );
};
const shTrash = (f: number) => {
  const s0 = at("a1", 0.56);
  const c: Cam = { x: -100 + Math.sin(f / 70) * 15, y: -40, z: 300 + (f - s0) * 0.6, yaw: -0.1, pitch: 0.08 };
  return (
    <OfficeView f={f} c={c} sprites={[...TEAM.slice(0, 3).map(([x, z, lk, s]) => who(c, f, x, z, lk, { expr: "neutral", seed: s })), ...bags(c, ease(f, s0, s0 + 90, 0, 10), f, s0)]}>
      <Hud f={f} start={s0 + 4} text="🧠 TU CEREBRO" color={PINK} />
      <Banner f={f} start={s0 + 10} text="BASURA DEL DÍA 🗑️" y={1180} size={80} color="#fff" rot={2} />
    </OfficeView>
  );
};
const shDoor = (f: number) => {
  const shut = at("a1", 0.9);
  const c: Cam = { x: -220, y: -25, z: 600 + Math.sin(f / 50) * 10, yaw: -0.42, pitch: 0.05 };
  const door = proj(c, [-718, -60, 1200]);
  return (
    <OfficeView f={f} c={c} sprites={[door ? at3(c, -718, 1200, (
        <div style={{ position: "absolute", left: door.sx + shake(f, shut, 20, 14), top: door.sy, transform: `translate(-50%,-50%) scale(${door.s})`, width: 300, height: 460, background: "linear-gradient(90deg,#6A4A34,#8A6248)", border: `10px solid ${INK}`, borderRadius: 12 }}>
          <div style={{ position: "absolute", left: 20, right: 20, top: 40, background: "#fff", border: `6px solid ${INK}`, borderRadius: 10, textAlign: "center", fontFamily: FONT, fontSize: 40, color: INK, padding: 8 }}>🧹 LIMPIEZA</div>
          {f >= shut ? <div style={{ position: "absolute", left: 90, top: 100, fontSize: 120, transform: `scale(${pop(f, shut, 9)})` }}>🔒</div> : null}
          {f >= shut + 12 ? <div style={{ position: "absolute", left: -30, right: -30, top: 225, transform: `rotate(-12deg) scale(${pop(f, shut + 12, 10)})`, background: RED, border: `6px solid ${INK}`, textAlign: "center", fontFamily: FONT, fontSize: 46, color: "#fff", padding: 8 }}>CERRADO</div> : null}
        </div>
      ), -60) : null, who(c, f, -560, 1060, CREW, { expr: f >= shut ? "shock" : "happy", pose: "hold", seed: 9, hand: <text x={-20} y={30} fontSize={70}>🧹</text> }), who(c, f, -600, 1380, CREW2, { expr: f >= shut ? "sad" : "smile", seed: 10 })]}>
    </OfficeView>
  );
};
// -- copas
const shReflex = (f: number) => {
  const s0 = L("a2").from, hit = at("a2", 0.45);
  const by = f < hit ? ease(f, s0 + 20, hit, 470, 860) : 860 + Math.min(400, (f - hit) * 9);
  const bx = f < hit ? 540 : 540 + (f - hit) * 12;
  return (
    <Lab>
      <Person x={540 + shake(f, hit, 18, 12)} ground={1560} h={900} look={HERO} f={f} expr={f < hit ? "worried" : "shock"} pose="idle" pose2="open" poseT={ease(f, hit + 4, hit + 14, 0, 1)} tired={0.45} seed={1} />
      <div style={{ position: "absolute", left: bx - 55, top: by - 55, width: 110, height: 110, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%,#FF9A9A,#D92B2B)", border: `7px solid ${INK}` }} />
      {f >= hit ? <div style={{ position: "absolute", left: 420, top: 640, fontSize: 90, transform: `rotate(${f * 8}deg)` }}>💫</div> : null}
      <Hud f={f} start={s0 + 4} text="⏱️ HORA 17" color={YEL} />
      <div style={{ position: "absolute", left: 760, top: 560, width: 70, height: 420, background: "#fff", border: `6px solid ${INK}`, borderRadius: 20, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${ease(f, s0, hit + 20, 95, 45)}%`, background: "linear-gradient(0deg,#3CCB6B,#FFD23F)" }} />
      </div>
      <Txt x={795} y={1020} s={34} c="#fff">REFLEJOS</Txt>
    </Lab>
  );
};
const shTwoGlasses = (f: number) => {
  const s0 = at("a2", 0.6);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #5A2240, #12060E 75%)", overflow: "hidden" }}>
      {Array.from({ length: 12 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i * 4) * 1080, top: 200 + rnd(i * 6) * 1300, width: 120, height: 120, borderRadius: "50%", background: ["#FFB347", "#FF6FA8", "#9FE4FF"][i % 3], opacity: 0.18, filter: "blur(18px)" }} />)}
      <WineGlass x={360} y={820} k={ease(f, s0, s0 + 40, 0, 0.75)} s={1.5} />
      <WineGlass x={720} y={820} k={ease(f, s0 + 14, s0 + 54, 0, 0.75)} s={1.5} />
      <Txt x={540} y={1250} s={92} c={PINK} f={f} at0={s0 + 30} rot={-3}>= 2 COPAS</Txt>
    </AbsoluteFill>
  );
};
const Drunk: React.FC<{ f: number; k: number; children: React.ReactNode }> = ({ f, k, children }) => (
  <AbsoluteFill style={{ transform: `rotate(${Math.sin(f / 23) * 2.2 * k}deg) translateX(${Math.sin(f / 31) * 18 * k}px) scale(${1 + 0.03 * k})`, filter: k > 0.05 ? `blur(${1.4 * k}px)` : undefined }}>
    {children}
    {k > 0.05 ? <AbsoluteFill style={{ transform: `translate(${14 * k + Math.sin(f / 17) * 10 * k}px, ${4 * k}px)`, opacity: 0.28 * k, mixBlendMode: "screen" }}>{children}</AbsoluteFill> : null}
  </AbsoluteFill>
);
const shDrunkFace = (f: number) => (
  <Drunk f={f} k={1}>
    <Frame s={1.7} ox={430} oy={950}>
      <Bedroom f={f} clock="HORA 24" clockC={YEL} lamp={0.7}>
        <Person x={430} ground={1520} h={760} look={HERO} f={f} expr="shy" lean={Math.sin(f / 11) * 9} tired={0.75} shadow={false} seed={1} />
      </Bedroom>
    </Frame>
  </Drunk>
);
const shFourGlasses = (f: number) => (
  <>
    {shDrunkFace(f)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", justifyContent: "center", gap: 10 }}>
      {Array.from({ length: 4 }).map((_, i) => <div key={i} style={{ fontSize: 110, transform: `scale(${pop(f, L("b1").from + 6 + i * 8, 12)}) rotate(${Math.sin(f / 12 + i) * 10}deg)`, filter: "drop-shadow(0 8px 0 #0006)" }}>🍷</div>)}
    </div>
    <Hud f={f} start={L("b1").from + 4} text="⏱️ HORA 24" color={YEL} />
  </>
);
const shTyping = (f: number) => {
  const s0 = at("b1", 0.55);
  const tt = (f - s0) % 70, n = tt < 40 ? Math.floor(tt / 3) : Math.max(0, 13 - Math.floor((tt - 40) / 2));
  return (
    <Drunk f={f} k={0.8}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%,#2A2A5A,#0A0A1A 80%)" }}>
        <div style={{ position: "absolute", left: 90, right: 90, top: 520, height: 560, transform: `perspective(1200px) rotateX(8deg) rotateY(${-8 + Math.sin(f / 30) * 4}deg)`, background: "#0E1428", border: "24px solid #2A2A34", borderRadius: 30, boxShadow: "0 0 100px #5A9BFF66", padding: 50, fontFamily: "Consolas, monospace", fontSize: 70, color: "#CFE3FF" }}>
          {"hola equipo".slice(0, n)}<span style={{ opacity: Math.floor(f / 15) % 2 }}>|</span>
          <div style={{ position: "absolute", left: 50, bottom: 40, fontSize: 40, color: "#FF8FA0" }}>{tt >= 40 ? "⌫ ⌫ ⌫ ⌫" : ""}</div>
        </div>
        <div style={{ position: "absolute", left: 60, right: 60, top: 1140, height: 220, background: "linear-gradient(180deg,#3A3A48,#22222C)", border: `8px solid ${INK}`, borderRadius: 24, transform: "perspective(900px) rotateX(40deg)" }}>
          {Array.from({ length: 30 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 30 + (i % 10) * 92, top: 20 + Math.floor(i / 10) * 64, width: 80, height: 52, background: (Math.floor(f / 4) + i * 7) % 11 === 0 ? "#9FE4FF" : "#555566", borderRadius: 8 }} />)}
        </div>
      </AbsoluteFill>
    </Drunk>
  );
};
// -- micro
const offBlock = (f: number, s0: number) => (i: number) => {
  const col = i % 8, t = (f - s0 + Math.floor(col / 2) * 23) % 80;
  return f > s0 + 10 && t < 30;
};
const shMicroHQ = (f: number) => {
  const s0 = L("b2").from;
  return (
    <Frame s={1.0} ox={540} oy={900}>
      <BrainHQ f={f} off={offBlock(f, s0)} />
      <Banner f={f} start={s0 + 20} text="MICROSUEÑO ⏸️" y={1330} size={100} color={CYAN} rot={-3} />
    </Frame>
  );
};
const shMicroOffice = (f: number) => {
  const s0 = at("b2", 0.32);
  const c: Cam = { x: -150 + Math.sin(f / 80) * 20, y: -60, z: 690 + (f - s0) * 0.5, yaw: -0.05 + Math.sin(f / 60) * 0.03, pitch: 0.12 };
  const off = (i: number) => ((f - s0 + i * 37) % 95) < 28;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sky f={f} snow={0} night={1} />
      <Brain c={c} sprites={TEAM.map(([x, z, lk, s], i) => who(c, f, x, z, lk, { expr: off(i) ? "sad" : "shock", lean: off(i) ? 30 : 0, seed: s }))} />
      <World c={c} fog={2600} polys={DESKS.map(([x, z], i) => ({ pts: [[x - 110, CEIL + 1, z - 40], [x + 110, CEIL + 1, z - 40], [x + 110, CEIL + 1, z + 40], [x - 110, CEIL + 1, z + 40]] as V3[], color: off(i) ? "#3A3036" : "#FFFDF2", glow: !off(i) }))} />
      {TEAM.map(([x, z], i) => { const p = proj(c, [x, FLOOR - 190, z]); return off(i) && p && p.d > 80 ? <ZZZ key={i} x={p.sx + 30} y={p.sy - 30} f={f} s={Math.min(1, p.s * 1.1)} /> : null; })}
    </AbsoluteFill>
  );
};
const shStare = (f: number, label = true) => { // ojos abiertos... y el cerebro apagándose a ratos
  const blackout = Math.floor(f / 18) % 3 === 0 ? 0.75 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Frame s={2.3} ox={430} oy={880}>
        <Bedroom f={f} lamp={0.5}><Person x={430} ground={1520} h={760} look={HERO} f={f} expr="shock" tired={0.9} shadow={false} seed={1} /></Bedroom>
      </Frame>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, transparent 18%, #000 60%)", opacity: blackout }} />
      {label ? <Txt x={540} y={1330} s={72} c={YEL} rot={2}>👁️ OJOS ABIERTOS 👁️</Txt> : null}
    </AbsoluteFill>
  );
};
// -- día 4
const shOverflow = (f: number) => {
  const s0 = L("c1").from;
  const c: Cam = { x: Math.sin(f / 70) * 20, y: -40, z: 260 + (f - s0) * 0.35, yaw: 0.02, pitch: 0.08 };
  return (
    <OfficeView f={f} c={c} power={0.7} sprites={[...bags(c, 26, f, s0), ...TEAM.slice(0, 3).map(([x, z, lk, s]) => who(c, f, x, z, lk, { expr: "sad", seed: s }))]}>
      <Hud f={f} start={s0 + 4} text="📅 DÍA 4" color={RED} />
      <Banner f={f} start={s0 + 40} text="YA NO CABE 🗑️" y={1180} size={86} color="#fff" rot={-2} />
    </OfficeView>
  );
};
const shMeltRoom = (f: number, ele = false, label = true) => {
  const s0 = at("c1", 0.45), e0 = at("c1", 0.66);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `hue-rotate(${Math.sin(f / 20) * 30}deg) saturate(1.4)` }}><Melt f={f} amt={ease(f, s0, s0 + 30, 0, 45)}>
        <Bedroom f={f} clock="DÍA 4" clockC={RED}>
          <Person x={430} ground={1520} h={760} look={HERO} f={f} expr="shock" tired={1} shadow={false} seed={1} />
        </Bedroom>
      </Melt></AbsoluteFill>
      {ele ? <Elephant f={f} x={ease(f, e0, e0 + 90, 1150, 700)} y={1470} s={1.5} /> : null}
      {ele && label ? <Banner f={f} start={e0 + 30} text="¿¿¿ESO ES REAL???" y={1190} size={72} color="#FF8FE0" rot={-4} /> : null}
    </AbsoluteFill>
  );
};
// -- récord 1964
const shTitle64 = (f: number) => {
  const s0 = L("c2").from;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: SEP }}><Street64 f={f} /></AbsoluteFill>
      <div style={{ position: "absolute", left: 140, right: 140, top: 520, padding: "26px 0", textAlign: "center", background: "#1A1208dd", border: `6px solid ${SEPIA}`, fontFamily: "Georgia, serif", color: SEPIA, transform: `scale(${pop(f, s0 + 4, 14)})` }}>
        <div style={{ fontSize: 46, letterSpacing: 8 }}>SAN DIEGO</div>
        <div style={{ fontSize: 140, fontWeight: 900 }}>1964</div>
      </div>
      <Film f={f} />
      <Hud f={f} start={s0 + 4} text="📰 HISTORIA REAL" color={SEPIA} />
    </AbsoluteFill>
  );
};
const shRandy = (f: number) => {
  const s0 = at("c2", 0.14);
  const day = Math.min(11, 1 + Math.floor(ease(f, s0 + 20, at("c2", 0.55), 0, 11)));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: SEP }}>
        <Street64 f={f + 200}>
          <Person x={420} ground={1450} h={900} look={RANDY} f={f} expr={day > 6 ? "worried" : "smile"} pose="wave" tired={day / 12} seed={6} />
          <div style={{ position: "absolute", left: 640, top: 560, width: 320, height: 360, background: "#FFF8EC", border: `8px solid ${INK}`, borderTop: `50px solid ${RED}`, textAlign: "center", fontFamily: FONT, color: INK, transform: `rotate(${(day % 2) * 4 - 2}deg)` }}>
            <div style={{ fontSize: 50, marginTop: 20 }}>DÍA</div>
            <div style={{ fontSize: 190, lineHeight: 1 }}>{day}</div>
          </div>
        </Street64>
      </AbsoluteFill>
      <Txt x={540} y={1330} s={54} c={SEPIA}>RANDY GARDNER, 17 AÑOS</Txt>
      <Film f={f} />
    </AbsoluteFill>
  );
};
const shPaper = (f: number) => {
  const s0 = at("c2", 0.55);
  const hours = Math.round(ease(f, s0 + 10, at("c2", 0.88), 0, 264));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #3A2E22, #0E0A06 75%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 520, height: 760, transform: `perspective(1400px) rotateZ(${ease(f, s0, s0 + 25, 720, -3)}deg) scale(${ease(f, s0, s0 + 25, 0.1, 1)})`, background: `linear-gradient(170deg, ${SEPIA}, #D9C49A)`, border: "8px solid #3A2A18", borderRadius: 8, boxShadow: "0 40px 80px #000c", padding: "30px 40px", fontFamily: "Georgia, serif", color: "#2A1E10" }}>
        <div style={{ fontSize: 34, letterSpacing: 6, borderBottom: "4px double #2A1E10", textAlign: "center", paddingBottom: 8 }}>SAN DIEGO · 1964</div>
        <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.02, marginTop: 24, textAlign: "center" }}>ESTUDIANTE DE 17 AÑOS NO DUERME EN 11 DÍAS</div>
        <div style={{ fontSize: 150, fontWeight: 900, textAlign: "center", marginTop: 30, fontFamily: "Consolas, monospace", color: "#8A1E10" }}>{hours} h</div>
      </div>
      <Film f={f} />
    </AbsoluteFill>
  );
};
const shElevenDays = (f: number) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #3A2E22, #0E0A06 75%)" }}>
    <Calendar f={f} x={540} y={850} n={11} label="DÍAS SIN DORMIR" top="1964" s={pop(f, at("c2", 0.86), 10)} sepia />
    <Film f={f} />
  </AbsoluteFill>
);
const shWhat = (f: number) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <AbsoluteFill style={{ filter: SEP }}>
      <Frame s={1.35} ox={420} oy={1050}><Street64 f={f + 300}><Person x={420} ground={1450} h={900} look={RANDY} f={f} expr="worried" tired={1} seed={6} /></Street64></Frame>
    </AbsoluteFill>
    <Txt x={760} y={640} s={240} c={YEL} f={f} at0={L("d1").from + 6}>?</Txt>
    <Film f={f} />
  </AbsoluteFill>
);
const shSleep14 = (f: number) => {
  const s0 = at("d1", 0.23), s1 = at("d1", 0.58);
  const h = Math.min(14, Math.floor(ease(f, s0 + 10, s1, 0, 14)));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: SEP }}>
        <Bedroom f={f} dawn={ease(f, s0 + 20, s1, 0, 1)} clock={`${h} H`} clockC={GRN} lamp={0} front={<ZZZ x={270} y={1050} f={f} s={1.2} />}>
          <Lying f={f} look={RANDY} expr="sad" tired={0.6} />
        </Bedroom>
      </AbsoluteFill>
      <Analog x={540} y={560} r={170} t={(f - s0) / 4} />
      <Txt x={540} y={1330} s={64} c={SEPIA}>😴 14 HORAS SEGUIDAS</Txt>
      <Film f={f} />
    </AbsoluteFill>
  );
};
const shCleanUp = (f: number) => {
  const fix = at("d1", 0.58);
  const c: Cam = { x: -100, y: -40, z: 300 + (f - fix) * 0.6, yaw: -0.12, pitch: 0.08 };
  return (
    <OfficeView f={f} c={c} power={1} sprites={[...bags(c, ease(f, fix, fix + 40, 26, 0), f), who(c, f, ease(f, fix - 10, fix + 90, -700, 200), 900, CREW, { expr: "happy", pose: "hold", walk: 0.35, seed: 9, hand: <text x={-20} y={30} fontSize={70}>🧹</text> }), who(c, f, ease(f, fix, fix + 100, -760, -100), 1250, CREW2, { expr: "happy", walk: 0.35, seed: 10 }), ...TEAM.slice(0, 2).map(([x, z, lk, s]) => who(c, f, x, z, lk, { expr: "happy", pose: "open", seed: s }))]}>
      <Banner f={f} start={fix + 20} text="🧹 LIMPIEZA A FONDO" y={1180} size={80} color={GRN} rot={-2} />
    </OfficeView>
  );
};
const shWake = (f: number) => {
  const s0 = at("d1", 0.72);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: "sepia(0.6)" }}>
        <Bedroom f={f} dawn={1} clock="✔" clockC={GRN} lamp={0}>
          <Person x={430} ground={1540} h={800} look={RANDY} f={f} expr="happy" pose="open" seed={6} />
          <Sparkles f={f} x={430} y={900} r={300} />
        </Bedroom>
      </AbsoluteFill>
      <Banner f={f} start={s0 + 6} text="✅ CASI COMO NUEVO" y={1180} size={90} color={GRN} rot={-3} />
      <Film f={f} />
    </AbsoluteFill>
  );
};
// -- final
const shCalendar = (f: number) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #3A2148, #0B0612 75%)" }}>
    <Calendar f={f} x={540} y={820} n={122} label="DÍAS EXTRA" s={pop(f, L("f1").from + 4, 14)} />
  </AbsoluteFill>
);
export const Stamp: React.FC<{ f: number; at0: number; text: string; color: string }> = ({ f, at0, text, color }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1230, display: "flex", justifyContent: "center", transform: `scale(${ease(f, at0, at0 + 8, 2.2, 1)}) rotate(-6deg)`, opacity: ease(f, at0, at0 + 4, 0, 1) }}>
    <div style={{ background: "#12101A", border: `10px solid ${color}`, borderRadius: 26, padding: "10px 34px", fontFamily: FONT, fontSize: 64, color, whiteSpace: "nowrap" }}>{text}</div>
  </div>
);
const shCallback = (which: 0 | 1 | 2) => (f: number) => {
  const a0 = at("f1", [0.45, 0.64, 0.77][which]);
  return (
    <AbsoluteFill>
      {which === 0 ? shDrunkFace(f) : which === 1 ? shMeltRoom(f + 200, true, false) : shStare(f, false)}
      <Stamp f={f} at0={a0 + 2} text={["🍷 BORRACHO", "🐘 VIENDO ELEFANTES", "😳 DORMIDO DESPIERTO"][which]} color={[YEL, "#FF8FE0", CYAN][which]} />
    </AbsoluteFill>
  );
};

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shBedStare], [at("h1", 0.24), shBedDecide], [at("h1", 0.47), shDive], [at("h1", 0.63), shKeyboard], [L("h2").from, shPlus8], [at("h2", 0.32), shPlus122], [at("h2", 0.58), shMystery]]} />;
const Limpieza: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shHQ], [at("a1", 0.2), shVan], [at("a1", 0.56), shTrash], [at("a1", 0.75), shDoor]]} />;
const Copas: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shReflex], [at("a2", 0.6), shTwoGlasses], [L("b1").from - 10, shFourGlasses], [at("b1", 0.55), shTyping]]} />;
const Micro: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shMicroHQ], [at("b2", 0.32), shMicroOffice], [at("b2", 0.68), (x) => shStare(x)]]} />;
const Dia4: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shOverflow], [at("c1", 0.45), (x) => shMeltRoom(x)], [at("c1", 0.64), (x) => shMeltRoom(x, true)]]} />;
const Record: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTitle64], [at("c2", 0.14), shRandy], [at("c2", 0.55), shPaper], [at("c2", 0.86), shElevenDays], [L("d1").from - 10, shWhat], [at("d1", 0.23), shSleep14], [at("d1", 0.58), shCleanUp], [at("d1", 0.72), shWake]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shCalendar], [at("f1", 0.45), shCallback(0)], [at("f1", 0.64), shCallback(1)], [at("f1", 0.77), shCallback(2)]]} />;
const Cierre: React.FC<S> = ({ f }) => {
  const z = L("z1").from;
  const opts: [string, string, string][] = [["🌙", "24 H", GRN], ["🌗", "48 H", YEL], ["🌑", "+72 H", RED]];
  return (
    <Bedroom f={f} clock="¿?" clockC={YEL}>
      <Person x={430} ground={1520} h={760} look={HERO} f={f} expr="talk" pose="wave" tired={0.5} shadow={false} seed={1} />
      <AbsoluteFill style={{ background: "#0A0820aa" }} />
      {opts.map(([e, t, col], i) => {
        const s = pop(f, z + 8 + i * 9);
        return (
          <div key={t} style={{ position: "absolute", left: 80 + i * 315, top: 560 + Math.sin(f / 25 + i) * 14, width: 290, height: 360, transform: `perspective(1200px) rotateY(${Math.sin(f / 40 + i * 2) * 20 + (1 - s) * 90}deg) scale(${s})`, borderRadius: 28, background: "linear-gradient(160deg,#3A2E52,#161226)", border: `8px solid ${col}`, boxShadow: `0 30px 60px #000a, 0 0 40px ${col}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 130 }}>{e}</div>
            <div style={{ fontFamily: FONT, fontSize: 64, color: "#fff", marginTop: 8 }}>{t}</div>
          </div>
        );
      })}
      <CommentChip f={f} start={at("z1", 0.5)} text="💬 Yo aguanté ___ h" y={1050} />
    </Bedroom>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, limpieza: Limpieza, copas: Copas, micro: Micro, dia4: Dia4, record: Record, final: Final, cierre: Cierre };
const ORDER = ["hook", "limpieza", "copas", "micro", "dia4", "record", "final", "cierre"];

export const SuenoShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ShortShell
      f={f} S="s11" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#B98BFF"
      title={<>¿Y si dejaras de <span style={{ color: YEL }}>dormir para siempre</span>?</>}
    />
  );
};

export const SuenoComposition = () => <Composition id="ShortSueno" component={SuenoShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;
