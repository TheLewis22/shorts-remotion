// Piezas de dibujo reutilizables: personaje, burbujas, contador, escenarios.
import React from "react";
import { interpolate, spring } from "remotion";
import { LINES } from "./timeline";

export const FONT = '"Arial Black", "Segoe UI", Arial, sans-serif';
export const W = 1920;
export const H = 1080;
export const GROUND = 900;

// ---------- tiempos ----------
export const L = (id: string) => {
  const l = LINES.find((x) => x.id === id);
  if (!l) throw new Error("línea desconocida " + id);
  return l;
};
/** frame global en la fracción `frac` de la línea `id` */
export const at = (id: string, frac = 0) =>
  L(id).from + Math.round(L(id).dur * frac);
export const pop = (f: number, start: number, damping = 11) =>
  f < start ? 0 : spring({ frame: f - start, fps: 30, config: { damping } });
export const fade = (f: number, start: number, len = 8) =>
  interpolate(f, [start, start + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
export const lerp = (f: number, a: number, b: number, v0: number, v1: number) =>
  interpolate(f, [a, b], [v0, v1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// ---------- colores ----------
export const C = {
  sky: "#BEE6FF",
  ground: "#7FCB7A",
  ink: "#1E1E28",
  skin: "#F6C9A4",
  shirt: "#FF6B4A",
  pants: "#2E3C8F",
  hair: "#3B2A20",
  yellow: "#FFD23F",
  night: "#14183A",
};

// ---------- personaje ----------
export type Expr = "neutral" | "happy" | "panic" | "smug" | "worried" | "love";
type CharProps = {
  x: number;
  ground?: number;
  h: number;
  expr?: Expr;
  shirt?: string;
  pants?: string;
  hair?: string;
  skin?: string;
  hairStyle?: "short" | "long" | "spiky" | "bun" | "bald";
  armUp?: boolean;
  cap?: boolean;
  tie?: boolean;
  dark?: boolean;
  transform?: string;
  flip?: boolean;
};

export const Char: React.FC<CharProps> = ({
  x,
  ground = GROUND,
  h,
  expr = "neutral",
  shirt = C.shirt,
  pants = C.pants,
  hair = C.hair,
  skin = C.skin,
  hairStyle = "short",
  armUp,
  cap,
  tie,
  dark,
  transform = "",
  flip,
}) => {
  const s = dark ? "#11131f" : undefined;
  const fill = (c: string) => s ?? c;
  const stroke = dark ? "#11131f" : C.ink;
  const eyes = () => {
    if (dark) return null;
    switch (expr) {
      case "happy":
      case "love":
        return (
          <g stroke={C.ink} strokeWidth={3.5} fill="none" strokeLinecap="round">
            <path d="M33 44 Q39 36 45 44" />
            <path d="M55 44 Q61 36 67 44" />
          </g>
        );
      case "panic":
        return (
          <g>
            <circle cx={39} cy={41} r={9} fill="#fff" stroke={C.ink} strokeWidth={2.5} />
            <circle cx={61} cy={41} r={9} fill="#fff" stroke={C.ink} strokeWidth={2.5} />
            <circle cx={39} cy={42} r={3.5} fill={C.ink} />
            <circle cx={61} cy={42} r={3.5} fill={C.ink} />
          </g>
        );
      case "smug":
        return (
          <g>
            <circle cx={39} cy={43} r={4} fill={C.ink} />
            <circle cx={61} cy={43} r={4} fill={C.ink} />
            <path d="M32 39 L46 41 M54 41 L68 39" stroke={C.ink} strokeWidth={3.5} />
          </g>
        );
      default:
        return (
          <g>
            <circle cx={39} cy={42} r={4.5} fill={C.ink} />
            <circle cx={61} cy={42} r={4.5} fill={C.ink} />
          </g>
        );
    }
  };
  const mouth = () => {
    if (dark) return null;
    switch (expr) {
      case "happy":
      case "smug":
        return <path d="M38 56 Q50 66 62 56" stroke={C.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
      case "love":
        return <path d="M40 56 Q50 63 60 56" stroke={C.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
      case "panic":
        return <ellipse cx={50} cy={60} rx={7} ry={9} fill={C.ink} />;
      case "worried":
        return <path d="M38 60 Q44 55 50 60 Q56 65 62 60" stroke={C.ink} strokeWidth={3.5} fill="none" />;
      default:
        return <path d="M41 58 L59 58" stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" />;
    }
  };
  const hairEl = () => {
    if (hairStyle === "bald") return null;
    if (hairStyle === "spiky")
      return <path d="M18 34 L24 6 L36 22 L46 0 L56 20 L68 2 L74 24 L84 10 L82 36 Q50 22 18 34Z" fill={fill(hair)} />;
    if (hairStyle === "long")
      return <path d="M16 46 Q14 8 50 8 Q86 8 84 46 L88 100 L74 96 L72 34 Q50 26 28 34 L26 96 L12 100Z" fill={fill(hair)} />;
    if (hairStyle === "bun")
      return (
        <g fill={fill(hair)}>
          <circle cx={50} cy={4} r={11} />
          <path d="M18 38 Q18 8 50 8 Q82 8 82 38 Q50 22 18 38Z" />
        </g>
      );
    return <path d="M18 38 Q18 8 50 8 Q82 8 82 38 Q66 26 50 30 Q34 26 18 38Z" fill={fill(hair)} />;
  };
  return (
    <div
      style={{
        position: "absolute",
        left: x - h / 4,
        top: ground - h,
        width: h / 2,
        height: h,
        transformOrigin: "50% 100%",
        transform: `${flip ? "scaleX(-1) " : ""}${transform}`,
      }}
    >
      <svg viewBox="-4 -14 108 216" width="100%" height="100%" overflow="visible">
        {/* piernas */}
        <rect x={30} y={128} width={17} height={64} rx={6} fill={fill(pants)} />
        <rect x={53} y={128} width={17} height={64} rx={6} fill={fill(pants)} />
        <ellipse cx={37} cy={195} rx={13} ry={6} fill={fill(C.ink)} />
        <ellipse cx={63} cy={195} rx={13} ry={6} fill={fill(C.ink)} />
        {/* brazos */}
        <rect x={9} y={78} width={14} height={54} rx={7} fill={fill(shirt)} stroke={stroke} strokeWidth={2} />
        <circle cx={16} cy={134} r={7} fill={fill(skin)} />
        {armUp ? (
          <g transform="rotate(-150 84 82)">
            <rect x={77} y={78} width={14} height={54} rx={7} fill={fill(shirt)} stroke={stroke} strokeWidth={2} />
            <circle cx={84} cy={134} r={7} fill={fill(skin)} />
          </g>
        ) : (
          <g>
            <rect x={77} y={78} width={14} height={54} rx={7} fill={fill(shirt)} stroke={stroke} strokeWidth={2} />
            <circle cx={84} cy={134} r={7} fill={fill(skin)} />
          </g>
        )}
        {/* cuerpo */}
        <rect x={21} y={70} width={58} height={68} rx={18} fill={fill(shirt)} stroke={stroke} strokeWidth={2.5} />
        {tie && !dark ? <path d="M50 74 L44 84 L50 118 L56 84Z" fill="#C0303A" /> : null}
        {/* cabeza */}
        {hairStyle === "long" ? hairEl() : null}
        <circle cx={50} cy={42} r={32} fill={fill(skin)} stroke={stroke} strokeWidth={2.5} />
        {hairStyle !== "long" ? hairEl() : null}
        {eyes()}
        {mouth()}
        {expr === "panic" && !dark ? (
          <path d="M82 22 Q86 30 82 34 Q78 30 82 22Z" fill="#7FD3FF" />
        ) : null}
        {cap ? (
          <g>
            <ellipse cx={50} cy={14} rx={38} ry={20} fill="#FFB800" stroke={C.ink} strokeWidth={2.5} />
            <ellipse cx={50} cy={8} rx={22} ry={8} fill="#FFE27A" />
          </g>
        ) : null}
      </svg>
    </div>
  );
};

// ---------- burbuja de diálogo ----------
export const Bubble: React.FC<{
  f: number;
  start: number;
  end?: number;
  x: number;
  y: number;
  text: string;
  size?: number;
  tail?: "left" | "right" | "down";
  color?: string;
}> = ({ f, start, end, x, y, text, size = 56, tail = "down", color = "#fff" }) => {
  if (f < start || (end !== undefined && f > end)) return null;
  const s = pop(f, start, 12);
  const tx = tail === "left" ? "0%" : tail === "right" ? "-100%" : "-50%";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${tx}, -100%) scale(${s})`,
        transformOrigin: tail === "left" ? "0% 100%" : tail === "right" ? "100% 100%" : "50% 100%",
        background: color,
        border: `6px solid ${C.ink}`,
        borderRadius: 36,
        padding: "18px 34px",
        fontFamily: FONT,
        fontSize: size,
        color: C.ink,
        whiteSpace: "nowrap",
        boxShadow: "0 10px 0 rgba(0,0,0,0.18)",
      }}
    >
      {text}
      <div
        style={{
          position: "absolute",
          bottom: -22,
          left: tail === "left" ? 30 : tail === "right" ? undefined : "50%",
          right: tail === "right" ? 30 : undefined,
          width: 36,
          height: 36,
          background: color,
          borderRight: `6px solid ${C.ink}`,
          borderBottom: `6px solid ${C.ink}`,
          transform: tail === "down" ? "translateX(-50%) rotate(45deg)" : "rotate(45deg)",
        }}
      />
    </div>
  );
};

// ---------- contador de altura ----------
export const fmt = (v: number) => v.toFixed(2).replace(".", ",");
export const Counter: React.FC<{ f: number; steps: [number, number][]; big?: boolean }> = ({
  f,
  steps,
  big,
}) => {
  let v = steps[0][1];
  let last = -999;
  for (const [fr, val] of steps) {
    if (f >= fr) {
      v = val;
      last = fr;
    }
  }
  const bump = last > 0 ? 1 + 0.3 * Math.max(0, 1 - (f - last) / 9) : 1;
  return (
    <div
      style={{
        position: "absolute",
        top: big ? 380 : 36,
        right: big ? undefined : 48,
        left: big ? "50%" : undefined,
        transform: `${big ? "translateX(-50%) " : ""}scale(${bump})`,
        transformOrigin: big ? "50% 50%" : "100% 0%",
        background: C.yellow,
        border: `${big ? 10 : 6}px solid ${C.ink}`,
        borderRadius: big ? 40 : 24,
        padding: big ? "30px 70px" : "8px 28px",
        fontFamily: FONT,
        fontSize: big ? 200 : 62,
        whiteSpace: "nowrap",
        color: C.ink,
        boxShadow: "0 10px 0 rgba(0,0,0,0.2)",
      }}
    >
      {fmt(v)} m
    </div>
  );
};

// ---------- etiqueta de tiempo (DÍA 1, AÑO 10...) ----------
export const Tag: React.FC<{ text: string; dark?: boolean }> = ({ text, dark }) => (
  <div
    style={{
      position: "absolute",
      top: 36,
      left: 48,
      background: dark ? "#fff" : C.ink,
      color: dark ? C.ink : "#fff",
      fontFamily: FONT,
      fontSize: 52,
      padding: "8px 30px",
      borderRadius: 20,
    }}
  >
    {text}
  </div>
);

// ---------- texto grande ----------
export const BigText: React.FC<{
  f: number;
  start: number;
  text: string;
  y?: number;
  size?: number;
  color?: string;
  bg?: string;
  rotate?: number;
  x?: number;
}> = ({ f, start, text, y = 440, size = 120, color = C.ink, bg = C.yellow, rotate = -2, x = W / 2 }) => {
  if (f < start) return null;
  const s = pop(f, start, 10);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${s})`,
        background: bg,
        color,
        fontFamily: FONT,
        fontSize: size,
        padding: "24px 56px",
        border: `8px solid ${C.ink}`,
        borderRadius: 30,
        textAlign: "center",
        lineHeight: 1.1,
        whiteSpace: "pre",
        boxShadow: "0 14px 0 rgba(0,0,0,0.2)",
      }}
    >
      {text}
    </div>
  );
};

// ---------- fondos ----------
export const Sky: React.FC<{ color?: string; ground?: string; groundY?: number; children?: React.ReactNode }> = ({
  color = C.sky,
  ground = C.ground,
  groundY = GROUND,
  children,
}) => (
  <div style={{ position: "absolute", inset: 0, background: color, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: groundY, bottom: 0, background: ground }} />
    {children}
  </div>
);

export const Room: React.FC<{ wall?: string; children?: React.ReactNode }> = ({ wall = "#FFE9C7", children }) => (
  <div style={{ position: "absolute", inset: 0, background: wall, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: GROUND, bottom: 0, background: "#C98B5A" }} />
    {children}
  </div>
);

// ---------- objetos ----------
export const Door: React.FC<{ x: number; h: number; ground?: number }> = ({ x, h, ground = GROUND }) => (
  <div style={{ position: "absolute", left: x, top: ground - h, width: h * 0.45, height: h }}>
    <div style={{ position: "absolute", inset: 0, background: "#8A5A35", border: `10px solid ${C.ink}`, borderBottom: "none" }} />
    <div style={{ position: "absolute", right: "14%", top: "52%", width: 18, height: 18, borderRadius: 9, background: C.yellow }} />
  </div>
);

export const Building: React.FC<{
  x: number;
  w: number;
  h: number;
  color?: string;
  ground?: number;
  night?: boolean;
  floors?: number;
}> = ({ x, w, h, color = "#8FA3B8", ground = GROUND, night, floors }) => {
  const rows = floors ?? Math.max(1, Math.round(h / 40));
  const cols = Math.max(1, Math.round(w / 40));
  const wins: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const lit = night ? (r * 7 + c * 13) % 5 < 2 : true;
      wins.push(
        <div
          key={`${r}-${c}`}
          style={{
            position: "absolute",
            left: `${((c + 0.25) / cols) * 100}%`,
            top: `${((r + 0.25) / rows) * 100}%`,
            width: `${(0.5 / cols) * 100}%`,
            height: `${(0.5 / rows) * 100}%`,
            background: night ? (lit ? "#FFD86B" : "#2A2F55") : "#DFF3FF",
          }}
        />,
      );
    }
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: ground - h,
        width: w,
        height: h,
        background: night ? "#262B52" : color,
        border: `4px solid ${C.ink}`,
        borderBottom: "none",
      }}
    >
      {wins}
    </div>
  );
};

