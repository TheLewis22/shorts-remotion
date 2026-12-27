// Video 04: ¿Qué pasaría si tus dibujos fueran reales por 7 días?
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  Cam, Chip, Cloud, ease, fadeIn, FLOOR, FONT, FPS, Ground, H, Heart, INK, LOOKS, Person, pop,
  Skyline, SkyBG, Sparkles, Speech, Sun, Title, Vignette, W,
} from "../v03/kit";
import { HAS_AUDIO, LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const L = (id: string) => {
  const l = LINES.find((x) => x.id === id);
  if (!l) throw new Error("línea desconocida " + id);
  return l;
};
const at = (id: string, frac = 0) => L(id).from + Math.round(L(id).dur * frac);
const seg = (f: number, a: string, b?: string) => f < (b ? at(b) : Infinity) && (a === "" || f >= at(a));
const end = (id: string) => L(id).from + L(id).dur;
const bob = (f: number, i = 0, amp = 6) => Math.sin(f / 22 + i * 1.9) * amp;
const SKETCH = '"Comic Sans MS", "Segoe Print", cursive';

// ---------- escenarios ----------
const Day: React.FC<{ f: number; warm?: boolean; children?: React.ReactNode }> = ({ f, warm, children }) => (
  <SkyBG top={warm ? "#FFB8A8" : "#8FD3FF"} bottom={warm ? "#FFE7C2" : "#E4F6FF"}>
    <Sun x={1550} y={250} r={80} color={warm ? "#FFE08A" : "#FFF6C2"} />
    <Cloud x={160 - f * 0.1} y={110} s={1.1} />
    <Cloud x={1000 - f * 0.06} y={60} s={0.75} o={0.8} />
    <div style={{ transform: `translateX(${-f * 0.08}px)` }}>
      <Skyline y={FLOOR - 110} color={warm ? "#E9A3A8" : "#B5D3EC"} seed={2} scale={0.9} />
    </div>
    <div style={{ transform: `translateX(${-f * 0.16}px)` }}>
      <Skyline y={FLOOR - 30} color={warm ? "#C9808F" : "#8DB0D3"} seed={5} windows={warm ? "#FFE3B0" : "#E8F6FF"} />
    </div>
    <Ground top={warm ? "#F4C9A3" : "#CFE7B6"} bottom={warm ? "#E2A77E" : "#9CC98A"} />
    {children}
  </SkyBG>
);

const Night: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <SkyBG top="#1B1840" bottom="#4A3270">
    {Array.from({ length: 60 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: (i * 331) % W, top: (i * 157) % 560, width: 4, height: 4, borderRadius: 2, background: "#fff", opacity: 0.3 + 0.5 * Math.abs(Math.sin((f + i * 40) / 70)) }} />
    ))}
    <div style={{ position: "absolute", left: 1500, top: 120, width: 120, height: 120, borderRadius: 60, background: "#FFF3C4", boxShadow: "0 0 80px 30px rgba(255,243,196,0.35)" }} />
    <Skyline y={FLOOR - 120} color="#2C2660" seed={3} scale={0.9} />
    <Skyline y={FLOOR - 20} color="#3A2F78" seed={8} windows="#FFD97A" />
    <Ground top="#2E2A55" bottom="#1E1B3A" />
    {children}
  </SkyBG>
);

