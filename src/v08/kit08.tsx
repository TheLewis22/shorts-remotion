// Kit v08: mundo "macro" (Tomás mide 1 cm): fondos gigantes desenfocados con bokeh, objetos enormes y tarjetas de datos.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ease, FONT, INK, pop } from "../v03/kit";

export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Fondo macro: degradado + manchas de bokeh + suelo en perspectiva con textura. */
export const Macro: React.FC<{
  f: number; top: string; mid: string; floor: [string, string]; horizon?: number; bokeh?: string[]; n?: number; drift?: number; children?: React.ReactNode; grain?: "wood" | "rug" | "cloth" | "tile" | "none";
}> = ({ f, top, mid, floor, horizon = 640, bokeh = ["#FFE9B8", "#FFFFFF", "#FFC98A"], n = 18, drift = 0.25, children, grain = "wood" }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${top}, ${mid} ${horizon - 40}px)` }}>
    {Array.from({ length: n }).map((_, i) => {
      const r = 40 + rnd(i) * 130;
      const x = ((rnd(i + 7) * 2300 + f * drift * (0.5 + rnd(i + 3))) % 2300) - 190;
      const y = rnd(i + 11) * (horizon - 60);
      return <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: bokeh[i % bokeh.length], opacity: 0.18 + rnd(i + 5) * 0.32, filter: `blur(${6 + rnd(i + 2) * 14}px)` }} />;
    })}
    <div style={{ position: "absolute", left: -200, right: -200, top: horizon, bottom: 0, background: `linear-gradient(180deg, ${floor[0]}, ${floor[1]})`, overflow: "hidden" }}>
      {grain === "wood"
        ? Array.from({ length: 22 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: Math.pow(i / 22, 1.8) * 520, height: 2 + i * 0.6, background: "rgba(60,25,10,0.18)" }} />
          ))
        : null}
      {grain === "tile"
        ? Array.from({ length: 14 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: Math.pow(i / 14, 1.7) * 520, height: 3, background: "rgba(80,90,110,0.25)" }} />
          ))
        : null}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: horizon - 30, height: 60, background: `linear-gradient(180deg, transparent, ${floor[0]}88, transparent)`, filter: "blur(10px)" }} />
    {children}
  </AbsoluteFill>
);

/** Fibras de alfombra (selva). front = delante del personaje, más grandes y desenfocadas. */
export const Fibers: React.FC<{ f: number; y: number; n?: number; h?: number; color?: string; front?: boolean; seed?: number }> = ({ f, y, n = 60, h = 220, color = "#8C3B3B", front, seed = 1 }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", filter: front ? "blur(5px)" : undefined }}>
    {Array.from({ length: n }).map((_, i) => {
      const x = rnd(i * 3 + seed) * 2000 - 40;
      const hh = h * (0.6 + rnd(i + seed * 5) * 0.8);
      const sw = Math.sin(f / 40 + i) * 14;
      const c = i % 3 === 0 ? "#B5524E" : i % 3 === 1 ? color : "#6E2A2E";
      return <path key={i} d={`M${x} ${y} Q${x + sw + 20} ${y - hh * 0.6} ${x + sw * 2 + (rnd(i) - 0.5) * 60} ${y - hh}`} stroke={c} strokeWidth={front ? 26 : 12 + rnd(i) * 10} fill="none" strokeLinecap="round" opacity={0.95} />;
    })}
  </svg>
);

/** Grano de arroz gigante. */
export const Rice: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <div style={{ position: "absolute", left: x - 150 * s, top: y - 60 * s, width: 300 * s, height: 120 * s, borderRadius: "50%", transform: `rotate(${rot}deg)`, background: "radial-gradient(ellipse at 40% 30%, #FFFFFF, #F1EBDD 55%, #CFC6B2)", boxShadow: `0 ${18 * s}px ${30 * s}px rgba(0,0,0,0.3), inset ${-10 * s}px ${-12 * s}px ${20 * s}px rgba(150,130,100,0.35)` }} />
);

/** Gota de agua gigante (cúpula), con brillos. */
export const Drop: React.FC<{ x: number; y: number; r: number; falling?: boolean; o?: number; children?: React.ReactNode }> = ({ x, y, r, falling, o = 1, children }) => (
  <div style={{ position: "absolute", left: x - r, top: y - (falling ? r * 1.25 : r * 0.9), width: r * 2, height: falling ? r * 2.3 : r * 0.9 + r * 0.1, opacity: o }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: falling ? "50% 50% 50% 50% / 62% 62% 38% 38%" : "50% 50% 8% 8% / 100% 100% 8% 8%", background: "radial-gradient(ellipse at 35% 30%, rgba(255,255,255,0.95), rgba(190,230,255,0.45) 25%, rgba(120,190,240,0.28) 60%, rgba(70,140,210,0.5))", border: "3px solid rgba(255,255,255,0.65)", boxShadow: "0 20px 40px rgba(30,80,140,0.35), inset -20px -30px 50px rgba(40,110,190,0.35)", overflow: "hidden" }}>
      {children}
    </div>
    <div style={{ position: "absolute", left: r * 0.45, top: r * 0.18, width: r * 0.45, height: r * 0.22, borderRadius: "50%", background: "rgba(255,255,255,0.85)", filter: "blur(3px)", transform: "rotate(-25deg)" }} />
  </div>
);

/** Miga de pan gigante. */
export const Crumb: React.FC<{ x: number; y: number; s?: number; bite?: number }> = ({ x, y, s = 1, bite = 0 }) => (
  <svg style={{ position: "absolute", left: x - 260 * s, top: y - 220 * s, width: 520 * s, height: 240 * s, overflow: "visible" }} viewBox="0 0 520 240">
    <defs>
      <radialGradient id="crumbG" cx="40%" cy="30%" r="80%"><stop offset="0" stopColor="#F7D9A0" /><stop offset="0.6" stopColor="#D9A15A" /><stop offset="1" stopColor="#9C5E26" /></radialGradient>
    </defs>
    <ellipse cx={260} cy={232} rx={250} ry={14} fill="#000" opacity={0.3} />
    <path d={`M20 220 Q10 120 90 70 Q180 10 300 30 Q440 40 500 140 Q520 210 470 228 Z`} fill="url(#crumbG)" stroke="#7A4618" strokeWidth={5} />
    {Array.from({ length: 26 }).map((_, i) => <ellipse key={i} cx={60 + rnd(i) * 400} cy={70 + rnd(i + 9) * 140} rx={6 + rnd(i + 3) * 10} ry={4 + rnd(i + 4) * 6} fill="#A8692C" opacity={0.6} />)}
    {bite > 0 ? <circle cx={480} cy={120} r={30 + bite * 140} fill="#000" opacity={0} /> : null}
  </svg>
);

/** Pata de gato gigante (desde arriba). */
export const Paw: React.FC<{ x: number; y: number; s?: number; rot?: number; claws?: number }> = ({ x, y, s = 1, rot = 0, claws = 0 }) => (
  <svg style={{ position: "absolute", left: x - 260 * s, top: y - 600 * s, width: 520 * s, height: 760 * s, overflow: "visible", transform: `rotate(${rot}deg)`, transformOrigin: "50% 100%" }} viewBox="0 0 520 760">
    <defs>
      <linearGradient id="pawG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#D9782E" /><stop offset="0.5" stopColor="#F5A54E" /><stop offset="1" stopColor="#C4651F" /></linearGradient>
    </defs>
    <path d="M150 0 L370 0 L400 520 Q260 600 120 520 Z" fill="url(#pawG)" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${170 + i * 55} 80 L${180 + i * 50} 460`} stroke="#B5561A" strokeWidth={14} opacity={0.5} strokeLinecap="round" />)}
    <ellipse cx={260} cy={600} rx={190} ry={140} fill="url(#pawG)" stroke="#8E4310" strokeWidth={6} />
    {[[150, 560], [215, 520], [305, 520], [370, 560]].map(([cx, cy], i) => (
      <g key={i}>
        <ellipse cx={cx} cy={cy + 70} rx={42} ry={38} fill="#F49AAE" stroke="#B85A72" strokeWidth={4} />
        {claws > 0 ? <path d={`M${cx - 8} ${cy + 104} Q${cx} ${cy + 104 + 60 * claws} ${cx + 10} ${cy + 108}`} fill="#FFF8EE" stroke="#9A8A7A" strokeWidth={3} /> : null}
      </g>
    ))}
    <ellipse cx={260} cy={680} rx={80} ry={56} fill="#F49AAE" stroke="#B85A72" strokeWidth={5} />
  </svg>
);