export const House: React.FC<{ x: number; h: number; ground?: number }> = ({ x, h, ground = GROUND }) => {
  const w = h * 1.1;
  return (
    <div style={{ position: "absolute", left: x, top: ground - h, width: w, height: h }}>
      <svg viewBox="0 0 110 100" width="100%" height="100%" preserveAspectRatio="none">
        <polygon points="0,30 55,0 110,30" fill="#C0392B" stroke={C.ink} strokeWidth={1.5} />
        <rect x={8} y={30} width={94} height={70} fill="#F5E1B8" stroke={C.ink} strokeWidth={1.5} />
        <rect x={20} y={40} width={20} height={16} fill="#9ED8F5" />
        <rect x={70} y={40} width={20} height={16} fill="#9ED8F5" />
        <rect x={20} y={70} width={20} height={16} fill="#9ED8F5" />
        <rect x={48} y={70} width={14} height={30} fill="#8A5A35" />
        <line x1={8} y1={63} x2={102} y2={63} stroke={C.ink} strokeWidth={1} />
      </svg>
    </div>
  );
};

export const Bus: React.FC<{ x: number; w?: number; ground?: number }> = ({ x, w = 520, ground = GROUND }) => {
  const h = w * 0.42;
  return (
    <div style={{ position: "absolute", left: x, top: ground - h, width: w, height: h }}>
      <svg viewBox="0 0 100 42" width="100%" height="100%">
        <rect x={0} y={2} width={100} height={32} rx={5} fill="#FFC21A" stroke={C.ink} strokeWidth={1.2} />
        {[6, 22, 38, 54, 70].map((wx) => (
          <rect key={wx} x={wx} y={7} width={12} height={10} rx={1.5} fill="#BDEBFF" />
        ))}
        <rect x={86} y={7} width={10} height={22} fill="#BDEBFF" />
        <circle cx={20} cy={35} r={6} fill={C.ink} />
        <circle cx={78} cy={35} r={6} fill={C.ink} />
      </svg>
    </div>
  );
};

