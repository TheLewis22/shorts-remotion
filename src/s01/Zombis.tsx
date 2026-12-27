// Short 01 (vertical 1080x1920): ¿Y si despertaras dentro de un videojuego de zombis?
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ease, fadeIn, FONT, FPS, Heart, INK, LOOKS, Person, pop } from "../v03/kit";
import type { Expr, Look, Pose } from "../v03/kit";
import { LINES, TOTAL_FRAMES } from "./timeline";

const VW = 1080, VH = 1920, GROUND = 1430;
type S = { f: number };
const L = (id: string) => {
  const l = LINES.find((x) => x.id === id);
  if (!l) throw new Error("línea desconocida " + id);
  return l;
};
const at = (id: string, frac = 0) => L(id).from + Math.round(L(id).dur * frac);
const end = (id: string) => L(id).from + L(id).dur;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const TU = LOOKS.tu;
const BOT: Look[] = [
  { skin: "#E8B48D", hair: "#2A1D17", shirt: "#6E7F99", pants: "#2E3545", style: "spiky" },
  { skin: "#C98C63", hair: "#1E1410", shirt: "#7E9A6E", pants: "#33405F", style: "curly" },
  { skin: "#F2C29B", hair: "#8A5A3A", shirt: "#A0789A", pants: "#3D3428", style: "bob" },
];
const ZLOOKS: Look[] = [
  { skin: "#9CC77E", hair: "#3B4A2E", shirt: "#7A6A8A", pants: "#3A3A4A", style: "short" },
  { skin: "#8DBB8A", hair: "#4A3A2E", shirt: "#8A5A4A", pants: "#2E3A3A", style: "bald" },
  { skin: "#A6C98C", hair: "#2E2A3A", shirt: "#5A6A7A", pants: "#3A2E2E", style: "long" },
  { skin: "#94B884", hair: "#5A4A3A", shirt: "#9A8A5A", pants: "#2E2E3A", style: "curly" },
];

// ---------- mundo ----------
/** Ciudad abandonada de noche, con niebla y parallax según cx (desplazamiento de cámara). */
const City: React.FC<{ f: number; cx?: number; red?: number; children?: React.ReactNode }> = ({ f, cx = 0, red = 0, children }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(180deg,#0B1A24 0%,#1C3A3E 45%,#3E5A4A 70%,#2A2E2A 100%)" }}>
    <div style={{ position: "absolute", left: 700 - cx * 0.05, top: 330, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle,#F3F7D8 0 30%,rgba(220,240,200,0.35) 45%,transparent 70%)" }} />
    {/* edificios lejanos */}
    {Array.from({ length: 9 }).map((_, i) => {
      const w = 160 + rnd(i) * 140, h = 380 + rnd(i + 4) * 420, x = i * 190 - 200 - cx * 0.25;
      return (
        <div key={i} style={{ position: "absolute", left: x, top: GROUND - 230 - h, width: w, height: h + 60, background: "#16282E", clipPath: `polygon(0 ${8 + rnd(i + 2) * 10}%,${30 + rnd(i) * 30}% 0,100% ${rnd(i + 7) * 12}%,100% 100%,0 100%)` }}>
          {Array.from({ length: 10 }).map((__, j) => (
            <div key={j} style={{ position: "absolute", left: 20 + (j % 3) * (w / 3.4), top: 60 + Math.floor(j / 3) * 90, width: 28, height: 38, background: rnd(i * 10 + j) > 0.82 ? `rgba(255,200,120,${0.5 + 0.4 * Math.sin((f + i * 30 + j * 17) / 9) ** 2})` : "#0E1C20" }} />
          ))}
        </div>
      );
    })}
    {/* niebla */}
    {[0, 1, 2].map((k) => (
      <div key={k} style={{ position: "absolute", left: ((k * 500 - f * (0.6 + k * 0.3) - cx * 0.4) % 1600) - 300, top: GROUND - 420 + k * 90, width: 1400, height: 260, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(170,210,190,0.28),transparent 70%)", filter: "blur(10px)" }} />
    ))}
    {/* calle */}
    <div style={{ position: "absolute", left: 0, right: 0, top: GROUND - 60, bottom: 0, background: "linear-gradient(180deg,#3A3E3A,#24262A)" }} />
    {Array.from({ length: 7 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: ((i * 300 - cx) % 2100 + 2100) % 2100 - 300, top: GROUND + 120, width: 160, height: 14, background: "#C9B46A", opacity: 0.5, borderRadius: 4, transform: "skewX(-30deg)" }} />
    ))}
    <Barrel x={140 - cx} f={f} />
    <Barrel x={1500 - cx} f={f} />
    {children}
    {red ? <div style={{ position: "absolute", inset: 0, background: "rgba(200,20,30,1)", mixBlendMode: "multiply", opacity: red }} /> : null}
  </div>
);

/** Barril con fuego (luz cálida que parpadea). */
const Barrel: React.FC<{ x: number; f: number }> = ({ x, f }) => {
  const fl = 0.75 + 0.25 * Math.sin(f / 3) * Math.sin(f / 7.3);
  return (
    <div style={{ position: "absolute", left: x, top: GROUND - 150 }}>
      <div style={{ position: "absolute", left: -220, top: -260, width: 560, height: 560, borderRadius: "50%", background: `radial-gradient(circle,rgba(255,150,60,${0.35 * fl}),transparent 65%)` }} />
      <div style={{ position: "absolute", left: 20, top: -70 - 20 * fl, width: 80, height: 100 + 25 * fl, background: "radial-gradient(ellipse at 50% 80%,#FFF1A8,#FF9A2E 45%,rgba(255,80,30,0) 75%)", borderRadius: "50% 50% 40% 40%" }} />
      <div style={{ width: 120, height: 150, background: "linear-gradient(90deg,#5A3A2E,#8A5A3E 50%,#4A2E24)", border: `5px solid ${INK}`, borderRadius: 14 }}>
        {[30, 90].map((y) => <div key={y} style={{ height: 10, marginTop: y === 30 ? 30 : 50, background: "#3A241C" }} />)}
      </div>
    </div>
  );
};

/** Pistola en la mano derecha de un Person (coordenadas del SVG del personaje). */
const Gun: React.FC<{ fire?: boolean }> = ({ fire }) => (
  <g transform="translate(-6 -10) rotate(-90)">
    <rect x={0} y={-10} width={62} height={20} rx={4} fill="#3A3E48" stroke={INK} strokeWidth={3} />
    <rect x={4} y={6} width={18} height={30} rx={4} fill="#2A2C34" stroke={INK} strokeWidth={3} />
    {fire ? <polygon points="62,-16 100,0 62,16 74,0" fill="#FFE27A" stroke="#FF9A2E" strokeWidth={3} /> : null}
  </g>
);

const Medkit: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <div style={{ position: "absolute", left: x - 60 * s, top: y - 45 * s, width: 120 * s, height: 90 * s, background: "#F4F1EA", border: `${6 * s}px solid ${INK}`, borderRadius: 16 * s, transform: `rotate(${rot}deg)`, boxShadow: "0 10px 0 rgba(0,0,0,0.25)" }}>
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 56 * s, height: 18 * s, background: "#E5383B", transform: "translate(-50%,-50%)" }} />
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 18 * s, height: 56 * s, background: "#E5383B", transform: "translate(-50%,-50%)" }} />
  </div>
);

