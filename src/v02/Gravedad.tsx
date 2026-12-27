// Video 02: ¿Qué pasaría si la gravedad fallara 5 segundos cada hora?
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BigText, Bubble, Building, C, Char, fade, FONT, GROUND, lerp, Plane, pop, Room, Sky, Stars, Tag } from "../parts";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };

// ---------- tiempos ----------
const L = (id: string) => {
  const l = LINES.find((x) => x.id === id);
  if (!l) throw new Error("línea desconocida " + id);
  return l;
};
const at = (id: string, frac = 0) => L(id).from + Math.round(L(id).dur * frac);
const from = (id: string) => at(id);
const seg = (f: number, a: string, b?: string) => f < (b ? from(b) : Infinity) && (a === "" || f >= from(a));

/** Altura (px) al flotar: sube suave durante `len` frames y luego cae de golpe. */
const floatY = (f: number, start: number, peak: number, len = 150) => {
  if (f < start) return 0;
  const t = f - start;
  if (t <= len) {
    const p = Math.min(1, t / Math.min(len, 75));
    return peak * p * p * (3 - 2 * p);
  }
  const k = (t - len) / 9;
  return Math.max(0, peak * (1 - k * k));
};
const bob = (f: number, i = 0) => Math.sin(f / 10 + i * 1.7) * 8;

// ---------- piezas nuevas ----------
const Clock: React.FC<{ x: number; y: number; text: string; size?: number; hot?: boolean; f?: number; changed?: number }> = ({
  x, y, text, size = 90, hot, f = 0, changed = -99,
}) => {
  const bump = f >= changed ? 1 + 0.25 * Math.max(0, 1 - (f - changed) / 8) : 1;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${bump})`,
        background: "#1E1E28", border: `8px solid #000`, borderRadius: 24,
        padding: `${size * 0.1}px ${size * 0.32}px`, fontFamily: '"Consolas","Courier New",monospace', fontWeight: 700,
        fontSize: size, color: hot ? "#FF4D4D" : "#5CFF8A", letterSpacing: 4, whiteSpace: "nowrap",
        boxShadow: "0 10px 0 rgba(0,0,0,0.2)",
      }}
    >
      {text}
    </div>
  );
};

const ZeroG: React.FC<{ f: number; start: number; len?: number }> = ({ f, start, len = 150 }) => {
  if (f < start || f > start + len) return null;
  const left = Math.max(1, Math.ceil(((start + len - f) / len) * 5));
  return (
    <div
      style={{
        position: "absolute", top: 36, right: 48, background: "#7B5CFF", color: "#fff", fontFamily: FONT, fontSize: 50,
        padding: "8px 28px", border: `6px solid ${C.ink}`, borderRadius: 22, transform: `scale(${pop(f, start)})`,
        transformOrigin: "100% 0%", whiteSpace: "nowrap",
      }}
    >
      SIN GRAVEDAD · {left} s
    </div>
  );
};

const Cup: React.FC<{ x: number; y: number; s?: number; full?: boolean; lid?: boolean; rot?: number }> = ({ x, y, s = 1, full = true, lid, rot = 0 }) => (
  <div style={{ position: "absolute", left: x - 80 * s, top: y - 150 * s, width: 160 * s, height: 150 * s, transform: `rotate(${rot}deg)` }}>
    <svg viewBox="0 0 160 150" width="100%" height="100%" overflow="visible">
      <path d="M120 52 Q156 52 152 86 Q148 114 114 112" stroke={C.ink} strokeWidth={10} fill="none" />
      <path d="M8 30 L132 30 L120 146 L20 146Z" fill="#fff" stroke={C.ink} strokeWidth={6} />
      {full ? <ellipse cx={70} cy={36} rx={56} ry={8} fill="#6B3E1E" /> : null}
      {lid ? <rect x={0} y={12} width={140} height={22} rx={9} fill="#E74C3C" stroke={C.ink} strokeWidth={5} /> : null}
    </svg>
  </div>
);

const Drop: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <div
    style={{
      position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r,
      background: "radial-gradient(circle at 35% 35%, #B07A4F, #5A3218 70%)", border: `4px solid ${C.ink}`,
    }}
  />
);

const Chair: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <div style={{ position: "absolute", left: x - 60 * s, top: y - 200 * s, width: 120 * s, height: 200 * s, transform: `rotate(${rot}deg)`, transformOrigin: "50% 100%" }}>
    <svg viewBox="0 0 120 200" width="100%" height="100%">
      <g fill="#B5713D" stroke={C.ink} strokeWidth={5}>
        <rect x={14} y={4} width={16} height={196} rx={4} />
        <rect x={14} y={100} width={96} height={18} rx={4} />
        <rect x={92} y={110} width={16} height={90} rx={4} />
        <rect x={14} y={20} width={16} height={60} />
      </g>
    </svg>
  </div>
);

const Table: React.FC<{ x: number; w: number; y?: number }> = ({ x, w, y = GROUND - 220 }) => (
  <>
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 30, background: "#B5713D", border: `6px solid ${C.ink}`, borderRadius: 8 }} />
    <div style={{ position: "absolute", left: x + 30, top: y + 30, width: 24, height: GROUND - y - 30, background: "#8A5A35", border: `5px solid ${C.ink}` }} />
    <div style={{ position: "absolute", left: x + w - 54, top: y + 30, width: 24, height: GROUND - y - 30, background: "#8A5A35", border: `5px solid ${C.ink}` }} />
  </>
);

const Phone: React.FC<{ x: number; y: number; h?: number; children?: React.ReactNode }> = ({ x, y, h = 620, children }) => (
  <div
    style={{
      position: "absolute", left: x - h * 0.25, top: y - h / 2, width: h * 0.5, height: h, background: "#1E1E28",
      borderRadius: h * 0.08, border: `8px solid #000`, boxShadow: "0 16px 0 rgba(0,0,0,0.2)",
    }}
  >
    <div style={{ position: "absolute", left: 18, right: 18, top: 50, bottom: 50, background: "#3B5BDB", borderRadius: 20, overflow: "hidden" }}>
      {children}
    </div>
  </div>
);

