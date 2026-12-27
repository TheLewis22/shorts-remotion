// Kit v07: globos de voz con dueño, caras-ícono, perro y escenarios (bus, oficina, tele, café, cocina, cielo).
import React from "react";
import { ease, FONT, INK, pop, W, H } from "../v03/kit";

// ---------- voces ----------
export type VoiceKind = "abuela" | "tu" | "bebe" | "nino" | "locutor" | "ardilla" | "trompeta" | "mama";
export const VOICE: Record<VoiceKind, { bg: string; ring: string }> = {
  abuela: { bg: "#FFB3D1", ring: "#FF6FA8" },
  tu: { bg: "#A9D4FF", ring: "#3E8EF0" },
  bebe: { bg: "#FFF1A8", ring: "#F2C230" },
  nino: { bg: "#BDF0A8", ring: "#4FBF3A" },
  locutor: { bg: "#FFC98A", ring: "#F08A24" },
  ardilla: { bg: "#E8C29A", ring: "#A8692E" },
  trompeta: { bg: "#FFE07A", ring: "#D9A21E" },
  mama: { bg: "#FFFFFF", ring: "#E8667A" },
};

/** Cara-ícono redonda del dueño de la voz. */
export const Face: React.FC<{ kind: VoiceKind; size?: number; f?: number }> = ({ kind, size = 90, f = 0 }) => {
  const ring = VOICE[kind].ring;
  const eyes = (y = 52, gl = false) => (
    <g>
      <circle cx={38} cy={y} r={5} fill={INK} />
      <circle cx={62} cy={y} r={5} fill={INK} />
      {gl ? (
        <g fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={3}>
          <circle cx={38} cy={y} r={11} />
          <circle cx={62} cy={y} r={11} />
          <path d={`M49 ${y} L51 ${y}`} />
        </g>
      ) : null}
    </g>
  );
  const cheeks = <g fill="#FF8C9A" opacity={0.55}><ellipse cx={30} cy={64} rx={7} ry={4} /><ellipse cx={70} cy={64} rx={7} ry={4} /></g>;
  let inner: React.ReactNode = null;
  if (kind === "abuela")
    inner = (
      <g>
        <circle cx={50} cy={16} r={13} fill="#E4E4EE" stroke={INK} strokeWidth={3} />
        <circle cx={50} cy={56} r={30} fill="#F3CDAE" stroke={INK} strokeWidth={3} />
        <path d="M20 54 Q18 24 50 24 Q82 24 80 54 Q70 34 50 36 Q30 34 20 54Z" fill="#E4E4EE" stroke={INK} strokeWidth={3} />
        {eyes(54, true)}
        {cheeks}
        <path d="M40 70 Q50 78 60 70" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      </g>
    );
  else if (kind === "tu" || kind === "mama")
    inner = (
      <g>
        {kind === "mama" ? <path d="M18 60 Q14 20 50 20 Q86 20 82 60 L84 84 L70 84 L68 50 L32 50 L30 84 L16 84Z" fill="#6B3A2A" stroke={INK} strokeWidth={3} /> : null}
        <circle cx={50} cy={56} r={30} fill={kind === "mama" ? "#F3BE98" : "#F5C6A0"} stroke={INK} strokeWidth={3} />
        <path d="M20 54 Q18 22 50 22 Q82 22 80 54 Q72 36 58 36 Q50 44 40 36 Q26 36 20 54Z" fill={kind === "mama" ? "#6B3A2A" : "#3A2418"} stroke={INK} strokeWidth={3} />
        {eyes(56)}
        {cheeks}
        <path d="M40 70 Q50 77 60 70" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      </g>
    );
  else if (kind === "bebe")
    inner = (
      <g>
        <circle cx={50} cy={54} r={32} fill="#FFD9BE" stroke={INK} strokeWidth={3} />
        <path d="M50 22 q10 -10 4 -16 q-8 4 -4 16" fill="#E8A84A" stroke={INK} strokeWidth={2.5} />
        {eyes(50)}
        {cheeks}
        <circle cx={50} cy={72} r={9} fill="#7FD0FF" stroke={INK} strokeWidth={3} />
        <rect x={38} y={68} width={24} height={8} rx={4} fill="#FF8FB8" stroke={INK} strokeWidth={2.5} />
      </g>
    );
  else if (kind === "nino")
    inner = (
      <g>
        <circle cx={50} cy={58} r={28} fill="#FFD3B0" stroke={INK} strokeWidth={3} />
        <path d="M20 50 Q22 20 50 20 Q78 20 80 50 L90 52 L80 56 L20 56Z" fill="#E8505B" stroke={INK} strokeWidth={3} />
        {eyes(62)}
        {cheeks}
        <path d="M40 72 Q50 82 60 72Z" fill="#7A2E3B" stroke={INK} strokeWidth={2.5} />
      </g>
    );
  else if (kind === "locutor")
    inner = (
      <g transform={`rotate(${Math.sin(f / 6) * 6} 50 50)`}>
        <rect x={34} y={14} width={32} height={46} rx={16} fill="#5A6070" stroke={INK} strokeWidth={3} />
        {[24, 32, 40, 48].map((y) => <line key={y} x1={38} x2={62} y1={y} y2={y} stroke="#9AA0B0" strokeWidth={2.5} />)}
        <path d="M26 46 Q26 72 50 72 Q74 72 74 46" stroke={INK} strokeWidth={4} fill="none" />
        <rect x={46} y={72} width={8} height={14} fill={INK} />
        <rect x={34} y={84} width={32} height={6} rx={3} fill={INK} />
      </g>
    );
  else if (kind === "ardilla")
    inner = (
      <g>
        <ellipse cx={26} cy={24} rx={9} ry={14} fill="#B5713A" stroke={INK} strokeWidth={3} />
        <ellipse cx={74} cy={24} rx={9} ry={14} fill="#B5713A" stroke={INK} strokeWidth={3} />
        <ellipse cx={50} cy={56} rx={32} ry={30} fill="#C98448" stroke={INK} strokeWidth={3} />
        <ellipse cx={50} cy={66} rx={20} ry={16} fill="#F2D3A8" />
        {eyes(48)}
        <circle cx={50} cy={60} r={4} fill={INK} />
        <rect x={44} y={68} width={12} height={10} rx={2} fill="#fff" stroke={INK} strokeWidth={2} />
      </g>
    );
  else if (kind === "trompeta")
    inner = (
      <g transform="rotate(-20 50 50)">
        <path d="M14 46 L58 46 L80 30 L80 70 L58 54 L14 54Z" fill="#F7C531" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <rect x={30} y={36} width={6} height={12} fill="#F7C531" stroke={INK} strokeWidth={2} />
        <rect x={40} y={36} width={6} height={12} fill="#F7C531" stroke={INK} strokeWidth={2} />
      </g>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block", flex: "none" }}>
      <circle cx={50} cy={50} r={47} fill="#fff" stroke={ring} strokeWidth={6} />
      <clipPath id={`fc-${kind}`}><circle cx={50} cy={50} r={44} /></clipPath>
      <g clipPath={`url(#fc-${kind})`}>{inner}</g>
    </svg>
  );
};

