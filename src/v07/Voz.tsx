// Video 07: ¿Qué pasaría si todos cambiaran de voz por 24 horas?
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cam, Coffee, ease, fadeIn, FONT, FPS, Heart, INK, LOOKS, Person, pop, Skyline, Sparkles, Speech, Title } from "../v03/kit";
import type { Look } from "../v03/kit";
import { Bed, ClockCard, Depth, Dust, Flash, Grade, LightShafts, Phone, Plant, Room, SideTable, Street, WallClock, Window } from "../v05/kit05";
import {
  AbuelaPhoto, AudioChat, BusInterior, Bread, Cafe, CallScreen, Cookie, Dog, FlyingVoice, Globe, HandPhone, Kitchen, NightSky, Office,
  RecScreen, Scarf, Seat, TV, VoiceBubble, VoiceKind,
} from "./kit07";
import { HAS_AUDIO, LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const L = (id: string) => {
  const l = LINES.find((x) => x.id === id);
  if (!l) throw new Error("línea desconocida " + id);
  return l;
};
const at = (id: string, frac = 0) => L(id).from + Math.round(L(id).dur * frac);
const end = (id: string) => L(id).from + L(id).dur;
const TU = LOOKS.tu;
const JEFE: Look = { skin: "#F2C29B", hair: "#5A4A3A", shirt: "#5A6B8C", pants: "#2E3545", style: "bald" };
const CHOFER: Look = { skin: "#C98C63", hair: "#2A1D17", shirt: "#3E7CC9", pants: "#2E3545", style: "short" };
const ANCHOR: Look = { skin: "#E8B48D", hair: "#2A1D17", shirt: "#2E3A5A", pants: "#2E3545", style: "short" };
/** Punta del globo justo encima de la cabeza de un Person. */
const top = (ground: number, h: number) => ground - h - 6;

// ---------- piezas comunes ----------
const NIGHT_SKY: [string, string, string] = ["#0E0B2E", "#2A2060", "#5A3A7A"];
const Bedroom: React.FC<{ f: number; night?: boolean; children?: React.ReactNode }> = ({ f, night, children }) => (
  <Room>
    <Depth blur={2.5}>
      <Window x={1180} y={130} w={430} h={400} f={f} sky={night ? NIGHT_SKY : undefined} sun={night ? [0.75, 0.3] : undefined} />
      <Plant x={1760} y={806} s={1} f={f} />
      <Bed x={-160} w={1100} />
      <SideTable x={1050} w={300} h={300} />
      <AbuelaPhoto x={1200} y={410} s={0.5} glow={night ? 0.4 : 0} />
    </Depth>
    {night ? null : <LightShafts f={f} from={[[1180, 140], [1610, 140]]} to={[[520, 1080], [1180, 1080]]} o={0.6} />}
    <Dust f={f} x={520} y={150} w={1100} h={900} n={night ? 15 : 40} />
    {night ? <div style={{ position: "absolute", inset: 0, background: "rgba(16,12,52,0.55)" }} /> : null}
    {night ? <div style={{ position: "absolute", left: 300, top: 200, width: 900, height: 900, background: "radial-gradient(circle, rgba(255,210,150,0.35), transparent 60%)" }} /> : null}
    {children}
  </Room>
);

const Big: React.FC<{ f: number; start: number; text: string; x?: number; y?: number; size?: number; color?: string; rot?: number; bg?: string }> = (p) => <Title {...p} />;

const Card: React.FC<{ f: number; start: number; x: number; y: number; text: string; size?: number }> = ({ f, start, x, y, text, size = 46 }) =>
  f < start ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${pop(f, start)})`, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, padding: "22px 40px", fontFamily: FONT, fontSize: size, color: INK, whiteSpace: "nowrap", boxShadow: "0 12px 0 rgba(43,34,56,0.2)" }}>{text}</div>
  );

const talk = (f: number, a: number, b: number) => f >= a && f < b;

// ======================= GANCHO =======================
const Hook: React.FC<S> = ({ f }) => {
  const night = f >= L("h2").from - 10;
  const s1 = at("h1", 0.22);
  if (!night)
    return (
      <AbsoluteFill>
        <Cam f={f} a={0} b={end("h1")} z0={1} z1={1.08} oy={500}>
          <Bedroom f={f}>
            <Person x={640} ground={1010} h={640} look={TU} f={f} expr={talk(f, s1, s1 + 70) ? "talk" : f > s1 + 70 ? "shock" : "happy"} pose={f < s1 ? "open" : "idle"} pose2="idle" poseT={ease(f, s1 - 20, s1, 0, 1)} seed={1} />
          </Bedroom>
          <VoiceBubble f={f} start={s1} x={640} y={top(1010, 640)} kind="abuela" text="¡Buenos días!" tail="left" size={58} />
        </Cam>
        <Big f={f} start={at("h1", 0.7)} text="24 HORAS" x={1400} y={180} size={120} color="#FFC9DE" />
      </AbsoluteFill>
    );
  const r = at("h2", 0.05);
  const vib = Math.sin(f * 1.6) * 5 * (f < at("h2", 0.85) ? 1 : 0);
  return (
    <AbsoluteFill>
      <Bedroom f={f} night>
        <Person x={560} ground={1030} h={620} look={TU} f={f} expr="worried" seed={1} />
      </Bedroom>
      <Phone x={1240 + vib} y={560} s={0.82} rot={-6 + vib * 0.4}>
        <CallScreen f={f} name="Mamá ❤️" />
      </Phone>
      <ClockCard f={f} start={r} time="21:00" label="La llamada" />
      <Big f={f} start={at("h2", 0.62)} text="¿CONTESTAS?" x={560} y={250} size={84} color="#FFE7A8" />
    </AbsoluteFill>
  );
};

// ======================= LA REGLA =======================
const KINDS: VoiceKind[] = ["abuela", "tu", "bebe", "nino", "locutor", "ardilla", "trompeta", "mama"];
const Rule: React.FC<S> = ({ f }) => {
  if (f < L("r2").from - 10) {
    const a0 = L("r1").from;
    return (
      <AbsoluteFill>
        <NightSky f={f}>
          <Globe x={960} y={600} r={290} f={f} />
          {Array.from({ length: 16 }).map((_, i) => {
            const ang0 = (i * 137) % 360, ang1 = (i * 137 + 150) % 360;
            const rad = (d: number) => (d * Math.PI) / 180;
            const a = a0 + 30 + i * 9;
            return (
              <FlyingVoice key={i} f={f} a={a} b={a + 90} kind={KINDS[i % KINDS.length]} size={62}
                x0={960 + Math.cos(rad(ang0)) * 300} y0={600 + Math.sin(rad(ang0)) * 300} x1={960 + Math.cos(rad(ang1)) * 380} y1={600 + Math.sin(rad(ang1)) * 360} arc={260} />
            );
          })}
        </NightSky>
        <Big f={f} start={a0 + 10} text="00:00" y={150} size={120} color="#FFE7A8" />
        <Big f={f} start={at("r1", 0.7)} text="NADIE ELIGE" y={900} size={70} color="#fff" rot={1} />
      </AbsoluteFill>
    );
  }
  if (f < L("r3").from - 10) {
    const a = at("r2", 0.1), b = at("r2", 0.35);
    return (
      <AbsoluteFill>
        <Street f={f}>
          <Person x={700} ground={1050} h={620} look={LOOKS.senor} f={f} expr={f > b + 50 ? "shock" : talk(f, a, a + 60) ? "talk" : "smile"} pose="wave" seed={2} />
          <Person x={1260} ground={1050} h={540} look={LOOKS.nina} f={f} expr={f > b + 60 ? "shock" : talk(f, b, b + 60) ? "talk" : "smile"} pose="wave" flip seed={3} />
        </Street>
        <VoiceBubble f={f} start={a} x={700} y={top(1050, 620)} kind="nino" text="¡Hola!" tail="right" />
        <VoiceBubble f={f} start={b} x={1260} y={top(1050, 540)} kind="locutor" text="¡HOLA!" tail="left" size={66} shake={3} />
        <Big f={f} start={at("r2", 0.7)} text="24 HORAS" y={150} size={110} color="#FFE7A8" />
      </AbsoluteFill>
    );
  }
  const a = L("r3").from;
  return (
    <AbsoluteFill>
      <Bedroom f={f} night />
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,8,30,0.4)" }} />
      <Cam f={f} a={a} b={end("r3") + 40} z0={1} z1={1.12}>
        <AbuelaPhoto x={960} y={520} s={1.35} glow={ease(f, a + 20, a + 80, 0, 1)} />
        <Sparkles f={f} n={30} color="#FFD1E4" />
      </Cam>
      <FlyingVoice f={f} a={a + 10} b={at("r3", 0.6)} x0={960} y0={-80} x1={960} y1={180} kind="abuela" size={110} arc={-40} />
      {f > at("r3", 0.6) ? (
        <div style={{ position: "absolute", left: 960 - 70, top: 120, transform: `scale(${1 + Math.sin(f / 12) * 0.04})` }}>
          <div style={{ borderRadius: "50%", boxShadow: "0 0 60px rgba(255,150,200,0.8)" }}>
            <FlyingVoice f={f} a={at("r3", 0.6)} b={at("r3", 0.6) + 1000} x0={70} y0={70} x1={70} y1={70} kind="abuela" size={110} arc={0} />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ======================= 7:00 ESPEJO =======================
const Mirror: React.FC<{ f: number; expr: "talk" | "shock" | "worried" | "smile" | "happy" }> = ({ f, expr }) => (
  <div style={{ position: "absolute", left: 180, top: 120, width: 560, height: 640 }}>
    <div style={{ position: "absolute", inset: -24, borderRadius: 300, background: "linear-gradient(135deg,#E8C890,#A8803E)", boxShadow: "0 20px 40px rgba(40,20,10,0.35)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: 280, overflow: "hidden", background: "linear-gradient(160deg,#DDEEF6,#A9C6D6)" }}>
      <Person x={300} ground={900} h={760} look={TU} f={f} expr={expr} seed={1} shadow={false} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, rgba(255,255,255,0.45) 0 18%, transparent 18% 30%, rgba(255,255,255,0.25) 30% 36%, transparent 36%)" }} />
    </div>
  </div>
);
const S7: React.FC<S> = ({ f }) => {
  const a1 = at("a1", 0.45), dogT = at("a3", 0.25);
  const frozen = f >= L("a4").from;
  const tuExpr = frozen ? "worried" : talk(f, a1, a1 + 60) ? "talk" : f > a1 + 60 ? "shock" : "smile";
  return (
    <AbsoluteFill>
      <Cam f={f} a={L("a3").from} b={end("a4")} z0={1} z1={1.06} ox={1300} oy={700}>
        <Room wallTop="#DDEFF2" wallBottom="#BFDCE2" floorTop="#9FB7C2" floorBottom="#6E8A98">
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(#ffffff55 2px, transparent 2px), linear-gradient(90deg, #ffffff55 2px, transparent 2px)", backgroundSize: "90px 90px", height: 800 }} />
          <Mirror f={f} expr={tuExpr} />
          <Person x={1030} ground={1060} h={680} look={TU} f={f} expr={tuExpr} flip seed={1} />
          <Dog x={1560} y={1040} s={1} f={f} bark={talk(f, dogT, dogT + 50)} sweat={frozen} />
        </Room>
      </Cam>
      <VoiceBubble f={f} start={a1} end={end("a2") + 10} x={1030} y={top(1060, 680)} kind="abuela" text="Qué asco, es lunes" tail="left" />
      {f > at("a2", 0.2) && f < end("a2") ? [0, 1, 2].map((i) => <Heart key={i} x={1250 + i * 170} y={250 - ((f - at("a2", 0.2) + i * 15) % 80)} s={0.7} color="#FF8FB8" />) : null}
      <VoiceBubble f={f} start={dogT} end={L("a4").from + 20} x={1500} y={760} kind="tu" text="¡GUAU!" tail="right" size={64} />
      <ClockCard f={f} start={L("a1").from} time="7:00" label="El espejo" />
      <Big f={f} start={at("a2", 0.15)} text="VOZ: ABUELA" x={1380} y={150} size={80} color="#FFC9DE" />
    </AbsoluteFill>
  );
};

// ======================= 8:00 BUS =======================
const Bus: React.FC<S> = ({ f }) => {
  const b1 = at("b1", 0.45), b2 = at("b2", 0.2), sn = at("b2", 0.62);
  const quiet = f >= L("b3").from;
  return (
    <AbsoluteFill>
      <BusInterior f={f}>
        <Person x={230} ground={1040} h={600} look={CHOFER} f={f} expr={quiet ? "shy" : talk(f, b1, b1 + 70) ? "talk" : "smile"} seed={4} />
        <Seat x={1000} y={1060} color="#3E7CC9" />
        <Person x={1000} ground={1040} h={540} look={LOOKS.senora} f={f} expr={quiet ? "shy" : talk(f, b2, b2 + 40) ? "talk" : "neutral"} seed={5} />
        <Seat x={1440} y={1060} color="#E8667A" />
        <Person x={1440} ground={1040} h={560} look={LOOKS.amigo} f={f} expr={quiet ? "shy" : f > sn && f < sn + 40 ? "shock" : "neutral"} lean={f > sn && f < sn + 20 ? -6 : 0} seed={6} />
        <Person x={1780} ground={1060} h={600} look={TU} f={f} expr={quiet ? "worried" : "neutral"} pose="hold" seed={1} />
      </BusInterior>
      <VoiceBubble f={f} start={b1} end={L("b2").from + 6} x={230} y={top(1040, 600)} kind="nino" text="¡SIGUIENTE PARADERO!" tail="left" size={48} />
      <VoiceBubble f={f} start={b2} end={sn} x={1000} y={top(1040, 540)} kind="locutor" text="permiso" size={80} shake={4} />
      <VoiceBubble f={f} start={sn} end={L("b3").from} x={1440} y={top(1040, 560)} kind="trompeta" text="¡ACHÚ!" size={70} shake={6} />
      <ClockCard f={f} start={L("b1").from} time="8:00" label="El bus" />
      <Big f={f} start={at("b3", 0.35)} text="EL VIAJE MÁS SILENCIOSO" y={230} size={80} color="#fff" />
    </AbsoluteFill>
  );
};

// ======================= 9:00 OFICINA =======================
const Ofi: React.FC<S> = ({ f }) => {
  const c1 = at("c1", 0.35), c3 = at("c3", 0.3), sit = at("c4", 0.15), eat = at("c4", 0.55);
  const seated = f >= sit;
  const jg = 990 + ease(f, sit, sit + 20, 0, 60);
  const jExpr = seated ? (f > eat ? "happy" : "shy") : f >= c3 ? "shy" : talk(f, c1, c1 + 80) ? "talk" : "shock";
  return (
    <AbsoluteFill>
      <Office
        f={f}
        front={
          <>
            <Person x={330} ground={1110} h={720} look={TU} f={f} expr={talk(f, c3, c3 + 120) ? "talk" : "smile"} seed={1} />
            <Person x={1660} ground={1110} h={680} look={LOOKS.cajera} f={f} expr={f > L("c2").from && f < L("c3").from ? "happy" : f > sit ? "shock" : "neutral"} flip seed={7} />
          </>
        }
      >
        {f < sit && f > L("c1").from ? <div style={{ position: "absolute", left: 960 - 360, top: 220, width: 720, height: 720, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,60,60,${0.35 + 0.1 * Math.sin(f / 4)}), transparent 65%)` }} /> : null}
        <Person x={960} ground={jg} h={640} look={JEFE} f={f} expr={jExpr} pose={seated ? (f > eat ? "wave" : "idle") : f < c3 ? "point" : "idle"} seed={8}>
          {f > eat ? <Bread /> : null}
        </Person>
      </Office>
      <VoiceBubble f={f} start={c1} end={at("c2", 0.5)} x={960} y={top(990, 640)} kind="bebe" text="¡QUIERO ESE INFORME!" size={50} shake={3} />
      {f < c3 ? <Big f={f} start={at("c2", 0.45)} text="VOZ DE BEBÉ" y={200} size={96} color="#FFF1A8" /> : null}
      <VoiceBubble f={f} start={c3} end={L("c4").from + 30} x={330} y={top(1110, 720)} kind="abuela" text="Ay, mijito, siéntate, ¿ya comiste?" tail="left" size={46} />
      <ClockCard f={f} start={L("c1").from} time="9:00" label="La oficina" />
    </AbsoluteFill>
  );
};

