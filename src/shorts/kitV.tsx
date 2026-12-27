// Piezas comunes para Shorts verticales (1080x1920): carteles, globos, párpados, subtítulos dinámicos.
import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { ease, FONT, INK, pop } from "../v03/kit";

export const VW = 1080, VH = 1920;
export type Line = { id: string; scene: string; text: string; from: number; dur: number };

/** Ayudantes de tiempo sobre una lista de líneas. */
export const timing = (LINES: Line[]) => {
  const L = (id: string) => {
    const l = LINES.find((x) => x.id === id);
    if (!l) throw new Error("línea desconocida " + id);
    return l;
  };
  return { L, at: (id: string, frac = 0) => L(id).from + Math.round(L(id).dur * frac), end: (id: string) => L(id).from + L(id).dur };
};

export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const shake = (f: number, a: number, len: number, amp: number) => (f >= a && f < a + len ? Math.sin(f * 2.7) * amp * (1 - (f - a) / len) : 0);

/** Texto grande con borde que aparece con rebote. `\n` parte líneas. */
export const Banner: React.FC<{ f: number; start: number; endF?: number; text: string; y: number; color?: string; size?: number; rot?: number; font?: string; icon?: React.ReactNode }> = ({ f, start, endF, text, y, color = "#FFE27A", size = 92, rot = -3, font = FONT, icon }) => {
  if (f < start || (endF !== undefined && f > endF)) return null;
  const s = pop(f, start, 10) * (endF !== undefined ? ease(f, endF - 8, endF, 1, 0) : 1);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${s}) rotate(${rot}deg)`, fontFamily: font, fontSize: size, color, textAlign: "center", lineHeight: 1.05, whiteSpace: "pre-line", WebkitTextStroke: "10px #12101A", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.4)", padding: "0 40px", display: "flex", alignItems: "center", gap: 24 }}>{icon}{text}</div>
    </div>
  );
};

/** Globo blanco anclado por abajo en (x, y). */
export const Bubble: React.FC<{ f: number; start: number; endF?: number; x: number; y: number; text: string; size?: number }> = ({ f, start, endF, x, y, text, size = 46 }) => {
  if (f < start || (endF !== undefined && f > endF)) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${pop(f, start, 11)})`, transformOrigin: "50% 100%", background: "#fff", border: `6px solid ${INK}`, borderRadius: 30, padding: "12px 28px", fontFamily: FONT, fontSize: size, color: INK, whiteSpace: "nowrap" }}>{text}</div>
  );
};

/** Párpados: t=1 cerrados, t=0 abiertos. Sirve para abrir el video y para cerrar en bucle. */
export const Lids: React.FC<{ t: number }> = ({ t }) =>
  t <= 0 ? null : (
    <>
      <div style={{ position: "absolute", left: -100, right: -100, top: 0, height: (VH / 2 + 40) * t, background: "#05040A", borderRadius: "0 0 50% 50%" }} />
      <div style={{ position: "absolute", left: -100, right: -100, bottom: 0, height: (VH / 2 + 40) * t, background: "#05040A", borderRadius: "50% 50% 0 0" }} />
    </>
  );

/** Subtítulos dinámicos: bloques de 4 palabras, la palabra actual en amarillo. */
export const Captions: React.FC<{ f: number; lines: Line[]; top?: number; font?: string }> = ({ f, lines, top = 1520, font = FONT }) => {
  const l = lines.find((x) => f >= x.from && f < x.from + x.dur + 10);
  if (!l) return null;
  const words = l.text.split(" ");
  const weights = words.map((w) => w.length + 2);
  const tot = weights.reduce((a, b) => a + b, 0);
  const rel = Math.min(0.999, (f - l.from) / l.dur);
  let acc = 0, cur = words.length - 1;
  for (let i = 0; i < words.length; i++) {
    acc += weights[i] / tot;
    if (rel < acc) { cur = i; break; }
  }
  const g0 = Math.floor(cur / 4) * 4;
  const gStart = l.from + Math.round((weights.slice(0, g0).reduce((a, b) => a + b, 0) / tot) * l.dur);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 18px", transform: `scale(${0.85 + 0.15 * pop(f, gStart, 14)})` }}>
      {words.slice(g0, g0 + 4).map((w, i) => (
        <span key={g0 + i} style={{ fontFamily: font, fontSize: 76, lineHeight: 1.15, color: g0 + i === cur ? "#FFE27A" : "#fff", WebkitTextStroke: "12px #0A0812", paintOrder: "stroke fill", textTransform: "uppercase" }}>{w}</span>
      ))}
    </div>
  );
};