/** Ondas de sonido animadas. */
export const Waves: React.FC<{ f: number; color?: string; n?: number; h?: number }> = ({ f, color = INK, n = 5, h = 40 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 5, height: h, flex: "none" }}>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ width: 7, borderRadius: 4, background: color, height: h * (0.3 + 0.7 * Math.abs(Math.sin(f / 5 + i * 1.3))) }} />
    ))}
  </div>
);

/**
 * Globo de voz: la cara de a quién pertenece la voz + ondas + texto.
 * (x, y) es la punta de la cola.
 */
export const VoiceBubble: React.FC<{
  f: number; start: number; end?: number; x: number; y: number; text?: string; kind: VoiceKind; size?: number; tail?: "left" | "right" | "down"; shake?: number; rot?: number;
}> = ({ f, start, end, x, y, text, kind, size = 52, tail = "down", shake = 0, rot = 0 }) => {
  if (f < start || (end !== undefined && f > end)) return null;
  const s = pop(f, start, 11) * (end !== undefined ? ease(f, end - 8, end, 1, 0) : 1);
  const v = VOICE[kind];
  const tx = tail === "left" ? "0%" : tail === "right" ? "-100%" : "-50%";
  const jx = shake ? Math.sin(f * 2.1) * shake : 0, jy = shake ? Math.cos(f * 1.7) * shake : 0;
  return (
    <div
      style={{
        position: "absolute", left: x + jx, top: y + jy, transform: `translate(${tx}, -100%) rotate(${rot}deg) scale(${s})`,
        transformOrigin: tail === "left" ? "0% 100%" : tail === "right" ? "100% 100%" : "50% 100%",
        background: v.bg, border: `6px solid ${INK}`, borderRadius: 48, padding: "12px 30px 12px 14px", display: "flex", alignItems: "center", gap: 16,
        fontFamily: FONT, fontSize: size, color: INK, whiteSpace: "nowrap", boxShadow: `0 10px 0 rgba(43,34,56,0.2), 0 0 0 6px ${v.ring}55`,
      }}
    >
      <Face kind={kind} size={size * 1.55} f={f} />
      <Waves f={f} />
      {text ? <span>{text}</span> : null}
      <div style={{ position: "absolute", bottom: -22, left: tail === "left" ? 40 : tail === "right" ? undefined : "50%", right: tail === "right" ? 40 : undefined, width: 36, height: 36, background: v.bg, borderRight: `6px solid ${INK}`, borderBottom: `6px solid ${INK}`, transform: tail === "down" ? "translateX(-50%) rotate(45deg)" : "rotate(45deg)" }} />
    </div>
  );
};

