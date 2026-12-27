// Short 02 (vertical): ¿Y si fueras el mejor futbolista del mundo por un día?
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ease, fadeIn, FONT, FPS, INK, LOOKS, Person, pop } from "../v03/kit";
import type { Look } from "../v03/kit";
import { Room, Street, Window } from "../v05/kit05";
import { Dog, HandPhone } from "../v07/kit07";
import { Banner, Bubble, Captions, HookTitle, Lids, rnd, shake, timing, VVignette, VW, VH } from "../shorts/kitV";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const { L, at, end } = timing(LINES);
const STAR: Look = { ...LOOKS.tu, shirt: "#2F6BFF", pants: "#F4F4F8" };
const KEEPER: Look = { skin: "#C98C63", hair: "#1E1410", shirt: "#FFC233", pants: "#2E3545", style: "spiky" };
const FAN: Look[] = [LOOKS.cajero, LOOKS.nina, LOOKS.amigo, LOOKS.senora, LOOKS.cajera, LOOKS.vecino, LOOKS.timido];
const MIDNIGHT = at("f2", 0.72);

/** Mundo horizontal 1920x1080 escalado al alto del vertical; cx = x izquierda visible (ancho visible ≈ 607). */
const SC = VH / 1080;
const Wide: React.FC<{ cx: number; children: React.ReactNode }> = ({ cx, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `translateX(${-cx * SC}px) scale(${SC})` }}>{children}</div>
);

const Aura: React.FC<{ f: number; x: number; y: number; r: number; o?: number }> = ({ f, x, y, r, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", opacity: o * (0.8 + 0.2 * Math.sin(f / 6)), background: "radial-gradient(circle, rgba(255,220,90,0.75), rgba(255,190,40,0.25) 45%, transparent 70%)" }} />
  );

const Trophy: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg style={{ position: "absolute", left: x - 40 * s, top: y - 100 * s, width: 80 * s, height: 100 * s, overflow: "visible" }} viewBox="0 0 80 100">
    <path d="M18 8 H62 Q62 48 40 56 Q18 48 18 8Z" fill="#FFCB3D" stroke={INK} strokeWidth={4} />
    <path d="M18 14 Q2 14 6 28 Q10 38 22 38 M62 14 Q78 14 74 28 Q70 38 58 38" fill="none" stroke={INK} strokeWidth={4} />
    <rect x={34} y={56} width={12} height={20} fill="#E0A82A" stroke={INK} strokeWidth={4} />
    <rect x={20} y={76} width={40} height={14} rx={3} fill="#8A5A3A" stroke={INK} strokeWidth={4} />
    <ellipse cx={30} cy={22} rx={5} ry={10} fill="#fff" opacity={0.6} />
  </svg>
);

const Ball: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 30, rot = 0 }) => (
  <svg style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, overflow: "visible", transform: `rotate(${rot}deg)` }} viewBox="-50 -50 100 100">
    <circle r={46} fill="#fff" stroke={INK} strokeWidth={6} />
    <polygon points="0,-16 15,-5 9,13 -9,13 -15,-5" fill={INK} />
    {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 -16 L0 -44" stroke={INK} strokeWidth={5} transform={`rotate(${a})`} />)}
  </svg>
);