const Sign: React.FC<{ f: number; start: number; x: number; y: number; lines: string[]; size?: number; icon?: string }> = ({
  f, start, x, y, lines, size = 80, icon,
}) => {
  if (f < start) return null;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(f, start, 12)})`,
        background: "#fff", border: `16px solid #D7263D`, outline: `6px solid ${C.ink}`, borderRadius: 30,
        padding: "30px 60px", textAlign: "center", fontFamily: FONT, color: C.ink, boxShadow: "0 16px 0 rgba(0,0,0,0.25)",
      }}
    >
      {icon ? <NoJump size={size * 2.4} /> : null}
      {lines.map((t) => (
        <div key={t} style={{ fontSize: size, lineHeight: 1.1, whiteSpace: "nowrap" }}>{t}</div>
      ))}
    </div>
  );
};

/** Ícono: monito saltando dentro de un círculo rojo tachado */
const NoJump: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: "block", margin: "0 auto 10px" }}>
    <circle cx={50} cy={50} r={44} fill="#fff" stroke="#D7263D" strokeWidth={9} />
    <g fill={C.ink}>
      <circle cx={50} cy={24} r={8} />
      <path d="M44 33 L56 33 L58 56 L42 56Z" />
      <path d="M42 54 L32 70 L37 73 L48 58Z M58 54 L68 70 L63 73 L52 58Z" />
      <path d="M44 36 L28 26 L26 31 L43 42Z M56 36 L72 26 L74 31 L57 42Z" />
    </g>
    <line x1={20} y1={80} x2={80} y2={20} stroke="#D7263D" strokeWidth={9} />
  </svg>
);

const Heart: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <div style={{ position: "absolute", left: x, top: y, fontSize: 70 * s, transform: `translate(-50%,-50%) scale(${s})`, color: "#FF4D7A", WebkitTextStroke: `4px ${C.ink}`, fontFamily: FONT }}>♥</div>
);