/** Barra de vida flotante sobre un personaje. */
const MiniBar: React.FC<{ x: number; y: number; v: number; label?: string }> = ({ x, y, v, label }) => {
  const c = v > 0.6 ? "#5BD66A" : v > 0.3 ? "#F2C94C" : "#E5383B";
  return (
    <div style={{ position: "absolute", left: x - 90, top: y, width: 180, textAlign: "center", fontFamily: FONT }}>
      {label ? <div style={{ color: "#fff", fontSize: 30, marginBottom: 6, textShadow: "0 3px 0 #000" }}>{label}</div> : null}
      <div style={{ height: 22, background: "rgba(0,0,0,0.6)", border: "4px solid #fff", borderRadius: 12, overflow: "hidden" }}>
        <div style={{ width: `${v * 100}%`, height: "100%", background: c }} />
      </div>
    </div>
  );
};

const Zombie: React.FC<{ f: number; x: number; h: number; i: number; ground?: number; hop?: number; flip?: boolean }> = ({ f, x, h, i, ground = GROUND, hop = 0, flip }) => (
  <Person x={x} ground={ground} h={h} look={ZLOOKS[i % 4]} f={f + i * 13} expr={(i % 3 === 0 ? "sad" : "neutral") as Expr} pose={"zombie" as Pose} seed={i + 5} lean={Math.sin((f + i * 20) / 14) * 6} hop={hop} flip={flip} />
);

// ---------- HUD ----------
const HUD: React.FC<{ f: number; hp: number; kit: number; show: number; obj?: string }> = ({ f, hp, kit, show, obj }) => {
  const c = hp > 0.6 ? "#5BD66A" : hp > 0.3 ? "#F2C94C" : "#E5383B";
  const low = hp < 0.8 ? 0.5 + 0.5 * Math.sin(f / 4) : 1;
  return (
    <div style={{ position: "absolute", left: 40, top: 360, opacity: show, transform: `translateX(${(1 - show) * -60}px)`, fontFamily: FONT }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ fontSize: 44, color: c, textShadow: "0 3px 0 #000", opacity: low }}>✚</div>
        <div style={{ width: 380, height: 38, background: "rgba(0,0,0,0.55)", border: "5px solid #fff", borderRadius: 10, overflow: "hidden", boxShadow: `0 0 24px ${c}` }}>
          <div style={{ width: `${hp * 100}%`, height: "100%", background: `linear-gradient(180deg,${c},${c}aa)` }} />
        </div>
        <div style={{ fontSize: 40, color: "#fff", textShadow: "0 3px 0 #000" }}>{Math.round(hp * 100)}</div>
      </div>
      <div style={{ marginTop: 14, display: "flex", gap: 16, fontSize: 34, color: "#fff", textShadow: "0 3px 0 #000" }}>
        <span style={{ background: "rgba(0,0,0,0.5)", padding: "4px 16px", borderRadius: 10 }}>🩹 x{kit}</span>
        {obj ? <span style={{ background: "rgba(0,0,0,0.5)", padding: "4px 16px", borderRadius: 10 }}>{obj}</span> : null}
      </div>
    </div>
  );
};