export const Car: React.FC<{ x: number; color: string; ground?: number }> = ({ x, color, ground = GROUND }) => (
  <div style={{ position: "absolute", left: x, top: ground - 120, width: 260, height: 120 }}>
    <svg viewBox="0 0 100 46" width="100%" height="100%">
      <path d="M4 34 L4 22 L22 20 L32 6 L66 6 L78 20 L96 24 L96 34Z" fill={color} stroke={C.ink} strokeWidth={1.5} />
      <path d="M35 9 L48 9 L48 19 L28 19Z" fill="#BDEBFF" />
      <path d="M52 9 L64 9 L73 19 L52 19Z" fill="#BDEBFF" />
      <circle cx={24} cy={36} r={8} fill={C.ink} />
      <circle cx={76} cy={36} r={8} fill={C.ink} />
    </svg>
  </div>
);

export const Plane: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 260 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.4 }}>
    <svg viewBox="0 0 100 40" width="100%" height="100%">
      <ellipse cx={50} cy={20} rx={46} ry={8} fill="#fff" stroke={C.ink} strokeWidth={1.5} />
      <path d="M40 20 L60 2 L66 2 L56 20Z" fill="#E74C3C" stroke={C.ink} strokeWidth={1} />
      <path d="M40 22 L60 38 L66 38 L56 22Z" fill="#E74C3C" stroke={C.ink} strokeWidth={1} />
      <path d="M90 18 L98 4 L100 4 L96 20Z" fill="#E74C3C" />
      {[18, 26, 34, 42].map((cx) => (
        <circle key={cx} cx={cx} cy={18} r={2} fill="#7FC8F5" />
      ))}
    </svg>
  </div>
);

