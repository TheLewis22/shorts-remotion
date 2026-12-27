// Short 06 (vertical): ¿Y si fueras un NPC? (videojuego de rol genérico, sin marcas)
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FONT, FPS, INK, LOOKS, Person, pop } from "../v03/kit";
import type { Look } from "../v03/kit";
import { Banner, CommentChip, Hud, rnd, shake, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const { L, at, end } = timing(LINES);
const NPC: Look = { skin: "#F2C29B", hair: "#8A5A2A", shirt: "#7A9A4A", pants: "#5A4632", style: "short" };
const HERO: Look = { skin: "#F5C6A0", hair: "#E8D27A", shirt: "#3A6AD8", pants: "#2E3545", style: "spiky" };
const HERO2: Look = { skin: "#B97A55", hair: "#1A1210", shirt: "#C83A3A", pants: "#26222F", style: "hood" };
const VILL: Look[] = [LOOKS.senora, LOOKS.casero, LOOKS.nina, LOOKS.senor];
const PHRASE = "¡Bienvenido a nuestro pueblo, viajero!";

/** Caja de diálogo de juego de rol con texto a máquina y flecha parpadeante. */
const Dialog: React.FC<{ f: number; start: number; endF?: number; text: string; name?: string; y?: number; glitch?: boolean }> = ({ f, start, endF, text, name = "ALDEANO", y = 330, glitch }) => {
  if (f < start || (endF !== undefined && f > endF)) return null;
  const n = Math.min(text.length, Math.floor((f - start) * 0.9));
  const s = pop(f, start, 12) * (endF !== undefined ? ease(f, endF - 6, endF, 1, 0) : 1);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, transform: `scaleY(${s})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", left: 30, top: -46, background: "#2A2250", border: "6px solid #F2E6C8", borderRadius: 14, padding: "4px 22px", fontFamily: FONT, fontSize: 34, color: "#FFE27A", letterSpacing: 2 }}>{name}</div>
      <div style={{ background: "linear-gradient(180deg,#2A2250EE,#14103AEE)", border: "8px solid #F2E6C8", outline: `6px solid ${INK}`, borderRadius: 22, padding: "34px 40px", minHeight: 150, fontFamily: FONT, fontSize: 52, color: "#fff", lineHeight: 1.15, textShadow: glitch ? "4px 0 #ff2a6a, -4px 0 #2affea" : "0 4px 0 #000" }}>
        {text.slice(0, n)}
        {n >= text.length && Math.floor(f / 18) % 2 ? <span style={{ position: "absolute", right: 34, bottom: 18, color: "#FFE27A", fontSize: 40 }}>▼</span> : null}
      </div>
    </div>
  );
};

/** Pueblo en capas con parallax: cielo, montañas, casas, plaza empedrada. */
const Village: React.FC<{ f: number; dim?: number; children?: React.ReactNode; edge?: number }> = ({ f, dim = 0, children, edge = 0 }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg,#6FB8F0,#BFE4FF 50%,#FFF0C8)" }}>
    <div style={{ position: "absolute", left: 760, top: 200, width: 170, height: 170, borderRadius: "50%", background: "radial-gradient(circle,#FFF6C8,#FFE08A 60%,#FFE08A00 72%)" }} />
    {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", left: ((k * 520 + 100 - f * 0.25) % 1600) - 300, top: 260 + k * 70, width: 280, height: 70, borderRadius: 50, background: "rgba(255,255,255,0.85)" }} />)}
    <svg style={{ position: "absolute", left: -40 + Math.sin(f / 200) * 8, top: 520, width: 1160, height: 400 }} viewBox="0 0 1160 400">
      <path d="M0 260 L160 120 L300 220 L470 60 L640 230 L800 110 L980 240 L1160 140 L1160 400 L0 400Z" fill="#8FB0D8" />
      <path d="M0 320 L200 200 L380 300 L560 180 L760 300 L940 210 L1160 290 L1160 400 L0 400Z" fill="#6E9A6A" />
    </svg>
    {/* casas con entramado */}
    {[[40, 700, "#E8C89A", "#B5553A"], [330, 660, "#F2DDB4", "#8A4A3A"], [700, 690, "#E2C08E", "#A85A2A"]].map(([x, y, wall, roof], i) => (
      <div key={i} style={{ position: "absolute", left: (x as number) + Math.sin(f / 160) * 4, top: y as number, width: 300, height: 300 }}>
        <div style={{ position: "absolute", left: 10, top: 120, width: 280, height: 210, background: wall as string, border: `6px solid ${INK}` }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(45deg,transparent 47%,#6A4A2A 47% 53%,transparent 53%), linear-gradient(-45deg,transparent 47%,#6A4A2A 47% 53%,transparent 53%)", opacity: 0.6 }} />
          <div style={{ position: "absolute", left: 110, top: 100, width: 64, height: 110, background: "#6A3A22", border: `5px solid ${INK}`, borderRadius: "30px 30px 0 0" }} />
          <div style={{ position: "absolute", left: 26, top: 40, width: 56, height: 50, background: "#FFE9A0", border: `5px solid ${INK}` }} />
          <div style={{ position: "absolute", left: 200, top: 40, width: 56, height: 50, background: "#FFE9A0", border: `5px solid ${INK}` }} />
        </div>
        <div style={{ position: "absolute", left: -14, top: 0, width: 328, height: 130, background: roof as string, clipPath: "polygon(50% 0,100% 100%,0 100%)" }} />
        <div style={{ position: "absolute", left: 210, top: -20 - (f % 120) * 0.6, width: 30, height: 30, borderRadius: "50%", background: "rgba(255,255,255,0.5)", opacity: 1 - (f % 120) / 120 }} />
      </div>
    ))}
    {/* plaza */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, bottom: 0, background: "linear-gradient(180deg,#C9B08A,#A88A62)" }}>
      {Array.from({ length: 60 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i % 10) * 112 + (Math.floor(i / 10) % 2) * 56 - 20, top: Math.floor(i / 10) * 90 + 10, width: 96, height: 70, borderRadius: 18, background: "rgba(90,60,30,0.18)", border: "3px solid rgba(60,40,20,0.25)" }} />)}
    </div>
    {/* pozo */}
    <div style={{ position: "absolute", left: 830, top: 900, width: 170, height: 150 }}>
      <div style={{ position: "absolute", left: 0, top: 60, width: 170, height: 90, background: "#9A9AA8", border: `6px solid ${INK}`, borderRadius: "10px 10px 30px 30px" }} />
      <div style={{ position: "absolute", left: 10, top: 0, width: 150, height: 30, background: "#8A4A3A", border: `5px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 22, top: 26, width: 10, height: 40, background: INK }} /><div style={{ position: "absolute", left: 138, top: 26, width: 10, height: 40, background: INK }} />
    </div>
    {edge > 0 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: 1080 - edge, right: 0, background: "#7A7A80", boxShadow: "inset 30px 0 60px #0006" }} /> : null}
    {children}
    {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(10,8,30,${dim})` }} /> : null}
  </AbsoluteFill>
);

const Pot: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg style={{ position: "absolute", left: x - 70 * s, top: y - 90 * s, width: 140 * s, height: 100 * s, overflow: "visible" }} viewBox="-70 -90 140 100">
    <ellipse cx={0} cy={-40} rx={58} ry={46} fill="#3A3A44" stroke={INK} strokeWidth={6} />
    <rect x={-66} y={-86} width={132} height={16} rx={8} fill="#5A5A66" stroke={INK} strokeWidth={5} />
    <ellipse cx={-20} cy={-56} rx={14} ry={8} fill="#8A8A96" />
  </svg>
);

/** Indicador "!" o nombre sobre la cabeza. */
const Tag: React.FC<{ x: number; y: number; text: string; color?: string; f: number }> = ({ x, y, text, color = "#FFE27A", f }) => (
  <div style={{ position: "absolute", left: x, top: y + Math.sin(f / 10) * 6, transform: "translate(-50%,-100%)", fontFamily: FONT, fontSize: 38, color, WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{text}</div>
);

/** Capa de error: franjas desplazadas, separación RGB y bloques. */
const Glitch: React.FC<{ f: number; amt: number; seed?: number }> = ({ f, amt, seed = 0 }) =>
  amt <= 0 ? null : (
    <>
      {Array.from({ length: 9 }).map((_, i) => {
        const r = rnd(i * 7 + Math.floor(f / 3) + seed);
        if (r > 0.55 * amt + 0.1) return null;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: rnd(i + Math.floor(f / 3)) * 1920, height: 20 + r * 90, background: i % 3 === 0 ? "#ff2a6a55" : i % 3 === 1 ? "#2affea44" : "#ffffff22", transform: `translateX(${(r - 0.5) * 120 * amt}px)`, mixBlendMode: "screen" }} />;
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const r = rnd(i * 13 + Math.floor(f / 4) + seed);
        return r < 0.4 * amt ? <div key={"b" + i} style={{ position: "absolute", left: rnd(i * 3 + Math.floor(f / 4)) * 1000, top: rnd(i * 5 + Math.floor(f / 4)) * 1800, width: 40 + r * 160, height: 20 + r * 60, background: "repeating-conic-gradient(#E040FB 0 25%,#111 0 50%) 0 0/24px 24px" }} /> : null;
      })}
    </>
  );

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => {
  const h2 = L("h2").from;
  return (
    <Village f={f}>
      {VILL.slice(0, 2).map((v, i) => <Person key={i} x={180 + i * 720} ground={1180} h={230} look={v} f={f + i * 30} expr="neutral" seed={i + 4} />)}
      <Person x={540} ground={1300} h={380} look={NPC} f={0} expr={f < at("h1", 0.2) ? "neutral" : f < h2 ? "worried" : "shock"} pose="idle" seed={2} hop={0} />
      <Tag x={540} y={850} f={f} text={f >= h2 ? "ALDEANO_03" : "!"} color={f >= h2 ? "#fff" : "#FFE27A"} />
      <Dialog f={f} start={at("h1", 0.58)} endF={h2 - 2} text={PHRASE} />
      <Banner f={f} start={at("h1", 0.18)} endF={at("h1", 0.55)} text="NO TE PUEDES MOVER" y={420} size={80} color="#fff" />
      <Banner f={f} start={at("h2", 0.35)} text={"ERES UN\nNPC 🎮"} y={360} size={130} color="#FFE27A" rot={-4} />
    </Village>
  );
};

const Rutina: React.FC<S> = ({ f }) => {
  const r1 = L("r1").from, r2 = L("r2").from, r3 = L("r3").from;
  // vaivén: 3 pasos izq, 3 der (paso = 26 frames, 90 px)
  const ph = Math.max(0, f - r1) / 26;
  const k = Math.floor(ph) % 12, sub = ph % 1;
  const pos = (n: number) => (n <= 3 ? -n : n <= 9 ? -6 + n : 12 - n);
  const step = pos(k) + (pos((k + 1) % 12) - pos(k)) * ease(sub, 0, 0.6, 0, 1);
  const x = 540 + step * 70;
  const walking = f < r2 + 20 || f > end("r2") - 10;
  // jugador que roba la olla
  const pass = ease(f, at("r2", 0.0), at("r2", 0.95), 1300, -260);
  const grab = at("r2", 0.72);
  const potX = f < grab ? 760 : pass + 60;
  // jugador que salta
  const jumps = f < r3 ? 0 : Math.min(47, Math.floor((f - r3) / 5));
  const jy = f < r3 ? 0 : Math.abs(Math.sin(((f - r3) / 10) * Math.PI)) * 160;
  const squash = f >= r3 && f < end("r3") && jy < 30 ? 0.86 : 1;
  return (
    <Village f={f}>
      {f < r2 ? <Hud f={f} start={r1} text={`🕗 08:0${Math.min(9, Math.floor(Math.max(0, f - r1) / 40))}`} color="#fff" /> : null}
      {f < grab + 40 ? <Pot x={potX} y={f < grab ? 1290 : 1080} /> : null}
      <div style={{ position: "absolute", inset: 0, transform: `scaleY(${squash})`, transformOrigin: `${x}px 1300px` }}>
        <Person x={f >= r3 ? 540 : walking ? x : 540} ground={1300} h={380} look={NPC} f={f} expr={f >= at("r3", 0.6) ? "happy" : f >= r3 ? "worried" : "neutral"} pose="idle" seed={2} flip={step < 0} hop={walking && f < r3 ? Math.abs(Math.sin(ph * Math.PI)) * -10 : 0} />
      </div>
      {f >= r2 && f < end("r2") + 20 ? (
        <>
          <Person x={pass} ground={1330} h={360} look={HERO} f={f} expr="neutral" pose="idle" flip seed={6} hop={Math.abs(Math.sin(f / 5)) * -14} />
          {f >= grab ? <Pot x={pass + 70} y={1080} s={0.9} /> : null}
        </>
      ) : null}
      {f >= r3 ? <Person x={540} ground={1300 - 380 - jy + 30} h={300} look={HERO2} f={f} expr="happy" pose="open" seed={8} shadow={false} /> : null}
      <Dialog f={f} start={at("r2", 0.22)} endF={at("r2", 0.6)} text={PHRASE} />
      <Banner f={f} start={at("r1", 0.12)} endF={at("r1", 0.7)} text={"3 PASOS ⬅️"} y={580} size={90} color="#fff" />
      <Banner f={f} start={at("r1", 0.45)} endF={r2 - 4} text={"3 PASOS ➡️"} y={700} size={90} color="#9BE3FF" rot={3} />
      <Banner f={f} start={at("r2", 0.78)} endF={r3 - 4} text="-1 OLLA 🍲" y={440} size={100} color="#FF8A6A" />
      {f >= r3 ? <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: FONT, fontSize: 150, color: "#FFE27A", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill", transform: `scale(${1 + (jy < 30 ? 0.12 : 0)})` }}>x{jumps}</div> : null}
    </Village>
  );
};

const Bug: React.FC<S> = ({ f }) => {
  const b2 = L("b2").from;
  const err = at("b1", 0.12);
  const g = f < err ? 0 : f < b2 ? ease(f, err, err + 20, 0, 1) * (0.5 + 0.5 * Math.abs(Math.sin(f / 7))) : ease(f, b2, b2 + 30, 1, 0);
  const fourth = at("b1", 0.78);
  const walk = ease(f, fourth, fourth + 26, 0, 1);
  if (f < b2) {
    return (
      <Village f={f} edge={ease(f, fourth, fourth + 40, 0, 260)}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake(f, err, 40, 18)}px)` }}>
          <Person x={540 + walk * 300} ground={1300} h={380} look={NPC} f={f} expr={f >= fourth ? "shock" : "worried"} pose="idle" seed={2} hop={walk > 0 && walk < 1 ? -Math.abs(Math.sin(walk * Math.PI)) * 16 : 0} />
        </div>
        <Glitch f={f} amt={g} />
        <div style={{ position: "absolute", left: 120, top: 380, fontFamily: "Consolas, monospace", fontSize: 40, color: "#ff5a7a", background: "#000c", padding: "10px 20px", opacity: f >= err && f < fourth ? 1 : 0 }}>ERROR 0x4F: path_npc_03</div>
        <Banner f={f} start={fourth + 4} text={"¿¡UN CUARTO\nPASO!?"} y={420} size={110} color="#FFE27A" />
      </Village>
    );
  }
  // el vacío gris
  const z = ease(f, b2, end("b2"), 1, 1.18);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%,#9A9AA2,#5A5A62 60%,#2A2A30)", overflow: "hidden" }}>
      <svg style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: "50% 60%" }} width={1080} height={1920} viewBox="0 0 1080 1920">
        {Array.from({ length: 21 }).map((_, i) => <line key={"v" + i} x1={540} y1={980} x2={-1500 + i * 205} y2={1920} stroke="#C8C8D0" strokeOpacity={0.45} strokeWidth={2} />)}
        {Array.from({ length: 12 }).map((_, i) => { const y = 980 + Math.pow(i / 11, 2) * 940 + ((f - b2) * 0.8) % 30; return <line key={"h" + i} x1={0} y1={y} x2={1080} y2={y} stroke="#C8C8D0" strokeOpacity={0.4} strokeWidth={2} />; })}
        {/* casa a medio terminar: mitad modelo, mitad alambre */}
        <g transform="translate(560 760)">
          <rect x={-220} y={-60} width={220} height={240} fill="#E2C08E" stroke={INK} strokeWidth={6} />
          <polygon points="-240,-60 -110,-190 0,-60" fill="#A85A2A" stroke={INK} strokeWidth={6} />
          <rect x={-160} y={60} width={60} height={120} fill="#6A3A22" stroke={INK} strokeWidth={5} />
          <g stroke="#7AF0FF" strokeWidth={3} fill="none" opacity={0.85}>
            <rect x={0} y={-60} width={220} height={240} /><polyline points="0,-60 110,-190 240,-60" />
            <line x1={0} y1={-60} x2={220} y2={180} /><line x1={220} y1={-60} x2={0} y2={180} />
            <line x1={110} y1={-190} x2={110} y2={180} strokeDasharray="10 10" />
          </g>
          <rect x={40} y={20} width={90} height={90} fill="url(#mt)" />
        </g>
        <defs><pattern id="mt" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="15" height="15" fill="#E040FB" /><rect x="15" y="15" width="15" height="15" fill="#E040FB" /><rect x="15" width="15" height="15" fill="#111" /><rect y="15" width="15" height="15" fill="#111" /></pattern></defs>
      </svg>
      {Array.from({ length: 14 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: 300 + ((rnd(i + 2) * 1200 - (f - b2) * (0.4 + rnd(i) * 0.6)) % 1200 + 1200) % 1200, width: 18, height: 18, background: i % 2 ? "#E040FB" : "#7AF0FF", opacity: 0.6, transform: `rotate(${f * 2 + i * 30}deg)` }} />)}
      <Person x={300} ground={1330} h={330} look={NPC} f={f} expr="shock" pose="open" seed={2} />
      <Banner f={f} start={at("b2", 0.12)} endF={at("b2", 0.62)} text="EL MUNDO NO EXISTE" y={380} size={84} color="#fff" />
      <Banner f={f} start={at("b2", 0.66)} text={"CASA A MEDIO\nTERMINAR 🏚️"} y={360} size={90} color="#7AF0FF" rot={3} />
      <Glitch f={f} amt={g * 0.6} seed={9} />
    </AbsoluteFill>
  );
};

