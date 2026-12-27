// Short 03 (vertical): la guerra de los emús (Australia, 1932). Curiosidad real.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FONT, FPS, INK, Person, pop } from "../v03/kit";
import type { Look } from "../v03/kit";
import { Banner, Bubble, CommentChip, Flashes, Lids, rnd, shake, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const { L, at, end } = timing(LINES);
const SOLDIER: Look = { skin: "#F2C29B", hair: "#4B5320", shirt: "#8C8A5A", pants: "#5C5A3A", style: "short" };
const SOLDIER2: Look = { ...SOLDIER, skin: "#D99A6C" };
const FARMER: Look = { skin: "#E6AE85", hair: "#7A4B2A", shirt: "#4C8DFF", pants: "#6B5A3A", style: "short" };
const GROUND = 1420;

/** Emú de perfil mirando a la derecha; (x, y) = pies. run 0 = quieto, 1 = corriendo. */
const Emu: React.FC<{ x: number; y: number; s?: number; f: number; run?: number; flip?: boolean; seed?: number; happy?: boolean; medal?: boolean }> = ({ x, y, s = 1, f, run = 0, flip, seed = 0, happy, medal }) => {
  const ph = (f + seed * 11) / (run > 0 ? 3.2 : 30);
  const swing = run > 0 ? Math.sin(ph) * 32 * run : 0;
  const bob = run > 0 ? Math.abs(Math.sin(ph)) * 10 * run : Math.sin(ph) * 2;
  const leg = (a: number, c: string) => {
    const r = (a * Math.PI) / 180;
    const kx = Math.sin(r) * 55, ky = -100 + Math.cos(r) * 55;
    return <path d={`M0 -100 L${kx} ${ky} L${kx * 0.4 + Math.sin(r * 1.5) * 30} 0 l18 0`} stroke={c} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  };
  const head = run > 0 ? 8 * run : Math.sin(ph * 0.7) * 6;
  return (
    <svg style={{ position: "absolute", left: x - 130 * s, top: y - 330 * s, width: 260 * s, height: 340 * s, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }} viewBox="-130 -330 260 340">
      <ellipse cx={0} cy={4} rx={80} ry={10} fill="rgba(40,20,10,0.25)" />
      <g transform={`translate(0 ${-bob})`}>
        {leg(-swing - 10, "#5A4A3A")}
        <path d="M-80 -150 Q-90 -210 -20 -215 Q60 -220 70 -165 Q70 -110 0 -100 Q-70 -100 -80 -150Z" fill="#6E5A48" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M${-70 + i * 16} ${-190 + (i % 3) * 18} q8 ${18 + (i % 2) * 8} -4 ${30}`} stroke="#3E3026" strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
        {leg(swing + 10, "#6A5848")}
        <g transform={`rotate(${head} 50 -190)`}>
          <path d="M40 -195 Q60 -250 62 -290" stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
          <path d="M40 -195 Q60 -250 62 -290" stroke="#7FA0C8" strokeWidth={17} fill="none" strokeLinecap="round" />
          <ellipse cx={70} cy={-298} rx={26} ry={20} fill="#6E5A48" stroke={INK} strokeWidth={5} />
          <path d="M90 -302 L122 -294 L90 -288Z" fill="#3A2E26" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={78} cy={-304} r={8} fill="#fff" stroke={INK} strokeWidth={2.5} />
          {happy ? <path d="M72 -306 q6 -7 12 0" stroke={INK} strokeWidth={4} fill="none" /> : <circle cx={80} cy={-303} r={4.5} fill="#E8642A" />}
        </g>
        {medal ? (
          <g>
            <path d="M30 -230 L45 -170 L60 -230" stroke="#2F6BFF" strokeWidth={8} fill="none" />
            <circle cx={45} cy={-160} r={20} fill="#FFCB3D" stroke={INK} strokeWidth={5} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

/** Ametralladora en trípode, apunta a la derecha. */
const Gun: React.FC<{ x: number; y: number; s?: number; f: number; firing?: boolean; smoke?: number; rot?: number }> = ({ x, y, s = 1, f, firing, smoke = 0, rot = 0 }) => (
  <svg style={{ position: "absolute", left: x - 120 * s, top: y - 160 * s, width: 320 * s, height: 170 * s, overflow: "visible" }} viewBox="-120 -160 320 170">
    <g stroke={INK} strokeWidth={6} strokeLinecap="round">
      <line x1={0} y1={-70} x2={-60} y2={0} /><line x1={0} y1={-70} x2={50} y2={0} /><line x1={0} y1={-70} x2={0} y2={0} />
    </g>
    <g transform={`rotate(${rot + (firing ? Math.sin(f * 2.3) * 2 : 0)} 0 -80)`}>
      <rect x={-60} y={-100} width={110} height={40} rx={8} fill="#3E4430" stroke={INK} strokeWidth={5} />
      <rect x={50} y={-90} width={110} height={18} rx={4} fill="#2A2E22" stroke={INK} strokeWidth={4} />
      <circle cx={-10} cy={-120} r={30} fill="#55603F" stroke={INK} strokeWidth={5} />
      {firing && f % 6 < 3 ? <path d="M160 -81 l40 -22 l-10 22 l30 4 l-30 8 l12 22 l-42 -20z" fill="#FFD23F" stroke="#FF8A00" strokeWidth={3} /> : null}
    </g>
    {smoke > 0 ? [0, 1, 2].map((k) => <circle key={k} cx={150 + k * 20} cy={-110 - smoke * 60 - k * 25} r={18 + smoke * 20 + k * 6} fill="#9A9AA0" opacity={0.7 * (1 - smoke * 0.6)} />) : null}
  </svg>
);

const Truck: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <svg style={{ position: "absolute", left: x - 230 * s, top: y - 250 * s, width: 460 * s, height: 260 * s, overflow: "visible" }} viewBox="-230 -250 460 260">
    <rect x={-210} y={-150} width={260} height={90} rx={8} fill="#5E6B3E" stroke={INK} strokeWidth={6} />
    <path d="M50 -150 L140 -150 L190 -100 L190 -60 L50 -60Z" fill="#6E7C48" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M70 -140 L135 -140 L170 -105 L70 -105Z" fill="#BFE3FF" stroke={INK} strokeWidth={4} />
    {[-140, 120].map((wx) => (
      <g key={wx} transform={`translate(${wx} -40) rotate(${f * 14})`}>
        <circle r={40} fill="#2A2A30" stroke={INK} strokeWidth={6} /><circle r={16} fill="#8A8A90" /><line x1={-30} y1={0} x2={30} y2={0} stroke="#555" strokeWidth={5} />
      </g>
    ))}
    <rect x={-150} y={-230} width={90} height={26} rx={4} fill="#2A2E22" stroke={INK} strokeWidth={4} />
    <rect x={-60} y={-224} width={120} height={12} fill="#2A2E22" stroke={INK} strokeWidth={3} />
    <line x1={-110} y1={-205} x2={-110} y2={-150} stroke={INK} strokeWidth={8} />
  </svg>
);

const Outback: React.FC<{ f: number; wheat?: number; children?: React.ReactNode; dusk?: boolean }> = ({ f, wheat = 0, children, dusk }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: dusk ? "linear-gradient(180deg,#3A2A5A,#E07A4A 55%,#F2B46A)" : "linear-gradient(180deg,#6FB8F2,#BFE3FF 45%,#FFE2B0)" }}>
    <div style={{ position: "absolute", left: 700, top: 260, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle,#FFF6C8 0 25%,rgba(255,230,150,0.5) 40%,transparent 70%)" }} />
    {[0, 1].map((k) => <div key={k} style={{ position: "absolute", left: ((k * 600 + 100 + f * 0.25) % 1500) - 300, top: 380 + k * 90, width: 240, height: 54, borderRadius: 40, background: "rgba(255,255,255,0.85)", filter: "blur(1.5px)" }} />)}
    <svg style={{ position: "absolute", left: 0, top: 780, width: VW, height: 260 }} viewBox="0 0 1080 260" preserveAspectRatio="none">
      <path d="M0 200 Q120 90 260 150 Q380 40 540 140 Q700 60 820 150 Q960 80 1080 160 L1080 260 L0 260Z" fill="#C2643C" opacity={0.8} />
      <path d="M0 230 Q200 170 400 210 Q640 150 860 210 Q980 190 1080 220 L1080 260 L0 260Z" fill="#A8502E" />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1030, bottom: 0, background: "linear-gradient(180deg,#E09A5A,#C9773E 40%,#9E5630)" }} />
    {Array.from({ length: 26 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: 1060 + rnd(i + 9) * 800, width: 14 + rnd(i + 3) * 30, height: 8 + rnd(i + 4) * 10, borderRadius: "50%", background: "rgba(90,40,20,0.35)" }} />)}
    {wheat > 0
      ? Array.from({ length: 60 }).map((_, i) => {
          const x = (i % 15) * 76 + (Math.floor(i / 15) % 2) * 38 - 20, y = 1060 + Math.floor(i / 15) * 60;
          const h = 90 * wheat * (0.8 + rnd(i) * 0.4);
          return <div key={i} style={{ position: "absolute", left: x, top: y - h, width: 14, height: h, borderRadius: 8, background: "linear-gradient(180deg,#FFD86A,#D9A030)", transform: `rotate(${Math.sin((f + i * 9) / 25) * 6}deg)`, transformOrigin: "50% 100%" }} />;
        })
      : null}
    {children}
  </AbsoluteFill>
);

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => {
  const lost = at("h1", 0.84), h2 = L("h2").from;
  return (
    <AbsoluteFill>
      <Outback f={f}>
        <Gun x={330} y={GROUND} s={1} f={f} firing={f > at("h1", 0.55) && f < lost} smoke={f >= lost ? ease(f, lost, lost + 40, 0, 1) : 0} rot={f >= lost ? 20 : 0} />
        <Person x={170} ground={GROUND + 10} h={340} look={SOLDIER} f={f} expr={f >= lost ? "shock" : "neutral"} pose={f >= lost ? "open" : "idle"} seed={2} />
        <Emu x={790} y={GROUND + 40} s={1.7} f={f} happy={f >= lost} flip />
      </Outback>
      <Banner f={f} start={at("h1", 0.5)} endF={lost - 2} text="AUSTRALIA, 1932" y={640} size={86} color="#FFE27A" />
      <Banner f={f} start={lost} endF={h2 + 4} text="Y PERDIÓ 😳" y={640} size={120} color="#FF7A59" rot={3} />
      {f >= h2 ? (
        <div style={{ position: "absolute", left: 120, top: 700, width: 840, transform: `translateY(${(1 - pop(f, h2)) * 700}px) rotate(-3deg)`, background: "linear-gradient(180deg,#F6EEDA,#E6DABC)", border: `8px solid ${INK}`, borderRadius: 10, padding: "26px 30px", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 30, color: "#5A4A3A", borderBottom: "4px double #5A4A3A", paddingBottom: 8, textAlign: "center" }}>NOTICIAS · NOVIEMBRE 1932</div>
          <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 86, lineHeight: 1, color: "#1E1A16", textAlign: "center", marginTop: 16 }}>LA GUERRA DE LOS EMÚS</div>
          {f >= at("h2", 0.55) ? <div style={{ position: "absolute", right: -10, bottom: -40, transform: `rotate(-14deg) scale(${pop(f, at("h2", 0.55), 9)})`, border: "8px solid #D8262C", color: "#D8262C", borderRadius: 14, padding: "4px 20px", fontFamily: FONT, fontSize: 70, background: "rgba(255,255,255,0.7)" }}>REAL ✅</div> : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Granja: React.FC<S> = ({ f }) => {
  const a2 = L("a2").from;
  const eaten = ease(f, at("a2", 0.6), at("a2", 0.95), 1, 0.08);
  return (
    <AbsoluteFill>
      <Outback f={f} wheat={eaten}>
        <div style={{ position: "absolute", left: 640, top: 830, width: 280, height: 200 }}>
          <div style={{ position: "absolute", left: -20, top: 0, width: 320, height: 100, background: "#9E4A30", clipPath: "polygon(50% 0,100% 100%,0 100%)" }} />
          <div style={{ position: "absolute", left: 10, top: 100, width: 260, height: 110, background: "#F2D2A0", border: `5px solid ${INK}` }}>
            <div style={{ position: "absolute", left: 110, top: 40, width: 46, height: 70, background: "#7A4123" }} />
          </div>
        </div>
        <Person x={330} ground={GROUND + 20} h={360} look={FARMER} f={f} expr={f >= at("a2", 0.55) ? "shock" : "happy"} pose={f < a2 ? "wave" : f >= at("a2", 0.55) ? "cry" : "idle"} seed={3} />
        {f >= a2
          ? Array.from({ length: 14 }).map((_, i) => {
              const row = i % 3;
              const x = ease(f, a2 + i * 5, a2 + 70 + i * 5, 1300 + i * 60, 420 + (i % 5) * 150 + row * 40);
              return <Emu key={i} x={x} y={1150 + row * 120 + (i % 2) * 30} s={0.55 + row * 0.18} f={f} run={x > 500 + (i % 5) * 150 ? 1 : 0.15} seed={i} />;
            })
          : null}
      </Outback>
      <Banner f={f} start={at("a1", 0.45)} endF={a2 - 2} text={"SOLDADOS ➜\nGRANJEROS 🌾"} y={620} size={86} color="#FFE27A" />
      <Banner f={f} start={a2 + 4} endF={at("a2", 0.3)} text="20.000 EMÚS" y={640} size={120} color="#FF7A59" />
      <Banner f={f} start={at("a2", 0.3)} endF={at("a2", 0.72)} text={"CASI 2 METROS\n50 KM/H 💨"} y={620} size={86} color="#9BE3FF" />
      <Banner f={f} start={at("a2", 0.74)} text="ADIÓS TRIGO 🌾❌" y={640} size={90} color="#FFE27A" rot={3} />
    </AbsoluteFill>
  );
};

const Plan: React.FC<S> = ({ f }) => {
  const b = L("b1").from;
  return (
    <AbsoluteFill>
      <Outback f={f}>
        {[0, 1, 2].map((k) => {
          const x = ease(f, b + k * 8, b + 90 + k * 8, -200, 230 + k * 250);
          const marching = f < b + 90 + k * 8;
          return <Person key={k} x={x} ground={GROUND + 10 - (k % 2) * 30} h={330} look={k % 2 ? SOLDIER2 : SOLDIER} f={f} expr="neutral" pose="idle" seed={k + 4} hop={marching ? Math.abs(Math.sin(f / 5 + k)) * 14 : 0} />;
        })}
        {f >= at("b1", 0.4) ? <div style={{ transform: `scale(${pop(f, at("b1", 0.4))})`, transformOrigin: "300px 1500px" }}><Gun x={250} y={1560} s={1.1} f={f} /><Gun x={680} y={1580} s={1.1} f={f} /></div> : null}
        {f >= at("b1", 0.7)
          ? [0, 1, 2].map((k) => (
              <div key={k} style={{ position: "absolute", left: 80 + k * 170, top: 1680 - k * 10, width: 150, height: 100, background: "linear-gradient(180deg,#8A6A3A,#6A4A2A)", border: `5px solid ${INK}`, borderRadius: 8, transform: `scale(${pop(f, at("b1", 0.7) + k * 5)})`, fontFamily: FONT, fontSize: 30, color: "#FFE9B8", textAlign: "center", lineHeight: "90px" }}>BALAS</div>
            ))
          : null}
      </Outback>
      <Bubble f={f} start={b} endF={at("b1", 0.35)} x={760} y={900} text="¡AYUDA! 🆘" size={56} />
      <Banner f={f} start={at("b1", 0.42)} endF={at("b1", 0.7) - 2} text={"2 AMETRALLADORAS"} y={640} size={84} color="#FFE27A" />
      <Banner f={f} start={at("b1", 0.7)} text="10.000 BALAS" y={640} size={110} color="#FF7A59" rot={3} />
    </AbsoluteFill>
  );
};

/** Balas que salen del arma hacia la derecha y fallan. */
const Bullets: React.FC<{ f: number; a: number; b: number; x: number; y: number; spread?: number }> = ({ f, a, b, x, y, spread = 300 }) =>
  f < a || f > b + 30 ? null : (
    <>
      {Array.from({ length: 16 }).map((_, i) => {
        const t0 = a + i * 5;
        if (f < t0 || f > t0 + 30 || t0 > b) return null;
        const p = (f - t0) / 30, ang = (rnd(i + 3) - 0.5) * 0.6;
        return <div key={i} style={{ position: "absolute", left: x + p * 1100, top: y + p * 1100 * ang - (rnd(i) - 0.5) * spread * p, width: 46, height: 8, borderRadius: 4, background: "linear-gradient(90deg,transparent,#FFE27A)", transform: `rotate(${ang * 57}deg)` }} />;
      })}
    </>
  );

const Batalla: React.FC<S> = ({ f }) => {
  const c2 = L("c2").from, c3 = L("c3").from;
  const fire2 = at("c2", 0.42), jam = at("c2", 0.66);
  if (f < c2 - 8) {
    const sc = ease(f, at("c1", 0.12), at("c1", 0.6), 0, 1);
    return (
      <AbsoluteFill>
        <Outback f={f}>
          {Array.from({ length: 10 }).map((_, i) => {
            const ang = (i / 10) * Math.PI * 2 + 0.3, r = sc * (300 + rnd(i) * 300);
            return <Emu key={i} x={680 + Math.cos(ang) * r} y={1250 + Math.sin(ang) * r * 0.45} s={0.6} f={f} run={sc > 0 && sc < 1 ? 1 : 0.2} flip={Math.cos(ang) < 0} seed={i} />;
          })}
          <Gun x={170} y={1650} s={1} f={f} firing={f > at("c1", 0.35) && f < at("c1", 0.85)} />
          <Bullets f={f} a={at("c1", 0.35)} b={at("c1", 0.85)} x={320} y={1560} />
        </Outback>
        <Banner f={f} start={at("c1", 0.12)} endF={at("c1", 0.66)} text={"SE SEPARAN\nEN GRUPITOS 🏃"} y={620} size={84} color="#9BE3FF" />
        <Banner f={f} start={at("c1", 0.7)} text="FALLAN 🎯❌" y={640} size={110} color="#FF7A59" rot={-4} />
      </AbsoluteFill>
    );
  }
  if (f < c3 - 8) {
    const flee = f >= jam + 20;
    return (
      <AbsoluteFill style={{ transform: `translate(${shake(f, fire2, jam - fire2, 6)}px,0)` }}>
        <Outback f={f}>
          {Array.from({ length: 22 }).map((_, i) => {
            const row = i % 4;
            const x0 = 560 + (i % 6) * 90 + row * 30;
            const x = flee ? x0 + ease(f, jam + 20 + i * 2, jam + 90 + i * 2, 0, 900) : ease(f, c2, at("c2", 0.4), x0 + 500, x0);
            return <Emu key={i} x={x} y={1050 + row * 110} s={0.42 + row * 0.12} f={f} run={flee || f < at("c2", 0.4) ? 1 : 0} flip={!flee} seed={i} />;
          })}
          <Gun x={200} y={1700} s={1.2} f={f} firing={f >= fire2 && f < jam} smoke={f >= jam ? ease(f, jam, jam + 60, 0.1, 1) : 0} />
          <Person x={110} ground={1760} h={330} look={SOLDIER} f={f} expr={f >= jam ? "shock" : "neutral"} pose={f >= jam ? "cry" : "idle"} seed={4} />
        </Outback>
        <Banner f={f} start={at("c2", 0.1)} endF={fire2 - 2} text="EMBOSCADA: 1.000" y={640} size={86} color="#FFE27A" />
        <Banner f={f} start={jam} text="¡TRABADA! 🔧" y={640} size={96} color="#FF7A59" rot={3} />
      </AbsoluteFill>
    );
  }
  const tx = ease(f, c3, end("c3") + 20, 120, 560);
  const bump = Math.abs(Math.sin(f / 4)) * 16 * (f >= at("c3", 0.55) ? 1.8 : 1);
  return (
    <AbsoluteFill>
      <Outback f={f}>
        {[0, 1, 2, 3].map((i) => <Emu key={i} x={ease(f, c3, end("c3") + 20, 640 + i * 90, 1180 + i * 160)} y={1300 + (i % 2) * 90} s={0.7} f={f} run={1} seed={i} />)}
        <div style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${-bump}px) rotate(${Math.sin(f / 3) * 3}deg)`, transformOrigin: `${tx}px 1500px` }}>
          <Truck x={tx} y={1520} s={1.05} f={f} />
          <Person x={tx - 90} ground={1300} h={190} look={SOLDIER2} f={f} expr={f >= at("c3", 0.55) ? "worried" : "neutral"} seed={5} shadow={false} />
        </div>
        {Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ position: "absolute", left: tx - 260 - i * 50, top: 1480 - i * 12 + Math.sin(f / 5 + i) * 10, width: 60 + i * 14, height: 60 + i * 14, borderRadius: "50%", background: "rgba(200,140,90,0.5)" }} />)}
      </Outback>
      <Banner f={f} start={at("c3", 0.3)} endF={at("c3", 0.62)} text={"NO LOS\nALCANZA 🚚💨"} y={620} size={90} color="#9BE3FF" />
      <Banner f={f} start={at("c3", 0.66)} text="BACHES 🤕" y={640} size={120} color="#FFE27A" rot={-3} />
    </AbsoluteFill>
  );
};