/** Título del gancho: grande al centro al inicio y luego se encoge a cabecera. */
export const HookTitle: React.FC<{ big: number; children: React.ReactNode; font?: string }> = ({ big, children, font = FONT }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top: 200 + big * 420, textAlign: "center", fontFamily: font, fontSize: 52 + big * 40, lineHeight: 1.1, color: "#fff", WebkitTextStroke: `${8 + big * 4}px #0A0812`, paintOrder: "stroke fill" }}>{children}</div>
);

export const VVignette: React.FC = () => <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(5,4,10,0.6) 100%)" }} />;

/** Mundo horizontal 1920x1080 escalado al alto del vertical; cx = x izquierda visible (ancho visible ≈ 607). */
export const Wide: React.FC<{ cx: number; children: React.ReactNode }> = ({ cx, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `translateX(${-cx * (VH / 1080)}px) scale(${VH / 1080})` }}>{children}</div>
);

/** Chip fijo arriba a la izquierda (contador, día, jugadores). Fuera de la zona de botones de TikTok. */
export const Hud: React.FC<{ f: number; start: number; text: string; color?: string }> = ({ f, start, text, color = "#FFE27A" }) =>
  f < start ? null : (
    <div style={{ position: "absolute", left: 50, top: 470, transform: `scale(${pop(f, start, 12)})`, transformOrigin: "0 50%", background: "rgba(10,8,18,0.85)", border: `5px solid ${color}`, borderRadius: 24, padding: "8px 26px", fontFamily: FONT, fontSize: 48, color }}>{text}</div>
  );