/** Hormiga caricaturesca (con barriga opcional). */
export const Ant: React.FC<{ x: number; y: number; s?: number; f: number; belly?: number; flip?: boolean; load?: React.ReactNode }> = ({ x, y, s = 1, f, belly = 0, flip, load }) => {
  const leg = Math.sin(f / 4) * 8;
  return (
    <div style={{ position: "absolute", left: x - 170 * s, top: y - 200 * s, width: 340 * s, height: 220 * s, transform: flip ? "scaleX(-1)" : undefined }}>
      {load ? <div style={{ position: "absolute", left: 90 * s, top: -60 * s }}>{load}</div> : null}
      <svg viewBox="0 0 340 220" style={{ width: "100%", height: "100%", overflow: "visible" }}>
        <ellipse cx={170} cy={212} rx={150} ry={10} fill="#000" opacity={0.25} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <path d={`M${140 + i * 30} 150 L${110 + i * 40 + (i % 2 ? leg : -leg)} 205`} stroke="#2A1A12" strokeWidth={8} strokeLinecap="round" />
            <path d={`M${150 + i * 30} 150 L${170 + i * 40 + (i % 2 ? -leg : leg)} 205`} stroke="#2A1A12" strokeWidth={8} strokeLinecap="round" />
          </g>
        ))}
        <ellipse cx={80} cy={130} rx={70 + belly * 40} ry={52 + belly * 30} fill="#5A2F1E" stroke="#2A1A12" strokeWidth={5} />
        <ellipse cx={170} cy={130} rx={40} ry={30} fill="#6A3A24" stroke="#2A1A12" strokeWidth={5} />
        <circle cx={250} cy={110} r={48} fill="#6A3A24" stroke="#2A1A12" strokeWidth={5} />
        <circle cx={268} cy={100} r={14} fill="#fff" /><circle cx={272} cy={102} r={7} fill={INK} />
        <path d={`M262 70 Q280 20 ${300 + leg} 18`} stroke="#2A1A12" strokeWidth={6} fill="none" />
        <path d={`M245 68 Q240 20 ${255 - leg} 10`} stroke="#2A1A12" strokeWidth={6} fill="none" />
        <path d="M262 128 Q275 138 290 126" stroke="#2A1A12" strokeWidth={5} fill="none" />
      </svg>
    </div>
  );
};