const Label: React.FC<{ f: number; start: number; x: number; y: number; text: string; color?: string; size?: number }> = ({
  f, start, x, y, text, color = C.ink, size = 44,
}) =>
  f < start ? null : (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${pop(f, start)})`, background: color,
        color: "#fff", fontFamily: FONT, fontSize: size, padding: "6px 22px", borderRadius: 14, whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );

/** Barra de agarre en la pared */
const Rail: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <>
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 18, background: C.yellow, border: `5px solid ${C.ink}`, borderRadius: 9 }} />
    <div style={{ position: "absolute", left: x + 10, top: y + 18, width: 12, height: 26, background: "#888", border: `3px solid ${C.ink}` }} />
    <div style={{ position: "absolute", left: x + w - 22, top: y + 18, width: 12, height: 26, background: "#888", border: `3px solid ${C.ink}` }} />
  </>
);

const Clouds: React.FC<{ dx?: number }> = ({ dx = 0 }) => (
  <>
    {[[150, 160, 1], [700, 90, 0.8], [1300, 200, 1.2], [1750, 110, 0.9]].map(([x, y, s], i) => (
      <div key={i} style={{ position: "absolute", left: ((x - dx) % 2200 + 2200) % 2200 - 200, top: y, width: 260 * s, height: 90 * s, background: "#fff", borderRadius: 60, opacity: 0.9 }} />
    ))}
  </>
);

// ======================= GANCHO =======================
const Hook: React.FC<S> = ({ f }) => {
  if (seg(f, "", "h2")) {
    const tk = at("h1", 0.2);
    const up = at("h1", 0.28);
    return (
      <Sky>
        <Building x={60} w={260} h={460} />
        <Building x={1600} w={260} h={540} color="#9DB3C6" />
        <Clock x={960} y={170} text={f >= tk ? "12:00" : "11:59"} hot={f >= tk} f={f} changed={tk} size={110} />
        {[[620, "#4CAF50", "long", 0], [960, C.shirt, "short", 1], [1300, "#3B82F6", "spiky", 2]].map(([x, sh, hs, i]) => (
          <Char
            key={x as number}
            x={x as number}
            h={380}
            shirt={sh as string}
            hairStyle={hs as "long"}
            expr={f >= up + 20 ? "happy" : "neutral"}
            transform={`translateY(${-floatY(f, up + (i as number) * 4, 240) + (f > up ? bob(f, i as number) : 0)}px) rotate(${f > up ? Math.sin(f / 14 + (i as number)) * 8 : 0}deg)`}
          />
        ))}
        <ZeroG f={f} start={up} />
      </Sky>
    );
  }
  if (seg(f, "h2", "h3")) {
    return (
      <Sky color="#CFF0FF">
        <Tag text="DÍA 1" />
        <Char x={960} h={460} expr="happy" armUp transform={`translateY(${-260 + bob(f)}px) rotate(${Math.sin(f / 9) * 10}deg)`} />
        <Bubble f={f} start={at("h2", 0.25)} x={1080} y={300} text="¡JAJAJA!" tail="left" size={70} />
      </Sky>
    );
  }
  const q = at("h3", 0.6);
  return (
    <Sky color="#C9D3DD" ground="#8A9AA8">
      <Tag text="DÍA 3" />
      <div style={{ opacity: f >= q ? 0.35 : 1 }}>
        <Sign f={f} start={at("h3", 0.05)} x={960} y={470} lines={["PROHIBIDO SALTAR"]} size={90} icon="x" />
      </div>
      {f >= q ? (
        <div style={{ position: "absolute", left: 960, top: 470, transform: `translate(-50%,-50%) scale(${pop(f, q)})`, fontFamily: FONT, fontSize: 560, color: C.yellow, WebkitTextStroke: `16px ${C.ink}` }}>?</div>
      ) : null}
    </Sky>
  );
};

// ======================= LA REGLA =======================
const Rule: React.FC<S> = ({ f }) => {
  if (seg(f, "", "r2")) {
    const b0 = at("r1", 0.5), b1 = at("r1", 0.8);
    const fill = lerp(f, b0, b1, 0, 1);
    const back = at("r1", 0.86);
    return (
      <Room wall="#FFF4D6">
        <BigText f={f} start={at("r1", 0.05)} text="CADA HORA EN PUNTO" y={170} size={96} />
        <Clock x={960} y={420} text={f >= at("r1", 0.2) ? "XX:00" : "XX:59"} hot={f >= at("r1", 0.2)} f={f} changed={at("r1", 0.2)} size={150} />
        <div style={{ position: "absolute", left: 460, top: 600, width: 1000, height: 90, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 45, overflow: "hidden", opacity: fade(f, b0 - 10) }}>
          <div style={{ width: `${(f >= back ? 0 : fill) * 100}%`, height: "100%", background: "#7B5CFF" }} />
        </div>
        <Label f={f} start={b0} x={960} y={720} text="5 SEGUNDOS SIN GRAVEDAD" color="#7B5CFF" size={54} />
        {f >= back ? <BigText f={f} start={back} text="…y vuelve ✓" y={870} x={1580} size={60} bg="#7FCB7A" rotate={3} /> : null}
      </Room>
    );
  }
  const items = ["DÍA 1", "SEMANA 1", "MES 1", "AÑO 1"];
  const lineW = lerp(f, from("r2"), at("r2", 0.7), 0, 1500);
  return (
    <Room wall="#FFF4D6">
      <div style={{ position: "absolute", left: 210, top: 520, width: lineW, height: 14, background: C.ink, borderRadius: 7 }} />
      {items.map((t, i) => {
        const st = at("r2", 0.12 + i * 0.2);
        return (
          <div key={t} style={{ position: "absolute", left: 210 + i * 500, top: 527, transform: `translate(-50%,-50%) scale(${pop(f, st)})`, textAlign: "center" }}>
            <div style={{ width: 60, height: 60, borderRadius: 30, background: "#7B5CFF", border: `8px solid ${C.ink}`, margin: "0 auto" }} />
            <div style={{ fontFamily: FONT, fontSize: 54, marginTop: 20, color: C.ink, whiteSpace: "nowrap" }}>{t}</div>
          </div>
        );
      })}
    </Room>
  );
};

// ======================= DÍA 1 =======================
const Kitchen: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Room wall="#FFE9C7">
    <div style={{ position: "absolute", left: 80, top: 520, width: 380, height: 380, background: "#E8E8E8", border: `6px solid ${C.ink}` }} />
    <div style={{ position: "absolute", left: 80, top: 500, width: 380, height: 30, background: "#C9C9C9", border: `6px solid ${C.ink}` }} />
    <div style={{ position: "absolute", left: 120, top: 160, width: 300, height: 220, background: "#BFE7FF", border: `10px solid ${C.ink}` }} />
    {children}
  </Room>
);

const Day1: React.FC<S> = ({ f }) => {
  const up = from("a2") + 12;
  if (seg(f, "", "a3")) {
    const y = floatY(f, up, 110, 400);
    const tk = from("a2");
    return (
      <Kitchen>
        <Tag text="DÍA 1" />
        <Clock x={1500} y={220} text={f >= tk ? "12:00" : "11:59"} hot={f >= tk} f={f} changed={tk} />
        <Table x={1180} w={520} />
        <Chair x={1250} y={GROUND} />
        <Char x={900} h={420} expr={f >= up + 15 ? "worried" : "neutral"} transform={`translateY(${-y}px)`} />
        <Cup x={972} y={GROUND - 112 - y * 1.1} s={0.55} />
        {f >= up ? (
          <>
            <div style={{ position: "absolute", left: 740, top: GROUND - 6, width: 320, height: 0, borderTop: `6px dashed ${C.ink}` }} />
            <Label f={f} start={at("a2", 0.75)} x={680} y={GROUND - 60} text="el suelo se aleja ↓" />
          </>
        ) : null}
        <ZeroG f={f} start={up} len={400} />
      </Kitchen>
    );
  }
  if (seg(f, "a3", "a4")) {
    const t = f - from("a3");
    const cx = 620, cy = 560, R = 300;
    const ang = -90 + t * 0.3;
    const px = cx + Math.cos((ang * Math.PI) / 180) * R;
    const py = cy + Math.sin((ang * Math.PI) / 180) * R;
    const youX = cx + R * ((t * 0.3 * Math.PI) / 180);
    return (
      <div style={{ position: "absolute", inset: 0, background: "#0F1636" }}>
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: (i * 397) % 1920, top: (i * 223) % 1000, width: 5, height: 5, borderRadius: 3, background: "#fff", opacity: 0.6 }} />
        ))}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <circle cx={cx} cy={cy} r={R} fill="#2E86DE" stroke="#fff" strokeWidth={6} />
          <g transform={`rotate(${t * 0.3} ${cx} ${cy})`}>
            <path d={`M${cx - 200} ${cy - 120} q60 -80 140 -20 q40 60 -40 90 q-80 10 -100 -70Z`} fill="#4CAF50" />
            <path d={`M${cx + 60} ${cy + 40} q90 -40 150 30 q-20 100 -110 80 q-60 -40 -40 -110Z`} fill="#4CAF50" />
          </g>
          
          <line x1={cx} y1={cy - R} x2={cx + 520} y2={cy - R} stroke="#fff" strokeWidth={5} strokeDasharray="16 12" opacity={fade(f, at("a3", 0.15))} />
          <circle cx={px} cy={py} r={16} fill="#FF6B4A" stroke="#fff" strokeWidth={4} />
          <circle cx={Math.min(youX, cx + 500)} cy={cy - R} r={20} fill="#FFD23F" stroke={C.ink} strokeWidth={4} opacity={fade(f, at("a3", 0.1))} />
          <path d={`M${cx + 500} ${cy - R - 18} l30 18 l-30 18z`} fill="#fff" opacity={fade(f, at("a3", 0.15))} />
          <path d={`M${cx + R + 50} ${cy + 140} a120 120 0 0 0 -40 -200`} stroke="#fff" strokeWidth={6} fill="none" />
          <path d={`M${cx + R + 6} ${cy - 66} l-6 30 l26 -14z`} fill="#fff" />
        </svg>
        <Label f={f} start={at("a3", 0.1)} x={Math.min(youX, cx + 500)} y={cy - R - 90} text="TÚ (en línea recta)" color="#B8860B" size={36} />
        <Label f={f} start={at("a3", 0.05)} x={cx} y={cy + R + 30} text="LA TIERRA GIRA" color="#1B4F8A" size={40} />
        
        <BigText f={f} start={at("a3", 0.62)} text={"≈ 40 cm\nen 5 s"} x={1480} y={420} size={110} />
        <Label f={f} start={at("a3", 0.7)} x={1480} y={620} text="(dibujo exagerado)" color="#444" size={34} />
      </div>
    );
  }
  if (seg(f, "a4", "a5")) {
    const t = f - from("a4");
    const drops = [[-120, 1.0, 34], [-40, 1.3, 22], [50, 0.9, 40], [130, 1.15, 26], [0, 1.6, 18], [-170, 1.45, 16], [190, 1.5, 20]];
    return (
      <Kitchen>
        <Tag text="DÍA 1" />
        <Cup x={960} y={780} s={2.6} full={t < 20} />
        {drops.map(([dx, sp, r], i) => {
          const tt = Math.max(0, t - 8 - i * 3);
          if (tt <= 0) return null;
          return <Drop key={i} x={940 + dx + Math.sin(tt / 12 + i) * 18} y={400 - tt * 0.45 * sp + Math.cos(tt / 10 + i) * 8} r={r} />;
        })}
        <BigText f={f} start={at("a4", 0.6)} text="SIN PESO = ESFERAS" y={300} x={1450} size={64} />
        <ZeroG f={f} start={from("a4") - 200} len={260} />
      </Kitchen>
    );
  }
  const down = at("a5", 0.38);
  const fallen = f >= down;
  return (
    <Kitchen>
      <Tag text="DÍA 1" />
      <Table x={1180} w={520} />
      {fallen ? (
        <>
          <Chair x={1300} y={GROUND} rot={-80} />
          <Chair x={600} y={GROUND} rot={75} s={0.9} />
          <div style={{ position: "absolute", left: 780, top: GROUND - 14, width: 300, height: 30, borderRadius: 15, background: "#6B3E1E", border: `5px solid ${C.ink}` }} />
          <Char x={900} h={420} expr="panic" transform="translate(40px, 40px) rotate(-82deg)" />
          <Cup x={1120} y={GROUND} s={0.6} full={false} rot={100} />
          <Stars f={f} start={down + 3} x={900} y={GROUND - 210} />
          <BigText f={f} start={down + 2} text="¡PLOF!" y={260} x={960} size={150} bg="#FF6B4A" color="#fff" />
        </>
      ) : (
        <>
          <Chair x={1300} y={GROUND - 120 + bob(f)} rot={-20} />
          <Chair x={600} y={GROUND - 140 + bob(f, 2)} rot={18} s={0.9} />
          <Char x={900} h={420} expr="worried" transform={`translateY(${-110 + bob(f, 1)}px)`} />
          {[[860, 380, 26], [990, 340, 18], [1060, 420, 22]].map(([x, y, r], i) => (
            <Drop key={i} x={x} y={y + bob(f, i)} r={r} />
          ))}
          <Label f={f} start={from("a5")} x={960} y={140} text="5 s después…" color="#7B5CFF" size={52} />
        </>
      )}
    </Kitchen>
  );
};

// ======================= EL SALTO =======================
const Jump: React.FC<S> = ({ f }) => {
  if (seg(f, "", "b2")) {
    const tk = at("b1", 0.82);
    const crouch = at("b1", 0.7), go = at("b1", 0.9);
    const y = f >= go ? (f - go) * 10 : 0;
    const sq = f >= crouch && f < go ? 0.82 : 1;
    return (
      <Sky>
        <Tag text="DÍA 1 · PARQUE" />
        <Building x={1450} w={300} h={560} />
        <div style={{ position: "absolute", left: 120, top: GROUND - 260, width: 40, height: 260, background: "#7A4E2D" }} />
        <div style={{ position: "absolute", left: 30, top: GROUND - 420, width: 220, height: 220, borderRadius: 110, background: "#3E9B4F" }} />
        <Clock x={960} y={150} text={f >= tk ? "15:00" : "14:59"} hot={f >= tk} f={f} changed={tk} />
        <Char x={500} h={360} hairStyle="long" shirt="#8E6CCF" expr={f >= go ? "panic" : "happy"} />
        <Char x={960} h={380} cap expr={f >= crouch ? "smug" : "happy"} armUp={f >= go} transform={`translateY(${-y}px) scaleY(${sq})`} />
        <Bubble f={f} start={at("b1", 0.25)} end={crouch} x={1000} y={GROUND - 420} text="¡Miren esto!" tail="left" />
      </Sky>
    );
  }
  if (seg(f, "b2", "b3")) {
    const t = f - from("b2");
    const hop = Math.max(0, Math.sin(((t % 40) / 40) * Math.PI)) * 120;
    const right = at("b2", 0.6);
    const ry = f >= right ? (f - right) * 3.4 : 0;
    return (
      <div style={{ position: "absolute", inset: 0, background: "#FFF4D6" }}>
        <div style={{ position: "absolute", left: 958, top: 0, bottom: 0, width: 6, background: C.ink }} />
        <Label f={f} start={from("b2")} x={480} y={60} text="CON GRAVEDAD" color="#2E86DE" size={50} />
        <Label f={f} start={at("b2", 0.55)} x={1440} y={60} text="SIN GRAVEDAD" color="#7B5CFF" size={50} />
        <div style={{ position: "absolute", left: 0, width: 958, top: GROUND, bottom: 0, background: C.ground }} />
        <div style={{ position: "absolute", left: 964, right: 0, top: GROUND, bottom: 0, background: C.ground }} />
        <Char x={480} h={300} cap expr="happy" transform={`translateY(${-hop}px)`} />
        <BigText f={f} start={at("b2", 0.08)} text="2,5 m/s ↑" x={480} y={260} size={80} rotate={-3} />
        {f >= at("b2", 0.5) ? (
          <>
            <div style={{ position: "absolute", left: 1436, top: GROUND - ry, width: 0, height: ry, borderLeft: `6px dashed ${C.ink}` }} />
            <Char x={1440} h={300} cap expr={f >= at("b2", 0.9) ? "panic" : "happy"} transform={`translateY(${-ry}px)`} />
            <Label f={f} start={at("b2", 0.85)} x={1660} y={GROUND - 120} text="sigues subiendo…" color="#7B5CFF" size={36} />
          </>
        ) : null}
      </div>
    );
  }
  const floor = 160;
  const top = GROUND - floor * 4;
  if (seg(f, "b3", "b4")) {
    const t = lerp(f, from("b3"), at("b3", 0.75), 0, 1);
    const y = t * floor * 4;
    const m = Math.round(t * 12);
    return (
      <Sky>
        <Tag text="15:00:03" />
        <div style={{ position: "absolute", left: 1050, top, width: 420, height: floor * 4, background: "#9DB3C6", border: `6px solid ${C.ink}` }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * floor, height: floor, borderBottom: `5px solid ${C.ink}` }}>
              {[0, 1, 2].map((c) => (
                <div key={c} style={{ position: "absolute", left: 40 + c * 120, top: 40, width: 80, height: 90, background: "#DFF3FF", border: `4px solid ${C.ink}` }} />
              ))}
            </div>
          ))}
        </div>
        {[4, 3, 2, 1].map((n, i) => (
          <div key={n} style={{ position: "absolute", left: 1500, top: top + i * floor + 50, fontFamily: FONT, fontSize: 60, color: C.ink }}>{n}.º</div>
        ))}
        <div style={{ position: "absolute", left: 800, top: GROUND - y, width: 0, height: y, borderLeft: `6px dashed ${C.ink}` }} />
        <Char x={800} h={210} cap expr="happy" armUp transform={`translateY(${-y}px)`} />
        <div style={{ position: "absolute", left: 220, top: 380, background: C.yellow, border: `8px solid ${C.ink}`, borderRadius: 30, padding: "16px 44px", fontFamily: FONT, fontSize: 130, color: C.ink, whiteSpace: "nowrap" }}>
          {m} m
        </div>
        <Label f={f} start={at("b3", 0.8)} x={1260} y={top - 80} text="= UN 4.º PISO" color="#D7263D" size={50} />
        <ZeroG f={f} start={from("b3") - 60} len={210} />
      </Sky>
    );
  }
  if (seg(f, "b4", "b5")) {
    const dark = lerp(f, at("b4", 0.75), at("b4", 1) + 6, 0, 1);
    return (
      <Sky>
        <Tag text="15:00:05" />
        <div style={{ position: "absolute", left: 1050, top, width: 420, height: floor * 4, background: "#9DB3C6", border: `6px solid ${C.ink}` }} />
        <div style={{ position: "absolute", left: 800, top: top + 20, width: 0, height: GROUND - top - 20, borderLeft: `6px dashed ${C.ink}` }} />
        <Char x={800} h={210} cap expr="panic" transform={`translateY(${-floor * 4 + Math.sin(f * 1.3) * 3}px)`} />
        <div style={{ position: "absolute", left: 220, top: 380, background: C.yellow, border: `8px solid ${C.ink}`, borderRadius: 30, padding: "16px 44px", fontFamily: FONT, fontSize: 130, color: C.ink }}>12 m</div>
        <div style={{ position: "absolute", inset: 0, background: "#000", opacity: dark }} />
      </Sky>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, background: "#33415C" }}>
      <Tag text="DÍA 3" dark />
      <Sign f={f} start={at("b5", 0.2)} x={960} y={470} lines={["PROHIBIDO SALTAR", "A LA HORA EN PUNTO"]} size={74} icon="x" />
      {f >= at("b5", 0.6) ? (
        <div style={{ position: "absolute", left: 1440, top: 740, transform: `translate(-50%,-50%) rotate(-14deg) scale(${pop(f, at("b5", 0.6), 9)})`, border: `10px solid #D7263D`, color: "#D7263D", fontFamily: FONT, fontSize: 90, padding: "4px 30px", borderRadius: 16, background: "rgba(255,255,255,0.85)" }}>
          LEY MUNDIAL
        </div>
      ) : null}
    </div>
  );
};