const Banner: React.FC<{ f: number; start: number; endF?: number; text: string; y: number; color?: string; size?: number; rot?: number }> = ({ f, start, endF, text, y, color = "#FFE27A", size = 92, rot = -3 }) => {
  if (f < start || (endF !== undefined && f > endF)) return null;
  const s = pop(f, start, 10) * (endF !== undefined ? ease(f, endF - 8, endF, 1, 0) : 1);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${s}) rotate(${rot}deg)`, fontFamily: FONT, fontSize: size, color, textAlign: "center", lineHeight: 1.05, whiteSpace: "pre-line", WebkitTextStroke: "10px #12101A", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.4)", padding: "0 40px" }}>{text}</div>
    </div>
  );
};

const Bubble: React.FC<{ f: number; start: number; endF?: number; x: number; y: number; text: string; size?: number }> = ({ f, start, endF, x, y, text, size = 46 }) => {
  if (f < start || (endF !== undefined && f > endF)) return null;
  const s = pop(f, start, 11);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${s})`, transformOrigin: "50% 100%", background: "#fff", border: `6px solid ${INK}`, borderRadius: 30, padding: "12px 28px", fontFamily: FONT, fontSize: size, color: INK, whiteSpace: "nowrap" }}>{text}</div>
  );
};

const shake = (f: number, a: number, len: number, amp: number) => (f >= a && f < a + len ? Math.sin(f * 2.7) * amp * (1 - (f - a) / len) : 0);

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => {
  const zIn = fadeIn(f, at("h2", 0.15), 40);
  return (
    <AbsoluteFill>
      <City f={f} cx={ease(f, 0, end("h2"), 0, 160)}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ opacity: zIn * 0.85, filter: "blur(3px) brightness(0.55)" }}>
            <Zombie f={f} x={[170, 520, 900][i]} h={300} i={i} ground={GROUND - 90} />
          </div>
        ))}
        <Person x={540} ground={GROUND + 60} h={560} look={TU} f={f} expr={f < at("h1", 0.5) ? "shock" : f < L("h2").from ? "worried" : "talk"} pose={f < at("h2", 0.6) ? "idle" : "point"} seed={1} />
      </City>
      <Banner f={f} start={at("h2", 0.55)} text={"OBJETIVO:\nLLEGA AL REFUGIO"} y={680} size={74} color="#9BF0A8" rot={2} />
    </AbsoluteFill>
  );
};

