// Video 03: ¿Qué pasaría si pagaras con abrazos? 1 café = 1 abrazo
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  Cam, Chip, Cloud, Coffee, ease, Expr, fadeIn, FLOOR, FONT, FPS, Ground, H, Heart, HugCoin, INK, LOOKS, Look, Person, pop,
  PriceTag, Skyline, SkyBG, Sparkles, Speech, Sun, Title, Vignette, W,
} from "./kit";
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

const Indoor: React.FC<{ wall?: string; children?: React.ReactNode }> = ({ wall = "#FFE9D2", children }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${wall}, #FFD9B8)`, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, background: "rgba(0,0,0,0.05)" }} />
    {Array.from({ length: 12 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: i * 170, top: 0, width: 6, height: FLOOR, background: "rgba(150,90,60,0.06)" }} />
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR, bottom: 0, background: "linear-gradient(180deg,#C98B5A,#A86C42)" }} />
    {children}
  </div>
);

const Counter: React.FC<{ x: number; w: number; front?: boolean }> = ({ x, w, front }) =>
  front ? (
    <>
      <div style={{ position: "absolute", left: x - 20, top: FLOOR - 270, width: w + 40, height: 34, background: "#B07750", border: `6px solid ${INK}`, borderRadius: 14 }} />
      <div style={{ position: "absolute", left: x, top: FLOOR - 236, width: w, height: 236, background: "linear-gradient(180deg,#8B5A3C,#6E4229)", border: `6px solid ${INK}`, borderTop: "none" }} />
    </>
  ) : null;

const Bill: React.FC<{ x: number; y: number; rot: number; o?: number; s?: number }> = ({ x, y, rot, o = 1, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 190 * s, height: 96 * s, transform: `rotate(${rot}deg)`, opacity: o, background: "linear-gradient(135deg,#8FD694,#4FAF62)", border: `5px solid ${INK}`, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ width: 56 * s, height: 56 * s, borderRadius: "50%", border: "5px solid #2F7A3F", fontFamily: FONT, fontSize: 34 * s, color: "#2F7A3F", display: "flex", alignItems: "center", justifyContent: "center" }}>$</div>
  </div>
);

const Coin: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 80 * s, height: 80 * s, borderRadius: "50%", opacity: o, background: "radial-gradient(circle at 35% 35%,#E8E8F0,#9A9AAE)", border: `5px solid ${INK}` }} />
);

const Pizza: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={160 * s} height={160 * s} viewBox="0 0 160 160">
    <path d="M80 150 L14 30 Q80 0 146 30Z" fill="#FFCF5C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M14 30 Q80 0 146 30 L138 44 Q80 18 22 44Z" fill="#D9893B" stroke={INK} strokeWidth={4} />
    {[[60, 60], [96, 64], [78, 96], [70, 124]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill="#E0483E" stroke={INK} strokeWidth={3} />)}
  </svg>
);

const CarIcon: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = "#4C8DFF" }) => (
  <svg width={240 * s} height={120 * s} viewBox="0 0 240 120">
    <path d="M14 86 L14 62 Q16 50 30 48 L66 44 L92 14 Q98 8 110 8 L160 8 Q172 8 180 18 L200 44 L222 50 Q232 54 232 66 L232 86Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M100 20 L132 20 L132 44 L80 44Z M140 20 L166 20 L184 44 L140 44Z" fill="#CFEFFF" stroke={INK} strokeWidth={4} />
    <circle cx={62} cy={90} r={22} fill={INK} /><circle cx={62} cy={90} r={9} fill="#BBB" />
    <circle cx={184} cy={90} r={22} fill={INK} /><circle cx={184} cy={90} r={9} fill="#BBB" />
  </svg>
);

const Card: React.FC<{ f: number; start: number; x: number; y: number; children: React.ReactNode; label: string }> = ({ f, start, x, y, children, label }) => {
  if (f < start) return null;
  const s = pop(f, start, 11);
  const drop = (1 - s) * -200;
  return (
    <div style={{ position: "absolute", left: x, top: y + drop, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * 10}deg)`, opacity: Math.min(1, s * 1.5), width: 400, height: 440, background: "#FFFBF2", border: `6px solid ${INK}`, borderRadius: 34, boxShadow: "0 16px 0 rgba(43,34,56,0.2)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
      <div style={{ height: 200, display: "flex", alignItems: "center" }}>{children}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT, fontSize: 72, color: INK }}>
        {label}
        <svg width={70} height={70} viewBox="0 0 100 100"><circle cx={50} cy={50} r={46} fill="#FFC93C" stroke={INK} strokeWidth={6} /><path d="M50 72 C28 58 24 44 32 37 C39 31 47 35 50 42 C53 35 61 31 68 37 C76 44 72 58 50 72Z" fill="#FF5C8A" stroke={INK} strokeWidth={4} /></svg>
      </div>
    </div>
  );
};

const QMark: React.FC<{ f: number; start: number; x: number; y: number; s?: number }> = ({ f, start, x, y, s = 1 }) =>
  f < start ? null : (
    <div style={{ position: "absolute", left: x, top: y + bob(f, x), transform: `translate(-50%,-50%) scale(${pop(f, start) * s})`, width: 90, height: 90, borderRadius: 45, background: "#fff", border: `5px solid ${INK}`, fontFamily: FONT, fontSize: 64, color: INK, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 0 rgba(43,34,56,0.2)" }}>?</div>
  );

const HandSign: React.FC<{ x: number; ground?: number; h: number; text: string; s?: number; rot?: number }> = ({ x, ground = FLOOR, h, text, s = 1, rot = -3 }) => (
  <>
  {[-1, 1].map((k) => (
    <div key={k} style={{ position: "absolute", left: x + k * h * 0.165 - 6, top: ground - h * 1.04, width: 12, height: h * 0.34, background: "#9C6B3E", border: `3px solid ${INK}`, borderRadius: 6 }} />
  ))}
  <div style={{ position: "absolute", left: x, top: ground - h * 1.0, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s})`, transformOrigin: "50% 100%" }}>
    <div style={{ background: "#F2D2A2", border: `6px solid ${INK}`, borderRadius: 10, padding: "14px 30px", fontFamily: '"Comic Sans MS", "Segoe Print", cursive', fontWeight: 700, fontSize: 56, color: "#C0392B", whiteSpace: "pre", textAlign: "center", lineHeight: 1, boxShadow: "0 10px 0 rgba(43,34,56,0.2)" }}>{text}</div>
  </div>
  </>
);

