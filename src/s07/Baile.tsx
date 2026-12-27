// Short 07 (vertical): La fiebre del baile de 1518 (Estrasburgo)
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FONT, FPS, INK, Person, pop } from "../v03/kit";
import type { Look, Pose } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const { L, at, end } = timing(LINES);
const TROFFEA: Look = { skin: "#F2C29B", hair: "#8A3A22", shirt: "#B5533C", pants: "#5A3A2A", style: "bun" };
const SKINS = ["#F2C29B", "#E8B48D", "#F7D2B5", "#D99A6C", "#F1C7A6"];
const CLOTH = ["#7A6A4A", "#5A6A7A", "#8A5A3A", "#6A4A5A", "#9A8A5A", "#4A5A4A", "#A86A4A"];
const HAIRS = ["#3A2418", "#6B3A2A", "#1E1410", "#B9B9B9", "#E0973A"];
const STY: Look["style"][] = ["short", "long", "curly", "bun", "bald", "hood", "bob"];
const peasant = (i: number): Look => ({ skin: SKINS[i % 5], hair: HAIRS[(i * 3) % 5], shirt: CLOTH[i % 7], pants: CLOTH[(i + 3) % 7], style: STY[(i * 5) % 7] });
const DANCE: Pose[] = ["open", "wave", "point", "sign", "hugR", "hugL"];

/** Bailarín: cambia de pose a ritmo, salta y se inclina. tired 0..1 lo hace más lento y bajo. */
const Dancer: React.FC<{ x: number; g: number; h: number; look: Look; f: number; seed: number; tired?: number; flip?: boolean }> = ({ x, g, h, look, f, seed, tired = 0, flip }) => {
  const sp = 1 - tired * 0.55, ff = f * sp + seed * 11;
  const pose = DANCE[Math.floor(ff / 18 + seed) % DANCE.length];
  return <Person x={x + Math.sin(ff / 14) * 18} ground={g} h={h} look={look} f={ff} expr={tired > 0.5 ? "cry" : seed % 3 ? "worried" : "sad"} pose={pose} seed={seed} lean={Math.sin(ff / 9) * 10} hop={-Math.abs(Math.sin(ff / 9)) * (26 - tired * 16)} flip={flip ?? seed % 2 === 1} />;
};

/** Calle de entramado medieval con catedral al fondo, calima de calor. */
const Street: React.FC<{ f: number; night?: number; children?: React.ReactNode }> = ({ f, night = 0, children }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: night > 0.5 ? "linear-gradient(180deg,#0E1030,#2A2050 60%,#4A3050)" : "linear-gradient(180deg,#F2B860,#FFE0A0 45%,#FFF2D0)" }}>
    {night < 0.5 ? <div style={{ position: "absolute", left: 380, top: 150, width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle,#FFFBE0,#FFD27A 45%,#FFB34A00 70%)", transform: `scale(${1 + Math.sin(f / 30) * 0.03})` }} /> : <div style={{ position: "absolute", left: 760, top: 180, width: 120, height: 120, borderRadius: "50%", background: "#F2EED8", boxShadow: "0 0 80px 20px #F2EED855" }} />}
    {/* catedral */}
    <svg style={{ position: "absolute", left: 360, top: 200, width: 360, height: 700 }} viewBox="0 0 360 700">
      <path d="M180 0 L210 260 L230 260 L230 700 L130 700 L130 260 L150 260 Z" fill={night > 0.5 ? "#1A1A38" : "#C89A6A"} />
      <path d="M60 420 L300 420 L300 700 L60 700 Z" fill={night > 0.5 ? "#1A1A38" : "#C89A6A"} />
      <circle cx={180} cy={500} r={40} fill={night > 0.5 ? "#FFD27A88" : "#E8C08A"} />
    </svg>
    {/* casas de entramado, dos filas con parallax */}
    {[0, 1].map((row) =>
      Array.from({ length: 5 }).map((_, i) => {
        const w = 260 - row * 0, x = i * 240 - 120 + (row ? 120 : 0) + Math.sin(f / 180) * (row ? 10 : 4);
        const y = 640 + row * 120, hh = 420 - row * 40 + rnd(i + row * 7) * 80;
        const wall = ["#F2DDB4", "#E8C89A", "#F0D2A8", "#E2C08E"][(i + row) % 4];
        return (
          <div key={row * 10 + i} style={{ position: "absolute", left: x, top: y + 420 - hh, width: w, height: hh, filter: night > 0.5 ? "brightness(0.35) saturate(0.7)" : undefined }}>
            <div style={{ position: "absolute", left: 0, top: 90, width: w, height: hh - 90, background: wall, border: `6px solid ${INK}` }}>
              {Array.from({ length: 3 }).map((_, k) => <div key={k} style={{ position: "absolute", left: 0, right: 0, top: 30 + k * 90, height: 8, background: "#5A3A22" }} />)}
              {Array.from({ length: 4 }).map((_, k) => <div key={"v" + k} style={{ position: "absolute", top: 0, bottom: 0, left: 10 + k * ((w - 30) / 3), width: 8, background: "#5A3A22" }} />)}
              {[0, 1].map((k) => <div key={"w" + k} style={{ position: "absolute", left: 40 + k * 120, top: 50, width: 60, height: 60, background: night > 0.5 ? "#FFD27A" : "#7AA0C8", border: `5px solid ${INK}`, boxShadow: night > 0.5 ? "0 0 30px #FFB34A" : undefined }} />)}
            </div>
            <div style={{ position: "absolute", left: -10, top: 0, width: w + 20, height: 100, background: "#8A4A3A", clipPath: "polygon(50% 0,100% 100%,0 100%)" }} />
          </div>
        );
      }),
    )}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, bottom: 0, background: night > 0.5 ? "linear-gradient(180deg,#2A2440,#1A1628)" : "linear-gradient(180deg,#B8A07A,#8A7050)" }}>
      {Array.from({ length: 40 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i % 8) * 140 + (Math.floor(i / 8) % 2) * 70 - 30, top: Math.floor(i / 8) * 110 + 20, width: 110, height: 70, borderRadius: 20, background: "rgba(50,30,10,0.15)" }} />)}
    </div>
    {/* calima */}
    {night < 0.5 ? Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 980 + i * 22, height: 8, background: "rgba(255,240,200,0.18)", transform: `translateX(${Math.sin(f / 8 + i) * 20}px)`, filter: "blur(3px)" }} />) : null}
    {children}
  </AbsoluteFill>
);

