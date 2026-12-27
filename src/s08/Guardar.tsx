// Short 08 (vertical): ¿Y si pudieras guardar partida en la vida real?
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FONT, FPS, INK, LOOKS, Person, pop } from "../v03/kit";
import type { Expr, Pose } from "../v03/kit";
import { Banner, Bubble, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const { L, at, end } = timing(LINES);
const YOU = LOOKS.tu;
const CRUSH = LOOKS.cajera;
const PROFE = LOOKS.senora;
const GREEN = "#4EE08A", BLUE = "#7AD0FF";

/** Aviso de juego arriba a la izquierda. */
const Toast: React.FC<{ f: number; start: number; text: string; color?: string; len?: number; y?: number }> = ({ f, start, text, color = GREEN, len = 80, y = 340 }) => {
  if (f < start || f > start + len) return null;
  const x = ease(f, start, start + 10, -520, 40) + ease(f, start + len - 10, start + len, 0, -560);
  return <div style={{ position: "absolute", left: x, top: y, background: "#0E0C1ADD", border: `5px solid ${color}`, borderRadius: 16, padding: "12px 24px", fontFamily: FONT, fontSize: 40, color, boxShadow: `0 0 30px ${color}66` }}>{text}</div>;
};

/** Efecto de rebobinado VHS: franjas, ruido, desfase de color y ◀◀. */
const Rewind: React.FC<{ f: number; on: boolean }> = ({ f, on }) =>
  !on ? null : (
    <>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(180deg,#0000 0 6px,#0003 6px 8px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: (f * 37) % 1920, height: 70, background: "linear-gradient(180deg,#fff0,#fff8,#fff0)", filter: "blur(2px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: (f * 53 + 900) % 1920, height: 24, background: "#fff6", transform: `translateX(${Math.sin(f) * 60}px)` }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg,#ff2a6a22,#0000 20%,#0000 80%,#2affea22)` }} />
      <div style={{ position: "absolute", left: 60, top: 420, fontFamily: "Consolas, monospace", fontSize: 76, color: "#fff", textShadow: "4px 0 #ff2a6a, -4px 0 #2affea" }}>◀◀ CARGAR</div>
    </>
  );

const inLoad = (f: number, loads: [number, number, number][]) => loads.some(([s, len]) => f >= s && f < s + len);

const Device: React.FC<{ f: number; x: number; y: number; s?: number; press?: "save" | "load" | null }> = ({ f, x, y, s = 1, press }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, width: 660, height: 260, background: "linear-gradient(180deg,#3A3450,#22202E)", border: `8px solid ${INK}`, borderRadius: 120, boxShadow: "0 20px 0 #0006" }}>
    {(["save", "load"] as const).map((k, i) => (
      <div key={k} style={{ position: "absolute", left: 50 + i * 330, top: 45, width: 230, height: 160, borderRadius: 30, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", background: k === "save" ? GREEN : BLUE, border: `7px solid ${INK}`, transform: `translateY(${press === k ? 10 : 0}px)`, boxShadow: press === k ? `0 0 50px ${k === "save" ? GREEN : BLUE}` : `0 10px 0 ${INK}`, fontFamily: FONT, fontSize: 34, color: INK }}><span style={{ fontSize: 64 }}>{k === "save" ? "💾" : "📂"}</span>{k === "save" ? "GUARDAR" : "CARGAR"}</div>
    ))}
    <div style={{ position: "absolute", left: 315, top: 115, width: 30, height: 30, borderRadius: "50%", background: Math.floor(f / 20) % 2 ? "#FF5A5A" : "#5A2A2A" }} />
  </div>
);

const Room: React.FC<{ top: string; bottom: string; floor?: number; children?: React.ReactNode }> = ({ top, bottom, floor = 1300, children }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg,${top},${bottom})` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: floor, bottom: 0, background: "linear-gradient(180deg,#6A5040,#4A3428)" }} />
    {children}
  </AbsoluteFill>
);

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => {
  const h1 = L("h1").from, h2 = L("h2").from;
  const press = f >= at("h1", 0.45) && f < at("h1", 0.45) + 12 ? "save" : f >= at("h1", 0.85) && f < at("h1", 0.85) + 12 ? "load" : null;
  return (
    <Room top="#2A2450" bottom="#5A3A70">
      {Array.from({ length: 20 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: rnd(i + 3) * 1200, width: 6, height: 6, borderRadius: "50%", background: "#fff", opacity: 0.3 + 0.4 * Math.abs(Math.sin(f / 30 + i)) }} />)}
      <Person x={540} ground={1460} h={380} look={YOU} f={f} expr={f >= h2 ? "happy" : "shock"} pose="hold" seed={1} />
      <Device f={f} x={540} y={900} s={ease(f, h1, h1 + 30, 0.6, 1)} press={press} />
      <Toast f={f} start={at("h1", 0.45)} text="💾 PARTIDA GUARDADA" />
      {f >= h2 ? ["🍦", "📝", "💘", "🍌"].map((e, i) => <div key={e} style={{ position: "absolute", left: 120 + i * 230, top: 520 + Math.sin(f / 15 + i) * 14, fontSize: 110, transform: `scale(${pop(f, at("h2", 0.15) + i * 8)})` }}>{e}</div>) : null}
    </Room>
  );
};

const Helado: React.FC<S> = ({ f }) => {
  const drop = at("a1", 0.12), load = at("a1", 0.38);
  const loads: [number, number, number][] = [[load, 34, 0]];
  // tiempo de la escena: durante la carga vuelve hacia atrás hasta antes de la caída
  const u = f < load ? f - drop : f < load + 34 ? (load - drop) * (1 - (f - load) / 34) - 10 * ((f - load) / 34) : -10;
  const fall = u <= 0 ? 0 : Math.min(1, u / 26);
  const scoopY = 1060 + fall * fall * 380;
  const splat = u > 26;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg,#8AD0FF,#DFF3FF 55%,#FFF6E0)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, bottom: 0, background: "linear-gradient(180deg,#C8C0B0,#A8A090)" }} />
      {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", left: ((k * 420 - f * 0.3) % 1400) - 100, top: 380 + k * 60, width: 240, height: 60, borderRadius: 40, background: "#fffd" }} />)}
      <Person x={540} ground={1480} h={420} look={YOU} f={f} expr={splat && !inLoad(f, loads) ? "cry" : f >= load + 34 ? "happy" : "smile"} pose="hold" seed={1} />
      {/* cono */}
      <div style={{ position: "absolute", left: 610, top: 1130, width: 0, height: 0, borderLeft: "40px solid transparent", borderRight: "40px solid transparent", borderTop: "130px solid #E0A85A" }} />
      {splat ? <div style={{ position: "absolute", left: 540, top: 1440, width: 220, height: 60, borderRadius: "50%", background: "#FF9AC8", border: `6px solid ${INK}` }} /> : <div style={{ position: "absolute", left: 600, top: scoopY, width: 100, height: 90, borderRadius: "50% 50% 40% 40%", background: "radial-gradient(circle at 35% 30%,#FFD0E8,#FF9AC8 60%)", border: `6px solid ${INK}`, transform: `rotate(${fall * 40}deg)` }} />}
      <Rewind f={f} on={inLoad(f, loads)} />
      <Toast f={f} start={load} text="📂 CARGANDO…" color={BLUE} len={40} />
      <Banner f={f} start={load + 40} text="HELADO SALVADO ✅" y={460} size={90} color="#FFE27A" />
    </AbsoluteFill>
  );
};

const Examen: React.FC<S> = ({ f }) => {
  const a2 = L("a2").from, a3 = L("a3").from;
  const g1 = at("a2", 0.42), l1 = at("a2", 0.52), g2 = at("a2", 0.62), l2 = at("a2", 0.72), g3 = at("a2", 0.84);
  const loads: [number, number, number][] = [[l1, 24, 0], [l2, 24, 0]];
  const grade = f >= g3 ? "20" : f >= g2 && f < l2 ? "05" : f >= g1 && f < l1 ? "04" : "";
  const col = grade === "20" ? "#1E9A4A" : "#D8302A";
  const qm = f >= a3;
  return (
    <Room top="#E8E2C8" bottom="#D8CCA8" floor={1360}>
      <div style={{ position: "absolute", left: 120, right: 120, top: 330, height: 260, background: "#2E4A3A", border: "14px solid #8A5A2A", borderRadius: 8, fontFamily: "Comic Sans MS, cursive", fontSize: 64, color: "#F2F2E8", padding: "30px 40px" }}>∫ x² dx = ?  &nbsp; √144 = ?</div>
      <div style={{ position: "absolute", left: 860, top: 640, width: 140, height: 140, borderRadius: "50%", background: "#fff", border: `8px solid ${INK}` }}>
        <div style={{ position: "absolute", left: 62, top: 20, width: 8, height: 52, background: INK, transformOrigin: "50% 100%", transform: `rotate(${(f - a2) * (inLoad(f, loads) ? -12 : 0.5)}deg)` }} />
      </div>
      <Person x={qm ? 760 : 880} ground={1400} h={400} look={PROFE} f={f} expr={qm ? "shock" : "neutral"} pose={qm ? "open" : "idle"} seed={5} flip={!qm} />
      {/* pupitre y examen */}
      <Person x={280} ground={1500} h={360} look={YOU} f={f} expr={grade === "20" ? "happy" : grade ? "cry" : "worried"} pose={grade === "20" ? "open" : "hold"} seed={1} />
      <div style={{ position: "absolute", left: 400, top: 1360, width: 400, height: 40, background: "#A8743A", border: `6px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 460, top: 1200, width: 260, height: 170, background: "#fff", border: `5px solid ${INK}`, transform: "rotate(-4deg)" }}>
        {Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ marginLeft: 20, marginTop: 14, width: 150 - i * 12, height: 8, background: "#B8B8C8" }} />)}
        {grade ? <div style={{ position: "absolute", right: 10, top: 10, width: 110, height: 110, borderRadius: "50%", border: `7px solid ${col}`, fontFamily: FONT, fontSize: 62, color: col, textAlign: "center", lineHeight: "96px", transform: `scale(${pop(f, grade === "20" ? g3 : grade === "05" ? g2 : g1)}) rotate(-12deg)` }}>{grade}</div> : null}
      </div>
      {qm ? <div style={{ position: "absolute", left: 600, top: 820, fontFamily: FONT, fontSize: 130, color: "#FFE27A", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: `scale(${pop(f, a3)})` }}>???</div> : null}
      <Rewind f={f} on={inLoad(f, loads)} />
      <Toast f={f} start={a2 + 10} text="💾 GUARDADO" />
      <Toast f={f} start={l1} text="📂 CARGAR" color={BLUE} len={30} y={380} />
      <Toast f={f} start={l2} text="📂 CARGAR" color={BLUE} len={30} y={380} />
      <Banner f={f} start={g3 + 4} endF={a3 - 2} text="¡UN 20! 🏆" y={640} size={120} color="#FFE27A" />
      <Banner f={f} start={at("a3", 0.5)} text="PARA ELLA: 1 SEGUNDO ⏱️" y={640} size={70} color="#fff" />
    </Room>
  );
};