/** Globo de voz suelto que vuela de (x0,y0) a (x1,y1) entre a y b. */
export const FlyingVoice: React.FC<{ f: number; a: number; b: number; x0: number; y0: number; x1: number; y1: number; kind: VoiceKind; size?: number; arc?: number }> = ({ f, a, b, x0, y0, x1, y1, kind, size = 70, arc = 160 }) => {
  if (f < a || f > b + 10) return null;
  const t = ease(f, a, b, 0, 1);
  const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * arc;
  const o = Math.min(1, (f - a) / 8) * (f > b ? 1 - (f - b) / 10 : 1);
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity: o, transform: `rotate(${Math.sin(f / 9 + x0) * 12}deg)` }}>
      <div style={{ borderRadius: "50%", background: VOICE[kind].bg, padding: 6, border: `5px solid ${INK}`, boxShadow: "0 8px 0 rgba(43,34,56,0.2)" }}>
        <Face kind={kind} size={size} f={f} />
      </div>
    </div>
  );
};

// ---------- personajes extra ----------
/** Perro de perfil, mirando a la izquierda. (x,y) = suelo bajo las patas. */
export const Dog: React.FC<{ x: number; y: number; s?: number; f: number; bark?: boolean; sweat?: boolean; flip?: boolean }> = ({ x, y, s = 1, f, bark, sweat, flip }) => {
  const wag = Math.sin(f / 4) * 18;
  const open = bark ? 10 + Math.abs(Math.sin(f / 4)) * 12 : 0;
  return (
    <svg style={{ position: "absolute", left: x - 200 * s, top: y - 330 * s, width: 400 * s, height: 340 * s, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }} viewBox="0 0 400 340">
      <defs>
        <linearGradient id="dogB" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#D79A5E" /><stop offset="1" stopColor="#A8693A" /></linearGradient>
      </defs>
      <ellipse cx={210} cy={330} rx={150} ry={12} fill="rgba(30,20,50,0.22)" />
      <path d={`M320 170 Q360 ${120 - wag} 370 ${90 - wag}`} stroke="#A8693A" strokeWidth={20} fill="none" strokeLinecap="round" />
      {[[140, 0], [190, 0], [270, 0], [310, 0]].map(([lx], i) => <rect key={i} x={lx} y={220} width={30} height={104} rx={14} fill={i % 2 ? "#B9773F" : "#A8693A"} stroke={INK} strokeWidth={4} />)}
      <ellipse cx={240} cy={200} rx={110} ry={70} fill="url(#dogB)" stroke={INK} strokeWidth={5} />
      <ellipse cx={230} cy={226} rx={60} ry={30} fill="#F2D9B8" opacity={0.8} />
      <g transform={`rotate(${bark ? -8 : 0} 140 150)`}>
        <ellipse cx={120} cy={130} rx={72} ry={64} fill="url(#dogB)" stroke={INK} strokeWidth={5} />
        <ellipse cx={66} cy={156} rx={40} ry={26} fill="#F2D9B8" stroke={INK} strokeWidth={4} />
        <ellipse cx={36} cy={142} rx={14} ry={11} fill={INK} />
        <path d={`M44 168 Q70 ${172 + open} 96 166`} fill={bark ? "#7A2E3B" : "none"} stroke={INK} strokeWidth={4} />
        <circle cx={104} cy={110} r={11} fill="#fff" stroke={INK} strokeWidth={3} />
        <circle cx={100} cy={112} r={6} fill={INK} />
        <path d="M150 80 Q200 70 196 150 Q186 190 160 170 Q170 120 150 80Z" fill="#7A4524" stroke={INK} strokeWidth={4} />
      </g>
      {sweat ? <path d="M180 50 q10 16 0 24 q-10 -8 0 -24z" fill="#8FD8FF" stroke={INK} strokeWidth={2} /> : null}
    </svg>
  );
};