export const Stars: React.FC<{ x: number; y: number; f: number; start: number }> = ({ x, y, f, start }) => {
  if (f < start || f > start + 50) return null;
  const a = (f - start) * 0.25;
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      {[0, 1, 2].map((i) => {
        const ang = a + (i * Math.PI * 2) / 3;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: Math.cos(ang) * 70 - 20,
              top: Math.sin(ang) * 22 - 20,
              fontSize: 44,
              color: C.yellow,
              textShadow: `0 0 0 ${C.ink}`,
              WebkitTextStroke: `3px ${C.ink}`,
              fontFamily: FONT,
            }}
          >
            ★
          </div>
        );
      })}
    </div>
  );
};

/** Regla vertical con marca de altura */
export const Ruler: React.FC<{ x: number; top: number; bottom: number; level: number }> = ({ x, top, bottom, level }) => {
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i <= 20; i++) {
    const y = top + ((bottom - top) * i) / 20;
    ticks.push(
      <div
        key={i}
        style={{ position: "absolute", left: 0, top: y - top, width: i % 5 === 0 ? 60 : 34, height: 5, background: C.ink }}
      />,
    );
  }
  const markY = bottom - (bottom - top) * level;
  return (
    <div style={{ position: "absolute", left: x, top, width: 90, height: bottom - top }}>
      <div style={{ position: "absolute", inset: 0, background: C.yellow, border: `6px solid ${C.ink}`, borderRadius: 10 }} />
      {ticks}
      <div
        style={{
          position: "absolute",
          left: 100,
          top: markY - top - 30,
          fontSize: 60,
          fontFamily: FONT,
          color: "#E0392B",
        }}
      >
        ◀
      </div>
    </div>
  );
};