// Tu cuarto: pared con póster, ventana y escritorio
const Room: React.FC<{ f: number; night?: boolean; desk?: boolean; children?: React.ReactNode; front?: React.ReactNode }> = ({ f, night, desk = true, children, front }) => (
  <div style={{ position: "absolute", inset: 0, background: night ? "linear-gradient(180deg,#3B3570,#2A2650)" : "linear-gradient(180deg,#DDEBFF,#C8DBF5)", overflow: "hidden" }}>
    {Array.from({ length: 12 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: i * 170, top: 0, width: 6, height: FLOOR, background: "rgba(60,80,140,0.06)" }} />
    ))}
    <div style={{ position: "absolute", left: 1380, top: 120, width: 380, height: 300, background: night ? "linear-gradient(180deg,#1B1840,#4A3270)" : "linear-gradient(180deg,#9FDBFF,#E8F7FF)", border: `10px solid ${INK}`, borderRadius: 12, overflow: "hidden" }}>
      {night ? <div style={{ position: "absolute", left: 250, top: 40, width: 70, height: 70, borderRadius: 35, background: "#FFF3C4", boxShadow: "0 0 40px 14px rgba(255,243,196,0.4)" }} /> : <Cloud x={40 - (f * 0.1) % 400} y={40} s={0.5} />}
      <div style={{ position: "absolute", left: 183, top: 0, width: 10, height: "100%", background: INK }} />
    </div>
    <div style={{ position: "absolute", left: 170, top: 150, width: 230, height: 300, transform: "rotate(-3deg)", background: "#FFF6E0", border: `6px solid ${INK}`, borderRadius: 6, boxShadow: "0 8px 0 rgba(43,34,56,0.15)" }}>
      <svg width={218} height={288} viewBox="0 0 218 288"><path d="M40 220 L90 90 L120 160 L150 120 L190 220Z" fill="#9FD38F" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><circle cx={160} cy={70} r={26} fill="#FFD25C" stroke={INK} strokeWidth={5} /></svg>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR, bottom: 0, background: "linear-gradient(180deg,#B98A63,#96683F)" }} />
    {children}
    {desk ? (
      <>
        <div style={{ position: "absolute", left: 560, top: FLOOR - 250, width: 820, height: 40, background: "#C98E5A", border: `6px solid ${INK}`, borderRadius: 12 }} />
        <div style={{ position: "absolute", left: 600, top: FLOOR - 210, width: 34, height: 210, background: "#A8703F", border: `6px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 1306, top: FLOOR - 210, width: 34, height: 210, background: "#A8703F", border: `6px solid ${INK}` }} />
      </>
    ) : null}
    {front}
    {night ? null : <Sparkles f={f} n={12} color="#FFFFFF" />}
  </div>
);

// ---------- objetos ----------
export const Notebook: React.FC<{ x: number; y: number; s?: number; glow?: number; children?: React.ReactNode; left?: React.ReactNode }> = ({ x, y, s = 1, glow = 0, children, left }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, width: 460, height: 300 }}>
    {glow > 0 ? <div style={{ position: "absolute", inset: -40, borderRadius: 60, background: `radial-gradient(circle, rgba(255,226,120,${0.75 * glow}) 0%, rgba(255,226,120,0) 70%)` }} /> : null}
    <div style={{ position: "absolute", left: 0, top: 0, width: 460, height: 300, background: "#4C6FD8", border: `6px solid ${INK}`, borderRadius: 18, transform: "translate(8px,10px)" }} />
    {[0, 1].map((k) => (
      <div key={k} style={{ position: "absolute", left: k * 230, top: 0, width: 230, height: 300, background: "#FFFDF5", border: `6px solid ${INK}`, borderRadius: k ? "0 14px 14px 0" : "14px 0 0 14px", overflow: "hidden", boxSizing: "border-box" }}>
        {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 34 + i * 30, height: 2, background: "#BFD6F2" }} />)}
        <div style={{ position: "absolute", inset: 0 }}>{k ? children : left}</div>
      </div>
    ))}
    {Array.from({ length: 8 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 218, top: 22 + i * 34, width: 24, height: 14, borderRadius: 7, border: `4px solid ${INK}`, background: "#C8C8D6" }} />)}
  </div>
);

export const Pencil: React.FC<{ x: number; y: number; rot?: number; s?: number; color?: string }> = ({ x, y, rot = 35, s = 1, color = "#FFC93C" }) => (
  <svg width={60 * s} height={260 * s} viewBox="0 0 60 260" style={{ position: "absolute", left: x - 30 * s, top: y - 250 * s, transform: `rotate(${rot}deg)`, transformOrigin: "50% 96%", overflow: "visible" }}>
    <rect x={12} y={20} width={36} height={180} fill={color} stroke={INK} strokeWidth={5} />
    <rect x={12} y={6} width={36} height={22} rx={6} fill="#FF8FA3" stroke={INK} strokeWidth={5} />
    <path d="M12 200 L30 250 L48 200Z" fill="#F3D2A5" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M24 234 L30 250 L36 234Z" fill={INK} />
  </svg>
);

// Garabato: el perro mal dibujado (3 patas, un ojo enorme, la cola en la cabeza)
export const Garabato: React.FC<{ x: number; ground?: number; s?: number; f: number; flip?: boolean; run?: boolean; carry?: boolean; flat?: boolean; o?: number }> = ({ x, ground = FLOOR, s = 1, f, flip, run, carry, flat, o = 1 }) => {
  const sp = run ? 4 : 9;
  const hop = run ? Math.abs(Math.sin(f / sp)) * 26 : Math.abs(Math.sin(f / 12)) * 6;
  const wag = Math.sin(f / 5) * 22;
  const leg = (i: number) => Math.sin(f / sp + i * 2.1) * (run ? 26 : 12);
  const jit = (k: number) => Math.sin(f / 3 + k) * 1.2;
  return (
    <div style={{ position: "absolute", left: x - 140 * s, top: ground - 230 * s - hop * s, width: 280 * s, height: 230 * s, opacity: o, transform: `${flip ? "scaleX(-1)" : ""} ${flat ? "scaleY(0.12)" : ""}`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", left: "15%", width: "70%", bottom: -6 * s + hop * s, height: 18 * s, borderRadius: "50%", background: "rgba(30,20,50,0.2)", filter: "blur(3px)" }} />
      <svg viewBox="0 0 280 230" width="100%" height="100%" overflow="visible">
        <g stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
          {[70, 150, 186].map((lx, i) => (
            <path key={i} d={`M${lx} 140 L${lx + leg(i) * 0.5 + (i === 2 ? 8 : 0)} 205`} fill="none" strokeWidth={16} />
          ))}
          {[70, 150, 186].map((lx, i) => (
            <ellipse key={i} cx={lx + leg(i) * 0.5 + (i === 2 ? 8 : 0)} cy={210} rx={16} ry={9} fill="#FFFDF5" />
          ))}
          <path d={`M40 ${120 + jit(1)} Q44 70 130 72 Q206 70 214 118 Q214 164 132 166 Q44 168 40 ${120 + jit(1)}Z`} fill="#FFFDF5" />
          <path d="M70 96 q20 -10 34 8 q-8 22 -30 18 q-12 -10 -4 -26z" fill="#E8C9A0" strokeWidth={4} />
          <path d="M46 98 Q14 104 26 150 Q40 150 52 122Z" fill="#E8C9A0" />
          <circle cx={222 + jit(2)} cy={74} r={50} fill="#FFFDF5" />
          <g transform={`rotate(${wag} 214 30)`}>
            <path d="M214 30 Q200 -6 226 -20 Q250 -30 244 -54" fill="none" strokeWidth={9} />
          </g>
          <circle cx={208} cy={62} r={22} fill="#fff" strokeWidth={5} />
          <circle cx={214} cy={66} r={10} fill={INK} stroke="none" />
          <circle cx={248} cy={70} r={8} fill="#fff" strokeWidth={4} />
          <circle cx={249} cy={71} r={3.5} fill={INK} stroke="none" />
          <ellipse cx={268} cy={88} rx={10} ry={8} fill={INK} />
          {carry ? null : <path d="M226 104 Q240 116 256 104" fill="none" strokeWidth={5} />}
          {carry ? null : <path d="M240 110 q4 18 12 2" fill="#FF7E86" strokeWidth={3} />}
        </g>
        {carry ? (
          <g transform="translate(222 96) rotate(-8)">
            <rect x={0} y={0} width={110} height={72} rx={8} fill="#4C6FD8" stroke={INK} strokeWidth={5} />
            <rect x={8} y={6} width={94} height={58} rx={4} fill="#FFFDF5" stroke={INK} strokeWidth={3} />
            <path d="M20 30 L90 30 M20 44 L80 44" stroke="#BFD6F2" strokeWidth={4} />
          </g>
        ) : null}
      </svg>
    </div>
  );
};

const PizzaReal: React.FC<{ s?: number; f: number; flat?: boolean; gray?: boolean }> = ({ s = 1, f, flat, gray }) => (
  <div style={{ position: "relative", width: 200 * s, height: 200 * s, transform: flat ? "scaleY(0.08) rotate(0deg)" : undefined, transformOrigin: "50% 100%" }}>
    {!flat && !gray
      ? [0, 1, 2].map((i) => {
          const t = ((f / 50 + i / 3) % 1);
          return <div key={i} style={{ position: "absolute", left: 50 * s + i * 40 * s, top: -t * 90 * s, width: 16 * s, height: 50 * s, borderRadius: 10, border: `4px solid rgba(255,255,255,${0.8 * (1 - t)})`, borderLeft: "none", borderTop: "none", transform: "rotate(10deg)" }} />;
        })
      : null}
    <svg width={200 * s} height={200 * s} viewBox="0 0 160 160">
      <path d="M80 150 L14 30 Q80 0 146 30Z" fill={gray ? "#F4F1EA" : "#FFCF5C"} stroke={INK} strokeWidth={gray ? 3 : 6} strokeLinejoin="round" strokeDasharray={gray ? "8 5" : undefined} />
      <path d="M14 30 Q80 0 146 30 L138 44 Q80 18 22 44Z" fill={gray ? "#E7E3DA" : "#D9893B"} stroke={INK} strokeWidth={gray ? 3 : 4} />
      {[[60, 60], [96, 64], [78, 96], [70, 124]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill={gray ? "none" : "#E0483E"} stroke={INK} strokeWidth={3} />)}
    </svg>
  </div>
);

const QMark: React.FC<{ f: number; start: number; x: number; y: number; s?: number; t?: string }> = ({ f, start, x, y, s = 1, t = "?" }) =>
  f < start ? null : (
    <div style={{ position: "absolute", left: x, top: y + bob(f, x), transform: `translate(-50%,-50%) scale(${pop(f, start) * s})`, width: 90, height: 90, borderRadius: 45, background: "#fff", border: `5px solid ${INK}`, fontFamily: FONT, fontSize: 64, color: INK, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 0 rgba(43,34,56,0.2)" }}>{t}</div>
  );

const Label: React.FC<{ f: number; start: number; x: number; y: number; text: string; tx: number; ty: number }> = ({ f, start, x, y, text, tx, ty }) =>
  f < start ? null : (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: fadeIn(f, start, 10) }}>
        <line x1={x} y1={y} x2={tx} y2={ty} stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
        <circle cx={tx} cy={ty} r={8} fill="#FF5C5C" stroke={INK} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(f, start)}) rotate(-3deg)`, background: "#FFF6A8", border: `5px solid ${INK}`, borderRadius: 14, padding: "6px 22px", fontFamily: SKETCH, fontWeight: 700, fontSize: 46, color: INK, whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(43,34,56,0.2)" }}>{text}</div>
    </>
  );

// Dibujo a lápiz dentro de la hoja (oro, auto, mansión)
const Sketch: React.FC<{ kind: "gold" | "car" | "house" | "smile" }> = ({ kind }) => (
  <svg width={200} height={240} viewBox="0 0 200 240" style={{ position: "absolute", left: 14, top: 30 }}>
    <g fill="none" stroke="#4A4458" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      {kind === "gold" ? <><path d="M20 200 L100 60 L180 200Z" /><path d="M60 200 L100 130 L140 200" /><text x={70} y={110} fontSize={40} fill="#4A4458" stroke="none" fontFamily={SKETCH}>$</text></> : null}
      {kind === "car" ? <><path d="M20 160 L20 130 L60 124 L84 92 L140 92 L164 124 L186 132 L186 160Z" /><circle cx={60} cy={164} r={18} /><circle cx={150} cy={164} r={18} /></> : null}
      {kind === "house" ? <><path d="M30 210 L30 110 L100 50 L170 110 L170 210Z" /><path d="M84 210 L84 160 L116 160 L116 210" /><rect x={46} y={124} width={30} height={26} /><rect x={124} y={124} width={30} height={26} /></> : null}
      {kind === "smile" ? <><circle cx={100} cy={120} r={66} /><circle cx={78} cy={104} r={6} fill="#4A4458" /><circle cx={122} cy={104} r={6} fill="#4A4458" /><path d="M70 140 Q100 168 130 140" /></> : null}
    </g>
  </svg>
);

const Doodle: React.FC<{ f: number; start: number; x: number; y: number }> = ({ f, start, x, y }) => {
  if (f < start) return null;
  const k = pop(f, start, 10);
  const blinkT = (f - start) % 90;
  const ey = blinkT < 6 ? 0.15 : 1;
  return (
    <svg width={220} height={220} viewBox="0 0 220 220" style={{ position: "absolute", left: x - 110, top: y - 110 - k * 140 + bob(f, 2, 10), transform: `scale(${0.6 + 0.6 * k}) rotate(${Math.sin(f / 14) * 6}deg)` }}>
      <circle cx={110} cy={110} r={90} fill="#FFE27A" stroke={INK} strokeWidth={8} />
      <ellipse cx={80} cy={92} rx={11} ry={16 * ey} fill={INK} />
      <ellipse cx={140} cy={92} rx={11} ry={16 * ey} fill={INK} />
      <path d="M66 128 Q110 176 154 128" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      {[0, 1].map((i) => <path key={i} d={i ? "M190 150 L216 176" : "M30 150 L4 176"} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
    </svg>
  );
};

// Billete dibujado con tu cara deforme
const BadBill: React.FC<{ f: number; start: number; x: number; y: number }> = ({ f, start, x, y }) =>
  f < start ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-5deg) scale(${pop(f, start)})`, width: 520, height: 250, background: "linear-gradient(135deg,#BFE6B8,#8FCB8A)", border: `7px solid ${INK}`, borderRadius: 18, boxShadow: "0 14px 0 rgba(43,34,56,0.22)" }}>
      <div style={{ position: "absolute", left: 24, top: 14, fontFamily: SKETCH, fontWeight: 700, fontSize: 60, color: "#2F7A3F" }}>$100</div>
      <svg width={200} height={200} viewBox="0 0 200 200" style={{ position: "absolute", left: 280, top: 20 }}>
        <ellipse cx={100} cy={104} rx={70} ry={84} fill="#F5E6C8" stroke="#2F7A3F" strokeWidth={6} transform="rotate(12 100 100)" />
        <circle cx={70} cy={84} r={16} fill="none" stroke="#2F7A3F" strokeWidth={6} />
        <circle cx={132} cy={98} r={6} fill="#2F7A3F" />
        <path d="M64 150 Q96 128 140 160" fill="none" stroke="#2F7A3F" strokeWidth={6} />
        <path d="M40 40 L60 20 L80 44 L104 14 L124 40" fill="none" stroke="#2F7A3F" strokeWidth={6} />
      </svg>
    </div>
  );

const Stamp: React.FC<{ f: number; start: number; x: number; y: number; text: string }> = ({ f, start, x, y, text }) =>
  f < start ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-14deg) scale(${2.2 - 1.2 * pop(f, start, 14)})`, opacity: fadeIn(f, start, 6), border: "12px solid #E0483E", borderRadius: 20, padding: "4px 36px", fontFamily: FONT, fontSize: 120, color: "#E0483E", background: "rgba(255,255,255,0.6)" }}>{text}</div>
  );

const House: React.FC<{ x: number; door?: boolean }> = ({ x }) => (
  <>
    <div style={{ position: "absolute", left: x, top: 330, width: 520, height: FLOOR - 330, background: "#FFE2B8", border: `8px solid ${INK}` }} />
    <div style={{ position: "absolute", left: x - 40, top: 200, width: 600, height: 150, background: "#4C8DFF", border: `8px solid ${INK}`, clipPath: "polygon(0 100%,50% 0,100% 100%)" }} />
    <div style={{ position: "absolute", left: x + 60, top: FLOOR - 230, width: 130, height: 230, background: "#B5533C", border: `7px solid ${INK}`, borderRadius: "12px 12px 0 0" }} />
    <div style={{ position: "absolute", left: x + 290, top: 420, width: 160, height: 130, background: "#BFE7FF", border: `7px solid ${INK}` }} />
  </>
);

// ======================= GANCHO =======================
const Hook: React.FC<S> = ({ f }) => {
  if (seg(f, "", "h2")) {
    const stop = at("h1", 0.15);
    const frozen = f >= stop;
    const pen = frozen ? 0 : ease(f, 0, stop, 1, 0);
    const life = at("h1", 0.55);
    return (
      <Cam f={f} a={0} b={end("h1")} z0={1.05} z1={1.18} oy={520}>
        <Room f={f}
          front={
            <>
              <Notebook x={970} y={FLOOR - 340} s={1.15} glow={f >= life ? 1 : 0}>{f < life ? <Sketch kind="smile" /> : null}</Notebook>
              <Pencil x={1150 + pen * 200} y={FLOOR - 330 - pen * 240} rot={30} />
              <Doodle f={f} start={life} x={1080} y={FLOOR - 360} />
              {f >= life ? <Sparkles f={f} n={30} color="#FFE27A" seed={4} /> : null}
            </>
          }
        />
        {frozen && f < life ? <Title f={f} start={stop} text="¡ALTO!" y={260} size={170} color="#FF5C5C" rot={-6} /> : null}
      </Cam>
    );
  }
  const gone = at("h2", 0.35);
  const q = at("h2", 0.6);
  return (
    <Room f={f}
      front={
        <>
          {f < gone ? <Notebook x={970} y={FLOOR - 340} s={1.15} /> : null}
          {f >= gone && f < gone + 30 ? <Sparkles f={f} n={50} color="#FFFFFF" seed={7} /> : null}
          {f >= gone ? <div style={{ position: "absolute", left: 970, top: FLOOR - 340, transform: `translate(-50%,-50%) scale(${1 + (f - gone) / 20})`, opacity: Math.max(0, 1 - (f - gone) / 20), width: 300, height: 300, borderRadius: 150, background: "radial-gradient(circle,#fff,rgba(255,255,255,0))" }} /> : null}
          <QMark f={f} start={q} x={970} y={FLOOR - 360} s={1.6} />
          <Title f={f} start={at("h2", 0.05)} text="7 DÍAS" y={170} size={120} color="#FFC93C" />
        </>
      }
    />
  );
};

// ======================= LA REGLA =======================
const Rule: React.FC<S> = ({ f }) => {
  if (seg(f, "", "r2")) {
    const glow = ease(f, at("r1", 0.15), at("r1", 0.35), 0, 1);
    return (
      <Night f={f}>
        <div style={{ position: "absolute", left: 960, top: 140, transform: "translate(-50%,-50%)", background: "#16122E", border: `6px solid #000`, borderRadius: 20, padding: "6px 34px", fontFamily: '"Consolas",monospace', fontWeight: 700, fontSize: 96, color: "#FF5C7A", boxShadow: "0 0 40px rgba(255,92,122,0.4)" }}>00:00</div>
        <Notebook x={960} y={470} s={1.2} glow={glow}><Sketch kind="smile" /></Notebook>
        {glow > 0.5 ? <Sparkles f={f} n={40} color="#FFE27A" seed={11} /> : null}
        <Title f={f} start={at("r1", 0.4)} text="LO DIBUJAS = EXISTE" y={700} size={96} color="#FFE27A" />
        {f >= at("r1", 0.72) ? (
          <div style={{ position: "absolute", left: 960, top: 830, transform: `translate(-50%,-50%) scale(${pop(f, at("r1", 0.72))})`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "8px 34px", fontFamily: FONT, fontSize: 52, color: INK, whiteSpace: "nowrap" }}>Ni mejor, ni peor</div>
        ) : null}
      </Night>
    );
  }
  const items = ["DÍA 1", "DÍA 2", "DÍA 4", "DÍA 7"];
  const lineW = ease(f, at("r2", 0.3), at("r2", 0.85), 0, 1400);
  return (
    <Day f={f} warm>
      <Title f={f} start={at("r2", 0.02)} text="7 DÍAS" y={200} size={120} />
      <div style={{ position: "absolute", left: 260, top: 560, width: lineW, height: 14, background: INK, borderRadius: 7 }} />
      {items.map((t, i) => {
        const st = at("r2", 0.3 + i * 0.16);
        return (
          <div key={t} style={{ position: "absolute", left: 260 + i * 466, top: 567, transform: `translate(-50%,-50%) scale(${pop(f, st)})`, textAlign: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: i === 3 ? "#E0483E" : "#4C8DFF", border: `8px solid ${INK}`, margin: "0 auto" }} />
            <div style={{ fontFamily: FONT, fontSize: 54, marginTop: 18, color: INK, whiteSpace: "nowrap" }}>{t}</div>
          </div>
        );
      })}
    </Day>
  );
};

// ======================= DÍA 1: la pizza =======================
const Day1: React.FC<S> = ({ f }) => {
  if (seg(f, "", "a2")) {
    const appear = at("a1", 0.3);
    const lift = at("a1", 0.5);
    const taste = at("a1", 0.82);
    const h = ease(f, lift, lift + 30, 0, 1);
    return (
      <>
        <Cam f={f} a={L("a1").from} b={end("a1")} z0={1} z1={1.1} ox={960} oy={560}>
          <Room f={f}
            front={
              <>
                <Person x={440} h={560} look={LOOKS.tu} f={f} expr={f >= taste ? "sad" : f >= lift ? "shock" : "talk"} pose={f >= lift ? "wave" : "point"} seed={1}>
                  {f >= lift ? (
                    <g transform={`rotate(${-6 + Math.sin(f / 10) * 4})`}>
                      <rect x={-12} y={-10} width={190} height={12} rx={5} fill="#FFCF5C" stroke={INK} strokeWidth={4} />
                      <rect x={150} y={-13} width={30} height={18} rx={6} fill="#D9893B" stroke={INK} strokeWidth={3} />
                      {[20, 60, 100, 130].map((cx) => <ellipse key={cx} cx={cx} cy={-11} rx={9} ry={3} fill="#E0483E" stroke={INK} strokeWidth={2} />)}
                    </g>
                  ) : null}
                </Person>
                <Notebook x={960} y={FLOOR - 330} s={0.9}><div style={{ transform: "scale(0.9)", position: "absolute", left: 10, top: 40 }}><PizzaReal f={f} gray /></div></Notebook>
                {f >= appear && f < lift ? (
                  <div style={{ position: "absolute", left: 1190, top: FLOOR - 450, transform: `scale(${pop(f, appear)})`, opacity: 1 - h }}><PizzaReal f={f} gray /></div>
                ) : null}
                {f >= lift + 20 ? <Label f={f} start={lift + 20} x={820} y={230} text="¡PLANA!" tx={640} ty={468} /> : null}
                {f >= taste ? <Speech f={f} start={taste} x={480} y={300} text="Sabe a lápiz..." size={46} tail="down" /> : null}
              </>
            }
          />
        </Cam>
        <Chip text="DÍA 1" f={f} start={L("a1").from} />
      </>
    );
  }
  if (seg(f, "a2", "a3")) {
    const real = at("a2", 0.75);
    const cols = ["#E0483E", "#FFC93C", "#56B870", "#4C8DFF", "#C26DC9"];
    return (
      <Room f={f}
        front={
          <>
            <Person x={440} h={560} look={LOOKS.tu} f={f} expr={f >= real ? "happy" : "talk"} pose="point" seed={1} />
            <Notebook x={960} y={FLOOR - 330} s={0.9} glow={f >= real ? 1 : 0}><div style={{ position: "absolute", left: 10, top: 40, transform: "scale(0.9)" }}><PizzaReal f={f} /></div></Notebook>
            {cols.map((c, i) => <Pencil key={c} x={760 + i * 60} y={FLOOR - 245} rot={-70 + i * 6} s={0.55} color={c} />)}
            {f >= real ? (
              <div style={{ position: "absolute", left: 1220, top: FLOOR - 470, transform: `scale(${pop(f, real)})` }}><PizzaReal f={f} s={1.1} /></div>
            ) : null}
            {f >= real ? <Sparkles f={f} n={26} color="#FFE27A" seed={12} /> : null}
            <Chip text="DÍA 1" f={f} />
          </>
        }
      />
    );
  }
  return (
    <SkyBG top="#FFF4E6" bottom="#FFE0D0">
      <Title f={f} start={at("a3", 0.02)} text="LECCIÓN 1" y={260} size={130} color="#FFC93C" />
      <Title f={f} start={at("a3", 0.45)} text={"GANA EL QUE\nDIBUJA MEJOR"} y={600} size={110} bg="#fff" color={INK} rot={2} />
      <div style={{ position: "absolute", left: 230, top: 560 + bob(f) }}><PizzaReal f={f} gray s={0.9} /></div>
      <div style={{ position: "absolute", left: 1500, top: 540 + bob(f, 2) }}><PizzaReal f={f} s={0.9} /></div>
    </SkyBG>
  );
};

// ======================= DÍA 2: Garabato =======================
const Day2: React.FC<S> = ({ f }) => {
  if (seg(f, "", "b2")) {
    const rush = at("b1", 0.6);
    const shake = f >= rush ? Math.sin(f * 1.7) * 14 : 0;
    return (
      <>
        <Room f={f}
          front={
            <>
              <Person x={440} h={560} look={LOOKS.tu} f={f} expr={f >= rush ? "worried" : "happy"} pose="point" seed={1} />
              <Notebook x={960} y={FLOOR - 330} s={0.9} />
              <Pencil x={1050 + shake} y={FLOOR - 300 + shake * 0.5} rot={30} s={0.8} />
              {f >= rush ? Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 1130, top: FLOOR - 440 + i * 30, width: 80 + (i % 2) * 40, height: 8, borderRadius: 4, background: INK, opacity: 0.5 }} />) : null}
              <Speech f={f} start={at("b1", 0.15)} end={rush} x={520} y={290} text="¡Un perro!" size={50} />
            </>
          }
        />
        <Chip text="DÍA 2" f={f} start={L("b1").from} />
      </>
    );
  }
  if (seg(f, "b2", "b3")) {
    const out = L("b2").from;
    return (
      <>
      <Chip text="DÍA 2" f={f} />
      <Cam f={f} a={L("b2").from} b={end("b2")} z0={1.05} z1={1.15} oy={640}>
        <Room f={f} desk={false}
          front={
            <>
              <div style={{ opacity: 1 - fadeIn(f, out, 20), position: "absolute", inset: 0 }}><Notebook x={960} y={600} s={1} /></div>
              <div style={{ transform: `scale(${0.4 + 0.6 * pop(f, out)})`, transformOrigin: `960px ${FLOOR}px`, position: "absolute", inset: 0 }}>
                <Garabato x={960} f={f} s={1.6} />
              </div>
              <Label f={f} start={at("b2", 0.1)} x={560} y={560} text="3 patas" tx={820} ty={FLOOR - 40} />
              <Label f={f} start={at("b2", 0.38)} x={1500} y={330} text="ojo gigante" tx={1150} ty={FLOOR - 290} />
              <Label f={f} start={at("b2", 0.66)} x={1500} y={160} text="¿la cola?" tx={1200} ty={FLOOR - 400} />
            </>
          }
        />
      </Cam>
      </>
    );
  }
  if (seg(f, "b3", "b4")) {
    const rub = at("b3", 0.15);
    const k = f >= rub ? Math.sin((f - rub) / 3) * 120 : 0;
    const fail = at("b3", 0.6);
    return (
      <Room f={f} desk={false}
        front={
          <>
            <Garabato x={960} f={f} s={1.6} />
            {f >= rub && f < fail + 40 ? (
              <div style={{ position: "absolute", left: 900 + k, top: 420 - Math.abs(k) * 0.2, width: 260, height: 130, transform: "rotate(-18deg)", borderRadius: 22, background: "linear-gradient(90deg,#FF8FA3 50%,#4C8DFF 50%)", border: `7px solid ${INK}`, boxShadow: "0 12px 0 rgba(43,34,56,0.2)" }} />
            ) : null}
            {f >= rub && f < fail ? Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 900 + ((i * 97 + f * 3) % 300), top: 600 + ((i * 53 + f * 4) % 160), width: 18, height: 10, borderRadius: 5, background: "#FFB3C0" }} />) : null}
            <Title f={f} start={fail} text={"LA GOMA\nNO FUNCIONA"} y={210} size={110} color="#FF5C5C" />
            <Person x={360} h={540} look={LOOKS.tu} f={f} expr={f >= fail ? "shock" : "worried"} pose="point" seed={1} />
          </>
        }
      />
    );
  }
  const name = at("b4", 0.75);
  const walk = ease(f, L("b4").from, end("b4") + 60, 0, 1);
  return (
    <Day f={f}>
      <Person x={760 + walk * 300} h={500} look={LOOKS.tu} f={f} expr="happy" pose="wave" seed={1} hop={Math.abs(Math.sin(f / 9)) * 8} />
      <Garabato x={420 + walk * 300} f={f} s={1} run={false} />
      {f >= at("b4", 0.45) ? Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ opacity: fadeIn(f, at("b4", 0.45) + i * 8) }}><Heart x={300 + walk * 300 + i * 60} y={520 - ((f + i * 25) * 1.4) % 220} s={0.7} /></div>) : null}
      {f >= name ? (
        <div style={{ position: "absolute", left: 960, top: 210, transform: `translate(-50%,-50%) scale(${pop(f, name)}) rotate(-3deg)`, background: "#FFD25C", border: `8px solid ${INK}`, borderRadius: 999, padding: "10px 60px", fontFamily: FONT, fontSize: 96, color: INK, boxShadow: "0 12px 0 rgba(43,34,56,0.25)" }}>GARABATO</div>
      ) : null}
      <Title f={f} start={at("b4", 0.5)} text="EL MEJOR PERRO DEL MUNDO" y={380} size={70} bg="#fff" color={INK} />
    </Day>
  );
};