/** Retrato enmarcado de la abuela. (x,y) = centro. */
export const AbuelaPhoto: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 0 }) => (
  <div style={{ position: "absolute", left: x - 130 * s, top: y - 160 * s, width: 260 * s, height: 320 * s }}>
    {glow ? <div style={{ position: "absolute", inset: -80 * s, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,180,210,${0.7 * glow}), transparent 65%)` }} /> : null}
    <div style={{ position: "absolute", inset: 0, borderRadius: 16 * s, background: "linear-gradient(135deg,#C9962E,#8A5A14 50%,#D9A83E)", boxShadow: "0 18px 30px rgba(40,20,10,0.4)" }} />
    <div style={{ position: "absolute", inset: 22 * s, borderRadius: 8 * s, background: "linear-gradient(180deg,#F6E7D2,#E2C7A6)", overflow: "hidden", display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
      <svg width={200 * s} height={260 * s} viewBox="0 0 100 130">
        <path d="M14 130 Q14 92 50 90 Q86 92 86 130Z" fill="#B58BD0" stroke={INK} strokeWidth={2.5} />
        <circle cx={50} cy={18} r={12} fill="#E4E4EE" stroke={INK} strokeWidth={2.5} />
        <circle cx={50} cy={56} r={28} fill="#F3CDAE" stroke={INK} strokeWidth={2.5} />
        <path d="M22 54 Q20 26 50 26 Q80 26 78 54 Q70 36 50 38 Q30 36 22 54Z" fill="#E4E4EE" stroke={INK} strokeWidth={2.5} />
        <g fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={2.5}><circle cx={39} cy={56} r={9} /><circle cx={61} cy={56} r={9} /></g>
        <circle cx={39} cy={56} r={3.5} fill={INK} /><circle cx={61} cy={56} r={3.5} fill={INK} />
        <g fill="#FF8C9A" opacity={0.55}><ellipse cx={30} cy={68} rx={6} ry={3.5} /><ellipse cx={70} cy={68} rx={6} ry={3.5} /></g>
        <path d="M40 72 Q50 80 60 72" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      </svg>
    </div>
    <div style={{ position: "absolute", inset: 22 * s, borderRadius: 8 * s, background: "linear-gradient(135deg, rgba(255,255,255,0.35), transparent 40%)" }} />
  </div>
);

/** Pan (SVG <g>, para la mano de un Person). */
export const Bread: React.FC = () => (
  <g transform="translate(-34 -30) scale(0.6)">
    <path d="M8 50 Q4 14 60 10 Q116 14 112 50 Q110 62 96 62 L24 62 Q10 62 8 50Z" fill="#E0A050" stroke={INK} strokeWidth={6} />
    {[36, 60, 84].map((cx) => <path key={cx} d={`M${cx - 10} 22 Q${cx} 32 ${cx + 10} 22`} stroke="#A8692E" strokeWidth={5} fill="none" />)}
  </g>
);

/** Celular en la mano (SVG <g>). */
export const HandPhone: React.FC<{ glow?: string }> = ({ glow = "#BFE3FF" }) => (
  <g transform="translate(-14 -52)">
    <rect x={0} y={0} width={30} height={56} rx={6} fill="#22252E" stroke={INK} strokeWidth={3} />
    <rect x={4} y={5} width={22} height={44} rx={3} fill={glow} />
  </g>
);

/** Bufanda que se pone en el cuello de un Person (x, ground, h como el Person). */
export const Scarf: React.FC<{ x: number; ground: number; h: number; t: number; color: string }> = ({ x, ground, h, t, color }) => {
  if (t <= 0) return null;
  const w = h * 0.5, nx = x - w * 0.2, ny = ground - h + h * 0.44;
  return (
    <div style={{ position: "absolute", left: nx, top: ny, width: w * 0.4, height: h * 0.08, transform: `scale(${t})`, transformOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 20, background: `repeating-linear-gradient(90deg, ${color} 0 14px, #ffffff88 14px 20px)`, border: `4px solid ${INK}` }} />
      <div style={{ position: "absolute", left: "60%", top: "70%", width: "26%", height: "180%", borderRadius: 10, background: color, border: `4px solid ${INK}` }} />
    </div>
  );
};

// ---------- escenarios ----------
/** Interior del bus: ventanas con la calle que pasa, barras y asientos. */
export const BusInterior: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(180deg,#DCE6EE,#B9C7D3)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, height: 330, background: "linear-gradient(180deg,#8FD0FF,#D8F0FF)", overflow: "hidden" }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const x = ((i * 300 - f * 9) % 3600 + 3600) % 3600 - 300;
        const hh = 140 + ((i * 53) % 120);
        return <div key={i} style={{ position: "absolute", left: x, bottom: 0, width: 240, height: hh, background: ["#F2B880", "#A8D5C2", "#E8A6B8", "#F4D27A"][i % 4], borderRadius: "8px 8px 0 0", boxShadow: "inset 0 -20px 0 rgba(0,0,0,0.08)" }} />;
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const x = ((i * 620 - f * 22) % 3720 + 3720) % 3720 - 300;
        return <div key={`t${i}`} style={{ position: "absolute", left: x, bottom: 0, width: 26, height: 300, background: "#5A6B4A" }} />;
      })}
    </div>
    {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: -40 + i * 420, top: 130, width: 46, height: 370, background: "linear-gradient(90deg,#A8B4C0,#E8EEF4,#9AA6B2)" }} />)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 110, height: 40, background: "#C9D3DC" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, height: 14, borderRadius: 7, background: "linear-gradient(180deg,#F0F4F8,#8C98A4)" }} />
    {Array.from({ length: 9 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: 140 + i * 210, top: 84, width: 6, height: 50, background: "#8C98A4" }}>
        <div style={{ position: "absolute", left: -18, top: 46, width: 42, height: 42, borderRadius: "50%", border: "7px solid #FFC93C", transform: `rotate(${Math.sin(f / 14 + i) * 8}deg)`, transformOrigin: "50% -40px" }} />
      </div>
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: 500, bottom: 0, background: "linear-gradient(180deg,#7A8696,#5A6474)" }} />
    {children}
  </div>
);