// ======================= SEMANA 1 =======================
const Card: React.FC<{ f: number; start: number; x: number; title: string; children: React.ReactNode }> = ({ f, start, x, title, children }) =>
  f < start ? null : (
    <div style={{ position: "absolute", left: x, top: 200, width: 520, height: 620, transform: `scale(${pop(f, start)})`, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 30, overflow: "hidden", boxShadow: "0 14px 0 rgba(0,0,0,0.2)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 140, background: C.yellow, borderTop: `6px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: FONT, fontSize: 44, color: C.ink, lineHeight: 1.05, whiteSpace: "pre" }}>
        {title}
      </div>
      {children}
    </div>
  );

const Week: React.FC<S> = ({ f }) => {
  if (seg(f, "", "c2")) {
    const n = at("c1", 0.72);
    return (
      <Room wall="#DDEBFF">
        <Tag text="SEMANA 1" />
        <Clock x={1500} y={200} text={f >= n ? "11:59:55" : "11:59:40"} f={f} changed={n} size={80} />
        <Phone x={960} y={500} h={640}>
          <div style={{ position: "absolute", top: 40, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontSize: 60, color: "#fff" }}>{f >= n ? "11:59" : "11:59"}</div>
          {f >= n ? (
            <div style={{ position: "absolute", left: 14, right: 14, top: 170, background: "#fff", borderRadius: 20, padding: "18px 12px", textAlign: "center", fontFamily: FONT, color: "#D7263D", fontSize: 30, transform: `scale(${pop(f, n)})`, lineHeight: 1.1 }}>
              ⚠ ¡AGÁRRATE!
              <div style={{ fontSize: 96, color: C.ink }}>{Math.max(1, 5 - Math.floor((f - n) / 30))}</div>
            </div>
          ) : null}
        </Phone>
        <Char x={500} h={420} expr={f >= n ? "worried" : "neutral"} armUp={f >= n} />
        <Char x={1420} h={400} hairStyle="bun" shirt="#4CAF50" expr={f >= n ? "worried" : "neutral"} armUp={f >= n} flip />
      </Room>
    );
  }
  if (seg(f, "c2", "c3")) {
    return (
      <Room wall="#DDEBFF">
        <Tag text="SEMANA 1" />
        <Card f={f} start={at("c2", 0.02)} x={100} title={"TODO\nCON TAPA"}>
          <Cup x={260} y={380} s={1.6} lid />
        </Card>
        <Card f={f} start={at("c2", 0.3)} x={700} title={"DUCHA CON\nCINTURÓN"}>
          <div style={{ position: "absolute", left: 300, top: 40, width: 120, height: 40, background: "#999", border: `5px solid ${C.ink}`, borderRadius: 10 }} />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ position: "absolute", left: 310 + i * 22, top: 90 + ((f + i * 7) % 30) * 3, width: 6, height: 24, background: "#5DADE2", borderRadius: 3 }} />
          ))}
          <Char x={200} ground={470} h={380} hairStyle="bald" shirt={C.skin} pants="#5DADE2" expr="worried" />
          <div style={{ position: "absolute", left: 120, top: 210, width: 200, height: 26, background: "#E74C3C", border: `4px solid ${C.ink}`, transform: "rotate(-35deg)" }} />
        </Card>
        <Card f={f} start={at("c2", 0.62)} x={1300} title={"NADA\nA LAS :00"}>
          {["9:00", "9:30", "10:00", "10:30", "11:00"].map((t, i) => (
            <div key={t} style={{ position: "absolute", left: 60, top: 30 + i * 84, width: 400, height: 66, background: t.endsWith(":00") ? "#FFE0E0" : "#E0F5E0", border: `4px solid ${C.ink}`, borderRadius: 12, fontFamily: FONT, fontSize: 40, paddingLeft: 20, lineHeight: "60px", color: C.ink }}>
              {t}
              {t.endsWith(":00") ? <span style={{ position: "absolute", right: 24, color: "#D7263D", fontSize: 52 }}>✕</span> : null}
            </div>
          ))}
        </Card>
      </Room>
    );
  }
  const jump = at("c3", 0.62);
  const t = f - jump;
  const py = f >= jump ? Math.min(230, t * t * 0.08) : Math.sin(f / 20) * 6;
  const rot = f >= jump ? -Math.min(25, t * 1.5) : 0;
  return (
    <Sky color="#8FD3FF" ground="#8FD3FF">
      <Tag text="SEMANA 1" />
      <Clouds dx={(f - from("c3")) * 8} />
      <div style={{ position: "absolute", left: 640, top: 420 - py, transform: `rotate(${rot}deg)` }}>
        <Plane x={0} y={0} w={560} />
      </div>
      <Label f={f} start={at("c3", 0.25)} x={960} y={140} text="PILOTOS: BAJAR POTENCIA A LAS :00" color="#1B4F8A" size={50} />
      {f >= jump ? <BigText f={f} start={jump + 3} text="¡ZUUUM! ↑" x={1420} y={720} size={90} rotate={-6} bg="#FF6B4A" color="#fff" /> : null}
    </Sky>
  );
};