const Torch: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})` }}>
    <div style={{ position: "absolute", left: -180, top: -200, width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle,#FFB34A55,transparent 65%)", opacity: 0.8 + Math.sin(f / 3 + x) * 0.2 }} />
    <div style={{ position: "absolute", left: -8, top: 0, width: 16, height: 160, background: "#5A3A22", border: `4px solid ${INK}` }} />
    <div style={{ position: "absolute", left: -26, top: -60, width: 52, height: 80, borderRadius: "50% 50% 40% 40%", background: "radial-gradient(circle at 50% 70%,#FFF2A0,#FF9A2A 55%,#E0401A)", transform: `scaleY(${1 + Math.sin(f / 2 + x) * 0.15}) skewX(${Math.sin(f / 5 + x) * 8}deg)`, transformOrigin: "50% 100%" }} />
  </div>
);

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => {
  const h2 = L("h2").from;
  const n = f < h2 ? 0 : Math.min(8, Math.floor((f - at("h2", 0.4)) / 12) + 1);
  return (
    <Street f={f}>
      {Array.from({ length: n }).map((_, i) => <Dancer key={i} x={150 + (i % 4) * 260} g={1180 + Math.floor(i / 4) * 140} h={250} look={peasant(i)} f={f - i * 12} seed={i + 2} />)}
      <Dancer x={540} g={1420} h={380} look={TROFFEA} f={f} seed={1} />
      <Banner f={f} start={at("h1", 0.6)} endF={h2 - 2} text="Y NO PARÓ" y={420} size={120} color="#fff" />
      <Banner f={f} start={at("h2", 0.5)} text={"…LA GENTE\nLA SIGUIÓ 😨"} y={380} size={100} color="#FFE27A" />
    </Street>
  );
};

const Calle: React.FC<S> = ({ f }) => {
  const a1 = L("a1").from, a2 = L("a2").from;
  const days = f < a2 ? Math.min(6, 1 + Math.floor(Math.max(0, f - at("a1", 0.55)) / 22)) : 7;
  const crowd = f < a2 ? 0 : Math.min(14, Math.floor((f - a2) / 7));
  return (
    <Street f={f}>
      {/* mirones con hambre */}
      {f < a2 ? [0, 1].map((i) => <Person key={i} x={120 + i * 840} ground={1200} h={250} look={peasant(i + 9)} f={f} expr="worried" pose="hold" seed={i + 9} flip={i === 1} />) : null}
      {Array.from({ length: crowd }).map((_, i) => <Dancer key={i} x={90 + (i % 5) * 225} g={1170 + Math.floor(i / 5) * 120} h={230} look={peasant(i)} f={f - i * 9} seed={i + 2} />)}
      <Dancer x={540} g={1440} h={390} look={TROFFEA} f={f} seed={1} tired={ease(f, a1, a2, 0, 0.3)} />
      <Banner f={f} start={a1 + 4} endF={at("a1", 0.3)} text="ESTRASBURGO, JULIO" y={560} size={80} color="#fff" />
      {f >= at("a1", 0.55) && f < a2 ? <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: FONT, fontSize: 110, color: "#FFE27A", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill", transform: `scale(${pop(f, at("a1", 0.55))})` }}>DÍA {days}</div> : null}
      <Banner f={f} start={a2 + 4} endF={at("a2", 0.55)} text="30 PERSONAS 💃" y={480} size={110} color="#FFE27A" />
      <Banner f={f} start={at("a2", 0.55)} text={"NADIE SONRÍE\nNADIE PARA"} y={460} size={96} color="#fff" rot={3} />
    </Street>
  );
};

const Plan: React.FC<S> = ({ f }) => {
  const b2 = L("b2").from;
  const built = ease(f, b2, at("b2", 0.25), 0, 1);
  const crowd = f < b2 ? 8 : 8 + Math.min(16, Math.floor((f - at("b2", 0.5)) / 6));
  return (
    <Street f={f}>
      {f < b2 ? (
        <>
          <Person x={300} ground={1380} h={380} look={{ skin: "#F0C49E", hair: "#D9D9E3", shirt: "#2A2A5A", pants: "#1A1A30", style: "bald" }} f={f} expr="happy" pose="point" seed={20} />
          <Person x={680} ground={1380} h={360} look={{ skin: "#E3B08A", hair: "#3A2418", shirt: "#5A2A2A", pants: "#1A1A30", style: "short" }} f={f} expr="smile" pose="open" seed={21} flip />
          <div style={{ position: "absolute", left: 420, top: 820, fontSize: 120, transform: `scale(${pop(f, at("b1", 0.3))}) rotate(${Math.sin(f / 10) * 8}deg)` }}>💡</div>
          <Banner f={f} start={at("b1", 0.55)} text={"¡QUE BAILEN\nHASTA CANSARSE!"} y={420} size={90} color="#FFE27A" />
        </>
      ) : (
        <>
          {/* escenario */}
          <div style={{ position: "absolute", left: 140, right: 140, top: 1000 + (1 - built) * 400, height: 130, background: "repeating-linear-gradient(90deg,#A8743A 0 60px,#8A5A2A 60px 64px)", border: `7px solid ${INK}`, borderRadius: 8, opacity: built }} />
          {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", left: 200 + k * 300, top: 1120, width: 30, height: 140 * built, background: "#6A4A2A", border: `5px solid ${INK}` }} />)}
          {/* músicos */}
          {f >= at("b2", 0.3) ? (
            <>
              <Person x={300} ground={1010} h={260} look={peasant(30)} f={f} expr="happy" pose="hold" seed={30} hop={-Math.abs(Math.sin(f / 7.5)) * 8} />
              <div style={{ position: "absolute", left: 250, top: 860, width: 110, height: 90, borderRadius: 20, background: "#C84A3A", border: `6px solid ${INK}`, transform: `scaleY(${1 + (Math.floor(f / 15) % 2) * 0.06})` }} />
              <Person x={780} ground={1010} h={260} look={peasant(31)} f={f} expr="smile" pose="point" seed={31} flip />
              {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", left: 700 + k * 40 + ((f + k * 20) % 60), top: 760 - ((f + k * 20) % 60) * 2, fontSize: 50, opacity: 1 - ((f + k * 20) % 60) / 60 }}>🎵</div>)}
            </>
          ) : null}
          {Array.from({ length: crowd }).map((_, i) => <Dancer key={i} x={80 + (i % 6) * 185} g={1260 + Math.floor(i / 6) * 110} h={220} look={peasant(i)} f={f - i * 7} seed={i + 2} />)}
          <Banner f={f} start={b2 + 6} endF={at("b2", 0.45)} text="🥁 + 🪈" y={480} size={130} color="#fff" />
          <Banner f={f} start={at("b2", 0.7)} text={"…Y LLEGA\nMÁS GENTE 😱"} y={420} size={96} color="#FFE27A" rot={3} />
        </>
      )}
    </Street>
  );
};

const Noche: React.FC<S> = ({ f }) => {
  const c1 = L("c1").from;
  const n = Math.round(ease(f, c1, at("c1", 0.35), 30, 400));
  return (
    <Street f={f} night={1}>
      <Torch x={120} y={980} f={f} /><Torch x={960} y={980} f={f} />
      {Array.from({ length: 30 }).map((_, i) => {
        const row = Math.floor(i / 6);
        return <div key={i} style={{ filter: `brightness(${0.45 + row * 0.12})` }}><Dancer x={70 + (i % 6) * 190 + (row % 2) * 60} g={1130 + row * 105} h={170 + row * 22} look={peasant(i)} f={f - i * 5} seed={i + 2} tired={ease(f, c1, end("c1"), 0.2, 0.85)} /></div>;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: FONT, fontSize: 130, color: "#FFE27A", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>{f < at("c1", 0.4) ? n : "CIENTOS"}</div>
      <Banner f={f} start={at("c1", 0.4)} endF={at("c1", 0.72)} text="PIES DESTROZADOS 🩸" y={560} size={70} color="#fff" />
      <Banner f={f} start={at("c1", 0.74)} text={"¿HUBO MUERTOS?\n(no está claro)"} y={540} size={70} color="#FF9A8A" rot={2} />
      <div style={{ position: "absolute", left: 40, top: 300, fontFamily: FONT, fontSize: 34, color: "#F2E6C8", opacity: 0.85 }}>📜 según las crónicas</div>
    </Street>
  );
};

const Santuario: React.FC<S> = ({ f }) => {
  const c2 = L("c2").from;
  const walk = ease(f, c2, at("c2", 0.6), 0, 1);
  const calm = ease(f, at("c2", 0.6), end("c2"), 0, 1);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg,#7A9AD8,#C8D8F0 50%,#F2E6D0)" }}>
      <svg style={{ position: "absolute", left: -60, top: 300, width: 1200, height: 900 }} viewBox="0 0 1200 900">
        <path d="M0 520 L220 200 L420 420 L640 120 L860 400 L1060 220 L1200 360 L1200 900 L0 900Z" fill="#8A9AC0" />
        <path d="M640 120 L700 210 L660 200 L620 230 L590 190Z" fill="#fff" />
        <path d="M0 680 L260 460 L520 640 L780 480 L1200 660 L1200 900 L0 900Z" fill="#6A8A5A" />
        <path d="M600 900 C 560 800, 700 740, 640 640 C 600 580, 700 520, 690 470" stroke="#C8B08A" strokeWidth={46} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, bottom: 0, background: "linear-gradient(180deg,#6A8A5A,#4A6A3A)" }} />
      {/* capilla */}
      <div style={{ position: "absolute", left: 620, top: 640, width: 150, height: 150 }}>
        <div style={{ position: "absolute", left: 15, top: 60, width: 120, height: 90, background: "#F2E6C8", border: `5px solid ${INK}` }}><div style={{ position: "absolute", left: 42, top: 34, width: 30, height: 56, background: "#6A3A22", borderRadius: "15px 15px 0 0", boxShadow: calm > 0.3 ? "0 0 30px #FFD27A" : undefined }} /></div>
        <div style={{ position: "absolute", left: 0, top: 10, width: 150, height: 60, background: "#8A4A3A", clipPath: "polygon(50% 0,100% 100%,0 100%)" }} />
        <div style={{ position: "absolute", left: 68, top: -30, width: 12, height: 44, background: INK }} /><div style={{ position: "absolute", left: 56, top: -18, width: 36, height: 10, background: INK }} />
      </div>
      {Array.from({ length: 10 }).map((_, i) => {
        const p = Math.min(1, Math.max(0, walk * 1.4 - i * 0.05));
        const x = 520 + Math.sin(p * 3 + i) * 120 + (i % 2) * 80, g = 1650 - p * 600 - i * 18;
        return calm > 0.5 ? <Person key={i} x={180 + i * 80} ground={1450 + (i % 2) * 60} h={200} look={peasant(i)} f={f} expr="sad" pose="hold" seed={i + 2} /> : <Dancer key={i} x={x} g={g} h={220 - p * 70} look={peasant(i)} f={f - i * 6} seed={i + 2} tired={0.6 + calm * 0.4} />;
      })}
      {calm > 0.5 ? Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 200 + i * 130, top: 1300, width: 14, height: 40, background: "#F2E6C8", boxShadow: `0 -18px 20px 4px #FFD27A${Math.floor(120 + Math.sin(f / 4 + i) * 60).toString(16)}` }} />) : null}
      <Banner f={f} start={at("c2", 0.12)} endF={at("c2", 0.6)} text="⛰️ UN SANTUARIO" y={380} size={90} color="#fff" />
      <Banner f={f} start={at("c2", 0.72)} text={"…Y PARARON"} y={380} size={120} color="#FFE27A" />
    </AbsoluteFill>
  );
};