export const Seat: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color = "#3E7CC9" }) => (
  <div style={{ position: "absolute", left: x - 140, top: y - 300, width: 280, height: 300 }}>
    <div style={{ position: "absolute", left: 20, top: 0, width: 240, height: 210, borderRadius: "40px 40px 12px 12px", background: `linear-gradient(180deg, ${color}, ${color}cc)`, border: `5px solid ${INK}` }} />
    <div style={{ position: "absolute", left: 0, top: 190, width: 280, height: 70, borderRadius: 20, background: color, border: `5px solid ${INK}` }} />
  </div>
);

/** Oficina: pared, ventana con ciudad, cuadros y escritorio delante. */
export const Office: React.FC<{ f: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ f, children, front }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(180deg,#E9EEF2,#C9D3DA)" }}>
    <div style={{ position: "absolute", left: 1220, top: 110, width: 560, height: 420, border: `14px solid #F8FAFC`, boxShadow: "0 14px 30px rgba(30,40,60,0.25)", background: "linear-gradient(180deg,#8EC3FF,#D6ECFF)", overflow: "hidden" }}>
      {Array.from({ length: 7 }).map((_, i) => <div key={i} style={{ position: "absolute", left: i * 86 - 10, bottom: 0, width: 70, height: 140 + ((i * 71) % 180), background: "#7C93B0" }} />)}
      <div style={{ position: "absolute", left: ((f * 0.4) % 700) - 120, top: 40, width: 150, height: 40, borderRadius: 20, background: "#fff" }} />
    </div>
    <div style={{ position: "absolute", left: 160, top: 160, width: 240, height: 170, background: "#fff", border: `8px solid #3A4A5C`, boxShadow: "0 10px 20px rgba(30,40,60,0.2)" }}>
      <svg width="100%" height="100%" viewBox="0 0 240 170"><polyline points="20,140 70,100 110,115 160,60 210,40" stroke="#3FA796" strokeWidth={10} fill="none" /></svg>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 760, bottom: 0, background: "linear-gradient(180deg,#9AA6B4,#7A8696)" }} />
    {children}
    <div style={{ position: "absolute", left: 120, top: 760, width: 1680, height: 60, borderRadius: 14, background: "linear-gradient(180deg,#E8C28E,#B98A52)", boxShadow: "0 16px 24px rgba(30,20,10,0.3)" }} />
    <div style={{ position: "absolute", left: 160, top: 816, width: 1600, height: 300, background: "linear-gradient(180deg,#C9A06A,#8E6A3A)" }} />
    {front}
  </div>
);