// ======================= MES 1 =======================
const Month: React.FC<S> = ({ f }) => {
  if (seg(f, "", "d2")) {
    const people: [number, string, "short" | "long" | "spiky" | "bun"][] = [[300, "#4CAF50", "long"], [640, C.shirt, "short"], [980, "#3B82F6", "spiky"], [1320, "#8E6CCF", "bun"], [1640, "#FFB800", "short"]];
    const st = at("d1", 0.45);
    return (
      <Sky color="#FFE3EE" ground="#F4A7C0">
        <Tag text="MES 1" />
        {people.map(([x, sh, hs], i) => (
          <Char key={x} x={x} h={340} shirt={sh} hairStyle={hs} expr={f >= st ? "happy" : "neutral"} armUp={f >= st && i % 2 === 0} />
        ))}
        <BigText f={f} start={st} text="¡A LA GENTE LE GUSTA!" y={250} size={96} bg="#FF4D7A" color="#fff" />
      </Sky>
    );
  }
  if (seg(f, "d2", "d3")) {
    const up = at("d2", 0.25);
    const ring = at("d2", 0.68);
    const y = floatY(f, up, 120, 999);
    const hearts = [[620, 300], [760, 220], [1180, 260], [1320, 200], [960, 160]];
    return (
      <Sky color="#FFE3EE" ground="#F4A7C0">
        <Tag text="MES 1" />
        <Clock x={960} y={110} text="12:00" hot size={80} />
        <Char x={420} h={340} hairStyle="long" shirt="#8E6CCF" expr="love" transform={`translateY(${-y + bob(f)}px)`} />
        <Char x={580} h={360} expr="love" transform={`translateY(${-y + bob(f)}px)`} />
        <Char x={1300} h={360} shirt="#3B82F6" hairStyle="spiky" expr={f >= ring ? "happy" : "love"} transform={`translateY(${-y + bob(f, 2)}px)`} />
        <Char x={1500} h={340} hairStyle="bun" shirt="#4CAF50" expr={f >= ring ? "panic" : "love"} transform={`translateY(${-y + bob(f, 2)}px)`} />
        {f >= up + 20 ? hearts.map(([x, yy], i) => <Heart key={i} x={x} y={yy - ((f - up) % 90) * 0.6 + bob(f, i)} s={pop(f, up + 20 + i * 6)} />) : null}
        <Bubble f={f} start={ring} x={1300} y={GROUND - 400 - y} text="¿Te casas conmigo? 💍" tail="right" size={50} />
        <Label f={f} start={at("d2", 0.85)} x={960} y={GROUND - 70} text="a 40 cm del suelo" color="#C2185B" size={40} />
      </Sky>
    );
  }
  const throwAt = at("d3", 0.5);
  const bx = f >= throwAt ? 520 + (f - throwAt) * 26 : 500;
  return (
    <Sky color="#BEE6FF" ground="#4CAF50">
      <Tag text="MES 1" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div key={i} style={{ position: "absolute", left: i * 260, top: GROUND, width: 4, height: 180, background: "#fff", opacity: 0.7 }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 120, background: "repeating-linear-gradient(90deg,#E74C3C 0 40px,#FFD23F 40px 80px,#3B82F6 80px 120px)", opacity: 0.5 }} />
      <BigText f={f} start={at("d3", 0.05)} text="DEPORTE NUEVO" y={200} size={96} />
      <Clock x={1650} y={540} text="13:00" hot size={60} />
      <Char x={420} h={360} cap shirt="#3B82F6" expr={f >= throwAt ? "happy" : "smug"} armUp={f >= throwAt - 10} />
      {f >= throwAt ? <div style={{ position: "absolute", left: 520, top: 556, width: Math.max(0, bx - 520), height: 8, background: "rgba(255,255,255,0.8)" }} /> : null}
      <div style={{ position: "absolute", left: bx - 30, top: 530, width: 60, height: 60, borderRadius: 30, background: "#fff", border: `6px solid ${C.ink}` }} />
      <Label f={f} start={at("d3", 0.75)} x={1100} y={680} text="¿quién la manda más lejos en 5 s?" color="#1B4F8A" size={42} />
    </Sky>
  );
};