// ======================= DÍA 4: la fila =======================
const Day4: React.FC<S> = ({ f }) => {
  const queue = [LOOKS.vecino, LOOKS.senora, LOOKS.senor, LOOKS.nina, LOOKS.amigo, LOOKS.mama];
  if (seg(f, "", "c3")) {
    const isC2 = f >= at("c2");
    const bill = at("c2", 0.55);
    const no = at("c2", 0.85);
    return (
      <>
        <Cam f={f} a={L("c1").from} b={end("c2")} z0={1} z1={1.06}>
          <Day f={f} warm>
            <House x={60} />
            <Person x={330} h={480} look={LOOKS.tu} f={f} expr={f >= no ? "sad" : "smile"} pose={isC2 ? "hold" : "wave"} seed={1} />
            {queue.map((lk, i) => (
              <div key={i} style={{ opacity: fadeIn(f, at("c1", 0.15) + i * 6) }}>
                <Person x={700 + i * 200} h={440 - (i % 2) * 20} look={lk} f={f} expr="talk" seed={i + 60} flip />
              </div>
            ))}
            {isC2 ? (
              <>
                <Speech f={f} start={at("c2", 0.02)} x={700} y={330} text="🚲" size={70} />
                <Speech f={f} start={at("c2", 0.2)} x={900} y={330} text="🛋️" size={70} />
                <Speech f={f} start={at("c2", 0.38)} x={1100} y={330} text="💵" size={70} />
              </>
            ) : null}
          </Day>
        </Cam>
        <BadBill f={f} start={bill} x={960} y={540} />
        <Stamp f={f} start={no} x={980} y={560} text="NO" />
        <Chip text="DÍA 4" f={f} start={L("c1").from} />
      </>
    );
  }
  const look = at("c3", 0.5);
  return (
    <Cam f={f} a={at("c3", 0.3)} b={end("c3") + 40} z0={1} z1={1.35} ox={1640} oy={760}>
      <Day f={f} warm>
        <House x={60} />
        <Person x={330} h={480} look={LOOKS.tu} f={f} expr="smile" pose="hold" seed={1} />
        {queue.slice(0, 5).map((lk, i) => <Person key={i} x={700 + i * 170} h={440 - (i % 2) * 20} look={lk} f={f} expr="talk" seed={i + 60} flip />)}
        <Person x={1640} h={460} look={LOOKS.ladron} f={f} expr="neutral" seed={70} flip />
        {f >= look ? <div style={{ position: "absolute", left: 1720, top: 360, transform: `scale(${pop(f, look)})`, fontSize: 70, background: "#fff", border: `5px solid ${INK}`, borderRadius: 30, padding: "4px 16px" }}>👀</div> : null}
      </Day>
    </Cam>
  );
};