// Pareja abrazándose (A mira a la derecha, B a la izquierda)
const HugPair: React.FC<{ f: number; x: number; h: number; a: Look; b: Look; ea?: Expr; eb?: Expr; seed?: number; ground?: number }> = ({ f, x, h, a, b, ea = "happy", eb = "happy", seed = 0, ground }) => (
  <>
    <Person x={x - h * 0.16} ground={ground} h={h} look={a} f={f} expr={ea} pose="hugR" seed={seed} lean={4} />
    <Person x={x + h * 0.16} ground={ground} h={h * 0.98} look={b} f={f} expr={eb} pose="hugL" seed={seed + 1} lean={-4} />
  </>
);

// ======================= GANCHO =======================
const Hook: React.FC<S> = ({ f }) => {
  if (seg(f, "", "h3")) {
    const stop = at("h1", 0.12);
    const walk = ease(f, 0, stop, 0, 1);
    const frozen = f >= stop;
    const tag = at("h2", 0.2);
    return (
      <Cam f={f} a={0} b={end("h2")} z0={1} z1={1.12} oy={600}>
        <Day f={f}>
          <Person x={560 + walk * 180} h={520} look={LOOKS.tu} f={frozen ? stop : f} expr={frozen ? "shock" : "happy"} pose="open" seed={1} />
          <Person x={1360 - walk * 180} h={500} look={LOOKS.amigo} f={frozen ? stop : f} expr={frozen ? "shock" : "happy"} pose="open" seed={4} flip />
          {f >= tag ? (
            <>
              <PriceTag f={f} start={tag} x={960} y={250} text="= 1 CAFÉ" size={70} />
              <div style={{ position: "absolute", left: 960, top: 520, transform: `translate(-50%,0) scale(${pop(f, tag + 10)})` }}>
                <Coffee x={0} y={0} s={1.2} f={f} />
              </div>
            </>
          ) : null}
          <Sparkles f={f} />
        </Day>
        {frozen && f < tag ? <Title f={f} start={stop} text="¡ALTO!" y={260} size={170} color="#FF5C5C" rot={-6} /> : null}
      </Cam>
    );
  }
  const hearts = 7;
  const empty = at("h3", 0.45);
  const q = at("h3", 0.7);
  return (
    <Indoor wall="#FFE3EC">
      <div style={{ position: "absolute", left: 760, top: 520, width: 400, height: 300, background: "linear-gradient(180deg,#D9A066,#B07A45)", border: `7px solid ${INK}`, borderRadius: 18 }} />
      <div style={{ position: "absolute", left: 960, top: 600, transform: "translate(-50%,0)", fontFamily: FONT, fontSize: 46, color: "#fff", WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>ABRAZOS GRATIS</div>
      {Array.from({ length: hearts }).map((_, i) => {
        const t0 = empty + i * 5;
        const y = f < t0 ? 470 + bob(f, i, 10) : 470 - (f - t0) * 9;
        const o = f < t0 ? 1 : Math.max(0, 1 - (f - t0) / 40);
        return (
          <div key={i} style={{ opacity: o * fadeIn(f, L("h3").from + i * 4, 12) }}>
            <Heart x={800 + i * 53} y={y} s={0.9} />
          </div>
        );
      })}
      {f >= q ? <Title f={f} start={q} text="?" x={960} y={300} size={300} color="#FFC93C" rot={0} /> : null}
      <Sparkles f={f} color="#FFB3C9" />
    </Indoor>
  );
};

// ======================= LA REGLA =======================
const Rule: React.FC<S> = ({ f }) => {
  if (seg(f, "", "r2")) {
    const poof = at("r1", 0.35);
    const items = ["BILLETES", "MONEDAS", "TARJETAS", "CUENTAS DEL BANCO"];
    return (
      <Night f={f}>
        <div style={{ position: "absolute", left: 960, top: 150, transform: "translate(-50%,-50%)", background: "#16122E", border: `6px solid #000`, borderRadius: 20, padding: "6px 34px", fontFamily: '"Consolas",monospace', fontWeight: 700, fontSize: 96, color: "#FF5C7A", boxShadow: "0 0 40px rgba(255,92,122,0.4)" }}>00:00</div>
        {Array.from({ length: 10 }).map((_, i) => {
          const x = 200 + ((i * 173) % 1500), y = 330 + ((i * 97) % 380);
          const k = Math.max(0, (f - poof - i * 2) / 30);
          const o = 1 - Math.min(1, k);
          return i % 2 ? <Bill key={i} x={x} y={y - k * 80 + bob(f, i, 8)} rot={(i * 37) % 40 - 20} o={o} s={1 - k * 0.3} /> : <Coin key={i} x={x} y={y - k * 80 + bob(f, i, 8)} o={o} s={1 - k * 0.3} />;
        })}
        {f >= poof ? <Sparkles f={f} n={60} color="#FFE9A8" seed={9} /> : null}
        {items.map((t, i) => {
          const st = at("r1", 0.45 + i * 0.1);
          return f < st ? null : (
            <div key={t} style={{ position: "absolute", left: 960, top: 420 + i * 92, transform: `translate(-50%,0) scale(${pop(f, st)})`, fontFamily: FONT, fontSize: 64, color: "#fff", whiteSpace: "nowrap" }}>
              {t}
              <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 10, background: "#FF5C7A", borderRadius: 5, transformOrigin: "0 50%", transform: `scaleX(${ease(f, st + 8, st + 20, 0, 1)})` }} />
            </div>
          );
        })}
      </Night>
    );
  }
  const items = ["DÍA 1", "SEMANA 1", "MES 1", "MES 3", "AÑO 1"];
  const lineW = ease(f, at("r2", 0.35), at("r2", 0.85), 0, 1520);
  return (
    <Day f={f} warm>
      <Title f={f} start={at("r2", 0.02)} text="1 CAFÉ = 1 ABRAZO" y={200} size={110} />
      <HugCoin x={300} y={210 + bob(f)} s={1.2} rot={f / 3} />
      <HugCoin x={1620} y={210 + bob(f, 2)} s={1.2} rot={-f / 3} />
      <div style={{ position: "absolute", left: 200, top: 560, width: lineW, height: 14, background: INK, borderRadius: 7 }} />
      {items.map((t, i) => {
        const st = at("r2", 0.35 + i * 0.12);
        return (
          <div key={t} style={{ position: "absolute", left: 200 + i * 380, top: 567, transform: `translate(-50%,-50%) scale(${pop(f, st)})`, textAlign: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: "#FF5C8A", border: `8px solid ${INK}`, margin: "0 auto" }} />
            <div style={{ fontFamily: FONT, fontSize: 50, marginTop: 18, color: INK, whiteSpace: "nowrap" }}>{t}</div>
          </div>
        );
      })}
    </Day>
  );
};