const Final: React.FC<S> = ({ f }) => {
  const d1 = L("d1").from, d2 = L("d2").from, d3 = L("d3").from;
  const card = at("d1", 0.45);
  const n1 = Math.round(ease(f, card, card + 50, 0, 986)), n2 = Math.round(ease(f, at("d1", 0.72), at("d1", 0.72) + 50, 0, 9860));
  return (
    <AbsoluteFill>
      <Outback f={f} dusk>
        {f < d2
          ? [0, 1, 2].map((k) => (
              <Person key={k} x={ease(f, d1 + 20, d1 + 220, 460 + k * 160, -200 + k * 160)} ground={GROUND + k * 20} h={300} look={k % 2 ? SOLDIER2 : SOLDIER} f={f} expr="sad" pose={k === 1 ? "hold" : "idle"} flip seed={k + 4} hop={Math.abs(Math.sin(f / 6 + k)) * 8}>
                {k === 1 ? <g><line x1={0} y1={0} x2={0} y2={-120} stroke={INK} strokeWidth={6} /><path d="M0 -120 L70 -105 L0 -80Z" fill="#fff" stroke={INK} strokeWidth={4} /></g> : null}
              </Person>
            ))
          : Array.from({ length: 7 }).map((_, i) => <Emu key={i} x={110 + i * 145} y={1380 + (i % 2) * 70} s={0.75} f={f} happy seed={i} flip={i % 2 === 1} />)}
        {f >= d3 ? <Person x={880} ground={1480} h={440} look={{ ...SOLDIER, hair: "#2A2E22", shirt: "#6E6A3A" }} f={f} expr="talk" pose="point" seed={7} /> : null}
      </Outback>
      <Banner f={f} start={d1 + 6} endF={card - 2} text="RETIRADA 🏳️" y={640} size={110} color="#fff" />
      {f >= card && f < d2 ? (
        <div style={{ position: "absolute", left: 110, right: 110, top: 640, transform: `scale(${pop(f, card)}) rotate(-2deg)`, background: "rgba(14,10,24,0.92)", border: "8px solid #FFE27A", borderRadius: 34, padding: "26px 0", textAlign: "center", fontFamily: FONT, color: "#fff" }}>
          <div style={{ fontSize: 96, color: "#9BF0A8" }}>{n1.toLocaleString("es-PE")} 🐦</div>
          <div style={{ fontSize: 44, color: "#C9C2DC" }}>emús</div>
          {f >= at("d1", 0.72) ? <div style={{ fontSize: 96, color: "#FF7A59", marginTop: 10 }}>{n2.toLocaleString("es-PE")} 💥</div> : null}
          {f >= at("d1", 0.72) ? <div style={{ fontSize: 44, color: "#C9C2DC" }}>balas</div> : null}
        </div>
      ) : null}
      <Banner f={f} start={d2 + 2} endF={d3 - 2} text={"10 BALAS\n= 1 EMÚ"} y={620} size={130} color="#FFE27A" />
      <Banner f={f} start={at("d3", 0.5)} text={"¿EMÚS\nANTIBALAS? 🛡️"} y={620} size={100} color="#9BE3FF" rot={3} />
      <Flashes f={f} a={d2} b={d2 + 60} x0={100} x1={980} y0={1200} y1={1450} color="#FFE27A" />
    </AbsoluteFill>
  );
};