const Teoria: React.FC<S> = ({ f }) => {
  const words = [["HAMBRE", "🥖", 0.45], ["MIEDO", "😨", 0.55], ["ESTRÉS", "💢", 0.65]] as const;
  const spread = ease(f, at("d1", 0.72), end("d1"), 0, 1);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%,#5A4630,#2A2018)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 300, height: 900, background: "linear-gradient(180deg,#F2E2B8,#E2C890)", borderRadius: 18, boxShadow: "0 30px 60px #0008, inset 0 0 80px #A8804A88", transform: `rotate(${Math.sin(f / 90) * 0.8}deg)` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center", fontFamily: "Georgia, serif", fontSize: 72, color: "#4A2A12", fontStyle: "italic" }}>{f < at("d1", 0.25) ? "¿Qué pasó?" : "Teoría"}</div>
        {f >= at("d1", 0.12) && f < at("d1", 0.3) ? <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", fontSize: 160, transform: `scale(${pop(f, at("d1", 0.12))})` }}>🤷</div> : null}
        {words.map(([w, e, fr], i) => f >= at("d1", fr) ? <div key={w} style={{ position: "absolute", left: 0, right: 0, top: 220 + i * 130, textAlign: "center", fontFamily: FONT, fontSize: 84, color: "#7A2A1A", transform: `scale(${pop(f, at("d1", fr))}) rotate(${(i - 1) * 2}deg)` }}>{e} {w}</div> : null)}
        {/* contagio: cabezas que se encienden en cadena */}
        <svg style={{ position: "absolute", left: 0, top: 500, width: 900, height: 400 }} viewBox="0 0 900 400">
          {Array.from({ length: 15 }).map((_, i) => {
            const x = 90 + (i % 5) * 180, y = 70 + Math.floor(i / 5) * 120;
            const on = spread * 15 > (Math.abs(i - 7) * 1.4);
            return <g key={i}>{i % 5 < 4 ? <line x1={x} y1={y} x2={x + 180} y2={y} stroke={on ? "#C83A1A" : "#A8906A"} strokeWidth={5} strokeDasharray="10 8" /> : null}<circle cx={x} cy={y} r={36} fill={on ? "#E8502A" : "#C8B08A"} stroke="#4A2A12" strokeWidth={5} /></g>;
          })}
        </svg>
      </div>
      <Banner f={f} start={at("d1", 0.75)} text="SE CONTAGIA 🧠" y={1235} size={80} color="#FFE27A" />
    </AbsoluteFill>
  );
};