// ======================= AÑO 1 =======================
const Year: React.FC<S> = ({ f }) => {
  if (seg(f, "", "e2")) {
    const baby = at("e1", 0.68);
    return (
      <Sky color="#BEE6FF">
        <Tag text="AÑO 1" />
        {[[80, 300, 600], [420, 280, 480], [1240, 300, 560], [1580, 280, 640]].map(([x, w, h], i) => (
          <React.Fragment key={i}>
            <Building x={x} w={w} h={h} floors={Math.round(h / 120)} />
            {Array.from({ length: Math.round(h / 120) }).map((_, j) => (
              <Rail key={j} x={x + 20} y={GROUND - 60 - j * 120} w={w - 40} />
            ))}
          </React.Fragment>
        ))}
        <Label f={f} start={at("e1", 0.3)} x={960} y={150} text="AGARRADERAS EN TODAS LAS PAREDES" color="#B8860B" size={44} />
        <Char x={860} h={380} hairStyle="long" shirt="#8E6CCF" expr="happy" />
        <Char x={1040} ground={GROUND - 4} h={170} hairStyle="bald" shirt="#FFD23F" pants="#FFD23F" expr="happy" armUp={f >= baby} />
        <Bubble f={f} start={baby} x={1080} y={GROUND - 200} text="¡AGÁRRATE!" tail="left" size={60} />
      </Sky>
    );
  }
  const st = at("e2", 0.55);
  return (
    <Sky color="#CFF0FF">
      <Tag text="AÑO 1" />
      {[[560, "#FF6B4A", 0], [960, "#4CAF50", 1], [1360, "#3B82F6", 2]].map(([x, sh, i]) => (
        <Char key={i as number} x={x as number} h={240} shirt={sh as string} hairStyle={(["spiky", "bun", "short"] as const)[i as number]} expr="happy" armUp={(i as number) !== 1}
          transform={`translateY(${-180 + bob(f, i as number) * 2}px) rotate(${Math.sin(f / 12 + (i as number)) * 14}deg)`} />
      ))}
      <BigText f={f} start={st} text={"PARA ELLOS ES NORMAL"} y={190} size={86} />
    </Sky>
  );
};