const Bots: React.FC<S> = ({ f }) => {
  const b2 = L("b2").from, b3 = L("b3").from;
  const firing = f >= at("b2", 0.1) && f < at("b2", 0.75);
  const fire = firing && Math.floor(f / 5) % 2 === 0;
  const hit = f >= at("b2", 0.62);
  const phase3 = f >= b3;
  return (
    <AbsoluteFill style={{ transform: `translateX(${firing ? Math.sin(f * 3) * 6 : 0}px)` }}>
      <City f={f} cx={300 + ease(f, L("b1").from, end("b3"), 0, 120)} red={firing && hit ? 0.25 * (1 + Math.sin(f)) : 0}>
        {/* pared para el bot 3 */}
        <div style={{ position: "absolute", left: 830, top: GROUND - 640, width: 300, height: 720, background: "linear-gradient(90deg,#4A4E52,#5E6266)", border: `6px solid ${INK}`, boxShadow: "inset 20px 0 40px rgba(0,0,0,0.3)" }}>
          {Array.from({ length: 12 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i % 2) * 70 + (Math.floor(i / 2) % 2) * 35, top: Math.floor(i / 2) * 110 + 20, width: 120, height: 60, border: "3px solid rgba(0,0,0,0.2)" }} />)}
        </div>
        {(() => {
          const enterT = (k: number) => ease(f, L("b1").from + 20 + k * 18, L("b1").from + 50 + k * 18, 1, 0);
          return (
            <>
              <div style={{ transform: `translateX(${enterT(0) * -500}px)` }}>
                <Person x={190} ground={GROUND + 40} h={430} look={BOT[0]} f={f} expr={fire ? "happy" : "neutral"} pose={firing ? "point" : "idle"} seed={2}>
                  <Gun fire={fire} />
                </Person>
              </div>
              <div style={{ transform: `translateX(${enterT(1) * -500}px)` }}>
                <Person x={430} ground={GROUND + 20} h={410} look={BOT[1]} f={f} expr="neutral" pose={phase3 && f < at("b3", 0.5) ? "hold" : "idle"} seed={3}>
                  {phase3 && f < at("b3", 0.5) ? <g transform="translate(-20 -20)"><rect width={40} height={30} rx={6} fill="#F4F1EA" stroke={INK} strokeWidth={3} /><rect x={15} y={4} width={10} height={22} fill="#E5383B" /><rect x={9} y={10} width={22} height={10} fill="#E5383B" /></g> : null}
                </Person>
              </div>
              <div style={{ transform: `translateX(${enterT(2) * 500}px)` }}>
                <Person x={780} ground={GROUND + 30} h={420} look={BOT[2]} f={f} expr="neutral" flip seed={4} />
              </div>
            </>
          );
        })()}
        {/* tú, al fondo a la derecha cuando te disparan */}
        {f >= b2 ? (
          <div style={{ transform: `translateX(${hit ? Math.sin(f * 2) * 8 : 0}px)` }}>
            <Person x={620} ground={GROUND - 40} h={330} look={TU} f={f} expr={hit ? "shock" : "worried"} pose={hit ? "cry" : "idle"} seed={1} />
          </div>
        ) : null}
        {["BOT 1", "BOT 2", "BOT 3"].map((t, k) => (
          <div key={t} style={{ position: "absolute", left: [190, 430, 780][k] - 70, top: [GROUND + 40 - 470, GROUND + 20 - 450, GROUND + 30 - 460][k], width: 140, textAlign: "center", fontFamily: FONT, fontSize: 32, color: "#fff", background: "rgba(40,60,110,0.85)", borderRadius: 12, padding: "4px 0", transform: `scale(${pop(f, L("b1").from + 50 + k * 18)})` }}>{t}</div>
        ))}
        {phase3 ? <MiniBar x={430} y={GROUND - 520} v={1} label="100/100" /> : null}
        {phase3 && f < at("b3", 0.55) ? Array.from({ length: 6 }).map((_, i) => {
          const t = ((f - b3) * 1.5 + i * 25) % 90;
          return <div key={i} style={{ position: "absolute", left: 380 + i * 18, top: GROUND - 300 - t * 2, color: "#5BD66A", fontSize: 40, opacity: 1 - t / 90, fontFamily: FONT }}>✚</div>;
        }) : null}
      </City>
      {hit && f < at("b2", 1) + 20 ? <Banner f={f} start={at("b2", 0.62)} text="-28" y={760} size={140} color="#FF5A5A" rot={6} /> : null}
      <Bubble f={f} start={at("b3", 0.6)} x={850} y={GROUND - 470} text="..." size={60} />
      <Banner f={f} start={at("b1", 0.6)} endF={L("b2").from} text={"TUS COMPAÑEROS:\n3 BOTS"} y={700} size={78} color="#8FD3FF" />
    </AbsoluteFill>
  );
};