const Cierre: React.FC<S> = ({ f }) => {
  const z = L("z1").from;
  return (
    <Street f={f}>
      <div style={{ position: "absolute", left: 0, width: 540, top: 0, bottom: 0, background: "#FF7A5922" }} />
      <div style={{ position: "absolute", left: 540, right: 0, top: 0, bottom: 0, background: "#4C8DFF22" }} />
      <Dancer x={270} g={1420} h={360} look={{ skin: "#F5C6A0", hair: "#3A2418", shirt: "#FF7A59", pants: "#34406B", style: "short" }} f={f} seed={1} />
      <Person x={810 - ease(f, at("z1", 0.4), end("z1"), 0, 60)} ground={1420} h={360} look={{ skin: "#F5C6A0", hair: "#3A2418", shirt: "#FF7A59", pants: "#34406B", style: "short" }} f={f} expr="shock" pose="open" seed={1} flip hop={-Math.abs(Math.sin(f / 4)) * 16} />
      <Banner f={f} start={z + 6} text="💃 ¿BAILAS?" y={420} size={80} color="#FFE27A" rot={-4} />
      <Banner f={f} start={at("z1", 0.35)} text="🏃 ¿O CORRES?" y={560} size={80} color="#9BE3FF" rot={3} />
      <CommentChip f={f} start={at("z1", 0.7)} text="💬 yo bailo hasta el lunes" y={760} />
    </Street>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, calle: Calle, plan: Plan, noche: Noche, santuario: Santuario, teoria: Teoria, cierre: Cierre };
const ORDER = ["hook", "calle", "plan", "noche", "santuario", "teoria", "cierre"];

export const BaileShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ShortShell
      f={f} S="s07" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={at("h1", 0.3)} mixed cam total={TOTAL_FRAMES} tint="#FFB36B"
      title={<>La <span style={{ color: "#FFD23F" }}>epidemia de baile</span> de 1518</>}
    />
  );
};

export const BaileComposition = () => <Composition id="ShortBaile" component={BaileShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;