// ======================= DÍA 7: el robo =======================
const Day7: React.FC<S> = ({ f }) => {
  if (seg(f, "", "d2")) {
    return (
      <>
        <Room f={f}
          front={
            <>
              <Person x={440} h={560} look={LOOKS.tu} f={f} expr={f >= at("d1", 0.5) ? "shock" : "smile"} seed={1} />
              <div style={{ position: "absolute", left: 960, top: FLOOR - 330, transform: "translate(-50%,-50%)", width: 420, height: 270, border: `6px dashed rgba(43,34,56,0.4)`, borderRadius: 18 }} />
              <QMark f={f} start={at("d1", 0.55)} x={960} y={FLOOR - 360} s={1.6} />
              <Garabato x={1500} f={f} s={0.8} />
            </>
          }
        />
        <Chip text="DÍA 7" f={f} start={L("d1").from} color="#E0483E" />
      </>
    );
  }
  if (seg(f, "d2", "d3")) {
    const places = ["CAMA", "COCINA", "MOCHILA"];
    return (
      <SkyBG top="#E8F0FF" bottom="#CFE0F7">
        {places.map((p, i) => {
          const st = at("d2", 0.05 + i * 0.22);
          return f < st ? null : (
            <div key={p} style={{ position: "absolute", left: 140 + i * 570, top: 170, width: 500, height: 520, transform: `scale(${pop(f, st)}) rotate(${i - 1}deg)`, background: "#fff", border: `8px solid ${INK}`, borderRadius: 26, overflow: "hidden", boxShadow: "0 14px 0 rgba(43,34,56,0.2)" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, background: INK, color: "#fff", fontFamily: FONT, fontSize: 52, textAlign: "center", padding: "10px 0" }}>{p}</div>
              <Person x={250} ground={560} h={380} look={LOOKS.tu} f={f} expr="worried" pose={i === 1 ? "open" : "point"} seed={i + 2} flip={i === 1} shadow={false} />
              <div style={{ position: "absolute", left: 30, top: 400, fontSize: 80 }}>{["🛏️", "🍳", "🎒"][i]}</div>
            </div>
          );
        })}
        <Title f={f} start={at("d2", 0.7)} text="NADA" y={830} size={130} color="#FF5C5C" />
      </SkyBG>
    );
  }
  const pages: ("gold" | "car" | "house")[] = ["gold", "car", "house"];
  const idx = f < at("d3", 0.45) ? 0 : f < at("d3", 0.7) ? 1 : 2;
  const silent = seg(f, "d4");
  const nothing = silent ? at("d4", 0.1) : Infinity;
  return (
    <Cam f={f} a={L("d3").from} b={end("d4") + 70} z0={1} z1={1.15} oy={560}>
      <Night f={f}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: FLOOR, background: "#26224A", borderRight: `8px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 1560, top: 0, width: 360, height: FLOOR, background: "#26224A", borderLeft: `8px solid ${INK}` }} />
        <Person x={720} h={520} look={LOOKS.ladron} f={f} expr={f >= nothing ? "shock" : "happy"} pose="point" seed={70} />
        <Notebook x={1130} y={FLOOR - 330} s={1}>{f >= at("d3", 0.2) ? <Sketch kind={pages[idx]} /> : null}</Notebook>
        {f >= at("d3", 0.2) && !silent ? <Pencil x={1250} y={FLOOR - 300} rot={30 + Math.sin(f / 2) * 8} s={0.8} /> : null}
        {silent ? <Title f={f} start={nothing + 20} text="..." x={720} y={260} size={150} color="#BFD7FF" rot={0} /> : null}
        {silent ? <Title f={f} start={at("d4", 0.6)} text="NO PASA NADA" y={130} size={100} color="#fff" /> : null}
      </Night>
    </Cam>
  );
};

// ======================= EL GIRO =======================
const Twist: React.FC<S> = ({ f }) => {
  if (seg(f, "", "e3")) {
    const isE2 = f >= at("e2");
    const glow = ease(f, at("e1", 0.55), at("e1", 0.85), 0, 1);
    return (
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%,#3A2F78,#16122E)" }}>
        <div style={{ position: "absolute", left: 1400, top: 560, width: 500, height: 500, transform: "translate(-50%,-50%)", borderRadius: 250, background: `radial-gradient(circle, rgba(255,226,120,${0.8 * glow}) 0%, rgba(255,226,120,0) 70%)` }} />
        <Person x={1400} ground={940} h={560} look={LOOKS.tu} f={f} expr={glow > 0.5 ? "happy" : "neutral"} pose={glow > 0.5 ? "open" : "idle"} seed={1} />
        <div style={{ position: "absolute", inset: 0, transform: isE2 ? `translate(${-ease(f, at("e2", 0.3), at("e2", 0.7), 0, 60)}px, ${ease(f, at("e2", 0.3), end("e2"), 0, 40)}px) rotate(${ease(f, at("e2", 0.3), end("e2"), 0, -10)}deg)` : undefined, opacity: isE2 ? 0.75 : 1 }}>
          <Notebook x={520} y={600} s={1.1}><Sketch kind="smile" /></Notebook>
        </div>
        {!isE2 ? (
          <>
            <Title f={f} start={at("e1", 0.05)} text={"EL PODER NUNCA ESTUVO\nEN EL CUADERNO"} y={190} size={84} />
            <Title f={f} start={at("e1", 0.6)} text="ESTABA EN TI" x={1400} y={330} size={90} color="#FFE27A" />
          </>
        ) : (
          <>
            <Title f={f} start={at("e2", 0.05)} text="SOLO PAPEL" x={520} y={320} size={96} bg="#fff" color={INK} />
            <Title f={f} start={at("e2", 0.55)} text="LO DIBUJAS TÚ" x={1400} y={300} size={90} color="#FFE27A" />
          </>
        )}
        {glow > 0.5 ? <Sparkles f={f} n={30} color="#FFE27A" seed={3} /> : null}
      </div>
    );
  }
  const draw = at("e3", 0.4);
  const p = ease(f, draw, end("e3") + 30, 0, 1);
  const pts = Array.from({ length: 40 }).map((_, i) => [520 + i * 36, FLOOR + 60 - Math.sin(i / 5) * 30 - i * 6] as const);
  const n = Math.floor(p * pts.length);
  return (
    <Cam f={f} a={L("e3").from} b={end("e3") + 30} z0={1.1} z1={1} oy={900}>
      <Day f={f}>
        <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 20, height: 220, background: "#9AA4B5", borderTop: `8px solid ${INK}` }} />
        <Person x={440} h={460} ground={FLOOR + 60} look={LOOKS.tu} f={f} expr="happy" pose="point" seed={1} lean={8} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <polyline points={pts.slice(0, Math.max(1, n)).map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#fff" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 0" opacity={0.95} />
          <polyline points={pts.slice(0, Math.max(1, n)).map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#C8D2E0" strokeWidth={6} strokeDasharray="18 16" />
        </svg>
        {p > 0.95 ? <Title f={f} start={end("e3")} text="→ LADRÓN" x={1700} y={520} size={70} bg="#fff" color={INK} /> : null}
        <Sparkles f={f} n={20} color="#FFFFFF" seed={8} />
      </Day>
    </Cam>
  );
};

// ======================= FINAL =======================
const Final: React.FC<S> = ({ f }) => {
  if (seg(f, "", "f2")) {
    return (
      <Night f={f}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: FLOOR, background: "#26224A", borderRight: `8px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 1560, top: 0, width: 360, height: FLOOR, background: "#26224A", borderLeft: `8px solid ${INK}` }} />
        <Person x={1100} h={520} look={LOOKS.ladron} f={f} expr="shock" pose="hold" seed={70} />
        <QMark f={f} start={at("f1", 0.3)} x={1100} y={300} s={1.3} />
        <div style={{ position: "absolute", left: 420, top: FLOOR - 120, fontSize: 90, transform: `translateX(${Math.sin(f / 5) * 10}px)`, opacity: fadeIn(f, at("f1", 0.4)) }}>💨</div>
      </Night>
    );
  }
  if (seg(f, "f2", "f3")) {
    const run = ease(f, L("f2").from, at("f2", 0.7), -200, 1300);
    const trip = at("f2", 0.45);
    const fell = f >= trip;
    return (
      <Cam f={f} a={L("f2").from} b={end("f2")} z0={1} z1={1.05}>
        <Day f={f} warm>
          <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 20, height: 220, background: "#9AA4B5", borderTop: `8px solid ${INK}` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR + 30, height: 30, background: "#fff", opacity: 0.85 }} />
          <Person x={fell ? 420 : ease(f, L("f2").from, trip, 120, 420)} h={480} ground={FLOOR + 40} look={LOOKS.ladron} f={f} expr="shock" pose={fell ? "cry" : "open"} seed={70} lean={fell ? 70 : 10} />
          <Garabato x={run} ground={FLOOR + 50} f={f} s={1.1} run carry />
          <Person x={1600} h={500} ground={FLOOR + 40} look={LOOKS.tu} f={f} expr={f >= at("f2", 0.65) ? "happy" : "shock"} pose="open" seed={1} flip />
          <Title f={f} start={at("f2", 0.08)} text="GARABATO" y={200} size={110} color="#FFD25C" />
          {fell ? <div style={{ position: "absolute", left: 560, top: FLOOR - 120, fontSize: 70 }}>💫</div> : null}
        </Day>
      </Cam>
    );
  }
  return (
    <Cam f={f} a={L("f3").from} b={end("f3") + 80} z0={1.05} z1={1}>
      <SkyBG top="#FF9A7A" bottom="#FFD8A0">
        <Sun x={960} y={640} r={150} color="#FFE7A0" />
        <div style={{ transform: "translateY(20px)" }}><Skyline y={FLOOR - 80} color="#E08A86" seed={4} /></div>
        <Ground top="#F2B88E" bottom="#D9946A" />
        <Person x={860} h={500} look={LOOKS.tu} f={f} expr="love" pose="hugR" seed={1} lean={6} />
        <Garabato x={1110} f={f} s={1} flip />
        <Notebook x={1400} y={FLOOR - 70} s={0.45} glow={1} />
        {Array.from({ length: 8 }).map((_, i) => <Heart key={i} x={500 + i * 130} y={330 + bob(f, i, 20)} s={0.6 + (i % 3) * 0.15} />)}
        <Sparkles f={f} color="#FFF3D0" n={40} />
        <Title f={f} start={at("f3", 0.08)} text="LECCIÓN 2" y={140} size={90} color="#FFC93C" />
        <Title f={f} start={at("f3", 0.6)} text={"LO QUE DIBUJAS CON CARIÑO\nSIEMPRE VUELVE"} y={300} size={70} bg="#fff" color={INK} />
      </SkyBG>
    </Cam>
  );
};