/** Ratón sencillo. */
export const Mouse: React.FC<{ x: number; y: number; s?: number; f: number; walk?: number }> = ({ x, y, s = 1, f, walk = 0 }) => (
  <svg style={{ position: "absolute", left: x - 120 * s, top: y - 120 * s, width: 240 * s, height: 130 * s, overflow: "visible" }} viewBox="0 0 240 130">
    <ellipse cx={120} cy={124} rx={100} ry={8} fill="#000" opacity={0.25} />
    <path d={`M30 90 Q-20 ${60 + Math.sin(f / 8) * 10} -40 100`} stroke="#E8A0A8" strokeWidth={6} fill="none" />
    <ellipse cx={110} cy={85} rx={80} ry={42} fill="#A9A2B0" stroke="#5E5866" strokeWidth={5} />
    <circle cx={180} cy={70} r={34} fill="#B8B1BE" stroke="#5E5866" strokeWidth={5} />
    <circle cx={168} cy={36} r={20} fill="#F2B7C0" stroke="#5E5866" strokeWidth={5} />
    <circle cx={194} cy={64} r={6} fill={INK} /><circle cx={214} cy={78} r={7} fill="#E8798A" />
    {[0, 1].map((i) => <rect key={i} x={70 + i * 70} y={110 + Math.sin(f * walk + i * 3) * 5} width={14} height={16} rx={6} fill="#E8A0A8" />)}
  </svg>
);