const Cierre: React.FC<S> = ({ f }) => {
  const a = L("z1").from;
  const close = ease(f, end("z1") + 30, TOTAL_FRAMES - 6, 0, 1);
  return (
    <AbsoluteFill>
      <Outback f={f}>
        <div style={{ position: "absolute", left: 360, top: 1340, width: 360, height: 180, background: "linear-gradient(180deg,#FFCB3D,#E0A82A)", border: `8px solid ${INK}`, borderRadius: 10, fontFamily: FONT, fontSize: 110, color: INK, textAlign: "center", lineHeight: "170px" }}>1</div>
        <Emu x={540} y={1345} s={1.3} f={f} happy medal />
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: ((f - a) * (3 + rnd(i + 2) * 4) + rnd(i + 5) * 1900) % 1900, width: 16, height: 26, background: ["#FFE27A", "#FF7A59", "#2F6BFF", "#5BD66A"][i % 4], transform: `rotate(${f * 6 + i * 40}deg)` }} />
        ))}
      </Outback>
      <Banner f={f} start={a + 4} text={"¿QUIÉN GANÓ\nDE VERDAD?"} y={620} size={100} color="#FFE27A" />
      <CommentChip f={f} start={at("z1", 0.55)} text="💬 Ganaron los ___" y={900} />
      <Lids t={close} />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, granja: Granja, plan: Plan, batalla: Batalla, final: Final, cierre: Cierre };