// ======================= CIERRE =======================
const Close: React.FC<S> = ({ f }) => (
  <Day f={f} warm>
    <Person x={560} h={560} look={LOOKS.tu} f={f} expr="happy" pose="wave" seed={1} />
    <Garabato x={860} f={f} s={0.8} />
    <Speech f={f} start={at("z1", 0.05)} x={700} y={330} text="¿Qué dibujarías?" tail="left" size={70} />
    {f >= at("z1", 0.55) ? (
      <div style={{ position: "absolute", left: 1120, top: 560, transform: `scale(${pop(f, at("z1", 0.55))})`, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, padding: "24px 44px", fontFamily: FONT, fontSize: 56, color: INK, whiteSpace: "nowrap", boxShadow: "0 12px 0 rgba(43,34,56,0.2)" }}>💬 Escríbelo abajo</div>
    ) : null}
  </Day>
);

const SCENES: Record<string, React.FC<S>> = { hook: Hook, rule: Rule, day1: Day1, day2: Day2, day4: Day4, day7: Day7, twist: Twist, final: Final, close: Close };
const ORDER = ["hook", "rule", "day1", "day2", "day4", "day7", "twist", "final", "close"];
const START: Record<string, number> = {};
ORDER.forEach((s, i) => (START[s] = i === 0 ? 0 : LINES.find((l) => l.scene === s)!.from - 24));