/** Pregunta final con hueco para comentar. */
export const CommentChip: React.FC<{ f: number; start: number; text: string; y?: number; font?: string; icon?: React.ReactNode }> = ({ f, start, text, y = 880, font = FONT, icon }) =>
  f < start ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${pop(f, start)})` }}>
      <div style={{ background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, padding: "18px 40px", fontFamily: font, fontSize: 52, color: INK, display: "flex", alignItems: "center", gap: 16 }}>{icon}{text}</div>
    </div>
  );

/** Esqueleto común (sfx: "@plop.wav" = public/audio/plop.wav; "gun.wav" = public/audio/<S>/sfx/gun.wav): escenas por línea, párpados, título, subtítulos, voz, música y efectos. */
export const ShortShell: React.FC<{
  f: number; S: string; lines: Line[]; scenes: Record<string, React.FC<{ f: number }>>; order: string[];
  title: React.ReactNode; shrinkAt: number; sfx: [number, string, number][]; musicVol?: (fr: number) => number;
  // v2: mixed = solo suena public/audio/<S>/mix.wav (scripts/shorts/mix.py); cam = cámara viva + transiciones; tint = color del grade
  mixed?: boolean; cam?: boolean; tint?: string; total?: number;
  intro?: boolean; // false = sin párpados ni desenfoque inicial: la primera imagen ya es la acción
  font?: string; // fuente de título y subtítulos (por defecto FONT)
}> = ({ f, S, lines, scenes, order, title, shrinkAt, sfx, musicVol = () => 0.15, mixed = false, cam = false, tint, total = 99999, intro = true, font = FONT }) => {
  const start: Record<string, number> = {};
  order.forEach((s, i) => (start[s] = i === 0 ? 0 : lines.find((l) => l.scene === s)!.from - 14));
  let scene = order[0];
  for (const s of order) if (f >= start[s]) scene = s;
  const Scene = scenes[scene];
  const t = scene === order[0] ? 1 : ease(f, start[scene], start[scene] + 10, 0, 1);
  const opened = intro ? ease(f, 6, 70, 0, 1) : 1;
  const k = order.indexOf(scene), s0 = start[scene], s1 = k + 1 < order.length ? start[order[k + 1]] : total;
  const loc = f - s0, p = Math.min(1, loc / Math.max(1, s1 - s0));
  // cámara: empuje lento por escena + deriva + temblor de mano; entrada de escena tipo barrido con desenfoque
  const whip = cam && k > 0 ? ease(f, s0, s0 + 12, 1, 0) : 0;
  const camT = cam
    ? `translate(${Math.sin(f / 97) * 12 + Math.sin(f * 0.71) * 1.2 + whip * 260 * (k % 2 ? -1 : 1)}px,${Math.cos(f / 131) * 9 + Math.cos(f * 0.53) * 1.2}px) scale(${1.02 + 0.055 * p + whip * 0.06}) rotate(${Math.sin(f / 150) * 0.35}deg)`
    : `scale(${1.03 - 0.03 * t})`;
  const blur = (f < 80 ? (1 - opened) * 14 : 0) + whip * 16;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#05040A", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: cam ? Math.max(t, 0.35 + 0.65 * t) : t, transform: camT, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
        <Scene f={f} />
      </div>
      {cam ? <Grade2 f={f} tint={tint} /> : null}
      {f < 90 ? <Lids t={1 - opened} /> : null}
      <VVignette />
      <HookTitle big={ease(f, shrinkAt, shrinkAt + 20, 1, 0)} font={font}>{title}</HookTitle>
      <Captions f={f} lines={lines} font={font} />
      {mixed ? <Audio src={staticFile(`audio/${S}/mix.wav`)} /> : null}
      {!mixed ? <Audio src={staticFile(`audio/${S}/sfx/music.wav`)} volume={musicVol} /> : null}
      {!mixed && lines.map((l) => (
        <Sequence key={l.id} from={l.from} durationInFrames={l.dur + 12} layout="none">
          <Audio src={staticFile(`audio/${S}/${l.id}.wav`)} />
        </Sequence>
      ))}
      {!mixed && sfx.map(([fr, file, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(fr))} durationInFrames={240} layout="none">
          <Audio src={staticFile(file.startsWith("@") ? `audio/${file.slice(1)}` : `audio/${S}/sfx/${file}`)} volume={v} />
        </Sequence>
      ))}
    </div>
  );
};

export const Flashes: React.FC<{ f: number; a: number; b: number; x0: number; x1: number; y0: number; y1: number; seed?: number; color?: string }> = ({ f, a, b, x0, x1, y0, y1, seed = 0, color = "#fff" }) =>
  f < a || f > b ? null : (
    <>
      {Array.from({ length: 8 }).map((_, i) => {
        const p = (f + i * 7 + seed) % 23;
        if (p > 4) return null;
        return <div key={i} style={{ position: "absolute", left: x0 + rnd(i + seed + Math.floor(f / 23)) * (x1 - x0) - 30, top: y0 + rnd(i * 3 + seed + Math.floor(f / 23)) * (y1 - y0) - 30, width: 60, height: 60, borderRadius: "50%", background: `radial-gradient(circle,${color},${color}99 30%,transparent 70%)`, opacity: 1 - p / 5 }} />;
      })}
    </>
  );

// Grade de cine: tinte arriba/abajo, motas de polvo a contraluz y grano que cambia cada 2 frames
export const Grade2: React.FC<{ f: number; tint?: string }> = ({ f, tint = "#ffb36b" }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg,${tint}22,transparent 35%,transparent 70%,#1a2a6b30)`, mixBlendMode: "soft-light" }} />
    {Array.from({ length: 16 }).map((_, i) => {
      const y = (rnd(i * 5) * 1920 - f * (0.25 + rnd(i) * 0.5)) % 1920;
      return <div key={i} style={{ position: "absolute", left: rnd(i * 9) * 1080 + Math.sin(f / 60 + i) * 30, top: y < 0 ? y + 1920 : y, width: 4 + rnd(i * 2) * 6, height: 4 + rnd(i * 2) * 6, borderRadius: "50%", background: "#fff", opacity: 0.08 + 0.12 * rnd(i * 4), filter: "blur(1.5px)" }} />;
    })}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "overlay" }}>
      <filter id="g2"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 50} /></filter>
      <rect width="100%" height="100%" filter="url(#g2)" />
    </svg>
  </>
);