// ======================= DÍA 1 =======================
const Cafe: React.FC<{ f: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ f, children, front }) => (
  <Indoor>
    <div style={{ position: "absolute", left: 1470, top: 110, width: 400, height: 250, background: "#3B2A22", border: `8px solid ${INK}`, borderRadius: 18, color: "#FFF3D6", fontFamily: FONT, padding: "24px 36px", boxSizing: "border-box" }}>
      <div style={{ fontSize: 44, marginBottom: 16 }}>MENÚ</div>
      {[["Café", "1"], ["Pan", "1"], ["Chicle", "1"]].map(([a, b]) => (
        <div key={a} style={{ display: "flex", justifyContent: "space-between", fontSize: 36 }}><span>{a}</span><span>{b} 🤗</span></div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 180, top: 160, width: 420, height: 300, background: "linear-gradient(180deg,#BFE7FF,#E8F7FF)", border: `10px solid ${INK}`, borderRadius: 12 }}>
      <Cloud x={40 - (f * 0.1) % 400} y={40} s={0.5} />
    </div>
    {children}
    <Counter x={980} w={640} front />
    {front}
    <Sparkles f={f} n={14} color="#FFF4D6" />
  </Indoor>
);

const Day1: React.FC<S> = ({ f }) => {
  if (seg(f, "", "a2")) {
    const open = at("a1", 0.55);
    const walk = ease(f, L("a1").from, at("a1", 0.5), 200, 640);
    return (
      <>
      <Cam f={f} a={L("a1").from} b={end("a1")} z0={1} z1={1.08} ox={1100} oy={600}>
        <Cafe
          f={f}
          front={
            <>
              <Person x={walk} h={540} look={LOOKS.tu} f={f} expr={f >= open ? "shock" : "smile"} pose="idle" seed={1} />
              <PriceTag f={f} start={at("a1", 0.75)} x={1500} y={480} text="1 café = 1 abrazo" size={48} />
            </>
          }
        >
          <Person x={1300} ground={FLOOR - 110} h={540} look={LOOKS.cajero} f={f} expr="happy" pose={f >= open ? "open" : "idle"} pose2="open" poseT={0} seed={2} />
        </Cafe>
      </Cam>
      <Chip text="DÍA 1" f={f} start={L("a1").from} />
      </>
    );
  }
  if (seg(f, "a2", "a3")) {
    const pan = ease(f, L("a2").from, end("a2"), 0, -520);
    const kid = at("a2", 0.6);
    return (
      <Indoor>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${pan}px)` }}>
          {[ [500, LOOKS.timido], [760, LOOKS.mama], [1020, LOOKS.amigo] ].map(([x, lk], i) => (
            <Person key={i} x={x as number} h={500} look={lk as Look} f={f} expr={i === 0 ? "shy" : "worried"} seed={i + 5} flip />
          ))}
          {f < kid ? (
            <HugPair f={f} x={1500} h={520} a={LOOKS.senor} b={LOOKS.cajero} ea="love" eb="happy" seed={7} />
          ) : (
            <>
              <Person x={1420} h={330} look={LOOKS.nina} f={f} expr="happy" pose="hugR" seed={8} lean={10} />
              <Person x={1560} h={520} look={LOOKS.cajero} f={f} expr="smile" pose="hugL" seed={9} />
              <Person x={1250} h={500} look={LOOKS.senor} f={f} expr="happy" seed={7} pose="hold">
                <ellipse cx={0} cy={-10} rx={40} ry={22} fill="#E3A45C" stroke={INK} strokeWidth={4} />
              </Person>
            </>
          )}
          <Speech f={f} start={at("a2", 0.25)} end={kid} x={1500} y={300} text="Un pan, por favor" size={44} />
          <Speech f={f} start={kid + 10} x={1420} y={480} text="¡Un chicle!" size={44} />
          <div style={{ position: "absolute", left: 1720, top: FLOOR - 270, width: 600, height: 34, background: "#B07750", border: `6px solid ${INK}`, borderRadius: 14 }} />
          <div style={{ position: "absolute", left: 1740, top: FLOOR - 236, width: 560, height: 236, background: "linear-gradient(180deg,#8B5A3C,#6E4229)", border: `6px solid ${INK}`, borderTop: "none" }} />
        </div>
        <Chip text="DÍA 1" f={f} />
      </Indoor>
    );
  }
  const t = at("a3", 0.45);
  return (
    <Cam f={f} a={L("a3").from} b={end("a3")} z0={1.05} z1={1} >
      <Night f={f}>
        {[[380, 360], [760, 300], [1150, 380], [1540, 320]].map(([x, y], i) => (
          <QMark key={i} f={f} start={at("a3", 0.1 + i * 0.08)} x={x} y={y} />
        ))}
        <Title f={f} start={t} text={"¿CUÁNTO VALE\nUN ABRAZO?"} y={620} size={100} color="#FFE08A" />
      </Night>
    </Cam>
  );
};

// ======================= SEMANA 1 =======================
const Week: React.FC<S> = ({ f }) => {
  if (seg(f, "", "b2")) {
    return (
      <Day f={f} warm>
        <Chip text="SEMANA 1" f={f} start={L("b1").from} />
        <Title f={f} start={at("b1", 0.1)} text="PRECIOS" y={170} size={110} />
        <Card f={f} start={at("b1", 0.35)} x={480} y={580} label="1"><div style={{ position: "relative", width: 150, height: 190 }}><Coffee x={75} y={190} s={1.2} f={f} /></div></Card>
        <Card f={f} start={at("b1", 0.55)} x={960} y={580} label="5"><Pizza s={1.1} /></Card>
        <Card f={f} start={at("b1", 0.75)} x={1440} y={580} label="2000"><CarIcon s={1.3} /></Card>
      </Day>
    );
  }
  const hug = at("b2", 0.55);
  const n = Math.floor(ease(f, hug + 20, end("b2"), 0, 12));
  const bank = (
    <>
      <div style={{ position: "absolute", left: 360, top: 200, width: 1200, height: FLOOR - 200, background: "linear-gradient(180deg,#F4EDE2,#E2D6C4)", border: `8px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 300, top: 120, width: 1320, height: 110, background: "#D9CDB8", border: `8px solid ${INK}`, clipPath: "polygon(0 100%, 50% 0, 100% 100%)" }} />
      <div style={{ position: "absolute", left: 960, top: 250, transform: "translate(-50%,0)", fontFamily: FONT, fontSize: 64, color: INK, whiteSpace: "nowrap" }}>BANCO DE ABRAZOS</div>
      {[460, 700, 1180, 1420].map((x) => (
        <div key={x} style={{ position: "absolute", left: x - 30, top: 350, width: 60, height: FLOOR - 350, background: "linear-gradient(90deg,#FFFDF8,#D6CAB5)", border: `6px solid ${INK}` }} />
      ))}
    </>
  );
  if (seg(f, "b2", "b3")) {
    return (
      <>
      <Cam f={f} a={L("b2").from} b={end("b2")} z0={1} z1={1.1} oy={700}>
        <Day f={f}>
          {bank}
          {f < hug ? (
            <>
              <Person x={780} h={470} look={LOOKS.tu} f={f} expr="smile" seed={1} />
              <Person x={1120} h={470} look={LOOKS.cajera} f={f} expr="happy" pose="open" seed={3} flip />
            </>
          ) : (
            <HugPair f={f} x={950} h={470} a={LOOKS.tu} b={LOOKS.cajera} ea="love" eb="happy" />
          )}
          {f >= hug ? (
            <div style={{ position: "absolute", left: 1350, top: 420, transform: `scale(${pop(f, hug + 10)}) rotate(-4deg)`, width: 320, height: 200, borderRadius: 22, background: "linear-gradient(135deg,#FF7AA8,#FF4D7D)", border: `6px solid ${INK}`, color: "#fff", fontFamily: FONT, padding: 20, boxSizing: "border-box", boxShadow: "0 12px 0 rgba(43,34,56,0.25)" }}>
              <div style={{ fontSize: 26 }}>TARJETA DE ABRAZOS</div>
              <div style={{ fontSize: 80, marginTop: 10 }}>{n} 🤗</div>
            </div>
          ) : null}
        </Day>
      </Cam>
      <Chip text="SEMANA 1" f={f} />
      </>
    );
  }
  return (
    <Cam f={f} a={L("b3").from} b={end("b3")} z0={1.15} z1={1.3} oy={620}>
      <Day f={f}>
        {bank}
        <Person x={960} h={520} look={LOOKS.cajera} f={f} expr="happy" pose="open" seed={3} />
        <Title f={f} start={at("b3", 0.7)} text="LITERALMENTE" y={300} size={100} bg="#FFC93C" color={INK} />
      </Day>
    </Cam>
  );
};