const ORDER = ["hook", "granja", "plan", "batalla", "final", "cierre"];

const SFX: [number, string, number][] = [
  [0, "wind.wav", 0.35],
  [at("h1", 0.55), "gun.wav", 0.35],
  [at("h1", 0.84), "thud.wav", 0.6],
  [L("h2").from, "@whoosh.wav", 0.4],
  [at("h2", 0.55), "thud.wav", 0.5],
  [L("a2").from, "patter.wav", 0.7],
  [L("a2").from + 40, "patter.wav", 0.6],
  [at("a2", 0.74), "@bonk.wav", 0.4],
  [L("b1").from, "patter.wav", 0.4],
  [at("b1", 0.4), "thud.wav", 0.5],
  [at("b1", 0.7), "@plop.wav", 0.5],
  [at("c1", 0.12), "patter.wav", 0.7],
  [at("c1", 0.35), "gun.wav", 0.6],
  [at("c1", 0.6), "gun.wav", 0.5],
  [at("c1", 0.7), "boing.wav", 0.5],
  [L("c2").from, "patter.wav", 0.6],
  [at("c2", 0.42), "gun.wav", 0.7],
  [at("c2", 0.66), "jam.wav", 0.9],
  [at("c2", 0.66) + 20, "patter.wav", 0.7],
  [L("c3").from, "engine.wav", 0.6],
  [L("c3").from + 150, "engine.wav", 0.6],
  [at("c3", 0.66), "boing.wav", 0.6],
  [L("d1").from, "@whoosh.wav", 0.35],
  [at("d1", 0.45), "@beep.wav", 0.4],
  [at("d1", 0.72), "@beep.wav", 0.4],
  [L("d2").from, "thud.wav", 0.6],
  [at("d3", 0.5), "boing.wav", 0.5],
  [L("z1").from, "crowd.wav", 0.4],
  [at("z1", 0.55), "@plop.wav", 0.5],
];

export const EmusShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ShortShell
      f={f} S="s03" lines={LINES} scenes={SCENES} order={ORDER} sfx={SFX} shrinkAt={at("h1", 0.42)}
      musicVol={(fr) => (fr >= at("c2", 0.66) && fr < at("c2", 0.66) + 40 ? 0.03 : 0.13)}
      title={<>¿Un ejército <span style={{ color: "#FFD23F" }}>perdió una guerra</span> contra pájaros?</>}
    />
  );
};

export const EmusComposition = () => <Composition id="ShortEmus" component={EmusShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;