const Flashes: React.FC<{ f: number; a: number; b: number; x0: number; x1: number; y0: number; y1: number; seed?: number }> = ({ f, a, b, x0, x1, y0, y1, seed = 0 }) =>
  f < a || f > b ? null : (
    <>
      {Array.from({ length: 8 }).map((_, i) => {
        const p = (f + i * 7 + seed) % 23;
        if (p > 4) return null;
        return <div key={i} style={{ position: "absolute", left: x0 + rnd(i + seed + Math.floor(f / 23)) * (x1 - x0) - 30, top: y0 + rnd(i * 3 + seed + Math.floor(f / 23)) * (y1 - y0) - 30, width: 60, height: 60, borderRadius: "50%", background: "radial-gradient(circle,#fff,rgba(255,255,255,0.6) 30%,transparent 70%)", opacity: 1 - p / 5 }} />;
      })}
    </>
  );

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => {
  const h2 = L("h2").from;
  const followers = Math.round(ease(f, h2 + 10, at("h2", 0.45), 0, 300000000));
  return (
    <AbsoluteFill>
      <Wide cx={ease(f, 0, end("h2"), 1060, 1120)}>
        <Room floorY={800}>
          <Window x={1440} y={150} w={260} h={260} f={f} />
          <div style={{ position: "absolute", left: 1080, top: 330, width: 330, height: 18, background: "#8A5A3A", border: `4px solid ${INK}` }} />
          {[1120, 1190, 1260, 1340].map((x, i) => <Trophy key={x} x={x} y={330} s={0.8 + (i % 2) * 0.2} />)}
          <Aura f={f} x={1360} y={640} r={260} o={fadeIn(f, 20, 30)} />
          <Person x={1360} ground={800} h={330} look={STAR} f={f} expr={f < at("h1", 0.35) ? "shock" : "happy"} pose={f < at("h1", 0.35) ? "idle" : "open"} seed={1} />
        </Room>
      </Wide>
      <Banner f={f} start={at("h1", 0.72)} endF={h2 + 4} text={"SOLO POR\n24 HORAS"} y={760} size={100} color="#FFE27A" />
      {f >= h2 ? (
        <div style={{ position: "absolute", left: 140, top: 860, width: 800, transform: `translateY(${(1 - pop(f, h2)) * 600}px) rotate(-3deg)` }}>
          <div style={{ background: "#14121C", border: `10px solid ${INK}`, borderRadius: 60, padding: "50px 34px", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ fontFamily: FONT, fontSize: 40, color: "#9AA0B8", textAlign: "center" }}>seguidores</div>
            <div style={{ fontFamily: FONT, fontSize: 92, color: "#fff", textAlign: "center" }}>{followers.toLocaleString("es-PE")}</div>
            {f >= at("h2", 0.62) ? (
              <div style={{ marginTop: 24, background: "#2A2838", borderRadius: 28, padding: "20px 26px", fontFamily: FONT, fontSize: 40, color: "#fff", transform: `scale(${pop(f, at("h2", 0.62))})` }}>
                💬 <b style={{ color: "#FF8FB1" }}>Mamá:</b> ¿ya desayunaste?
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Pan: React.FC<S> = ({ f }) => {
  const p1 = L("p1").from, p2 = L("p2").from;
  const cx = ease(f, p1, p1 + 120, 820, 1020);
  const shots = [at("p2", 0.02), at("p2", 0.22), at("p2", 0.4)];
  const cold = f >= at("p2", 0.8);
  return (
    <AbsoluteFill>
      <Wide cx={cx}>
        <Street f={f}>
          <div style={{ position: "absolute", left: 1170, top: 448, width: 300, height: 56, background: "#B5533C", border: `5px solid ${INK}`, borderRadius: 12, fontFamily: FONT, fontSize: 36, color: "#FFF1D6", textAlign: "center", lineHeight: "48px" }}>PANADERÍA 🥖</div>
          {/* fans detrás */}
          {Array.from({ length: 2 }).map((_, row) =>
            Array.from({ length: 5 }).map((_, i) => {
              const k = row * 5 + i;
              const enter = ease(f, p1 + 10 + k * 4, p1 + 50 + k * 4, -400, 0);
              return (
                <div key={k} style={{ transform: `translateX(${enter}px)` }}>
                  <Person x={880 + i * 52 + row * 26} ground={790 - row * 16} h={230 - row * 20} look={FAN[k % FAN.length]} f={f + k * 9} expr="love" pose="hold" seed={k + 3} hop={Math.abs(Math.sin((f + k * 13) / 7)) * 8}>
                    <HandPhone />
                  </Person>
                </div>
              );
            }),
          )}
          <Person x={1150} ground={805} h={300} look={STAR} f={f} expr={f < p2 ? "happy" : cold ? "sad" : "shy"} pose="hold" seed={1}>
            <g transform="translate(-30 -20) scale(0.6)">
              <path d="M8 50 Q4 14 60 10 Q116 14 112 50 Q110 62 96 62 L24 62 Q10 62 8 50Z" fill={cold ? "#C9B59A" : "#E0A050"} stroke={INK} strokeWidth={6} />
            </g>
          </Person>
          {f >= p2 ? (
            <>
              <Person x={1330} ground={805} h={300} look={LOOKS.casero} f={f} expr="love" pose="hold" seed={6}><HandPhone /></Person>
              {f >= shots[1] ? <Person x={1440} ground={805} h={200} look={LOOKS.nina} f={f} expr="love" pose="hold" seed={7}><HandPhone /></Person> : null}
              {f >= shots[2] ? <Dog x={1520} y={805} s={0.55} f={f} /> : null}
            </>
          ) : null}
        </Street>
      </Wide>
      <Flashes f={f} a={p1 + 40} b={end("p2")} x0={60} x1={560} y0={760} y1={1250} />
      <Banner f={f} start={at("p1", 0.6)} endF={p2 - 2} text="2.000 FANS 📱" y={620} size={96} color="#FFE27A" />
      <Bubble f={f} start={shots[0]} endF={shots[1] - 4} x={560} y={830} text="¿Una foto?" />
      <Bubble f={f} start={shots[1]} endF={shots[2] - 4} x={750} y={1000} text="¡Una foto!" />
      <Bubble f={f} start={shots[2]} endF={at("p2", 0.78)} x={860} y={1180} text="¡Guau! 📸" />
      {cold ? (
        <>
          <Banner f={f} start={at("p2", 0.8)} text="PAN FRÍO 🥶" y={620} size={100} color="#9BE3FF" rot={3} />
          <Flashes f={f} a={at("p2", 0.8)} b={end("p2") + 30} x0={300} x1={800} y0={900} y1={1300} seed={9} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const Gol: React.FC<S> = ({ f }) => {
  const g1 = L("g1").from, k1 = at("g2", 0.02), land1 = k1 + 50, k2 = at("g2", 0.5), land2 = k2 + 30;
  const cx = f < k1 ? 300 : f < k2 ? ease(f, k1, land1, 300, 640) : ease(f, k2 - 30, k2, 640, 880);
  const juggle = f < k1 ? Math.abs(Math.sin((f - g1) / 9)) : 0;
  const kicking = (f >= k1 - 6 && f < k1 + 12) || (f >= k2 - 6 && f < k2 + 12);
  const youX = f < k2 - 30 ? 450 : 960;
  // lata: de tu pie al tacho
  const t1 = ease(f, k1, land1, 0, 1);
  const canX = 470 + t1 * 640, canY = 780 - Math.sin(t1 * Math.PI) * 340 + (t1 >= 1 ? 30 : 0);
  // piedra: a la ventana del vecino (casa en x 1140, ventana ~ (1240, 520))
  const t2 = ease(f, k2, land2, 0, 1);
  const broke = f >= land2;
  return (
    <AbsoluteFill>
      <Wide cx={cx}>
        <Street f={f}>
          {/* tacho */}
          <div style={{ position: "absolute", left: 1080, top: 720, width: 80, height: 90, background: "linear-gradient(90deg,#3E7A4A,#5AA06A)", border: `5px solid ${INK}`, borderRadius: "6px 6px 14px 14px" }} />
          {broke ? (
            <svg style={{ position: "absolute", left: 1190, top: 510, width: 90, height: 90 }} viewBox="0 0 90 90">
              {[[45, 45, 5, 10], [45, 45, 85, 20], [45, 45, 20, 85], [45, 45, 80, 80], [45, 45, 45, 0]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={INK} strokeWidth={4} />)}
            </svg>
          ) : null}
          {broke && f > land2 + 15 ? <Person x={1235} ground={640} h={150} look={LOOKS.vecino} f={f} expr="worried" seed={8} shadow={false} /> : null}
          <Person x={youX} ground={805} h={300} look={STAR} f={f} expr={broke ? "shy" : "happy"} pose={kicking ? "point" : "idle"} lean={kicking ? -10 : 0} seed={1} />
          <Aura f={f} x={youX} y={700} r={200} o={0.6} />
          {f < k1 ? <Ball x={480} y={790 - juggle * 140} r={22} rot={f * 9} /> : null}
          {f >= k1 && f < land1 + 40 ? (
            <div style={{ position: "absolute", left: canX - 14, top: canY - 20, width: 28, height: 40, background: "linear-gradient(90deg,#C8202A,#FF5A5A,#C8202A)", border: `4px solid ${INK}`, borderRadius: 6, transform: `rotate(${t1 * 720}deg)`, opacity: t1 >= 1 ? 1 - (f - land1) / 40 : 1 }} />
          ) : null}
          {f >= k1 && f < land1 + 60 ? (
            <div style={{ position: "absolute", left: 600, top: 470, fontFamily: FONT, fontSize: 40, color: "#fff", WebkitTextStroke: "6px #12101A", paintOrder: "stroke fill", opacity: fadeIn(f, k1 + 10) }}>←  40 m  →</div>
          ) : null}
          {f >= k2 && f < land2 ? <div style={{ position: "absolute", left: 980 + t2 * 255 - 12, top: 790 - t2 * 260 - Math.sin(t2 * Math.PI) * 90 - 12, width: 24, height: 20, background: "#8A8A90", border: `4px solid ${INK}`, borderRadius: "40%" }} /> : null}
        </Street>
      </Wide>
      <Banner f={f} start={at("g1", 0.45)} endF={k1 - 2} text={"TODO LO QUE\nPATEAS, ENTRA ⚽"} y={660} size={84} color="#9BF0A8" />
      {f >= land1 && f < k2 - 20 ? <Banner f={f} start={land1} text="¡ADENTRO! 🗑️" y={680} size={96} color="#FFE27A" /> : null}
      <Bubble f={f} start={land2 + 20} x={700} y={900} text="¡OYE!" size={60} />
      <Banner f={f} start={at("g2", 0.88)} text="PERDÓN 🙏" y={680} size={110} color="#fff" rot={4} />
    </AbsoluteFill>
  );
};

const Contrato: React.FC<S> = ({ f }) => {
  const drink = at("c1", 0.55), rich = at("c1", 0.72);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%,#3A3652,#14121C 70%)" }}>
      {[160, 920].map((x, k) => (
        <div key={x}>
          <div style={{ position: "absolute", left: x - 90, top: 520, width: 180, height: 220, background: "linear-gradient(180deg,#FFFBEA,#E8E2C8)", border: `6px solid ${INK}`, borderRadius: 14, boxShadow: "0 0 80px rgba(255,250,220,0.6)" }} />
          <div style={{ position: "absolute", left: x - 6, top: 740, width: 12, height: 500, background: "#2A2838" }} />
          <div style={{ position: "absolute", left: x + (k ? -360 : 0), top: 560, width: 360, height: 700, background: `linear-gradient(${k ? 250 : 110}deg,rgba(255,250,220,0.18),transparent)` }} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, bottom: 0, background: "linear-gradient(180deg,#24222E,#14121C)" }} />
      <Person x={540} ground={1330} h={520} look={STAR} f={f} expr={f >= rich ? "love" : f >= drink ? "happy" : "neutral"} pose={f >= drink - 30 && f < rich ? "hold" : "idle"} seed={1}>
        <g transform="translate(-14 -60)">
          <rect x={0} y={0} width={28} height={70} rx={8} fill="rgba(160,215,255,0.85)" stroke={INK} strokeWidth={4} />
          <rect x={6} y={-12} width={16} height={14} fill="#2F6BFF" stroke={INK} strokeWidth={3} />
        </g>
      </Person>
      <div style={{ position: "absolute", left: 200, top: 1180, width: 680, height: 50, background: "#8A5A3A", border: `6px solid ${INK}`, borderRadius: 10 }} />
      {/* cámara */}
      <div style={{ position: "absolute", left: 20, top: 1080, width: 170, height: 110, background: "#2A2C34", border: `6px solid ${INK}`, borderRadius: 16 }}>
        <div style={{ position: "absolute", right: -50, top: 22, width: 60, height: 60, borderRadius: "50%", background: "#14121C", border: `6px solid ${INK}` }} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 1000, fontFamily: FONT, fontSize: 44, color: "#FF4D4D", opacity: Math.floor(f / 20) % 2 ? 1 : 0.3 }}>● REC</div>
      <Bubble f={f} start={drink} endF={rich - 4} x={700} y={820} text="glu glu glu" />
      {f >= rich ? Array.from({ length: 22 }).map((_, i) => {
        const y = ((f - rich) * (6 + rnd(i) * 5) + rnd(i + 3) * 400) - 400;
        return <div key={i} style={{ position: "absolute", left: rnd(i + 7) * 1000, top: y, fontSize: 70, transform: `rotate(${Math.sin((f + i * 20) / 10) * 30}deg)` }}>💵</div>;
      }) : null}
      <Banner f={f} start={at("c1", 0.12)} endF={drink - 4} text={"1 MILLÓN\nPOR TOMAR AGUA"} y={640} size={86} color="#9BF0A8" />
      <Banner f={f} start={rich} text="$1.000.000" y={660} size={130} color="#9BF0A8" rot={-4} />
    </AbsoluteFill>
  );
};

/** Estadio de noche visto desde el punto penal. */
const Stadium: React.FC<{ f: number; children?: React.ReactNode; party?: boolean }> = ({ f, children, party }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(180deg,#070B1E,#16224A 40%,#1E2E5A 55%)" }}>
    {/* tribunas con público */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 380, height: 420, background: "linear-gradient(180deg,#232845,#1A1E36)" }}>
      {Array.from({ length: 140 }).map((_, i) => {
        const x = (i % 20) * 56 + (Math.floor(i / 20) % 2) * 28, y = Math.floor(i / 20) * 58 + 10;
        const jump = party ? Math.abs(Math.sin((f + i * 7) / 6)) * 14 : Math.abs(Math.sin((f + i * 13) / 17)) * 4;
        return <div key={i} style={{ position: "absolute", left: x, top: y - jump, width: 30, height: 30, borderRadius: "50% 50% 30% 30%", background: ["#FF5A5A", "#2F6BFF", "#FFE27A", "#F4F4F8", "#5BD66A"][i % 5], opacity: 0.85 }} />;
      })}
    </div>
    {/* reflectores */}
    {[80, 1000].map((x, k) => (
      <div key={x}>
        <div style={{ position: "absolute", left: x - 60, top: 230, width: 120, height: 60, background: "#F4F4F8", borderRadius: 12, boxShadow: "0 0 80px 30px rgba(255,255,230,0.7)" }} />
        <div style={{ position: "absolute", left: x - 400, top: 260, width: 800, height: 1400, background: "linear-gradient(180deg,rgba(255,255,230,0.18),transparent 70%)", clipPath: k ? "polygon(48% 0,52% 0,20% 100%,-20% 100%)" : "polygon(48% 0,52% 0,120% 100%,80% 100%)" }} />
      </div>
    ))}
    {/* cancha */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 800, bottom: 0, background: "repeating-linear-gradient(180deg,#2E8A3E 0 110px,#36A048 110px 220px)" }} />
    <div style={{ position: "absolute", left: 150, right: 150, top: 960, height: 6, background: "rgba(255,255,255,0.8)" }} />
    <div style={{ position: "absolute", left: 535, top: 1290, width: 14, height: 10, borderRadius: "50%", background: "#fff" }} />
    {/* arco */}
    <div style={{ position: "absolute", left: 300, top: 760, width: 480, height: 200, border: "12px solid #F4F4F8", borderBottom: "none", background: "repeating-linear-gradient(45deg,rgba(255,255,255,0.25) 0 2px,transparent 2px 22px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.25) 0 2px,transparent 2px 22px)" }} />
    {children}
  </div>
);

const Final: React.FC<S> = ({ f }) => {
  const kick = at("f3", 0.38), slip = at("f4", 0.08), goal = at("f4", 0.32);
  const star = f < MIDNIGHT;
  const tb = ease(f, kick, goal, 0, 1);
  const ballX = 540 + tb * 70, ballY = 1290 - tb * 340, ballR = 34 - tb * 18;
  const keeperFall = ease(f, slip, slip + 14, 0, 1);
  const sh = shake(f, goal, 40, 14);
  const clock = f < MIDNIGHT ? "23:59" : "00:00";
  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px,${sh}px)` }}>
      <Stadium f={f} party={f >= goal}>
        <div style={{ position: "absolute", left: 300 + 240 - keeperFall * 40, top: 960, transformOrigin: "50% 100%", transform: `rotate(${keeperFall * -85}deg)` }}>
          <Person x={0} ground={0} h={210} look={KEEPER} f={f} expr={keeperFall > 0 ? "shock" : "neutral"} pose={keeperFall > 0 ? "open" : "idle"} seed={9} />
        </div>
        {f < kick ? <Ball x={540} y={1290} r={34} /> : <Ball x={ballX} y={ballY} r={ballR} rot={tb * 200} />}
        {f >= kick && f < goal ? <div style={{ position: "absolute", left: ballX + ballR + 6, top: ballY - 30, fontSize: 56 }}>🐌</div> : null}
        <Aura f={f} x={540} y={1320} r={330} o={star ? 1 : ease(f, MIDNIGHT, MIDNIGHT + 20, 1, 0)} />
        <Person x={540} ground={1500} h={430} look={STAR} f={f} expr={f >= goal ? "happy" : f >= MIDNIGHT ? "shock" : "talk"} pose={f >= goal ? "open" : f >= kick - 6 && f < kick + 10 ? "point" : "idle"} seed={1} />
      </Stadium>
      {/* marcador */}
      <div style={{ position: "absolute", right: 40, top: 360, background: "rgba(10,12,24,0.9)", border: "5px solid #fff", borderRadius: 16, padding: "8px 22px", fontFamily: FONT, fontSize: 40, color: "#fff", textAlign: "center" }}>
        <div>{f >= goal ? "1 - 0" : "0 - 0"}</div>
        <div style={{ color: f >= MIDNIGHT ? "#FF5A5A" : "#FFE27A", fontSize: 46 }}>🕛 {clock}</div>
      </div>
      {f >= MIDNIGHT && f < MIDNIGHT + 20 ? <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 1 - (f - MIDNIGHT) / 20 }} /> : null}
      <Banner f={f} start={at("f1", 0.45)} endF={L("f2").from - 2} text={"90.000\nGRITAN TU NOMBRE"} y={640} size={84} color="#FFE27A" />
      <Banner f={f} start={at("f2", 0.3)} endF={MIDNIGHT - 2} text="ÚLTIMO MINUTO: PENAL" y={640} size={80} color="#fff" />
      <Banner f={f} start={MIDNIGHT} endF={L("f3").from + 40} text="00:00" y={620} size={180} color="#FF5A5A" rot={0} />
      <Banner f={f} start={at("f3", 0.6)} endF={goal - 2} text="LENTÍSIMA..." y={640} size={96} color="#9BE3FF" />
      <Banner f={f} start={goal} endF={at("f4", 0.66)} text="¡GOOOL!" y={600} size={170} color="#FFE27A" />
      <Banner f={f} start={at("f4", 0.68)} text={"EL GOL MÁS FEO\nDE LA HISTORIA"} y={620} size={86} color="#fff" rot={3} />
    </AbsoluteFill>
  );
};

const Cierre: React.FC<S> = ({ f }) => {
  const a = L("z1").from;
  const close = ease(f, end("z1") + 30, TOTAL_FRAMES - 6, 0, 1);
  return (
    <AbsoluteFill>
      <Stadium f={f} party>
        <Person x={540} ground={1500} h={460} look={LOOKS.tu} f={f} expr="happy" pose={Math.floor(f / 18) % 2 ? "wave" : "open"} seed={1} />
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: ((f - a) * (3 + rnd(i + 2) * 4) + rnd(i + 5) * 1900) % 1900, width: 16, height: 26, background: ["#FFE27A", "#FF5A5A", "#2F6BFF", "#5BD66A"][i % 4], transform: `rotate(${f * 6 + i * 40}deg)` }} />
        ))}
      </Stadium>
      <Banner f={f} start={a + 4} text={"¿QUÉ HARÍAS TÚ\nCON UN DÍA ASÍ?"} y={620} size={92} color="#FFE27A" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center", transform: `scale(${pop(f, at("z1", 0.55))})` }}>
        <div style={{ background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, padding: "18px 40px", fontFamily: FONT, fontSize: 52, color: INK }}>💬 Yo haría ___</div>
      </div>
      <Lids t={close} />
    </AbsoluteFill>
  );
};

// ---------- montaje ----------
const SCENES: Record<string, React.FC<S>> = { hook: Hook, pan: Pan, gol: Gol, contrato: Contrato, final: Final, cierre: Cierre };
const ORDER = ["hook", "pan", "gol", "contrato", "final", "cierre"];
const START: Record<string, number> = {};
ORDER.forEach((s, i) => (START[s] = i === 0 ? 0 : LINES.find((l) => l.scene === s)!.from - 14));

const SFX: [number, string, number][] = [
  [at("h1", 0.35), "plop.wav", 0.4],
  [L("h2").from, "whoosh.wav", 0.4],
  [at("h2", 0.62), "beep.wav", 0.4],
  [L("p1").from + 40, "s02/sfx/crowd.wav", 0.35],
  ...[0.02, 0.22, 0.4].map((k) => [at("p2", k), "s02/sfx/shutter.wav", 0.6] as [number, string, number]),
  [at("p2", 0.8), "bonk.wav", 0.4],
  [at("g2", 0.02), "s02/sfx/kick.wav", 0.8],
  [at("g2", 0.02) + 50, "plop.wav", 0.5],
  [at("g2", 0.5), "s02/sfx/kick.wav", 0.8],
  [at("g2", 0.5) + 30, "s02/sfx/glass.wav", 0.7],
  [at("c1", 0.55), "plop.wav", 0.35],
  [at("c1", 0.72), "s02/sfx/cash.wav", 0.6],
  [L("f1").from, "s02/sfx/crowd.wav", 0.6],
  [L("f2").from, "s02/sfx/whistle.wav", 0.4],
  [MIDNIGHT, "s02/sfx/slowdown.wav", 0.7],
  [at("f3", 0.38), "s02/sfx/kick.wav", 0.6],
  [at("f4", 0.08), "s02/sfx/boing.wav", 0.6],
  [at("f4", 0.32), "s02/sfx/crowd.wav", 0.9],
  [at("f4", 0.32) + 60, "s02/sfx/crowd.wav", 0.6],
  [L("z1").from, "plop.wav", 0.4],
];

export const FutbolistaShort: React.FC = () => {
  const f = useCurrentFrame();
  let scene = ORDER[0];
  for (const s of ORDER) if (f >= START[s]) scene = s;
  const Scene = SCENES[scene];
  const t = scene === "hook" ? 1 : fadeIn(f, START[scene], 10);
  const opened = ease(f, 6, 70, 0, 1);
  const big = ease(f, at("h1", 0.5), at("h1", 0.5) + 20, 1, 0);
  return (
    <AbsoluteFill style={{ background: "#05040A", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: t, transform: `scale(${1.03 - 0.03 * t})`, filter: f < 80 ? `blur(${(1 - opened) * 14}px)` : undefined }}>
        <Scene f={f} />
      </AbsoluteFill>
      {f < 90 ? <Lids t={1 - opened} /> : null}
      <VVignette />
      <HookTitle big={big}>
        ¿Y si fueras el <span style={{ color: "#FFD23F" }}>mejor futbolista del mundo</span> por un día?
      </HookTitle>
      <Captions f={f} lines={LINES} />
      <Audio src={staticFile("audio/s02/sfx/music.wav")} volume={(fr) => (fr >= MIDNIGHT && fr < at("f4", 0.32) ? 0.03 : 0.15)} />
      {LINES.map((l) => (
        <Sequence key={l.id} from={l.from} durationInFrames={l.dur + 12} layout="none">
          <Audio src={staticFile(`audio/s02/${l.id}.wav`)} />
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

export const FutbolistaComposition = () => (
  <Composition id="ShortFutbolista" component={FutbolistaShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />
);