/** Musaraña con monitor de corazón. */
export const Shrew: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <svg style={{ position: "absolute", left: x - 160 * s, top: y - 130 * s, width: 320 * s, height: 140 * s, overflow: "visible" }} viewBox="0 0 320 140">
    <ellipse cx={160} cy={134} rx={130} ry={8} fill="#000" opacity={0.25} />
    <path d="M40 100 Q0 110 -20 96" stroke="#7A5A48" strokeWidth={8} fill="none" />
    <ellipse cx={140} cy={92} rx={100} ry={44} fill="#6E5242" stroke="#3A2A20" strokeWidth={5} />
    <path d="M220 70 Q300 80 310 96 Q280 108 225 108 Z" fill="#7E6050" stroke="#3A2A20" strokeWidth={5} />
    <circle cx={310} cy={96} r={8} fill="#E8798A" />
    <circle cx={236} cy={78} r={6} fill={INK} />
    <circle cx={205} cy={58} r={16} fill="#8E6E5E" stroke="#3A2A20" strokeWidth={4} />
    {[0, 1].map((i) => <rect key={i} x={90 + i * 80} y={120 + Math.sin(f * 0.9 + i * 3) * 4} width={14} height={14} rx={6} fill="#C9988A" />)}
    {[0, 1, 2].map((i) => <path key={i} d={`M300 ${92 + i * 4} L${330 + i * 6} ${86 + i * 8}`} stroke="#3A2A20" strokeWidth={2} />)}
  </svg>
);

/** Tarjeta de dato horizontal: icono, número enorme y texto. */
export const DataCard: React.FC<{ f: number; at: number; x: number; y: number; icon: string; big: string; label: string; color?: string; w?: number; rot?: number }> = ({ f, at, x, y, icon, big, label, color = "#FFD166", w = 760, rot = -2 }) => {
  if (f < at) return null;
  const p = pop(f, at, 13);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translate(-50%,-50%) scale(${p}) rotate(${rot}deg)`, background: "rgba(22,16,40,0.9)", border: `6px solid ${color}`, borderRadius: 34, padding: "24px 34px", display: "flex", alignItems: "center", gap: 28, boxShadow: "0 26px 60px rgba(0,0,0,0.45)" }}>
      <div style={{ fontSize: 110, lineHeight: 1 }}>{icon}</div>
      <div>
        <div style={{ fontFamily: FONT, fontSize: big.length > 9 ? 70 : 96, color, lineHeight: 1 }}>{big}</div>
        <div style={{ fontFamily: FONT, fontSize: 36, color: "#fff", marginTop: 8, lineHeight: 1.15 }}>{label}</div>
      </div>
    </div>
  );
};

/** Rótulo grande con borde (chiste visual / título de escena). */
export const Tag: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; size?: number; rot?: number; bg?: string }> = ({ f, at, x, y, text, color = "#FFE27A", size = 72, rot = -4, bg = "#16122E" }) => {
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${pop(f, at, 11)})`, background: bg, border: `7px solid ${color}`, color, fontFamily: FONT, fontSize: size, padding: "8px 30px", borderRadius: 24, whiteSpace: "nowrap", boxShadow: "0 18px 40px rgba(0,0,0,0.4)" }}>
      {text}
    </div>
  );
};