const Cita: React.FC<S> = ({ f }) => {
  const b2 = L("b2").from;
  const tries = [at("b1", 0.5), at("b1", 0.68), at("b1", 0.86)];
  const loads: [number, number, number][] = tries.map((s) => [s, 18, 0]);
  const attempt = f < b2 ? 1 + tries.filter((s) => f >= s).length : Math.round(ease(f, b2, at("b2", 0.35), 4, 83));
  const laugh = f >= at("b2", 0.45);
  const saves = [at("b2", 0.68), at("b2", 0.78), at("b2", 0.88)];
  const line = f < tries[0] ? "Hola, ¿vienes mucho por aquí?" : "Hola…";
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg,#F2C89A,#E8A878)" }}>
      {/* café: ventana, lámparas, mesa */}
      <div style={{ position: "absolute", left: 120, right: 120, top: 330, height: 420, background: "linear-gradient(180deg,#7AB8E8,#C8E4F8)", border: "16px solid #6A3A22", borderRadius: 10 }}>
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 14, background: "#6A3A22" }} />
      </div>
      {[260, 820].map((x, i) => <div key={x} style={{ position: "absolute", left: x, top: 0, width: 4, height: 260, background: INK }}><div style={{ position: "absolute", left: -50, top: 240, width: 104, height: 60, borderRadius: "60px 60px 0 0", background: "#FFD27A", boxShadow: `0 40px 80px 20px #FFD27A${Math.floor(70 + Math.sin(f / 20 + i) * 20).toString(16)}` }} /></div>)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, bottom: 0, background: "repeating-linear-gradient(90deg,#8A5A3A 0 120px,#7A4A2A 120px 124px)" }} />
      <Person x={290} ground={1460} h={400} look={YOU} f={f} expr={laugh ? "happy" : f >= tries[0] ? "worried" : "shy"} pose={laugh ? "open" : "shy"} seed={1} />
      <Person x={800} ground={1460} h={390} look={CRUSH} f={f} expr={laugh ? "happy" : f >= tries[0] ? "neutral" : "neutral"} pose={laugh ? "open" : "idle"} seed={7} flip />
      <div style={{ position: "absolute", left: 380, top: 1210, width: 320, height: 30, background: "#A8743A", border: `6px solid ${INK}`, borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 420, top: 1150, fontSize: 64 }}>☕</div><div style={{ position: "absolute", left: 580, top: 1150, fontSize: 64 }}>☕</div>
      {f < b2 && !inLoad(f, loads) ? <Bubble f={f} start={f < tries[0] ? at("b1", 0.15) : tries.filter((s) => f >= s).slice(-1)[0] + 18} x={430} y={880} text={line} size={40} /> : null}
      {laugh ? [0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: 400 + i * 70, top: 900 - ((f - at("b2", 0.45) + i * 15) % 90) * 3, fontSize: 56, opacity: 1 - ((f - at("b2", 0.45) + i * 15) % 90) / 90 }}>💕</div>) : null}
      <div style={{ position: "absolute", right: 50, top: 960, fontFamily: FONT, fontSize: 46, color: "#fff", WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke fill" }}>INTENTO #{attempt}</div>
      <Rewind f={f} on={inLoad(f, loads)} />
      {saves.map((s, i) => <Toast key={i} f={f} start={s} text="💾 GUARDADO" y={300 + i * 90} len={end("b2") - s} />)}
    </AbsoluteFill>
  );
};