/** Televisor con marco. children = contenido de la pantalla (coords 0..w, 0..h). */
export const TV: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode }> = ({ x, y, w, h, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <div style={{ position: "absolute", inset: -30, borderRadius: 34, background: "linear-gradient(135deg,#3A3F4E,#14161D)", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: 14, overflow: "hidden", background: "linear-gradient(180deg,#1E3A6E,#2E5AA8)" }}>{children}</div>
    <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: "linear-gradient(135deg, rgba(255,255,255,0.18), transparent 35%)", pointerEvents: "none" }} />
    <div style={{ position: "absolute", left: w / 2 - 80, top: h + 30, width: 160, height: 60, background: "#22252E", clipPath: "polygon(30% 0,70% 0,100% 100%,0 100%)" }} />
  </div>
);

/** Chat del celular lleno de audios sin dueño. */
export const AudioChat: React.FC<{ f: number; start: number }> = ({ f, start }) => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#E9F3EC,#D7E8DC)", fontFamily: FONT }}>
    <div style={{ height: 110, background: "#3FA796", color: "#fff", fontSize: 34, display: "flex", alignItems: "flex-end", padding: "0 0 18px 30px" }}>Familia 🏠</div>
    {Array.from({ length: 6 }).map((_, i) => {
      const t = pop(f, start + i * 14, 12);
      const me = i % 2 === 1;
      return (
        <div key={i} style={{ position: "absolute", top: 150 + i * 118, [me ? "right" : "left"]: 24, width: 300, height: 90, borderRadius: 26, background: me ? "#C9F2C0" : "#fff", boxShadow: "0 4px 0 rgba(0,0,0,0.08)", transform: `scale(${t})`, transformOrigin: me ? "100% 50%" : "0% 50%", display: "flex", alignItems: "center", gap: 12, padding: "0 18px" } as React.CSSProperties}>
          <div style={{ width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderLeft: `24px solid ${INK}` }} />
          <Waves f={f + i * 7} n={7} h={34} color="#7A8A80" />
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#FFC93C", border: `3px solid ${INK}`, fontSize: 34, color: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>?</div>
        </div>
      );
    })}
  </div>
);

/** Pantalla de llamada entrante. */
export const CallScreen: React.FC<{ f: number; name: string; active?: boolean }> = ({ f, name, active }) => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#3B2A6B,#7A4B9A)", fontFamily: FONT, color: "#fff", textAlign: "center" }}>
    <div style={{ position: "absolute", top: 160, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ borderRadius: "50%", boxShadow: `0 0 0 ${10 + Math.abs(Math.sin(f / 10)) * 24}px rgba(255,140,170,0.35)` }}><Face kind="mama" size={190} /></div>
    </div>
    <div style={{ position: "absolute", top: 400, left: 0, right: 0, fontSize: 56 }}>{name}</div>
    <div style={{ position: "absolute", top: 480, left: 0, right: 0, fontSize: 30, opacity: 0.8 }}>{active ? "En llamada" : "Llamada entrante…"}</div>
    {active ? null : (
      <>
        <div style={{ position: "absolute", bottom: 110, left: 70, width: 110, height: 110, borderRadius: "50%", background: "#E8505B", fontSize: 54, lineHeight: "110px" }}>✕</div>
        <div style={{ position: "absolute", bottom: 110, right: 70, width: 110, height: 110, borderRadius: "50%", background: "#3FC96A", fontSize: 54, lineHeight: "110px", transform: `translateY(${-Math.abs(Math.sin(f / 6)) * 18}px)` }}>✆</div>
      </>
    )}
  </div>
);