const SFX: [number, string][] = [
  [at("h1", 0.15), "bonk.wav"], [at("h1", 0.55), "plop.wav"], [at("h2", 0.35), "whoosh.wav"], [at("r1", 0.15), "whoosh.wav"],
  [at("a1", 0.3), "plop.wav"], [at("a1", 0.5), "bonk.wav"], [at("a2", 0.75), "plop.wav"], [L("b2").from, "plop.wav"],
  [at("b3", 0.6), "bonk.wav"], [at("c2", 0.55), "plop.wav"], [at("c2", 0.85), "bonk.wav"], [at("d1", 0.55), "plop.wav"],
  [at("d4", 0.1), "tick.wav"], [at("e1", 0.6), "whoosh.wav"], [at("e3", 0.4), "whoosh.wav"], [at("f2", 0.45), "bonk.wav"],
];

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const l = LINES.find((x) => f >= x.from && f < x.from + x.dur + 14);
  if (!l) return null;
  const o = Math.min(fadeIn(f, l.from, 8), 1 - fadeIn(f, l.from + l.dur + 6, 8));
  return (
    <div style={{ position: "absolute", left: "50%", bottom: 26, transform: "translateX(-50%)", width: "max-content", maxWidth: 1700, background: "rgba(30,22,48,0.82)", color: "#fff", fontFamily: '"Segoe UI", Arial, sans-serif', fontWeight: 700, fontSize: 34, lineHeight: 1.25, padding: "10px 30px", borderRadius: 22, textAlign: "center", opacity: o, boxShadow: "0 6px 20px rgba(0,0,0,0.25)" }}>
      {l.text}
    </div>
  );
};

export const DibujosVideo: React.FC = () => {
  const f = useCurrentFrame();
  let scene = ORDER[0];
  for (const s of ORDER) if (f >= START[s]) scene = s;
  const Scene = SCENES[scene];
  const t = scene === "hook" ? 1 : fadeIn(f, START[scene], 16);
  return (
    <AbsoluteFill style={{ background: "#16122E" }}>
      <AbsoluteFill style={{ opacity: t, transform: `scale(${1.04 - 0.04 * t})` }}>
        <Scene f={f} />
      </AbsoluteFill>
      <Vignette strength={0.3} />
      <Captions f={f} />
      {HAS_AUDIO
        ? LINES.map((l) => (
            <Sequence key={l.id} from={l.from} durationInFrames={l.dur + 12} layout="none">
              <Audio src={staticFile(`audio/v04/${l.id}.wav`)} />
            </Sequence>
          ))
        : null}
      {SFX.map(([fr, file], i) => (
        <Sequence key={i} from={fr} durationInFrames={50} layout="none">
          <Audio src={staticFile(`audio/${file}`)} volume={0.45} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const DibujosComposition = () => (
  <Composition id="Dibujos" component={DibujosVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
);