/** Plátano: intentos que siempre acaban en resbalón; cada intento termina con un rebobinado. */
const Platano: React.FC<S> = ({ f }) => {
  const c1 = L("c1").from, c2 = L("c2").from, c3 = L("c3").from;
  const saveAt = at("c1", 0.55);
  let x = 280, rot = 0, lift = 0, rw = false, expr: Expr = "smile", pose: Pose = "idle", note = "";
  if (f < c2) {
    x = ease(f, c1, saveAt, 120, 300);
    expr = "smile";
  } else {
    const inC3 = f >= c3;
    const a = inC3 ? c3 : c2, len = ((inC3 ? end("c3") : c3) - a) / 3;
    const k = Math.min(2, Math.floor((f - a) / len)), p = (f - a - k * len) / len;
    const act = p < 0.3, slip = ease(p, 0.3, 0.45, 0, 1), down = p >= 0.45 && p < 0.78;
    rw = p >= 0.78;
    const back = rw ? ease(p, 0.78, 1, 1, 0) : slip;
    x = 300 + back * 120;
    rot = -back * 95;
    lift = inC3 && k === 0 && act ? Math.sin((p / 0.3) * Math.PI) * 160 : 0;
    expr = down ? "cry" : act ? (inC3 ? (["worried", "shock", "worried"] as Expr[])[k] : "worried") : "shock";
    pose = inC3 && act ? (["open", "open", "shy"] as Pose[])[k] : slip > 0 ? "open" : "idle";
    note = inC3 && act ? ["🦘 ¡SALTAR!", "😱 ¡AAAH!", "🙈 ojos cerrados"][k] : "";
  }
  const loops = f < c2 ? 0 : Math.floor((f - c2) / ((c3 - c2) / 3)) + 1;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg,#9AD0F8,#E8F4FF 60%,#F8F0E0)" }}>
      {Array.from({ length: 4 }).map((_, i) => <div key={i} style={{ position: "absolute", left: i * 290 - 40, top: 620 + rnd(i) * 120, width: 250, height: 700, background: ["#E8B89A", "#C8D8E8", "#F2D8A8", "#D8C8E8"][i], border: `6px solid ${INK}` }}>{Array.from({ length: 6 }).map((_, k) => <div key={k} style={{ position: "absolute", left: 30 + (k % 2) * 110, top: 40 + Math.floor(k / 2) * 150, width: 70, height: 90, background: "#7AA0C8", border: `4px solid ${INK}` }} />)}</div>)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1280, bottom: 0, background: "linear-gradient(180deg,#B8B0A8,#8A8278)" }} />
      {/* cáscara */}
      <svg style={{ position: "absolute", left: 380, top: 1250, width: 160, height: 80 }} viewBox="0 0 160 80"><path d="M20 60 Q40 10 80 40 Q120 10 140 60 Q80 80 20 60Z" fill="#FFD23F" stroke={INK} strokeWidth={6} /><path d="M80 40 L76 18" stroke="#6A5A2A" strokeWidth={6} /></svg>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-lift}px) rotate(${rot}deg)`, transformOrigin: `${x}px 1300px` }}>
        <Person x={x} ground={1300} h={400} look={YOU} f={f} expr={expr} pose={pose} seed={1} hop={f < saveAt ? -Math.abs(Math.sin(f / 5)) * 12 : 0} shadow={false} />
      </div>
      {rot < -40 ? <div style={{ position: "absolute", left: x + 140, top: 1040, fontSize: 90 }}>💫</div> : null}
      <Rewind f={f} on={rw} />
      <Toast f={f} start={saveAt} text="💾 GUARDADO… 😬" len={60} />
      {note ? <Banner f={f} start={f - 1} text={note} y={560} size={84} color="#fff" /> : null}
      {f >= c2 ? <div style={{ position: "absolute", right: 50, top: 420, fontFamily: FONT, fontSize: 52, color: "#FFE27A", WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke fill" }}>CARGA #{loops}</div> : null}
      <Banner f={f} start={at("c1", 0.7)} endF={c2 - 2} text={"EL PEOR\nMOMENTO 🍌"} y={480} size={110} color="#FFE27A" />
    </AbsoluteFill>
  );
};

const Final: React.FC<S> = ({ f }) => {
  const fade = ease(f, at("f1", 0.4), end("f1"), 0, 1);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg,${fade > 0.5 ? "#F2A07A" : "#9AD0F8"},#FFE0B8)` }}>
      <div style={{ position: "absolute", left: 340, top: 300 + fade * 200, width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle,#FFF2C8,#FFB36B 55%,#FFB36B00 72%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1280, bottom: 0, background: "linear-gradient(180deg,#B8B0A8,#8A8278)" }} />
      <svg style={{ position: "absolute", left: 640, top: 1250, width: 160, height: 80 }} viewBox="0 0 160 80"><path d="M20 60 Q40 10 80 40 Q120 10 140 60 Q80 80 20 60Z" fill="#FFD23F" stroke={INK} strokeWidth={6} /></svg>
      <Person x={420} ground={1320} h={360} look={YOU} f={f} expr={fade > 0.3 ? "smile" : "sad"} pose="idle" seed={1} />
      <Device f={f} x={540} y={820} s={0.7 * (1 - fade * 0.3)} />
      {f >= at("f1", 0.3) ? <div style={{ position: "absolute", left: 540 + 135 * 0.7 - 120, top: 760, width: 240, height: 12, background: "#E0302A", transform: `rotate(-20deg) scaleX(${pop(f, at("f1", 0.3))})`, borderRadius: 6 }} /> : null}
      <Banner f={f} start={at("f1", 0.55)} text={"NO ERA\nTAN MALO ❤️"} y={420} size={110} color="#FFE27A" />
    </AbsoluteFill>
  );
};