// ======================= FINAL =======================
const Plaza: React.FC<{ f: number; grip: boolean; expr: "neutral" | "worried" | "panic"; children?: React.ReactNode }> = ({ grip, expr, children }) => (
  <Sky color="#E7E2D8" ground="#B9B2A3">
    <Rail x={150} y={GROUND - 420} w={1620} />
    {([[300, "#4CAF50", "long"], [620, C.shirt, "short"], [940, "#3B82F6", "spiky"], [1260, "#8E6CCF", "bun"], [1580, "#FFB800", "short"]] as const).map(([x, sh, hs]) => (
      <Char key={x} x={x} h={grip ? 380 : 340} shirt={sh} hairStyle={hs} expr={expr} armUp={grip} />
    ))}
    {children}
  </Sky>
);

const Final: React.FC<S> = ({ f }) => {
  if (seg(f, "", "f2")) {
    const tk = at("f1", 0.85);
    return (
      <Plaza f={f} grip={false} expr="neutral">
        <Tag text="UN DÍA CUALQUIERA" />
        <Clock x={960} y={200} text={f >= tk ? "12:00" : "11:59"} hot={f >= tk} f={f} changed={tk} size={110} />
      </Plaza>
    );
  }
  if (seg(f, "f2", "f3")) {
    const marks = [0.425, 0.565, 0.683, 0.801, 0.94].map((p) => at("f2", p));
    let n = -1;
    marks.forEach((m, i) => {
      if (f >= m) n = i;
    });
    const ring = at("f2", 0.25);
    return (
      <Plaza f={f} grip expr="worried">
        <Clock x={1640} y={130} text="12:00" hot size={70} />
        {f >= ring && n < 0 ? <Label f={f} start={ring} x={960} y={260} text="📱 ¡AGÁRRATE!" color="#D7263D" size={56} /> : null}
        {n >= 0 ? (
          <div style={{ position: "absolute", left: 960, top: 300, transform: `translate(-50%,-50%) scale(${pop(f, marks[n], 9)})`, fontFamily: FONT, fontSize: 300, color: "#fff", WebkitTextStroke: `14px ${C.ink}` }}>
            {5 - n}
          </div>
        ) : null}
      </Plaza>
    );
  }
  if (seg(f, "f3", "f4")) {
    return (
      <Plaza f={f} grip expr="neutral">
        <Clock x={1640} y={130} text="12:00" hot size={70} />
        <div style={{ position: "absolute", left: 960, top: 300, transform: "translate(-50%,-50%)", fontFamily: FONT, fontSize: 200, color: "#fff", WebkitTextStroke: `12px ${C.ink}`, opacity: fade(f, at("f3", 0.4), 12) }}>
          ...
        </div>
      </Plaza>
    );
  }
  if (seg(f, "f4", "f5")) {
    const worry = at("f4", 0.4), fear = at("f4", 0.7);
    const e = f >= fear ? "panic" : f >= worry ? "worried" : "neutral";
    return (
      <div style={{ position: "absolute", inset: 0, background: "#E7E2D8", overflow: "hidden" }}>
        <Char x={420} ground={1500} h={1000} hairStyle="long" shirt="#4CAF50" expr={e} />
        <Char x={960} ground={1500} h={1050} expr={e} />
        <Char x={1500} ground={1500} h={1000} hairStyle="spiky" shirt="#3B82F6" expr={e} />
        {f >= at("f4", 0.1) && f < worry ? (
          <div style={{ position: "absolute", left: 1480, top: 80, transform: `scale(${pop(f, at("f4", 0.1))})`, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 30, padding: 20, width: 340, height: 300 }}>
            <Cup x={170} y={260} s={1.3} />
            <Label f={f} start={at("f4", 0.15)} x={170} y={-10} text="ni se mueve" size={32} />
          </div>
        ) : null}
        <BigText f={f} start={fear} text="MIEDO AL SUELO" y={200} size={110} bg="#1E1E28" color="#fff" />
      </div>
    );
  }
  const a = at("f5", 0.05), b = at("f5", 0.5);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#0E0E16", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT, color: "#fff", textAlign: "center" }}>
      <div style={{ fontSize: 110, opacity: fade(f, a, 12) }}>LO NORMAL…</div>
      <div style={{ fontSize: 110, color: C.yellow, opacity: fade(f, b, 12), marginTop: 30 }}>…ES LO MÁS RARO</div>
    </div>
  );
};