const Horda: React.FC<S> = ({ f }) => {
  const a = L("o1").from, g = at("o1", 0.32), b = end("o1") + 20;
  const p = ease(f, g, b, 0, 1);
  const sh = shake(f, g, 200, 12);
  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px,${sh * 0.6}px)` }}>
      <City f={f} cx={500} red={f > g ? 0.18 + 0.12 * Math.sin(f / 5) : 0}>
        {/* horda acercándose desde el horizonte: filas que crecen */}
        {Array.from({ length: 5 }).map((_, row) => {
          const depth = Math.min(1, p * 1.3 - row * 0.12);
          if (depth <= 0) return null;
          const hh = 120 + depth * 260 - row * 10;
          const gy = GROUND - 220 + depth * 200 + row * 6;
          return (
            <div key={row} style={{ filter: `brightness(${0.45 + depth * 0.4}) blur(${(1 - depth) * 3}px)` }}>
              {Array.from({ length: 9 }).map((_, i) => (
                <Zombie key={i} f={f} x={(i * 140 + row * 70 + Math.sin(f / 8 + i) * 10) % 1240 - 80} h={hh} i={i + row * 9} ground={gy} hop={Math.abs(Math.sin((f + i * 9 + row * 5) / 6)) * 10} />
              ))}
            </div>
          );
        })}
        <Person x={540} ground={GROUND + 330} h={620} look={TU} f={f} expr="shock" pose="cry" seed={1} />
      </City>
      <Banner f={f} start={a + 4} endF={g - 4} text="¡AAAAH!" y={800} size={120} color="#fff" />
      {f >= g ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, height: 130, background: "repeating-linear-gradient(-45deg,#FFD23F 0 40px,#12101A 40px 80px)", opacity: 0.9, transform: `scaleY(${pop(f, g)})` }}>
          <div style={{ position: "absolute", inset: "14px 0", background: "#E5383B", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 76, color: "#fff", letterSpacing: 6 }}>⚠ ¡HORDA! ⚠</div>
        </div>
      ) : null}
      <Banner f={f} start={at("o1", 0.7)} text="x100" y={820} size={150} color="#FF5A5A" rot={4} />
    </AbsoluteFill>
  );
};

const Techo: React.FC<S> = ({ f }) => {
  const a = L("o2").from, roof = L("o3").from;
  const climb = ease(f, at("o2", 0.35), end("o2"), 0, 1);
  const onRoof = f >= roof;
  if (!onRoof) {
    const y = GROUND - climb * 560;
    return (
      <AbsoluteFill>
        <City f={f} cx={700}>
          <div style={{ position: "absolute", left: 420, top: GROUND - 760, width: 700, height: 820, background: "linear-gradient(90deg,#3E4A50,#56646A)", border: `6px solid ${INK}` }}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: 120 + (i % 2) * 260, top: 120 + Math.floor(i / 2) * 260, width: 140, height: 160, background: "#1C2A30", border: `5px solid ${INK}` }} />)}
          </div>
          {/* escalera */}
          <div style={{ position: "absolute", left: 360, top: GROUND - 780, width: 130, height: 840 }}>
            {[0, 1].map((k) => <div key={k} style={{ position: "absolute", left: k * 110, top: 0, width: 16, height: "100%", background: "#C9A26A", border: `3px solid ${INK}` }} />)}
            {Array.from({ length: 11 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 8, top: 30 + i * 75, width: 114, height: 12, background: "#C9A26A", border: `3px solid ${INK}` }} />)}
          </div>
          <Person x={425} ground={y + 40} h={360} look={TU} f={f} expr="worried" pose={climb > 0 && climb < 1 ? (Math.floor(f / 10) % 2 ? "sign" : "open") : "idle"} seed={1} />
          {[0, 1].map((i) => <Zombie key={i} f={f} x={150 + i * 120 + ease(f, a, at("o2", 0.6), -300, 0)} h={340} i={i} ground={GROUND + 40} />)}
        </City>
        <Banner f={f} start={at("o2", 0.15)} text={"TRUCO:\nNO SUBEN ESCALERAS 🪜"} y={620} size={72} color="#9BF0A8" />
      </AbsoluteFill>
    );
  }
  // en el techo: la horda salta abajo como en un concierto
  const lights = ["#FF4FD8", "#4FD8FF", "#FFE24F"];
  return (
    <AbsoluteFill>
      <City f={f} cx={900}>
        {lights.map((c, k) => (
          <div key={k} style={{ position: "absolute", left: 540, top: 560, width: 0, height: 0, transform: `rotate(${Math.sin((f + k * 40) / 25) * 35 + (k - 1) * 30}deg)`, transformOrigin: "0 0" }}>
            <div style={{ position: "absolute", left: -110, top: 0, width: 220, height: 1100, background: `linear-gradient(180deg,${c}66,transparent)`, clipPath: "polygon(45% 0,55% 0,100% 100%,0 100%)", mixBlendMode: "screen" }} />
          </div>
        ))}
        {Array.from({ length: 3 }).map((_, row) =>
          Array.from({ length: 7 }).map((_, i) => (
            <Zombie key={`${row}-${i}`} f={f} x={i * 170 + row * 60 - 40} h={300 + row * 30} i={i + row * 7} ground={GROUND + 140 + row * 110} hop={Math.max(0, Math.sin((f + i * 11 + row * 17) / 7)) * 60} />
          )),
        )}
        {/* borde del techo */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 920, height: 70, background: "linear-gradient(180deg,#6A7276,#3E4448)", border: `6px solid ${INK}` }} />
        <Person x={540} ground={925} h={430} look={TU} f={f} expr="happy" pose={Math.floor(f / 20) % 2 ? "wave" : "idle"} seed={1} />
        {[0, 1, 2].map((k) => {
          const t = ((f - roof) * 1.2 + k * 40) % 120;
          return <div key={k} style={{ position: "absolute", left: 300 + k * 230, top: 880 - t * 3, fontSize: 70, opacity: 1 - t / 120 }}>{["🎵", "🎶", "🎵"][k]}</div>;
        })}
      </City>
      <Banner f={f} start={at("o3", 0.5)} text="SOLD OUT 🎤" y={1130} size={84} color="#FF9AE8" rot={4} />
    </AbsoluteFill>
  );
};

const Botiquin: React.FC<S> = ({ f }) => {
  const give = at("k2", 0.12), land = give + 40, follow = at("k2", 0.55);
  const t = ease(f, give, land, 0, 1);
  const healed = f >= land;
  const hp = healed ? ease(f, land, land + 30, 0.12, 1) : 0.12;
  const walk = ease(f, follow, end("k2") + 20, 0, 1);
  return (
    <AbsoluteFill>
      <City f={f} cx={1200 + walk * 200}>
        <Person x={300} ground={GROUND + 40} h={500} look={TU} f={f} expr={healed ? "happy" : "worried"} pose={f >= give - 20 && f < give + 10 ? "point" : "idle"} seed={1}>
          {f < give ? <g transform="translate(-20 -20)"><rect width={44} height={32} rx={6} fill="#F4F1EA" stroke={INK} strokeWidth={3} /><rect x={17} y={4} width={10} height={24} fill="#E5383B" /><rect x={10} y={11} width={24} height={10} fill="#E5383B" /></g> : null}
        </Person>
        <div style={{ transform: `translateX(${-walk * 260}px)` }}>
          <Person x={790} ground={GROUND + 30} h={470} look={BOT[2]} f={f} expr={healed ? "love" : "sad"} flip={!healed} seed={4} hop={healed && walk > 0 ? Math.abs(Math.sin(f / 6)) * 14 : 0} />
          <MiniBar x={790} y={GROUND - 530} v={hp} label="BOT 3" />
          {healed ? <Heart x={790} y={GROUND - 600 - ease(f, land, land + 40, 0, 40)} s={pop(f, land + 10)} /> : null}
        </div>
        {f >= give && f < land ? <Medkit x={300 + t * 490} y={GROUND - 300 - Math.sin(t * Math.PI) * 300} rot={t * 360} /> : null}
        {healed && f < land + 60 ? Array.from({ length: 10 }).map((_, i) => {
          const u = (f - land) / 60;
          return <div key={i} style={{ position: "absolute", left: 790 + Math.cos(i) * 160 * u - 20, top: GROUND - 260 + Math.sin(i * 2) * 160 * u - 20, color: "#5BD66A", fontSize: 44, opacity: 1 - u, fontFamily: FONT }}>✚</div>;
        }) : null}
      </City>
      <Banner f={f} start={at("k1", 0.1)} endF={give - 30} text="ÚLTIMO BOTIQUÍN" y={720} size={84} color="#fff" />
      <Banner f={f} start={follow + 10} text={"BOT 3 SE UNIÓ\nA TU EQUIPO 🤝"} y={700} size={70} color="#9BF0A8" />
    </AbsoluteFill>
  );
};

const Refugio: React.FC<S> = ({ f }) => {
  const run = L("r1").from, slam = at("r2", 0.3), msg = at("r3", 0.35);
  const doorOpen = f < slam ? 1 : ease(f, slam, slam + 8, 1, 0);
  const sh = shake(f, slam, 40, 22);
  if (f < slam + 8) {
    const p = ease(f, run, slam, 0, 1);
    return (
      <AbsoluteFill style={{ transform: `translate(${sh}px,${sh}px)` }}>
        <City f={f} cx={1500 + p * 500}>
          {/* refugio */}
          <div style={{ position: "absolute", left: 640, top: GROUND - 700, width: 520, height: 760, background: "linear-gradient(90deg,#4A5A52,#62706A)", border: `6px solid ${INK}` }}>
            <div style={{ position: "absolute", left: 60, top: -10, width: 300, height: 70, background: "#1E8A4A", border: `5px solid ${INK}`, borderRadius: 10, fontFamily: FONT, fontSize: 44, color: "#E8FFE8", textAlign: "center", lineHeight: "60px", boxShadow: `0 0 ${30 + 10 * Math.sin(f / 5)}px #4FFF9A` }}>REFUGIO</div>
            <div style={{ position: "absolute", left: 70, top: 160, width: 300, height: 600, background: "radial-gradient(ellipse,#FFF6C8,#FFC86A 60%)", border: `6px solid ${INK}` }} />
            <div style={{ position: "absolute", left: 70, top: 160, width: 300, height: 600, background: "linear-gradient(90deg,#7A5A3A,#9A7248)", border: `6px solid ${INK}`, transformOrigin: "0 50%", transform: `perspective(900px) rotateY(${-doorOpen * 80}deg)` }} />
          </div>
          {Array.from({ length: 8 }).map((_, i) => (
            <Zombie key={i} f={f} x={-260 + i * 90 + p * 380} h={380} i={i} ground={GROUND + 60 + (i % 2) * 30} hop={Math.abs(Math.sin((f + i * 7) / 5)) * 14} />
          ))}
          {p < 0.95 ? (
            <>
              <Person x={480 + p * 300} ground={GROUND + 40} h={430} look={BOT[2]} f={f} expr="shock" pose="open" seed={4} hop={Math.abs(Math.sin(f / 5)) * 20} />
              <Person x={600 + p * 260} ground={GROUND + 60} h={470} look={TU} f={f} expr="shock" pose="cry" seed={1} hop={Math.abs(Math.sin(f / 5 + 1)) * 20} />
            </>
          ) : null}
        </City>
        <Banner f={f} start={run + 6} text="¡CORRE!" y={540} size={130} color="#FFE27A" />
      </AbsoluteFill>
    );
  }
  // dentro del refugio
  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px,${sh}px)`, background: "radial-gradient(ellipse at 50% 55%,#5A4A3A,#1A1410 75%)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: GROUND - 40, bottom: 0, background: "linear-gradient(180deg,#3A2E24,#241C16)" }} />
      <div style={{ position: "absolute", left: 310, top: 420, width: 460, height: 260, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(255,220,150,0.45),transparent 70%)" }} />
      <Person x={380} ground={GROUND + 40} h={500} look={TU} f={f} expr={f < msg ? "happy" : "shock"} pose={f < msg ? "open" : "cry"} seed={1} />
      <Person x={720} ground={GROUND + 30} h={470} look={BOT[2]} f={f} expr={f < msg ? "love" : "shock"} flip seed={4} />
      <Banner f={f} start={at("r2", 0.6)} endF={msg - 6} text={"✔ LO LOGRASTE"} y={720} size={96} color="#9BF0A8" />
      {f >= msg ? (
        <div style={{ position: "absolute", left: 90, right: 90, top: 560, padding: "40px 20px", background: "rgba(10,12,24,0.92)", border: "8px solid #FFE27A", borderRadius: 24, textAlign: "center", fontFamily: FONT, transform: `scale(${pop(f, msg)})`, boxShadow: "0 0 60px rgba(255,226,122,0.6)" }}>
          <div style={{ fontSize: 60, color: "#fff" }}>NIVEL</div>
          <div style={{ fontSize: 170, color: "#FFE27A", lineHeight: 1 }}>1 / 47</div>
          <div style={{ fontSize: 42, color: "#9BB0FF", marginTop: 14, opacity: fadeIn(f, at("r3", 0.85)) }}>Cargando nivel 2...</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Cierre: React.FC<S> = ({ f }) => {
  const a = L("z1").from;
  const close = ease(f, end("z1") + 30, TOTAL_FRAMES - 6, 0, 1); // párpados se cierran: enlaza con el inicio
  return (
    <AbsoluteFill>
      <City f={f} cx={200}>
        <Person x={540} ground={GROUND + 60} h={560} look={TU} f={f} expr="talk" pose="point" seed={1} />
      </City>
      <Banner f={f} start={a + 4} text={"¿CUÁNTO\nDURARÍAS TÚ?"} y={640} size={110} color="#FFE27A" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", transform: `scale(${pop(f, at("z1", 0.55))})` }}>
        <div style={{ background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, padding: "18px 40px", fontFamily: FONT, fontSize: 52, color: INK }}>💬 Nivel ___ y morí</div>
      </div>
      <Lids t={close} />
    </AbsoluteFill>
  );
};

/** Párpados: t=1 cerrados, t=0 abiertos. */
const Lids: React.FC<{ t: number }> = ({ t }) =>
  t <= 0 ? null : (
    <>
      <div style={{ position: "absolute", left: -100, right: -100, top: 0, height: (VH / 2) * t + 40 * t, background: "#05040A", borderRadius: "0 0 50% 50%" }} />
      <div style={{ position: "absolute", left: -100, right: -100, bottom: 0, height: (VH / 2) * t + 40 * t, background: "#05040A", borderRadius: "50% 50% 0 0" }} />
    </>
  );

// ---------- montaje ----------
const SCENES: Record<string, React.FC<S>> = { hook: Hook, bots: Bots, horda: Horda, techo: Techo, botiquin: Botiquin, refugio: Refugio, cierre: Cierre };
const ORDER = ["hook", "bots", "horda", "techo", "botiquin", "refugio", "cierre"];
const START: Record<string, number> = {};
ORDER.forEach((s, i) => (START[s] = i === 0 ? 0 : LINES.find((l) => l.scene === s)!.from - 14));

const SFX: [number, string, number][] = [
  [at("h1", 0.55), "s01/sfx/heal.wav", 0.4],
  [at("h2", 0.2), "s01/sfx/groan.wav", 0.5],
  [at("h2", 0.55), "plop.wav", 0.4],
  ...Array.from({ length: 7 }, (_, k) => [at("b2", 0.1) + k * 10, "s01/sfx/shot.wav", 0.35] as [number, string, number]),
  [at("b2", 0.62), "bonk.wav", 0.5],
  [at("b3", 0.1), "s01/sfx/heal.wav", 0.35],
  [at("b3", 0.6), "plop.wav", 0.35],
  [L("o1").from, "s01/sfx/groan.wav", 0.6],
  [at("o1", 0.32), "s01/sfx/alarm.wav", 0.35],
  [at("o1", 0.32), "s01/sfx/horde.wav", 0.7],
  [at("o1", 0.75), "s01/sfx/horde.wav", 0.5],
  [at("o2", 0.15), "plop.wav", 0.4],
  [L("o3").from, "s01/sfx/horde.wav", 0.35],
  [at("k2", 0.12), "whoosh.wav", 0.4],
  [at("k2", 0.12) + 40, "s01/sfx/heal.wav", 0.5],
  [L("r1").from, "s01/sfx/horde.wav", 0.6],
  [at("r2", 0.3), "s01/sfx/slam.wav", 0.9],
  [at("r3", 0.35), "s01/sfx/levelup.wav", 0.5],
  [L("z1").from, "plop.wav", 0.4],
];

/** Subtítulos dinámicos: bloques de 3-4 palabras, la palabra actual en amarillo. */
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const l = LINES.find((x) => f >= x.from && f < x.from + x.dur + 10);
  if (!l) return null;
  const words = l.text.split(" ");
  const weights = words.map((w) => w.length + 2);
  const tot = weights.reduce((a, b) => a + b, 0);
  const rel = Math.min(0.999, (f - l.from) / l.dur);
  let acc = 0, cur = 0;
  for (let i = 0; i < words.length; i++) {
    acc += weights[i] / tot;
    if (rel < acc) { cur = i; break; }
    cur = i;
  }
  const g0 = Math.floor(cur / 4) * 4;
  const group = words.slice(g0, g0 + 4);
  const gStart = l.from + Math.round((weights.slice(0, g0).reduce((a, b) => a + b, 0) / tot) * l.dur);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1520, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 18px", transform: `scale(${0.85 + 0.15 * pop(f, gStart, 14)})` }}>
      {group.map((w, i) => (
        <span key={g0 + i} style={{ fontFamily: FONT, fontSize: 76, lineHeight: 1.15, color: g0 + i === cur ? "#FFE27A" : "#fff", WebkitTextStroke: "12px #0A0812", paintOrder: "stroke fill", textTransform: "uppercase" }}>{w}</span>
      ))}
    </div>
  );
};

export const ZombisShort: React.FC = () => {
  const f = useCurrentFrame();
  let scene = ORDER[0];
  for (const s of ORDER) if (f >= START[s]) scene = s;
  const Scene = SCENES[scene];
  const t = scene === "hook" ? 1 : fadeIn(f, START[scene], 10);
  // HUD: vida y botiquines a lo largo de la partida
  const hp = f < at("b2", 0.62) ? 1 : 0.72;
  const kit = f < at("k2", 0.12) ? 1 : 0;
  const hudOn = scene === "cierre" || (scene === "refugio" && f > at("r3", 0.35)) ? 0 : fadeIn(f, at("h1", 0.5), 16);
  const opened = ease(f, 6, 70, 0, 1); // abres los ojos
  const titleBig = ease(f, at("h1", 0.95), at("h1", 0.95) + 24, 1, 0);
  return (
    <AbsoluteFill style={{ background: "#05040A", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: t, transform: `scale(${1.03 - 0.03 * t})`, filter: f < 80 ? `blur(${(1 - opened) * 14}px)` : undefined }}>
        <Scene f={f} />
      </AbsoluteFill>
      <HUD f={f} hp={hp} kit={kit} show={hudOn} obj={f >= at("h2", 0.55) ? "📍 REFUGIO" : undefined} />
      {f < 90 ? <Lids t={1 - opened} /> : null}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(5,4,10,0.6) 100%)" }} />
      {/* título del gancho: grande al inicio, luego cabecera */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 200 + titleBig * 420, textAlign: "center", fontFamily: FONT, fontSize: 52 + titleBig * 40, lineHeight: 1.1, color: "#fff", WebkitTextStroke: `${8 + titleBig * 4}px #0A0812`, paintOrder: "stroke fill" }}>
        ¿Y si despertaras dentro de un <span style={{ color: "#9BF0A8" }}>juego de zombis</span>?
      </div>
      <Captions f={f} />
      <Audio src={staticFile("audio/s01/sfx/music.wav")} volume={(fr) => (fr > at("r2", 0.3) && fr < at("r3", 0.3) ? 0.04 : 0.16)} />
      {LINES.map((l) => (
        <Sequence key={l.id} from={l.from} durationInFrames={l.dur + 12} layout="none">
          <Audio src={staticFile(`audio/s01/${l.id}.wav`)} />
        </Sequence>
      ))}
      {SFX.map(([fr, file, v], i) => (
        <Sequence key={i} from={fr} durationInFrames={200} layout="none">
          <Audio src={staticFile(`audio/${file}`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const ZombisComposition = () => (
  <Composition id="ShortZombis" component={ZombisShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />
);