// ======================= 12:00 EL MUNDO =======================
const Mundo: React.FC<S> = ({ f }) => {
  if (f < L("d2").from - 10) {
    const s = at("d1", 0.5);
    return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#5A4A6E,#3A2E4E)" }}>
        <TV x={460} y={140} w={1000} h={600}>
          <Person x={500} ground={700} h={560} look={ANCHOR} f={f} expr={talk(f, s, s + 90) ? "talk" : "neutral"} seed={9} shadow={false} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 470, height: 130, background: "linear-gradient(90deg,#C8102E,#E8505B)" }} />
          <div style={{ position: "absolute", left: 30, top: 490, fontFamily: FONT, fontSize: 52, color: "#fff" }}>EL MUNDO CAMBIÓ DE VOZ</div>
          <div style={{ position: "absolute", left: 30, top: 556, fontFamily: FONT, fontSize: 28, color: "#FFE7A8" }}>EN VIVO · 12:00</div>
        </TV>
        <VoiceBubble f={f} start={s} x={1180} y={330} kind="ardilla" text="¡ÚLTIMA HORA!" tail="left" size={58} shake={5} rot={-3} />
        <ClockCard f={f} start={L("d1").from} time="12:00" label="El mundo" />
        <Big f={f} start={at("d1", 0.1)} text="CAOS" x={1680} y={900} size={120} color="#FFE7A8" rot={-6} />
      </AbsoluteFill>
    );
  }
  if (f < L("d3").from - 10)
    return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#A8D5C2,#6EA88E)" }}>
        <Phone x={760} y={560} s={0.95} rot={-3}>
          <AudioChat f={f} start={L("d2").from} />
        </Phone>
        <Big f={f} start={at("d2", 0.4)} text={"¿QUIÉN\nMANDÓ ESTO?"} x={1420} y={460} size={84} color="#fff" rot={3} />
      </AbsoluteFill>
    );
  const s = at("d3", 0.45);
  const crowd: [number, Look, number][] = [[380, LOOKS.senora, 520], [720, LOOKS.amigo, 560], [1060, LOOKS.nina, 480], [1380, LOOKS.cajero, 560]];
  const colors = ["#E8505B", "#3FA796", "#FFC93C", "#7A6BE0"];
  return (
    <AbsoluteFill>
      <Street f={f}>
        {crowd.map(([x, look, h], i) => (
          <React.Fragment key={i}>
            <Person x={x} ground={1060} h={h} look={look} f={f} expr={f > s + i * 10 + 10 ? "happy" : "neutral"} seed={10 + i} />
            <Scarf x={x} ground={1060} h={h} t={pop(f, s + 14 + i * 10)} color={colors[i]} />
          </React.Fragment>
        ))}
        <Person x={1760} ground={1060} h={620} look={TU} f={f} expr={talk(f, s, s + 40) ? "talk" : "happy"} pose="point" flip seed={1} />
      </Street>
      <VoiceBubble f={f} start={s} x={1760} y={top(1060, 620)} kind="abuela" text="¡Abrígate!" tail="right" size={60} />
      <Big f={f} start={at("d3", 0.7)} text="TODOS TE HACEN CASO" y={170} x={820} size={80} color="#FFE7A8" />
    </AbsoluteFill>
  );
};