const Final: React.FC<S> = ({ f }) => {
  const f1 = L("f1").from, f2 = L("f2").from;
  if (f < f2) {
    const run = ease(f, f1, at("f1", 0.35), 0, 1);
    return (
      <Village f={f}>
        {VILL.map((v, i) => <Person key={i} x={150 + i * 260} ground={1180} h={240} look={v} f={f + i * 20} expr={f >= at("f1", 0.6) ? "neutral" : "neutral"} seed={i + 4} />)}
        <Person x={-200 + run * 740} ground={1340} h={380} look={NPC} f={f} expr={f < at("f1", 0.5) ? "shock" : "worried"} pose={f < at("f1", 0.4) ? "open" : "idle"} seed={2} hop={run < 1 ? -Math.abs(Math.sin(f / 4)) * 20 : 0} />
        <Dialog f={f} start={at("f1", 0.56)} text={PHRASE} />
        {f >= at("f1", 0.85) ? VILL.map((_, i) => <div key={i} style={{ position: "absolute", left: 150 + i * 260 - 20, top: 860, fontSize: 60, transform: `scale(${pop(f, at("f1", 0.85) + i * 4)})` }}>💬</div>) : null}
        <Banner f={f} start={at("f1", 0.12)} endF={at("f1", 0.5)} text="¡TENGO QUE CONTARLO!" y={440} size={76} color="#fff" />
      </Village>
    );
  }
  const upd = at("f2", 0.08), done = at("f2", 0.4), wink = at("f2", 0.82);
  const prog = ease(f, upd, done, 0, 1);
  const pass = ease(f, at("f2", 0.5), end("f2") + 30, 1300, -300);
  return (
    <Village f={f} dim={f < done ? 0.55 * (1 - ease(f, done - 10, done, 0, 1)) : 0}>
      <Person x={540} ground={1300} h={380} look={NPC} f={f} expr={f >= wink ? "happy" : "neutral"} pose={f >= wink ? "wave" : "idle"} seed={2} />
      {f >= wink ? <div style={{ position: "absolute", left: 600, top: 930, fontSize: 90, transform: `scale(${pop(f, wink)}) rotate(-10deg)` }}>😉</div> : null}
      {f >= wink ? <div style={{ position: "absolute", left: 470, top: 880, fontSize: 70, opacity: ease(f, wink, wink + 40, 1, 0), transform: `scale(${ease(f, wink, wink + 40, 0.4, 1.8)})` }}>✨</div> : null}
      {f >= at("f2", 0.5) ? <Person x={pass} ground={1340} h={360} look={HERO} f={f} expr={f >= wink + 10 ? "shock" : "neutral"} pose="idle" flip seed={6} hop={Math.abs(Math.sin(f / 5)) * -14} /> : null}
      {f >= upd && f < done + 30 ? (
        <div style={{ position: "absolute", left: 140, right: 140, top: 520, background: "#14103AEE", border: "8px solid #F2E6C8", borderRadius: 24, padding: 34, opacity: ease(f, done + 10, done + 30, 1, 0) }}>
          <div style={{ fontFamily: FONT, fontSize: 48, color: "#fff", textAlign: "center" }}>ACTUALIZACIÓN 1.0.2</div>
          <div style={{ marginTop: 24, height: 44, borderRadius: 22, background: "#2A2250", border: "5px solid #F2E6C8", overflow: "hidden" }}><div style={{ width: `${prog * 100}%`, height: "100%", background: "linear-gradient(90deg,#4EE08A,#B8FF7A)" }} /></div>
          <div style={{ marginTop: 14, fontFamily: "Consolas, monospace", fontSize: 30, color: "#B8FF7A", textAlign: "center" }}>{prog < 1 ? `corrigiendo errores... ${Math.round(prog * 100)}%` : "✔ todo normal"}</div>
        </div>
      ) : null}
      <Banner f={f} start={wink + 6} text={"…PERO AHORA\nLO SABES 😉"} y={400} size={96} color="#FFE27A" />
    </Village>
  );
};