// ======================= MES 1 =======================
const Month: React.FC<S> = ({ f }) => {
  if (seg(f, "", "c2")) {
    const tilt = ease(f, at("c1", 0.4), end("c1"), 0, -16, undefined);
    return (
      <SkyBG top="#5B4A8C" bottom="#B48CC8">
        <Chip text="MES 1" f={f} start={L("c1").from} />
        <div style={{ position: "absolute", left: 960, top: 300, width: 900, height: 16, background: INK, borderRadius: 8, transform: `translate(-50%,0) rotate(${tilt}deg)` }}>
          <div style={{ position: "absolute", left: -20, top: 16, width: 200, height: 80, background: "#FFC93C", border: `6px solid ${INK}`, borderRadius: "0 0 60px 60px" }} />
          <div style={{ position: "absolute", right: -20, top: 16, width: 200, height: 80, background: "#CFE7FF", border: `6px solid ${INK}`, borderRadius: "0 0 60px 60px" }} />
        </div>
        <div style={{ position: "absolute", left: 950, top: 300, width: 20, height: 520, background: INK }} />
        <Title f={f} start={at("c1", 0.45)} text="INJUSTO" y={720} size={130} color="#FFE08A" />
      </SkyBG>
    );
  }
  if (seg(f, "c2", "c3")) {
    const mag = at("c2", 0.05);
    const hugs = at("c2", 0.55);
    return (
      <Day f={f} warm>
        <div style={{ position: "absolute", left: 130, top: 120, width: 560, height: 740, transform: `rotate(-4deg) scale(${pop(f, mag)})`, background: "linear-gradient(180deg,#FFF,#FFF3D6)", border: `8px solid ${INK}`, borderRadius: 16, boxShadow: "0 16px 0 rgba(43,34,56,0.25)", overflow: "hidden" }}>
          <div style={{ background: "#E0483E", color: "#fff", fontFamily: FONT, fontSize: 58, padding: "14px 0", textAlign: "center" }}>REVISTA</div>
          <div style={{ fontFamily: FONT, fontSize: 40, color: INK, textAlign: "center", marginTop: 14, lineHeight: 1.1 }}>EL MÁS RICO<br />DEL MUNDO</div>
          <Person x={280} ground={720} h={460} look={LOOKS.rico} f={f} expr="happy" pose="open" seed={11} shadow={false} />
        </div>
        {f >= hugs
          ? [0, 1, 2].map((i) => (
              <div key={i} style={{ opacity: fadeIn(f, hugs + i * 18) }}>
                <HugPair f={f} x={900 + i * 340} h={430} a={LOOKS.rico} b={[LOOKS.senora, LOOKS.casero, LOOKS.nina][i]} ea="happy" eb="smile" seed={i * 2} />
              </div>
            ))
          : null}
        {f >= hugs ? Array.from({ length: 8 }).map((_, i) => <HugCoin key={i} x={820 + i * 130} y={((f - hugs) * 6 + i * 90) % 700} s={0.6} rot={f + i * 30} />) : null}
      </Day>
    );
  }
  const car = at("c3", 0.72);
  if (f < car) {
    const n = 0;
    return (
      <Cam f={f} a={L("c3").from} b={car} z0={1} z1={1.08}>
        <Day f={f}>
          <div style={{ position: "absolute", left: 1180, top: 360, width: 560, height: FLOOR - 360, background: "#F5E1B8", border: `8px solid ${INK}` }} />
          <div style={{ position: "absolute", left: 1140, top: 250, width: 640, height: 130, background: "#C0392B", border: `8px solid ${INK}`, clipPath: "polygon(0 100%,50% 0,100% 100%)" }} />
          <div style={{ position: "absolute", left: 1400, top: FLOOR - 220, width: 120, height: 220, background: "#8A5A35", border: `6px solid ${INK}` }} />
          <Person x={1460} h={500} look={LOOKS.casero} f={f} expr="smile" pose="open" seed={12} flip />
          <Person x={760} h={480} look={LOOKS.timido} f={f} expr="shy" pose="shy" seed={13} lean={-4} />
          <div style={{ position: "absolute", left: 960, top: 180, transform: `translate(-50%,0) scale(${pop(f, at("c3", 0.3))})`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "10px 34px", fontFamily: FONT, fontSize: 64, color: INK }}>RENTA: {n}/30 🤗</div>
        </Day>
      </Cam>
    );
  }
  return (
    <Night f={f}>
      <div style={{ position: "absolute", left: 960, top: FLOOR - 180, transform: "translate(-50%,0)" }}>
        <CarIcon s={2.2} color="#7FA7C9" />
      </div>
      <div style={{ position: "absolute", left: 900, top: FLOOR - 130, width: 120, height: 70, overflow: "hidden" }}>
        <Person x={60} ground={150} h={150} look={LOOKS.timido} f={f} expr="sad" shadow={false} />
      </div>
      {[0, 1, 2].map((i) => {
        const t = ((f - car) / 40 + i / 3) % 1;
        return <div key={i} style={{ position: "absolute", left: 1080 + t * 80, top: FLOOR - 220 - t * 160, fontFamily: FONT, fontSize: 50 + t * 30, color: "#fff", opacity: 1 - t }}>z</div>;
      })}
    </Night>
  );
};