// ======================= 15:00 CAFÉ =======================
const CafeS: React.FC<S> = ({ f }) => {
  const s = at("e1", 0.1), tray = at("e2", 0.05);
  return (
    <AbsoluteFill>
      <Cafe
        f={f}
        front={
          <>
            {f > tray ? <div style={{ transform: `scale(${pop(f, tray)})`, transformOrigin: "1080px 700px", position: "absolute", inset: 0 }}><Coffee x={1000} y={712} s={1.1} f={f} />{[1110, 1180, 1250].map((x, i) => <Cookie key={x} x={x} y={685} s={pop(f, tray + 10 + i * 8)} />)}</div> : null}
            <Person x={480} ground={1130} h={780} look={TU} f={f} expr={f >= L("e3").from ? "shy" : talk(f, s, s + 60) ? "talk" : "smile"} seed={1} />
          </>
        }
      >
        <Person x={1380} ground={920} h={600} look={LOOKS.cajero} f={f} expr={f > at("e1", 0.5) ? "love" : "smile"} pose={f > tray ? "hold" : "idle"} flip seed={11} />
        {f > at("e1", 0.5) && f < L("e3").from ? [0, 1, 2].map((i) => <Heart key={i} x={1300 + i * 90} y={300 - ((f + i * 25) % 90)} s={0.6} />) : null}
      </Cafe>
      <VoiceBubble f={f} start={s} end={L("e2").from} x={480} y={top(1130, 780)} kind="abuela" text="Un café, por favor" tail="left" size={52} />
      <Speech f={f} start={at("e2", 0.45)} end={L("e3").from + 40} x={1380} y={300} text="Me recordó a mi abuela" size={50} tail="right" />
      <ClockCard f={f} start={L("e1").from} time="15:00" label="El café" />
      <Big f={f} start={at("e3", 0.45)} text="TE TRATAN MÁS BONITO" y={180} x={1200} size={78} color="#FFC9DE" />
    </AbsoluteFill>
  );
};