const Cierre: React.FC<S> = ({ f }) => {
  const z = L("z1").from;
  const typed = "Yo diría: ";
  const n = Math.min(typed.length, Math.floor(Math.max(0, f - at("z1", 0.3)) / 4));
  return (
    <Village f={f} dim={0.35}>
      <Person x={540} ground={1300} h={380} look={NPC} f={f} expr="happy" pose="wave" seed={2} />
      <Dialog f={f} start={z + 6} name="TÚ" text={"¿Qué frase dirías tú, todo el día, para siempre?"} />
      {f >= at("z1", 0.3) ? <div style={{ position: "absolute", left: 120, right: 120, top: 640, background: "#fff", border: `6px solid ${INK}`, borderRadius: 20, padding: "20px 28px", fontFamily: FONT, fontSize: 44, color: INK }}>{typed.slice(0, n)}<span style={{ opacity: Math.floor(f / 15) % 2 }}>|</span></div> : null}
      <CommentChip f={f} start={at("z1", 0.62)} text="💬 ¡Bienvenido a mi canal, viajero!" y={800} />
    </Village>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, rutina: Rutina, bug: Bug, final: Final, cierre: Cierre };
const ORDER = ["hook", "rutina", "bug", "final", "cierre"];

export const NpcShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ShortShell
      f={f} S="s06" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={at("h1", 0.15)} mixed cam total={TOTAL_FRAMES} tint="#FFC27A"
      title={<>¿Y si fueras un <span style={{ color: "#FFD23F" }}>NPC</span>?</>}
    />
  );
};

export const NpcComposition = () => <Composition id="ShortNpc" component={NpcShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;