/** Hormiga simple */
export const Ant: React.FC<{ x: number; w: number; squash: number; ground?: number }> = ({ x, w, squash, ground = GROUND }) => {
  const h = w * 0.55;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: ground - h,
        width: w,
        height: h,
        transformOrigin: "50% 100%",
        transform: `scaleY(${1 - squash * 0.65}) scaleX(${1 + squash * 0.25})`,
      }}
    >
      <svg viewBox="0 0 100 55" width="100%" height="100%">
        <g stroke={C.ink} strokeWidth={2.5} fill="none">
          <path d="M30 34 L20 54 M40 34 L40 54 M52 34 L62 54 M38 32 L26 54 M48 32 L50 54 M58 32 L72 54" />
          <path d="M84 18 L92 2 M86 20 L98 8" />
        </g>
        <ellipse cx={22} cy={30} rx={20} ry={14} fill="#4A2C20" />
        <ellipse cx={50} cy={30} rx={12} ry={9} fill="#4A2C20" />
        <circle cx={78} cy={24} r={13} fill="#4A2C20" />
        <circle cx={82} cy={21} r={3.5} fill="#fff" />
        <path d={squash > 0.5 ? "M74 31 Q80 27 86 31" : "M74 29 Q80 33 86 29"} stroke="#fff" strokeWidth={2} fill="none" />
      </svg>
    </div>
  );
};