// ======================= MES 3: INFLACIÓN =======================
const Inflation: React.FC<S> = ({ f }) => {
  if (seg(f, "", "d2")) {
    const p = ease(f, at("d1", 0.3), end("d1"), 0, 1);
    const pts = Array.from({ length: 30 }).map((_, i) => [200 + i * 50, 800 - Math.pow(i / 29, 2.2) * 560 * p] as const);
    return (
      <SkyBG top="#FFF4E6" bottom="#FFE0D0">
        <Chip text="MES 3" f={f} start={L("d1").from} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <line x1={180} y1={820} x2={1740} y2={820} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <line x1={180} y1={820} x2={180} y2={200} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <polyline points={pts.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#E0483E" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Title f={f} start={at("d1", 0.55)} text="INFLACIÓN" x={760} y={300} size={130} color="#FF5C5C" />
      </SkyBG>
    );
  }
  if (seg(f, "d2", "d3")) {
    const price = Math.round(ease(f, at("d2", 0.25), at("d2", 0.5), 1, 20));
    const timer = at("d2", 0.62);
    const secs = Math.min(5, Math.max(0, Math.floor((f - timer) / FPS)));
    return (
      <Cafe
        f={f}
        front={
          <>
            <div style={{ position: "absolute", left: 1310, top: 680, transform: `translate(-50%,0) scale(${1 + 0.15 * Math.max(0, 1 - Math.abs(f - at("d2", 0.5)) / 20)})`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 20, padding: "8px 30px", fontFamily: FONT, fontSize: 70, color: price > 1 ? "#E0483E" : INK, whiteSpace: "nowrap" }}>CAFÉ: {price} 🤗</div>
            {f >= timer ? (
              <>
                <Person x={420} h={480} look={LOOKS.casero} f={f} expr="neutral" pose="point" seed={20} />
                <div style={{ position: "absolute", left: 560, top: 300, transform: `scale(${pop(f, timer)})`, width: 170, height: 170, borderRadius: 85, background: "#fff", border: `8px solid ${INK}`, fontFamily: FONT, fontSize: 80, color: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>{secs}s</div>
              </>
            ) : null}
          </>
        }
      >
        <HugPair f={f} x={1310} h={500} a={LOOKS.tu} b={LOOKS.cajero} ea={f >= timer ? "worried" : "smile"} eb="happy" ground={FLOOR - 110} />
      </Cafe>
    );
  }
  if (seg(f, "d3", "d4")) {
    const friend = at("d3", 0.6);
    return (
      <Indoor wall="#E8F0FF">
        {f < friend ? (
          <>
            <Person x={760} h={520} look={LOOKS.mama} f={f} expr="smile" pose="open" seed={21} />
            <Person x={1180} h={440} look={LOOKS.tu} f={f} expr="worried" seed={1} flip />
            <div style={{ position: "absolute", left: 360, top: 300, transform: `rotate(-6deg) scale(${pop(f, at("d3", 0.35))})`, width: 260, background: "#fff", border: `5px solid ${INK}`, borderRadius: 8, padding: 18, fontFamily: '"Consolas",monospace', fontSize: 28, color: INK, boxShadow: "0 10px 0 rgba(43,34,56,0.2)" }}>
              RECIBO<br />-------------<br />Abrazo a hijo: 1 🤗<br />-------------<br />SALDO: 41 🤗
            </div>
          </>
        ) : (
          <>
            <HugPair f={f} x={960} h={480} a={LOOKS.amigo} b={LOOKS.tu} ea="smile" eb="worried" />
            <PriceTag f={f} start={friend + 10} x={960} y={260} text="PRÉSTAMO" size={64} color="#FFD9D9" />
          </>
        )}
      </Indoor>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%,#3A2F78,#16122E)" }}>
      <HugCoin x={960} y={300} s={2.2} rot={Math.sin(f / 30) * 10} />
      <Title f={f} start={at("d4", 0.25)} text="NO LOS PERDISTE." y={570} size={90} />
      <Title f={f} start={at("d4", 0.55)} text="LOS CONVERTISTE EN DINERO" y={720} size={84} color="#FFC93C" />
      <Sparkles f={f} n={30} color="#FFE08A" />
    </div>
  );
};

// ======================= AÑO 1 =======================
const Year: React.FC<S> = ({ f }) => {
  if (seg(f, "", "e2")) {
    return (
      <Night f={f}>
        <Chip text="AÑO 1" f={f} start={L("e1").from} />
        {[[260, LOOKS.rico], [700, LOOKS.mama], [1140, LOOKS.amigo], [1580, LOOKS.senor]].map(([x, lk], i) => (
          <div key={i}>
            <div style={{ position: "absolute", left: (x as number) - 150, top: 360, width: 300, height: 340, background: "#FFD97A", border: `8px solid ${INK}`, borderRadius: 10, boxShadow: "0 0 60px rgba(255,217,122,0.35)", overflow: "hidden" }}>
              <Person x={150} ground={460} h={380} look={lk as Look} f={f} expr={f >= at("e1", 0.6) ? "sad" : "smile"} seed={i + 30} shadow={false} />
            </div>
          </div>
        ))}
        <Title f={f} start={at("e1", 0.65)} text="SOLOS" y={200} size={120} color="#BFD7FF" />
      </Night>
    );
  }
  const crowd = (q: boolean) =>
    [[300, LOOKS.mama], [520, LOOKS.amigo], [1400, LOOKS.senor], [1620, LOOKS.rico]].map(([x, lk], i) => (
      <React.Fragment key={i}>
        <Person x={x as number} h={440} look={lk as Look} f={f} expr={q ? "shock" : "neutral"} seed={i + 40} flip={(x as number) > 960} />
        {q ? <QMark f={f} start={at("e3", 0.1 + i * 0.1)} x={x as number} y={360} s={0.8} /> : null}
      </React.Fragment>
    ));
  if (seg(f, "e2", "e3")) {
    const up = at("e2", 0.55);
    return (
      <Cam f={f} a={L("e2").from} b={end("e2")} z0={1} z1={1.12} oy={500}>
        <Day f={f}>
          <Person x={960} h={480} look={LOOKS.letrero} f={f} expr="smile" pose={f >= up ? "sign" : "idle"} seed={50} />
          {f >= up ? <div style={{ transform: `translateY(${(1 - pop(f, up)) * 100}px)` }}><HandSign x={960} h={480} text={"ABRAZOS\nGRATIS"} /></div> : null}
          {crowd(false)}
        </Day>
      </Cam>
    );
  }
  if (seg(f, "e3", "e4")) {
    return (
      <Day f={f}>
        <Person x={960} h={480} look={LOOKS.letrero} f={f} expr="smile" pose="sign" seed={50} />
        <HandSign x={960} h={480} text={"ABRAZOS\nGRATIS"} />
        {crowd(true)}
        <Speech f={f} start={at("e3", 0.35)} x={1400} y={330} text="¿Gratis?" size={48} tail="down" />
        <Speech f={f} start={at("e3", 0.65)} x={520} y={330} text="¿Sin cobrar?" size={48} tail="down" />
      </Day>
    );
  }
  const hug = at("e4", 0.35), cry = at("e4", 0.65);
  return (
    <Cam f={f} a={L("e4").from} b={end("e4") + 60} z0={1} z1={1.25} oy={560}>
      <Day f={f} warm>
        {f < hug ? (
          <>
            <Person x={980} h={480} look={LOOKS.letrero} f={f} expr="smile" pose="open" seed={50} />
            <Person x={ease(f, L("e4").from, hug, 640, 800)} h={430} look={LOOKS.senora} f={f} expr="shy" seed={51} />
          </>
        ) : (
          <HugPair f={f} x={900} h={470} a={LOOKS.senora} b={LOOKS.letrero} ea={f >= cry ? "cry" : "love"} eb="happy" />
        )}
        {f >= hug ? Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ opacity: fadeIn(f, hug + i * 8) }}><Heart x={760 + i * 60} y={360 - ((f - hug - i * 8) * 1.2) % 200} s={0.8} /></div>) : null}
        <Sparkles f={f} color="#FFF0C9" n={30} />
      </Day>
    </Cam>
  );
};

// ======================= FINAL =======================
const Final: React.FC<S> = ({ f }) => {
  if (seg(f, "", "f2")) {
    const n = f >= at("f1", 0.55) ? "1.000.000" : f >= at("f1", 0.1) ? "100" : "1";
    const many = f >= at("f1", 0.55) ? 18 : f >= at("f1", 0.1) ? 9 : 1;
    return (
      <Day f={f}>
        {Array.from({ length: many }).map((_, i) => {
          const x = 120 + ((i * 211) % 1700);
          const g = FLOOR - (i % 3) * 30;
          const s = 0.7 - (i % 3) * 0.12;
          return (
            <div key={i} style={{ opacity: fadeIn(f, at("f1", i < 9 ? 0.1 : 0.55) + (i % 9) * 3) }}>
              <Person x={x} ground={g} h={440 * s} look={Object.values(LOOKS)[i % 12]} f={f} expr="happy" pose="sign" seed={i} />
              <HandSign x={x} ground={g} h={440 * s} text={"ABRAZOS\nGRATIS"} s={s * 0.8} rot={(i % 5) - 2} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 960, top: 150, transform: "translate(-50%,-50%)", background: "#fff", border: `7px solid ${INK}`, borderRadius: 26, padding: "8px 40px", fontFamily: FONT, fontSize: 90, color: "#E0483E", whiteSpace: "nowrap", boxShadow: "0 10px 0 rgba(43,34,56,0.2)" }}>{n} letreros</div>
      </Day>
    );
  }
  if (seg(f, "f2", "f3")) {
    const crash = ease(f, at("f2", 0.2), at("f2", 0.7), 0, 1);
    const pts = Array.from({ length: 30 }).map((_, i) => {
      const k = i / 29;
      const y = 260 + Math.sin(i * 1.3) * 20 + (k > 0.5 ? (k - 0.5) * 2 * 520 * crash : 0);
      return `${200 + i * 52},${y}`;
    });
    return (
      <SkyBG top="#1E2A3A" bottom="#2E4057">
        <div style={{ position: "absolute", left: 960, top: 120, transform: "translate(-50%,-50%)", fontFamily: FONT, fontSize: 64, color: "#9FD3FF", whiteSpace: "nowrap" }}>BOLSA DE ABRAZOS</div>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={180} x2={1760} y1={220 + i * 120} y2={220 + i * 120} stroke="#3B5270" strokeWidth={3} />)}
          <polyline points={pts.join(" ")} fill="none" stroke={crash > 0.2 ? "#FF5C5C" : "#5CFF9A"} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Title f={f} start={at("f2", 0.5)} text="SE DERRUMBA" y={500} size={120} color="#FF5C5C" />
      </SkyBG>
    );
  }
  return (
    <Cam f={f} a={L("f3").from} b={end("f3") + 80} z0={1.05} z1={1}>
      <SkyBG top="#FF9A7A" bottom="#FFD8A0">
        <Sun x={960} y={640} r={150} color="#FFE7A0" />
        <div style={{ transform: "translateY(20px)" }}><Skyline y={FLOOR - 80} color="#E08A86" seed={4} /></div>
        <Ground top="#F2B88E" bottom="#D9946A" />
        <HugPair f={f} x={420} h={420} a={LOOKS.mama} b={LOOKS.tu} ea="love" eb="love" seed={1} />
        <HugPair f={f} x={960} h={450} a={LOOKS.senora} b={LOOKS.letrero} ea="happy" eb="love" seed={3} />
        <HugPair f={f} x={1500} h={420} a={LOOKS.timido} b={LOOKS.amigo} ea="shy" eb="happy" seed={5} />
        {Array.from({ length: 10 }).map((_, i) => <Heart key={i} x={150 + i * 180} y={300 + bob(f, i, 20)} s={0.6 + (i % 3) * 0.15} />)}
        <Sparkles f={f} color="#FFF3D0" n={40} />
        <Title f={f} start={at("f3", 0.6)} text={"LO ÚNICO QUE\nNO SE PUEDE COMPRAR"} y={200} size={84} />
      </SkyBG>
    </Cam>
  );
};

// ======================= CIERRE =======================
const Close: React.FC<S> = ({ f }) => (
  <Day f={f} warm>
    <Person x={620} h={560} look={LOOKS.tu} f={f} expr="happy" pose="wave" seed={1} />
    <Speech f={f} start={at("z1", 0.05)} x={760} y={330} text="¿Rico o pobre?" tail="left" size={70} />
    {f >= at("z1", 0.55) ? (
      <div style={{ position: "absolute", left: 1080, top: 560, transform: `scale(${pop(f, at("z1", 0.55))})`, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, padding: "24px 44px", fontFamily: FONT, fontSize: 56, color: INK, whiteSpace: "nowrap", boxShadow: "0 12px 0 rgba(43,34,56,0.2)" }}>💬 Escríbelo abajo</div>
    ) : null}
  </Day>
);

const SCENES: Record<string, React.FC<S>> = { hook: Hook, rule: Rule, day1: Day1, week: Week, month: Month, inflation: Inflation, year: Year, final: Final, close: Close };
const ORDER = ["hook", "rule", "day1", "week", "month", "inflation", "year", "final", "close"];
const START: Record<string, number> = {};
ORDER.forEach((s, i) => (START[s] = i === 0 ? 0 : LINES.find((l) => l.scene === s)!.from - 24));

const SFX: [number, string][] = [
  [at("h1", 0.12), "bonk.wav"], [at("h2", 0.2), "plop.wav"], [at("h3", 0.7), "plop.wav"], [at("r1", 0.35), "whoosh.wav"],
  [at("a1", 0.55), "plop.wav"], [at("b1", 0.35), "plop.wav"], [at("b1", 0.55), "plop.wav"], [at("b1", 0.75), "plop.wav"],
  [at("b2", 0.55), "beep.wav"], [at("c3", 0.72), "whoosh.wav"], [at("d1", 0.55), "bonk.wav"], [at("d2", 0.5), "tick.wav"],
  [at("e2", 0.55), "plop.wav"], [at("e4", 0.35), "whoosh.wav"], [at("f2", 0.5), "bonk.wav"],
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

export const AbrazosVideo: React.FC = () => {
  const f = useCurrentFrame();
  let scene = ORDER[0];
  for (const s of ORDER) if (f >= START[s]) scene = s;
  const Scene = SCENES[scene];
  const since = f - START[scene];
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
              <Audio src={staticFile(`audio/v03/${l.id}.wav`)} />
            </Sequence>
          ))
        : null}
      {SFX.map(([fr, file], i) => (
        <Sequence key={i} from={fr} durationInFrames={50} layout="none">
          <Audio src={staticFile(`audio/${file}`)} volume={0.45} />
        </Sequence>
      ))}
      {since < 0 ? null : null}
    </AbsoluteFill>
  );
};

export const AbrazosComposition = () => (
  <Composition id="Abrazos" component={AbrazosVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
);