const Cierre: React.FC<S> = ({ f }) => {
  const z = L("z1").from;
  return (
    <Room top="#2A2450" bottom="#5A3A70">
      {["🎂", "⚽", "🎮", "🏖️", "💌", "🐶"].map((e, i) => <div key={e} style={{ position: "absolute", left: 90 + (i % 3) * 320, top: 380 + Math.floor(i / 3) * 280 + Math.sin(f / 20 + i) * 10, width: 240, height: 220, borderRadius: 24, background: "#ffffff22", border: "5px solid #fff8", fontSize: 110, textAlign: "center", lineHeight: "220px", transform: `scale(${pop(f, z + 6 + i * 6)})` }}>{e}</div>)}
      <Device f={f} x={540} y={1060} s={0.8} press={Math.floor(f / 30) % 2 ? "load" : null} />
      <CommentChip f={f} start={at("z1", 0.6)} text="💬 yo cargaría el día que…" y={1260} />
    </Room>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, helado: Helado, examen: Examen, cita: Cita, platano: Platano, final: Final, cierre: Cierre };
const ORDER = ["hook", "helado", "examen", "cita", "platano", "final", "cierre"];

export const GuardarShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ShortShell
      f={f} S="s08" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={at("h1", 0.35)} mixed cam total={TOTAL_FRAMES} tint="#B38BFF"
      title={<>¿Y si pudieras <span style={{ color: "#4EE08A" }}>guardar partida</span> en la vida?</>}
    />
  );
};

export const GuardarComposition = () => <Composition id="ShortGuardar" component={GuardarShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;