// ======================= CIERRE =======================
const Close: React.FC<S> = ({ f }) => (
  <Sky color="#CFF0FF">
    <Char x={620} h={460} expr="happy" armUp transform={`translateY(${-200 + bob(f)}px) rotate(${Math.sin(f / 11) * 8}deg)`} />
    <Bubble f={f} start={at("z1", 0.05)} x={780} y={300} text="¿Qué harías en 5 s?" tail="left" size={70} />
    {f >= at("z1", 0.6) ? (
      <div style={{ position: "absolute", left: 1000, top: 540, transform: `scale(${pop(f, at("z1", 0.6))})`, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 30, padding: "24px 44px", fontFamily: FONT, fontSize: 56, color: C.ink, whiteSpace: "nowrap" }}>
        💬 Escríbelo abajo
      </div>
    ) : null}
  </Sky>
);

const SCENES: Record<string, React.FC<S>> = { hook: Hook, rule: Rule, day1: Day1, jump: Jump, week: Week, month: Month, year: Year, final: Final, close: Close };
const ORDER = ["hook", "rule", "day1", "jump", "week", "month", "year", "final", "close"];
const SCENE_START: Record<string, number> = {};
ORDER.forEach((s, i) => {
  SCENE_START[s] = i === 0 ? 0 : LINES.find((l) => l.scene === s)!.from - 12;
});

// efectos de sonido: [frame, archivo]
const SFX: [number, string][] = [
  [at("h1", 0.2), "tick.wav"], [at("h1", 0.28), "whoosh.wav"], [at("h3", 0.05), "plop.wav"], [at("h3", 0.6), "plop.wav"],
  [at("r1", 0.2), "tick.wav"], [from("a2"), "tick.wav"], [from("a2") + 12, "whoosh.wav"], [at("a5", 0.38), "bonk.wav"],
  [at("b1", 0.82), "tick.wav"], [at("b1", 0.9), "whoosh.wav"], [at("b5", 0.2), "plop.wav"], [at("b5", 0.6), "bonk.wav"],
  [at("c1", 0.72), "beep.wav"], [at("c3", 0.62), "whoosh.wav"], [at("d2", 0.25), "whoosh.wav"], [at("d3", 0.5), "whoosh.wav"],
  [at("f1", 0.85), "tick.wav"], [at("f2", 0.25), "beep.wav"],
  ...[0.425, 0.565, 0.683, 0.801, 0.94].map((p) => [at("f2", p), "tick.wav"] as [number, string]),
];

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const l = LINES.find((x) => f >= x.from && f < x.from + x.dur + 8);
  if (!l) return null;
  return (
    <div style={{ position: "absolute", left: "50%", bottom: 22, transform: "translateX(-50%)", width: "max-content", maxWidth: 1760, background: "rgba(20,20,30,0.78)", color: "#fff", fontFamily: '"Segoe UI", Arial, sans-serif', fontWeight: 700, fontSize: 34, lineHeight: 1.2, padding: "8px 26px", borderRadius: 16, textAlign: "center" }}>
      {l.text}
    </div>
  );
};

export const GravedadVideo: React.FC = () => {
  const f = useCurrentFrame();
  let scene = ORDER[0];
  for (const s of ORDER) if (f >= SCENE_START[s]) scene = s;
  const Scene = SCENES[scene];
  const sinceCut = f - SCENE_START[scene];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: scene === "hook" ? 1 : fade(sinceCut, 0, 6) }}>
        <Scene f={f} />
      </AbsoluteFill>
      <Captions f={f} />
      {LINES.map((l) => (
        <Sequence key={l.id} from={l.from} durationInFrames={l.dur + 6} layout="none">
          <Audio src={staticFile(`audio/v02/${l.id}.wav`)} />
        </Sequence>
      ))}
      {SFX.map(([fr, file], i) => (
        <Sequence key={i} from={fr} durationInFrames={25} layout="none">
          <Audio src={staticFile(`audio/${file}`)} volume={0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const GravedadComposition = () => (
  <Composition id="Gravedad" component={GravedadVideo} durationInFrames={TOTAL_FRAMES} fps={30} width={1920} height={1080} />
);