/** Pantalla de grabar audio. */
export const RecScreen: React.FC<{ f: number; rec: boolean; sent?: number }> = ({ f, rec, sent = 0 }) => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#E9F3EC,#D7E8DC)", fontFamily: FONT }}>
    <div style={{ height: 110, background: "#3FA796", color: "#fff", fontSize: 34, display: "flex", alignItems: "flex-end", padding: "0 0 18px 30px" }}>Mamá ❤️</div>
    {sent > 0 ? (
      <div style={{ position: "absolute", right: 24, top: 520, width: 330, height: 96, borderRadius: 26, background: "#FFC9DE", border: `3px solid ${INK}`, display: "flex", alignItems: "center", gap: 12, padding: "0 18px", transform: `scale(${sent})`, transformOrigin: "100% 50%" }}>
        <div style={{ width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderLeft: `24px solid ${INK}` }} />
        <Waves f={f} n={8} h={36} color="#D0507A" />
        <span style={{ fontSize: 26, color: INK }}>0:04</span>
      </div>
    ) : null}
    <div style={{ position: "absolute", bottom: 60, left: 24, right: 24, height: 120, borderRadius: 60, background: "#fff", display: "flex", alignItems: "center", padding: "0 30px", gap: 16 }}>
      {rec ? <><div style={{ width: 22, height: 22, borderRadius: "50%", background: "#E8505B", opacity: 0.5 + 0.5 * Math.sin(f / 5) }} /><Waves f={f} n={10} h={50} color="#E8507A" /></> : <span style={{ fontSize: 30, color: "#8A9A90" }}>Mensaje</span>}
    </div>
    <div style={{ position: "absolute", bottom: 210, right: 40, width: 120, height: 120, borderRadius: "50%", background: rec ? "#E8505B" : "#3FA796", transform: `scale(${rec ? 1.25 + Math.sin(f / 6) * 0.06 : 1})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: rec ? "0 0 0 20px rgba(232,80,91,0.25)" : "none" }}>
      <svg width={60} height={60} viewBox="0 0 100 100"><rect x={34} y={10} width={32} height={52} rx={16} fill="#fff" /><path d="M22 46 Q22 76 50 76 Q78 76 78 46" stroke="#fff" strokeWidth={8} fill="none" /><rect x={46} y={76} width={8} height={14} fill="#fff" /></svg>
    </div>
  </div>
);

/** Mostrador de café. */
export const Cafe: React.FC<{ f: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ f, children, front }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(180deg,#5A3A2A,#3A241A)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 560, background: "repeating-linear-gradient(90deg,#F4E6D2 0 120px,#EADAC2 120px 124px)" }} />
    <div style={{ position: "absolute", left: 470, top: 24, width: 520, height: 180, borderRadius: 20, background: "#2E3A34", border: "10px solid #8A5A34", color: "#F4F0E0", fontFamily: FONT, fontSize: 34, padding: "16px 30px", lineHeight: 1.45 }}>
      CAFÉ ......... 5<br />CON LECHE .. 6<br />GALLETA ...... 2
    </div>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", left: 1150 + i * 220, top: 0, width: 6, height: 150, background: "#3A2A1E" }}>
        <div style={{ position: "absolute", left: -50, top: 150, width: 106, height: 60, borderRadius: "60px 60px 10px 10px", background: "#2E4A3E" }} />
        <div style={{ position: "absolute", left: -90, top: 200, width: 186, height: 200, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,220,140,${0.35 + 0.05 * Math.sin(f / 20 + i)}), transparent 65%)` }} />
      </div>
    ))}
    {children}
    <div style={{ position: "absolute", left: 0, right: 0, top: 700, height: 50, background: "linear-gradient(180deg,#D9B98A,#A8865A)", boxShadow: "0 14px 20px rgba(0,0,0,0.35)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 750, bottom: 0, background: "repeating-linear-gradient(90deg,#7A4B2E 0 90px,#6A3E24 90px 96px)" }} />
    {front}
  </div>
);

export const Cookie: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg style={{ position: "absolute", left: x - 34 * s, top: y - 34 * s, width: 68 * s, height: 68 * s }} viewBox="0 0 68 68">
    <circle cx={34} cy={34} r={30} fill="#E0A55A" stroke={INK} strokeWidth={4} />
    {[[22, 24], [42, 20], [30, 42], [46, 40]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={5} fill="#5A2E1A" />)}
  </svg>
);

/** Cocina de noche de la mamá (para pantalla partida). w = ancho del panel. */
export const Kitchen: React.FC<{ w: number; children?: React.ReactNode }> = ({ w, children }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(180deg,#F2D4A8,#D9A878)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "repeating-linear-gradient(0deg,#F7E6C8 0 70px,#EAD3AE 70px 72px), repeating-linear-gradient(90deg,transparent 0 70px,#EAD3AE 70px 72px)", backgroundBlendMode: "multiply" }} />
    <div style={{ position: "absolute", left: w * 0.08, top: 120, width: w * 0.36, height: 230, background: "linear-gradient(180deg,#1E2A5A,#3B3F7A)", border: "12px solid #FFF8EE", boxShadow: "0 10px 20px rgba(60,30,10,0.3)" }}>
      <div style={{ position: "absolute", right: 30, top: 30, width: 40, height: 40, borderRadius: "50%", background: "#FFF4C8", boxShadow: "0 0 30px #FFF4C8" }} />
    </div>
    <div style={{ position: "absolute", left: w * 0.55, top: 40, width: 8, height: 120, background: "#3A2A1E" }} />
    <div style={{ position: "absolute", left: w * 0.55 - 80, top: 150, width: 168, height: 70, borderRadius: "84px 84px 10px 10px", background: "#E8667A" }} />
    <div style={{ position: "absolute", left: w * 0.55 - 260, top: 200, width: 528, height: 600, background: "radial-gradient(ellipse at 50% 0%, rgba(255,230,160,0.55), transparent 70%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 760, bottom: 0, background: "linear-gradient(180deg,#A86A3E,#7A4524)" }} />
    {children}
  </div>
);

/** Cielo nocturno con estrellas. */
export const NightSky: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(180deg,#0E0B2E,#2A2060 60%,#5A3A7A)" }}>
    {Array.from({ length: 70 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: (i * 277) % W, top: (i * 151) % 620, width: 3 + (i % 3), height: 3 + (i % 3), borderRadius: "50%", background: "#fff", opacity: 0.4 + 0.5 * Math.abs(Math.sin(f / 30 + i)) }} />
    ))}
    <div style={{ position: "absolute", left: 1500, top: 90, width: 150, height: 150, borderRadius: "50%", background: "radial-gradient(circle at 40% 40%,#FFFBE8,#F2E2A8)", boxShadow: "0 0 80px rgba(255,240,200,0.6)" }} />
    {children}
  </div>
);

/** Planeta con continentes. */
export const Globe: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => (
  <svg style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, overflow: "visible" }} viewBox="-100 -100 200 200">
    <defs>
      <radialGradient id="globeG" cx="-0.3" cy="-0.3" r="1.2"><stop offset="0" stopColor="#7EC8FF" /><stop offset="1" stopColor="#2A5AB8" /></radialGradient>
      <clipPath id="globeC"><circle r={96} /></clipPath>
    </defs>
    <circle r={110} fill="rgba(140,200,255,0.25)" />
    <circle r={96} fill="url(#globeG)" stroke={INK} strokeWidth={5} />
    <g clipPath="url(#globeC)"><g transform={`translate(${((f * 0.4) % 200) - 100} 0)`}>
      {[-200, 0].map((ox) => (
        <g key={ox} transform={`translate(${ox} 0)`} fill="#6CC46A" stroke="#3A8A3A" strokeWidth={3}>
          <path d="M20 -60 Q60 -70 70 -30 Q60 0 40 -10 Q20 -30 20 -60Z" />
          <path d="M60 10 Q90 20 80 60 Q60 70 50 40Z" />
          <path d="M120 -40 Q170 -50 180 0 Q160 40 130 20 Q110 -10 120 -40Z" />
          <path d="M140 50 Q170 60 160 80 Q140 85 140 50Z" />
        </g>
      ))}
    </g></g>
    <ellipse cx={-40} cy={-50} rx={30} ry={14} fill="#fff" opacity={0.35} transform="rotate(-30 -40 -50)" />
  </svg>
);

export { W, H };