/** Perro simple, para escala */
export const Dog: React.FC<{ x: number; w: number; ground?: number }> = ({ x, w, ground = GROUND }) => {
  const h = w * 0.7;
  return (
    <div style={{ position: "absolute", left: x, top: ground - h, width: w, height: h }}>
      <svg viewBox="0 0 100 70" width="100%" height="100%">
        <rect x={14} y={30} width={58} height={22} rx={10} fill="#C68642" stroke={C.ink} strokeWidth={2} />
        <rect x={18} y={48} width={9} height={20} fill="#C68642" stroke={C.ink} strokeWidth={2} />
        <rect x={58} y={48} width={9} height={20} fill="#C68642" stroke={C.ink} strokeWidth={2} />
        <circle cx={78} cy={28} r={16} fill="#C68642" stroke={C.ink} strokeWidth={2} />
        <ellipse cx={72} cy={22} rx={6} ry={12} fill="#8B5A2B" />
        <circle cx={83} cy={25} r={3} fill={C.ink} />
        <circle cx={93} cy={31} r={3} fill={C.ink} />
        <path d="M14 34 Q2 24 6 14" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};

/** Escalera larga */
export const Ladder: React.FC<{ x: number; top: number; bottom: number }> = ({ x, top, bottom }) => {
  const rungs: React.ReactNode[] = [];
  for (let y = top + 20; y < bottom; y += 40)
    rungs.push(<div key={y} style={{ position: "absolute", left: 0, top: y - top, width: 60, height: 6, background: "#C9A56B" }} />);
  return (
    <div style={{ position: "absolute", left: x, top, width: 60, height: bottom - top }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 8, background: "#C9A56B" }} />
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 8, background: "#C9A56B" }} />
      {rungs}
    </div>
  );
};

/** Subtítulos de la línea que se está diciendo */
export const Captions: React.FC<{ f: number }> = ({ f }) => {
  const l = LINES.find((x) => f >= x.from && f < x.from + x.dur + 8);
  if (!l) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: 22,
        transform: "translateX(-50%)",
        width: "max-content",
        maxWidth: 1760,
        background: "rgba(20,20,30,0.78)",
        color: "#fff",
        fontFamily: '"Segoe UI", Arial, sans-serif',
        fontWeight: 700,
        fontSize: 34,
        lineHeight: 1.2,
        padding: "8px 26px",
        borderRadius: 16,
        textAlign: "center",
      }}
    >
      {l.text}
    </div>
  );
};