// ======================= 18:00 SUS FRASES =======================
const Frases: React.FC<S> = ({ f }) => {
  const a = L("f2").from, p1 = at("f2", 0.08), p2 = at("f2", 0.33), p3 = at("f2", 0.6);
  const cover = f > p1 && f < L("f3").from;
  return (
    <AbsoluteFill>
      <Street f={f}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,120,60,0.35), rgba(120,40,90,0.3))" }} />
        <Person x={620} ground={1060} h={640} look={TU} f={f} expr={cover ? "shock" : f >= L("f3").from ? "sad" : "neutral"} pose={cover ? "shy" : "idle"} seed={1} />
        <Person x={1500} ground={1060} h={600} look={LOOKS.senor} f={f} expr={f > p3 + 20 ? "love" : "neutral"} flip seed={2} />
      </Street>
      <VoiceBubble f={f} start={p1} end={L("f3").from + 20} x={620} y={top(1060, 640)} kind="abuela" text="¡Abrígate!" tail="left" rot={-4} />
      <VoiceBubble f={f} start={p2} end={L("f3").from + 20} x={700} y={top(1060, 640) - 140} kind="abuela" text="¿Comiste?" tail="left" rot={3} />
      <VoiceBubble f={f} start={p3} end={L("f3").from + 20} x={780} y={top(1060, 640) - 280} kind="abuela" text="Cuídate, mijito" tail="left" rot={-2} />
      <ClockCard f={f} start={L("f1").from} time="18:00" label="Sus frases" />
      {f < a ? <Big f={f} start={at("f1", 0.4)} text="YA NO SOLO ES SU VOZ" y={220} size={80} color="#FFE7A8" /> : null}
      {f >= L("f3").from ? (
        <>
          <AbuelaPhoto x={1500} y={330} s={0.7} glow={ease(f, L("f3").from, L("f3").from + 40, 0, 1)} />
          <Big f={f} start={at("f3", 0.1)} text="SON SUS FRASES" x={900} y={200} size={96} color="#FFC9DE" />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ======================= 21:00 LA LLAMADA / 23:50 EL AUDIO =======================
const Split: React.FC<{ f: number; t: number; tuExpr: any; momExpr: any; momPose?: any; children?: React.ReactNode }> = ({ f, t, tuExpr, momExpr, momPose = "hold", children }) => {
  const sx = 1920 - 960 * t;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 0, width: sx, height: 1080, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -380 * t, top: 0, width: 1920, height: 1080 }}>
          <Bedroom f={f} night>
            <Person x={820} ground={1000} h={620} look={TU} f={f} expr={tuExpr} pose="hold" seed={1}>
              <HandPhone />
            </Person>
          </Bedroom>
        </div>
      </div>
      {t > 0 ? (
        <div style={{ position: "absolute", left: sx, top: 0, width: 960, height: 1080, overflow: "hidden", borderLeft: `10px solid #fff` }}>
          <Kitchen w={960}>
            <Person x={470} ground={1010} h={640} look={LOOKS.mama} f={f} expr={momExpr} pose={momPose} seed={12}>
              {momPose === "hold" ? <HandPhone glow="#FFD1E4" /> : null}
            </Person>
          </Kitchen>
        </div>
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

const Llamada: React.FC<S> = ({ f }) => {
  const g1 = at("g1", 0.65), g2 = L("g2").from, g3 = at("g3", 0.45), g4 = L("g4").from;
  const t = ease(f, g2, g2 + 30, 0, 1);
  const momExpr = f >= g4 ? "love" : f >= L("g3").from ? "shy" : "shock";
  return (
    <Split f={f} t={t} tuExpr={talk(f, g1, g1 + 50) ? "talk" : f >= g4 ? "happy" : "neutral"} momExpr={momExpr} momPose={f >= g2 && f < L("g3").from ? "shy" : "hold"}>
      <VoiceBubble f={f} start={g1} end={at("g2", 0.5)} x={820 - 380 * t} y={top(1000, 620)} kind="abuela" text="Hola, ma" tail="left" size={58} />
      <ClockCard f={f} start={L("g1").from} time="21:00" label="La llamada" />
      {f < L("g3").from ? <Big f={f} start={at("g2", 0.5)} text="6 AÑOS" x={1440} y={200} size={110} color="#FFE7A8" /> : null}
      <Speech f={f} start={g3} end={g4 + 30} x={1440} y={top(1010, 640)} text="Dime algo más." size={56} />
      {f >= g4
        ? Array.from({ length: 8 }).map((_, i) => {
            const a = g4 + 10 + i * 36;
            return <FlyingVoice key={i} f={f} a={a} b={a + 70} x0={480} y0={360} x1={1400} y1={330} kind="abuela" size={54} arc={120 + (i % 3) * 40} />;
          })
        : null}
      {f >= g4 ? <WallClock x={960} y={150} r={80} h={21 + (f - g4) / 300} m={((f - g4) / 3) % 60} /> : null}
    </Split>
  );
};

const AudioS: React.FC<S> = ({ f }) => {
  if (f < L("k2").from - 10)
    return (
      <Split f={f} t={1} tuExpr="happy" momExpr="love">
        <ClockCard f={f} start={L("k1").from} time="23:50" label="El audio" />
        <Speech f={f} start={at("k1", 0.45)} x={1440} y={top(1010, 640)} text="Mándame un audio" size={54} />
      </Split>
    );
  if (f < L("k3").from - 10) {
    const rec = at("k2", 0.1), sent = at("k2", 0.8);
    return (
      <AbsoluteFill>
        <Bedroom f={f} night />
        <div style={{ position: "absolute", inset: 0, background: "rgba(10,8,30,0.35)" }} />
        <Phone x={480} y={560} s={0.95} rot={-2}>
          <RecScreen f={f} rec={f >= rec && f < sent} sent={f >= sent ? pop(f, sent) : 0} />
        </Phone>
        <VoiceBubble f={f} start={rec + 10} end={sent + 10} x={720} y={430} kind="abuela" text="Abrígate, hija. ¿Ya comiste?" tail="left" size={50} />
        <FlyingVoice f={f} a={sent + 10} b={sent + 70} x0={620} y0={560} x1={1980} y1={120} kind="abuela" size={90} arc={120} />
        <WallClock x={1640} y={780} r={90} h={23} m={50 + Math.min(9, (f - L("k2").from) / 60)} />
      </AbsoluteFill>
    );
  }
  const a = L("k3").from;
  return (
    <AbsoluteFill>
      <NightSky f={f}>
        <div style={{ position: "absolute", inset: 0 }}><Skyline y={1080} color="#1A1440" seed={4} windows="#FFD27A" /></div>
        {Array.from({ length: 22 }).map((_, i) => {
          const s = a + 20 + i * 6;
          return <FlyingVoice key={i} f={f} a={s} b={s + 100} x0={(i * 263) % 1920} y0={1100} x1={((i * 263) % 1920) + ((i % 2) * 2 - 1) * 300} y1={-120} kind={KINDS[i % KINDS.length]} size={60} arc={80} />;
        })}
      </NightSky>
      <Big f={f} start={at("k3", 0.35)} text="00:00" y={200} size={140} color="#FFE7A8" />
      <Flash f={f} at={at("k3", 0.8)} len={50} />
    </AbsoluteFill>
  );
};

// ======================= FINAL =======================
const Fin: React.FC<S> = ({ f }) => {
  if (f < L("m2").from - 10) {
    const a = L("m1").from;
    return (
      <AbsoluteFill>
        <Kitchen w={1920}>
          <Person x={760} ground={1020} h={680} look={LOOKS.mama} f={f} expr="love" pose="hold" seed={12}>
            <HandPhone glow="#FFD1E4" />
          </Person>
          {[0, 1, 2].map((i) => <VoiceBubble key={i} f={f} start={a + 30 + i * 90} end={a + 100 + i * 90} x={900} y={340} kind="abuela" tail="left" size={44} />)}
          <AbuelaPhoto x={1400} y={440} s={0.8} glow={ease(f, at("m1", 0.4), at("m1", 0.6), 0, 1)} />
        </Kitchen>
        <Big f={f} start={at("m1", 0.62)} text="LA ÚNICA GRABACIÓN" y={170} x={1100} size={86} color="#FFC9DE" />
      </AbsoluteFill>
    );
  }
  if (f < L("m3").from - 10) {
    const s = at("m2", 0.55);
    return (
      <AbsoluteFill>
        <Street f={f}>
          <Person x={760} ground={1060} h={660} look={TU} f={f} expr={talk(f, s, s + 70) ? "talk" : "happy"} pose="hold" seed={1}>
            <HandPhone />
          </Person>
        </Street>
        <VoiceBubble f={f} start={s} x={760} y={top(1060, 660)} kind="tu" text="Ma... ¿me mandas un audio?" tail="left" size={52} />
        <Big f={f} start={at("m2", 0.85)} text="GRABA SU VOZ" y={170} x={1300} size={100} color="#FFE7A8" />
      </AbsoluteFill>
    );
  }
  const b1 = at("m3", 0.15), b2 = at("m3", 0.6);
  const look = f > b2 + 30;
  return (
    <AbsoluteFill>
      <Bedroom f={f}>
        <Person x={620} ground={1020} h={640} look={TU} f={f} expr={look ? "worried" : "happy"} seed={1} />
        <Dog x={1180} y={1010} s={1} f={f} bark={talk(f, b1, b1 + 40) || talk(f, b2, b2 + 30)} sweat={look} />
      </Bedroom>
      <Speech f={f} start={b1} end={b1 + 60} x={1060} y={720} text="¡Guau!" size={60} />
      <VoiceBubble f={f} start={b2} end={b2 + 40} x={1060} y={720} kind="tu" text="¡GUAU!" size={60} tail="right" />
      <Big f={f} start={at("m3", 0.85)} text="CASI SIEMPRE" y={200} x={1300} size={90} color="#FFE7A8" />
    </AbsoluteFill>
  );
};

// ======================= CIERRE =======================
const Cierre: React.FC<S> = ({ f }) => (
  <AbsoluteFill>
    <Bedroom f={f}>
      <Person x={620} ground={1040} h={660} look={TU} f={f} expr="happy" pose="wave" seed={1} />
      <Dog x={1060} y={1030} s={0.9} f={f} />
    </Bedroom>
    <Speech f={f} start={at("z1", 0.05)} x={720} y={330} text="¿De quién te gustaría tener la voz?" tail="left" size={56} />
    <Card f={f} start={at("z1", 0.45)} x={1100} y={470} text="💬 Cuéntamelo abajo" />
    <Card f={f} start={at("z1", 0.72)} x={1020} y={640} text="🎙️ Graba hoy una voz que quieres" size={40} />
    <Grade f={f} warm="rgba(255,150,80,0.2)" />
  </AbsoluteFill>
);

// ---------- montaje ----------
const SCENES: Record<string, React.FC<S>> = { hook: Hook, rule: Rule, s7: S7, bus: Bus, ofi: Ofi, mundo: Mundo, cafe: CafeS, frases: Frases, llamada: Llamada, audio: AudioS, fin: Fin, cierre: Cierre };
const ORDER = ["hook", "rule", "s7", "bus", "ofi", "mundo", "cafe", "frases", "llamada", "audio", "fin", "cierre"];
const START: Record<string, number> = {};
ORDER.forEach((s, i) => (START[s] = i === 0 ? 0 : LINES.find((l) => l.scene === s)!.from - 24));
const GRADED = new Set(["cierre"]);

const SFX: [number, string][] = [
  [at("h1", 0.22), "plop.wav"], [at("h2", 0.05), "beep.wav"], [L("r1").from + 30, "whoosh.wav"], [at("r2", 0.1), "plop.wav"], [at("r2", 0.35), "bonk.wav"],
  [at("r3", 0.1), "whoosh.wav"], [at("a1", 0.45), "plop.wav"], [at("a3", 0.25), "bonk.wav"], [at("b1", 0.45), "plop.wav"], [at("b2", 0.2), "bonk.wav"],
  [at("b2", 0.62), "bonk.wav"], [at("c1", 0.35), "plop.wav"], [at("c3", 0.3), "plop.wav"], [at("c4", 0.15), "bonk.wav"], [at("d1", 0.5), "beep.wav"],
  [L("d2").from, "whoosh.wav"], [at("d3", 0.45), "plop.wav"], [at("e1", 0.1), "plop.wav"], [at("e2", 0.05), "plop.wav"], [at("f2", 0.08), "plop.wav"],
  [at("f2", 0.33), "plop.wav"], [at("f2", 0.6), "plop.wav"], [L("g1").from, "beep.wav"], [L("g2").from, "whoosh.wav"], [at("k2", 0.1), "beep.wav"],
  [at("k2", 0.8), "whoosh.wav"], [at("k3", 0.35), "tick.wav"], [at("k3", 0.8), "whoosh.wav"], [at("m3", 0.6), "bonk.wav"], [at("z1", 0.45), "plop.wav"],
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

export const VozVideo: React.FC = () => {
  const f = useCurrentFrame();
  let scene = ORDER[0];
  for (const s of ORDER) if (f >= START[s]) scene = s;
  const Scene = SCENES[scene];
  const t = scene === "hook" ? 1 : fadeIn(f, START[scene], 16);
  return (
    <AbsoluteFill style={{ background: "#16122E" }}>
      <AbsoluteFill style={{ opacity: t, transform: `scale(${1.04 - 0.04 * t})` }}>
        <Scene f={f} />
      </AbsoluteFill>
      {GRADED.has(scene) ? null : <Grade f={f} />}
      <Captions f={f} />
      {HAS_AUDIO
        ? LINES.map((l) => (
            <Sequence key={l.id} from={l.from} durationInFrames={l.dur + 12} layout="none">
              <Audio src={staticFile(`audio/v07/${l.id}.wav`)} />
            </Sequence>
          ))
        : null}
      {SFX.map(([fr, file], i) => (
        <Sequence key={i} from={fr} durationInFrames={50} layout="none">
          <Audio src={staticFile(`audio/${file}`)} volume={0.35} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const VozComposition = () => (
  <Composition id="Voz" component={VozVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
);