/** Regla con la marca de 1 cm y una flecha a Tomás. */
export const Ruler: React.FC<{ f: number; at: number; x: number; y: number; len?: number }> = ({ f, at, x, y, len = 640 }) => {
  if (f < at) return null;
  const t = ease(f, at, at + 20, 0, 1);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: len * t, height: 110, overflow: "hidden", borderRadius: 10, boxShadow: "0 14px 30px rgba(0,0,0,0.35)" }}>
      <div style={{ position: "absolute", inset: 0, width: len, background: "linear-gradient(180deg,#FFE08A,#F2B940)", border: "4px solid #8A5A10", borderRadius: 10 }}>
        {Array.from({ length: Math.floor(len / 32) + 1 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 12 + i * 32, top: 0, width: 4, height: i % 5 === 0 ? 50 : 28, background: "#6A420A" }} />
        ))}
        <div style={{ position: "absolute", left: 12, bottom: 8, fontFamily: FONT, fontSize: 34, color: "#6A420A" }}>0</div>
        <div style={{ position: "absolute", left: 172, bottom: 8, fontFamily: FONT, fontSize: 34, color: "#6A420A" }}>1 cm</div>
      </div>
    </div>
  );
};

/** Hilos de mantel (escalada). */
export const Cloth: React.FC<{ f: number; scroll: number }> = ({ f, scroll }) => (
  <AbsoluteFill style={{ background: "#C8323A", overflow: "hidden" }}>
    {Array.from({ length: 30 }).map((_, i) => (
      <div key={"v" + i} style={{ position: "absolute", left: i * 70 - 20, top: 0, bottom: 0, width: 34, background: i % 2 ? "#E04A50" : "#B02A32", boxShadow: "inset 6px 0 8px rgba(0,0,0,0.25)" }} />
    ))}
    {Array.from({ length: 22 }).map((_, i) => {
      const y = ((i * 70 + scroll) % 1540) - 230;
      return <div key={"h" + i} style={{ position: "absolute", left: 0, right: 0, top: y, height: 30, background: i % 4 < 2 ? "rgba(255,255,255,0.75)" : "rgba(130,20,30,0.5)", boxShadow: "0 6px 8px rgba(0,0,0,0.25)" }} />;
    })}
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% ${40 + Math.sin(f / 60) * 5}%, transparent 40%, rgba(40,0,10,0.55))` }} />
  </AbsoluteFill>
);

/** Rascacielos de N pisos (comparación de altura). */
export const Tower: React.FC<{ x: number; base: number; h: number; w?: number; color?: string }> = ({ x, base, h, w = 200, color = "#5A6B8C" }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: base - h, width: w, height: h, background: `linear-gradient(90deg, ${color}, #8EA0C2 45%, ${color})`, borderRadius: "10px 10px 0 0", boxShadow: "0 20px 40px rgba(0,0,0,0.35)", overflow: "hidden" }}>
    {Array.from({ length: Math.floor(h / 22) }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: 14, right: 14, top: 14 + i * 22, height: 10, background: rnd(i) > 0.35 ? "#FFE9A8" : "#3A4A66", opacity: 0.85 }} />
    ))}
  </div>
);

/** Fila de "chequeo" de amenazas superadas. */
export const Checklist: React.FC<{ f: number; at: number; items: [string, boolean][]; x: number; y: number }> = ({ f, at, items, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", gap: 14 }}>
    {items.map(([t, ok], i) => {
      const a = at + i * 14;
      if (f < a) return null;
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${pop(f, a, 12)})`, transformOrigin: "left center", background: "rgba(22,16,40,0.88)", borderRadius: 22, padding: "10px 26px", border: `5px solid ${ok ? "#6BCB77" : "#FF5C5C"}` }}>
          <div style={{ fontSize: 54 }}>{ok ? "✅" : "❌"}</div>
          <div style={{ fontFamily: FONT, fontSize: 46, color: "#fff" }}>{t}</div>
        </div>
      );
    })}
  </div>
);
