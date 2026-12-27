// Video 05: ¿Qué pasaría si despertaras siendo tu gato por un día?
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cam, ease, fadeIn, FONT, FPS, Heart, INK, LOOKS, Person, pop, Speech, Title } from "../v03/kit";
import {
  AlarmClock, Bed, Bird, Bowl, Car, Cat, CatSleep, ClockCard, Depth, Door, Dust, Feather, Flash, FLOOR5, Fridge, Grade,
  Keys, LightShafts, Phone, Plant, Room, SideTable, Street, Vacuum, WallClock, Window,
} from "./kit05";
import { HAS_AUDIO, LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const L = (id: string) => {
  const l = LINES.find((x) => x.id === id);
  if (!l) throw new Error("línea desconocida " + id);
  return l;
};
const at = (id: string, frac = 0) => L(id).from + Math.round(L(id).dur * frac);
const end = (id: string) => L(id).from + L(id).dur;
const bob = (f: number, i = 0, amp = 6) => Math.sin(f / 22 + i * 1.9) * amp;
const TU = LOOKS.tu;

// ---------- piezas comunes ----------
const Bedroom: React.FC<{ f: number; dim?: number; children?: React.ReactNode }> = ({ f, dim = 0, children }) => (
  <Room>
    <Depth blur={2.5}>
      <Window x={1180} y={150} w={430} h={440} f={f} />
      <Plant x={1720} y={FLOOR5 + 6} s={1.05} f={f} />
      <Bed x={-160} w={1100} />
    </Depth>
    <LightShafts f={f} from={[[1180, 160], [1610, 160]]} to={[[520, 1080], [1180, 1080]]} o={0.75 * (1 - dim)} />
    <Dust f={f} x={520} y={150} w={1100} h={900} n={45} />
    {children}
    {dim ? <div style={{ position: "absolute", inset: 0, background: `rgba(20,15,50,${dim * 0.55})` }} /> : null}
  </Room>
);

/** Recibidor con la puerta de entrada (luz según la hora). */
const Hall: React.FC<{ f: number; open?: number; tone?: "day" | "sunset" | "dark"; children?: React.ReactNode; front?: React.ReactNode }> = ({ f, open = 0, tone = "day", children, front }) => {
  const wall = tone === "sunset" ? ["#F2B98C", "#C9805E"] : tone === "dark" ? ["#6E5A7E", "#4A3B5C"] : ["#E8D9C4", "#CDB08E"];
  const floor = tone === "dark" ? ["#6A4A3A", "#3A261C"] : ["#B8764A", "#7E4728"];
  return (
    <Room wallTop={wall[0]} wallBottom={wall[1]} floorTop={floor[0]} floorBottom={floor[1]}>
      <Depth blur={1.5}>
        <Door x={1180} open={open} light={tone === "sunset" ? "#FFC27A" : "#FFE3A8"}>{children}</Door>
        <div style={{ position: "absolute", left: 1720, top: 300, width: 34, height: 500, background: "linear-gradient(90deg,#8E5428,#C98A55)", borderRadius: 8 }} />
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 1690, top: 330 + i * 120, width: 90, height: 18, borderRadius: 9, background: "#6B3B1E" }} />)}
      </Depth>
      {tone === "sunset" ? <LightShafts f={f} from={[[1180, 160], [1600, 160]]} to={[[300, 1080], [1300, 1080]]} color="#FFB870" o={0.5} /> : null}
      <Dust f={f} x={300} y={150} w={1400} h={900} n={30} color={tone === "sunset" ? "#FFD9A0" : "#FFF4D6"} />
      {front}
    </Room>
  );
};

/** Pata gigante que entra desde arriba. */
const Paw: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg style={{ position: "absolute", left: x - 120 * s, top: y - 600 * s, width: 240 * s, height: 640 * s, overflow: "visible" }} viewBox="0 0 240 640">
    <defs>
      <linearGradient id="pawG" x1="0" x2="1"><stop offset="0%" stopColor="#D27631" /><stop offset="45%" stopColor="#FFC98A" /><stop offset="100%" stopColor="#C96A28" /></linearGradient>
    </defs>
    <rect x={40} y={0} width={160} height={560} rx={70} fill="url(#pawG)" stroke="#5E3218" strokeWidth={8} />
    {[120, 220, 320, 420].map((yy) => <path key={yy} d={`M48 ${yy} q72 20 144 0`} stroke="#B4561F" strokeWidth={14} fill="none" opacity={0.7} />)}
    <ellipse cx={120} cy={570} rx={96} ry={66} fill="#FFF7EC" stroke="#5E3218" strokeWidth={8} />
    {[60, 100, 140, 180].map((tx) => <ellipse key={tx} cx={tx} cy={608} rx={16} ry={12} fill="#F49AA6" />)}
  </svg>
);

const Lesson: React.FC<{ f: number; start: number; title: string; sub: string; y?: number }> = ({ f, start, title, sub, y = 170 }) => (
  <>
    <Title f={f} start={start} text={title} y={y} size={96} color="#FFC93C" />
    <Title f={f} start={start + 20} text={sub} y={y + 120} size={60} bg="#fff" color={INK} rot={1} />
  </>
);

const Big: React.FC<{ f: number; start: number; text: string; y?: number; size?: number; color?: string; rot?: number }> = (p) => <Title {...p} />;

// ======================= GANCHO =======================
const Hook: React.FC<S> = ({ f }) => {
  const slam = at("h1", 0.35);
  const pawY = f < slam - 14 ? -200 : f < slam ? ease(f, slam - 14, slam, -200, 860) : ease(f, slam + 6, slam + 30, 860, -300);
  if (f < at("h1", 0.62))
    return (
      <AbsoluteFill>
        <Cam f={f} a={0} b={at("h1", 0.62)} z0={1.1} z1={1.2}>
          <Bedroom f={f} dim={0.25}>
            <AlarmClock x={960} y={1000} s={1.3} f={f} ring={f < slam ? 1 : 0} />
            <Paw x={960} y={pawY} s={1.2} />
          </Bedroom>
        </Cam>
        {f >= slam && f < slam + 14 ? <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 1 - (f - slam) / 14 }} /> : null}
      </AbsoluteFill>
    );
  if (f < at("h2", 0.1))
    return (
      <Cam f={f} a={at("h1", 0.62)} b={at("h2", 0.1)} z0={1} z1={1.15} oy={420}>
        <Bedroom f={f}>
          <Cat x={960} y={1700} s={3.4} f={f} expr="shock" lookY={-0.2} />
        </Bedroom>
      </Cam>
    );
  return (
    <AbsoluteFill>
      <Cam f={f} a={at("h2", 0.1)} b={end("h2") + 40} z0={1} z1={1.1}>
        <Hall f={f} tone="sunset">
          <WallClock x={700} y={330} h={18} m={0} />
        </Hall>
        <Cat x={760} y={1030} s={1.05} f={f} lookX={1} expr="neutral" />
      </Cam>
      <Big f={f} start={at("h2", 0.35)} text="?" y={260} size={260} color="#FFE7A8" rot={8} />
      <ClockCard f={f} start={at("h2", 0.15)} time="18:00" label="¿Por qué te espera?" />
    </AbsoluteFill>
  );
};

// ======================= REGLA =======================
const Rule: React.FC<S> = ({ f }) => {
  const swap = at("r1", 0.42);
  const done = f >= swap + 10;
  const chips = ["7:00", "9:00", "10:00", "13:00", "14:00", "16:00", "18:00"];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #5B3F8E, #1E1537 75%)" }}>
      <Dust f={f} x={0} y={0} w={1920} h={1080} n={70} color="#E9D8FF" />
      {f < at("r2") ? (
        <Cam f={f} a={L("r1").from} b={end("r1")} z0={1} z1={1.06}>
          <div style={{ position: "absolute", left: 480, top: 760, width: 1000, height: 60, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,210,255,0.35), transparent 70%)" }} />
          <Person x={640} ground={830} h={620} look={TU} f={f} expr={done ? "happy" : "smile"} pose={done ? "hold" : "wave"} seed={1} />
          <Cat x={1280} y={830} s={1.1} f={f} expr={done ? "shock" : "happy"} lookX={-1} />
          {Array.from({ length: 16 }).map((_, i) => {
            const t = ((f - L("r1").from) * 0.02 + i / 16) % 1;
            const a = t * Math.PI * 2;
            return <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * 380 - 8, top: 520 + Math.sin(a) * 120 - 8, width: 16, height: 16, borderRadius: 8, background: "#FFE7A8", boxShadow: "0 0 18px 6px rgba(255,220,150,0.7)", opacity: f > swap - 40 && f < swap + 40 ? 1 : 0.35 }} />;
          })}
          <Flash f={f} at={swap - 15} len={40} />
          <Big f={f} start={at("r1", 0.7)} text="A MEDIANOCHE: TODO VUELVE" y={150} size={70} />
        </Cam>
      ) : (
        <>
          <Big f={f} start={L("r2").from} text="24 HORAS" y={260} size={150} color="#FFC93C" />
          <div style={{ position: "absolute", left: 160, right: 160, top: 560, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.35)" }} />
          {chips.map((c, i) => {
            const s = pop(f, L("r2").from + 10 + i * 9);
            return (
              <div key={c} style={{ position: "absolute", left: 160 + i * 266 - 70, top: 520, width: 140, transform: `scale(${s})`, textAlign: "center" }}>
                <div style={{ width: 40, height: 40, margin: "0 auto", borderRadius: 20, background: i === 6 ? "#E8505B" : "#FFE7A8", boxShadow: "0 0 20px rgba(255,220,150,0.8)" }} />
                <div style={{ fontFamily: FONT, fontSize: 44, color: "#fff", marginTop: 16 }}>{c}</div>
              </div>
            );
          })}
        </>
      )}
    </AbsoluteFill>
  );
};

// ======================= 7:00 =======================
const S7: React.FC<S> = ({ f }) => {
  const a3 = at("a3");
  return (
    <AbsoluteFill>
      <Cam f={f} a={L("a1").from} b={end("a3") + 30} z0={1.04} z1={1.14} x1={f >= a3 ? -120 : 0}>
        <Bedroom f={f}>
          <Cat x={f >= a3 ? 640 : 880} y={1010} s={1.25} f={f} expr={f < at("a1", 0.5) ? "shock" : f >= a3 ? "annoyed" : "neutral"} lookX={f >= a3 ? 1 : 0} lookY={-0.3} />
          {f >= a3 - 20 ? (
            <div style={{ position: "absolute", left: 0, top: 0, opacity: fadeIn(f, a3 - 20, 20) }}>
              <Person x={1380} ground={1240} h={1000} look={TU} f={f} expr="happy" pose={f > at("a3", 0.55) ? "hold" : "idle"} seed={2} />
            </div>
          ) : null}
        </Bedroom>
      </Cam>
      <Speech f={f} start={at("a2", 0.05)} end={at("a2", 0.55)} x={1060} y={430} text="¿QUÉ PASÓ?" size={64} tail="left" />
      <Speech f={f} start={at("a2", 0.6)} end={end("a2") + 20} x={1060} y={430} text="MIAU" size={90} tail="left" />
      <Speech f={f} start={at("a3", 0.6)} x={1500} y={260} text="*lame, lame*" size={52} tail="down" />
      <ClockCard f={f} start={L("a1").from} time="7:00" label="Todo es gigante" />
    </AbsoluteFill>
  );
};

// ======================= 8:00 =======================
const S8: React.FC<S> = ({ f }) => {
  const run = at("b2", 0.55);
  const close = at("b3", 0.05);
  const px = f < run ? 820 : ease(f, run, run + 50, 820, 1400);
  const ps = f < run ? 1 : ease(f, run, run + 50, 1, 0.45);
  const open = f < L("b2").from ? 0.75 : f < close ? 0.75 : ease(f, close, close + 12, 0.75, 0);
  const alone = f >= close + 12;
  return (
    <AbsoluteFill>
      <Cam f={f} a={L("b1").from} b={end("b3") + 40} z0={1} z1={alone ? 1.18 : 1.06} ox={500} oy={800}>
        <Hall f={f} open={open}>
          <Bird x={ease(f, L("b2").from, run + 40, 80, 560)} y={300 + bob(f, 0, 20)} s={0.9} f={f} />
        </Hall>
        {!alone && f < run + 50 ? (
          <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${px - 820}px)` }}>
            <div style={{ transformOrigin: "820px 1000px", transform: `scale(${ps})` }}>
              <Person x={820} ground={1060} h={760} look={TU} f={f} expr={f < run ? "happy" : "shock"} pose={f < run ? "hold" : "point"} lean={f < run ? 24 : 10} hop={f > run ? Math.abs(Math.sin(f / 4)) * 30 : 0} seed={2} />
            </div>
          </div>
        ) : null}
        {f < run ? <Bowl x={1010} y={1010} s={1.1} /> : null}
        <Cat x={360} y={1020} s={alone ? 0.95 : 0.85} f={f} expr={alone ? "sad" : f > run ? "shock" : "neutral"} lookX={1} />
      </Cam>
      {f >= close && f < close + 40 ? <Big f={f} start={close} text="¡CLAC!" y={220} size={120} rot={-6} /> : null}
      <ClockCard f={f} start={L("b1").from} time="8:00" label="Tu cuerpo se escapa" />
    </AbsoluteFill>
  );
};

// ======================= 9:00 =======================
const S9: React.FC<S> = ({ f }) => {
  const jump = L("c1").from;
  const pov = at("c1", 0.3);
  if (f < pov) {
    const y = ease(f, jump + 10, jump + 40, 1020, 640, (t) => 1 - (1 - t) * (1 - t));
    return (
      <AbsoluteFill>
        <Cam f={f} a={jump} b={pov} z0={1} z1={1.08}>
          <Bedroom f={f}>
            <Cat x={1395} y={y} s={0.75} f={f} expr="neutral" />
          </Bedroom>
        </Cam>
        <ClockCard f={f} start={jump} time="9:00" label="Por la ventana" />
      </AbsoluteFill>
    );
  }
  const hiss = at("c2", 0.45);
  const up = f >= hiss - 10 && f < L("c3").from;
  const cx = ease(f, L("c2").from, hiss, 2200, 1450);
  return (
    <AbsoluteFill>
      <Cam f={f} a={pov} b={end("c3") + 40} z0={1.02} z1={1.1}>
        <Street f={f}>
          <Car x={900} y={1010} s={1.25} />
          {/* tu cuerpo dormido en el capó */}
          {!up ? (
            <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "1050px 760px", transform: "rotate(-84deg) translate(-30px, -40px)" }}>
              <Person x={1050} ground={1020} h={420} look={TU} f={f} expr="happy" pose="shy" seed={3} />
            </div>
          ) : (
            <Person x={1080} ground={870} h={520} look={TU} f={f} expr="shock" pose="open" lean={-8} seed={3} />
          )}
          {f >= L("c2").from && f < L("c3").from + 30 ? <Person x={cx} ground={1080} h={640} look={LOOKS.cajera} f={f} expr={f > hiss ? "shock" : "smile"} pose={f > hiss ? "open" : "hold"} hop={f > hiss ? 0 : Math.abs(Math.sin(f / 6)) * 10} seed={4} /> : null}
          {f > hiss ? Array.from({ length: 5 }).map((_, i) => {
            const t = (f - hiss) / 60;
            return <div key={i} style={{ position: "absolute", left: 1450 + i * 40 + t * (i - 2) * 160, top: 520 - t * 300 + t * t * 260, width: 70, height: 46, background: "#FFFBF2", border: "3px solid #9A8A70", transform: `rotate(${t * 360 * (i % 2 ? 1 : -1)}deg)`, opacity: t < 1.2 ? 1 : 0 }} />;
          }) : null}
          {f >= L("c3").from ? (
            <>
              <Person x={260} ground={1100} h={660} look={LOOKS.senora} f={f} expr="happy" pose="hold" seed={5}>
                <rect x={-14} y={-50} width={36} height={60} rx={6} fill="#222" />
              </Person>
              <Person x={1720} ground={1100} h={700} look={LOOKS.amigo} f={f} expr="happy" pose="hold" seed={6} flip>
                <rect x={-14} y={-50} width={36} height={60} rx={6} fill="#222" />
              </Person>
              {Array.from({ length: 10 }).map((_, i) => {
                const t = ((f - L("c3").from) / 90 + i * 0.13) % 1;
                return <Heart key={i} x={(i % 2 ? 1650 : 300) + Math.sin(t * 6 + i) * 60} y={700 - t * 600} s={0.7} />;
              })}
            </>
          ) : null}
        </Street>
        {/* marco de la ventana (punto de vista del gato) */}
        <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 0 40px #FFF8EE, inset 0 0 120px 60px rgba(40,20,10,0.5)" }} />
        <div style={{ position: "absolute", left: 620, top: 0, width: 24, height: 1080, background: "#FFF8EE" }} />
      </Cam>
      {up ? <Speech f={f} start={hiss - 10} x={1160} y={330} text="¡FSSSS!" size={84} tail="left" /> : null}
      <Big f={f} start={at("c3", 0.35)} text="FAMOSO EN EL BARRIO" y={150} size={84} color="#FFE7A8" />
    </AbsoluteFill>
  );
};

// ======================= 10:00 =======================
const S10: React.FC<S> = ({ f }) => {
  if (f < L("d2").from) {
    const tap = Math.max(0, Math.sin((f - L("d1").from) / 7)) * 60;
    return (
      <AbsoluteFill style={{ background: "#2A1A12" }}>
        <Cam f={f} a={L("d1").from} b={L("d2").from} z0={1} z1={1.06}>
          <Room floorY={260}>
            <Phone x={960} y={640} s={0.85} rot={-8}>
              <div style={{ padding: "120px 30px", fontFamily: FONT, textAlign: "center", color: "#2B2238" }}>
                <div style={{ fontSize: 110 }}>10:00</div>
                <div style={{ fontSize: 30, opacity: 0.7, marginTop: 10 }}>jueves</div>
                <div style={{ marginTop: 260, fontSize: 120 }}>🐾</div>
                <div style={{ fontSize: 34, color: f > at("d1", 0.5) ? "#E8505B" : "#2B2238", marginTop: 20 }}>{f > at("d1", 0.5) ? "Huella no reconocida" : "Toca para desbloquear"}</div>
              </div>
            </Phone>
            <Paw x={1080} y={360 + tap} s={1} />
          </Room>
        </Cam>
        <ClockCard f={f} start={L("d1").from} time="10:00" label="Nada funciona" />
      </AbsoluteFill>
    );
  }
  if (f < L("d3").from)
    return (
      <AbsoluteFill>
        <Cam f={f} a={L("d2").from} b={L("d3").from} z0={1} z1={1.08} oy={500}>
          <Room wallTop="#DDE8F2" wallBottom="#B9CADB" floorTop="#C9CED6" floorBottom="#8E95A3">
            <Fridge x={760} />
            <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "1180px 360px", transform: `rotate(${Math.sin(f / 12) * 6}deg)` }}>
              <Cat x={1180} y={640} s={0.75} f={f} expr="annoyed" pose="hang" lookY={-1} />
            </div>
          </Room>
        </Cam>
        <Big f={f} start={at("d2", 0.55)} text="NI SE MUEVE" y={170} size={100} />
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill>
      <Cam f={f} a={L("d3").from} b={end("d4") + 40} z0={1.05} z1={1.12}>
        <Bedroom f={f}>
          <Bowl x={1220} y={1010} s={1.4} />
          <Cat x={800} y={1010} s={1.2} f={f} expr={f < at("d3", 0.5) ? "neutral" : f < L("d4").from ? "annoyed" : "sad"} lookX={f < L("d4").from ? 1 : 0} lookY={0.5} />
        </Bedroom>
      </Cam>
      <Speech f={f} start={at("d3", 0.55)} end={L("d4").from} x={1080} y={430} text="...cartón con pescado" size={54} tail="left" />
      <Lesson f={f} start={at("d4", 0.05)} title="LECCIÓN 1" sub="AQUÍ SOLO ESPERAS" />
    </AbsoluteFill>
  );
};

// ======================= 13:00 =======================
const S13: React.FC<S> = ({ f }) => {
  const a = L("e1").from, b = end("e3") + 60;
  const shift = ease(f, a, b, 0, 260);
  const sleep = f >= at("e2", 0.6);
  return (
    <AbsoluteFill>
      <Cam f={f} a={a} b={b} z0={1} z1={1.12} ox={900} oy={900}>
        <Room wallTop="#F2E1C6" wallBottom="#D8B892">
          <Depth blur={2}>
            <Window x={1250} y={160} w={400} h={420} f={f} sky={["#8EC8FF", "#CFEAFF", "#FFF1D6"]} sun={[0.5, 0.15]} />
            <WallClock x={520} y={300} h={13} m={ease(f, a, b, 0, 55)} />
          </Depth>
          <LightShafts f={f} from={[[1250, 170], [1650, 170]]} to={[[700 - shift, 1080], [1250 - shift, 1080]]} o={0.85} />
          <div style={{ position: "absolute", left: 700 - shift, top: 830, width: 560, height: 220, background: "radial-gradient(ellipse, rgba(255,236,170,0.75), transparent 70%)", mixBlendMode: "screen" }} />
          <Dust f={f} x={600 - shift} y={160} w={1000} h={900} n={50} />
          {sleep ? (
            <div style={{ opacity: fadeIn(f, at("e2", 0.6), 20) }}>
              <CatSleep x={980 - shift} y={1010} s={1.2} f={f} />
            </div>
          ) : (
            <Cat x={ease(f, L("e2").from, at("e2", 0.55), 300, 900 - shift * 0.5)} y={1010} s={0.9} f={f} expr="neutral" lookX={1} />
          )}
        </Room>
      </Cam>
      <Big f={f} start={at("e3", 0.45)} text={"LO ÚNICO QUE PASA\nEN TODO EL DÍA"} y={170} size={74} color="#FFF4D6" />
      <ClockCard f={f} start={a} time="13:00" label="El rayo de sol" />
      <Grade f={f} warm="rgba(255,200,120,0.25)" />
    </AbsoluteFill>
  );
};

// ======================= 14:00 =======================
const S14: React.FC<S> = ({ f }) => {
  const a = L("g1").from;
  if (f < L("g3").from) {
    const vx = f < L("g2").from ? 1500 : ease(f, L("g2").from, end("g2"), 1500, 1250);
    const vs = f < L("g2").from ? 0.8 : ease(f, L("g2").from, end("g2"), 0.8, 1.7);
    return (
      <AbsoluteFill>
        <Cam f={f} a={a} b={L("g3").from} z0={1} z1={1.12} y1={-20}>
          <Room wallTop="#6E5A7E" wallBottom="#4A3B5C" floorTop="#6A4A3A" floorBottom="#3A261C">
            <Depth blur={3}>
              <Window x={240} y={150} w={380} h={420} f={f} sky={["#5B7BC0", "#9AA8D6", "#C9A6C8"]} sun={[0.2, 0.3]} />
              <Plant x={860} y={FLOOR5 + 6} s={0.9} f={f} />
            </Depth>
            <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${(vx / 1920) * 100}% 95%, rgba(255,40,40,${f > at("g1", 0.3) ? 0.5 : 0}), transparent 45%)`, mixBlendMode: "screen" }} />
            <Cat x={560} y={1010} s={1.15} f={f} expr={f > at("g1", 0.3) ? "shock" : "neutral"} puff={ease(f, L("g2").from, at("g2", 0.3), 0, 1)} lookX={1} ears={f > L("g2").from ? 16 : 0} seed={3} />
            <Vacuum x={vx} y={1040} s={vs} f={f} evil={f > at("g1", 0.3) ? 1 : 0} />
          </Room>
        </Cam>
        {f >= at("g1", 0.3) && f < at("g1", 0.3) + 40 ? <Big f={f} start={at("g1", 0.3)} text="BIP" y={300} size={110} color="#FF6B6B" /> : null}
        <Big f={f} start={at("g2", 0.55)} text="MONSTRUO" y={170} size={130} color="#FF6B6B" rot={-4} />
        <ClockCard f={f} start={a} time="14:00" label="El monstruo" />
        <Grade f={f} warm="rgba(255,60,60,0.12)" cool="rgba(20,10,60,0.35)" vignette={0.65} />
      </AbsoluteFill>
    );
  }
  const vx = 960 + Math.sin(f / 40) * 400;
  return (
    <AbsoluteFill>
      <Cam f={f} a={L("g3").from} b={end("g3") + 40} z0={1.1} z1={1} oy={300}>
        <Room wallTop="#8A78A0" wallBottom="#5C4C70" floorTop="#7A5A48" floorBottom="#4A3226">
          <Window x={760} y={150} w={400} h={420} f={f} sky={["#6B8BD0", "#AAB6E0", "#D9B6D8"]} />
          <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "690px 120px", transform: `rotate(${Math.sin(f / 15) * 4}deg)` }}>
            <Cat x={650} y={560} s={0.7} f={f} expr="shock" pose="hang" lookY={1} />
          </div>
          <Vacuum x={vx} y={1040} s={0.8} f={f} evil={0} />
        </Room>
      </Cam>
      <Big f={f} start={at("g3", 0.4)} text="A 2 METROS DEL SUELO" y={140} size={76} color="#FFE7A8" />
      <Grade f={f} cool="rgba(20,10,60,0.25)" />
    </AbsoluteFill>
  );
};

// ======================= 16:00 / 17:00 =======================
const S16: React.FC<S> = ({ f }) => {
  const a = L("k1").from;
  const steps = (from: number) => (f >= from && f < from + 100 ? ease(f, from, from + 100, 1100, 1700) : -999);
  const s1 = steps(at("k1", 0.3)), s2 = steps(at("k3", 0.45));
  const cx = f < at("k1", 0.35) ? 500 : f < at("k3", 0.1) ? ease(f, at("k1", 0.35), at("k1", 0.7), 500, 980) : ease(f, at("k3", 0.1), at("k3", 0.35), 980, 420);
  const cx2 = f >= at("k3", 0.45) ? ease(f, at("k3", 0.45), at("k3", 0.6), 420, 980) : cx;
  const sad = (f >= L("k2").from && f < at("k3", 0.45)) || f > at("k3", 0.85);
  return (
    <AbsoluteFill>
      <Cam f={f} a={a} b={end("k3") + 40} z0={1} z1={1.08}>
        <Hall f={f}>
          <WallClock x={600} y={300} h={f < at("k3", 0.4) ? 16 : 17} m={0} />
        </Hall>
        {[s1, s2].map((sx, i) => (sx > 0 ? [0, 1].map((k) => <div key={`${i}${k}`} style={{ position: "absolute", left: sx + k * 70 + (Math.floor(f / 12) % 2 ? 20 : 0), top: FLOOR5 - 14, width: 60, height: 22, borderRadius: 12, background: "rgba(30,15,5,0.85)", filter: "blur(2px)" }} />) : null))}
        <Cat x={cx2} y={1020} s={1.05} f={f} expr={sad ? "sad" : f > at("k1", 0.3) ? "shock" : "neutral"} ears={sad ? 10 : -10} lookX={1} />
      </Cam>
      <Big f={f} start={at("k2", 0.1)} text="NO ERES TÚ" y={180} size={110} color="#FFE7A8" />
      <ClockCard f={f} start={a} time={f < at("k3", 0.4) ? "16:00" : "17:00"} label="Pasos en el pasillo" />
    </AbsoluteFill>
  );
};

// ======================= 18:00 =======================
const S18: React.FC<S> = ({ f }) => {
  const a = L("m1").from;
  return (
    <AbsoluteFill>
      <Cam f={f} a={a} b={end("m3") + 90} z0={1} z1={1.22} ox={900} oy={760}>
        <Hall f={f} tone="sunset">
          <WallClock x={600} y={300} h={18} m={0} />
        </Hall>
        <Cat x={880} y={1020} s={1.1} f={f} expr={f > at("m3", 0.4) ? "sad" : "neutral"} lookX={1} />
      </Cam>
      <Big f={f} start={at("m2", 0.5)} text="NO ES EL HAMBRE" y={170} size={90} color="#FFE7A8" />
      <div style={{ opacity: f >= at("m3", 0.5) ? 1 : 0 }}>
        <Big f={f} start={at("m3", 0.5)} text={"TÚ ERES LO ÚNICO\nQUE PASA EN SU DÍA"} y={420} size={92} color="#FFFFFF" rot={-2} />
      </div>
      <ClockCard f={f} start={a} time="18:00" label="El giro" />
      <Grade f={f} warm="rgba(255,150,80,0.25)" />
    </AbsoluteFill>
  );
};

// ======================= LA PLUMA =======================
const Fin: React.FC<S> = ({ f }) => {
  const a = L("n1").from;
  const open = ease(f, a + 10, a + 50, 0, 1);
  const px = ease(f, at("n1", 0.3), at("n1", 0.8), 1390, 1240);
  const crouch = f >= L("n2").from;
  const dropped = f >= at("n2", 0.25);
  return (
    <AbsoluteFill>
      <Cam f={f} a={a} b={end("n2") + 60} z0={1} z1={1.1}>
        <Hall f={f} tone="sunset" open={open} />
        <LightShafts f={f} from={[[1180, 100], [1600, 100]]} to={[[400, 1080], [1400, 1080]]} color="#FFD08A" o={0.6 * open} />
        <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${crouch ? -60 : 0}px)` }}>
          <Person x={px} ground={crouch ? 1120 : 1060} h={crouch ? 640 : 760} look={TU} f={f} expr={crouch ? "happy" : "smile"} pose="idle" lean={crouch ? 14 : 0} seed={7} />
          {/* hojas en el pelo */}
          {f > at("n1", 0.3)
            ? [[-50, 0], [10, -14], [60, 4]].map(([dx, dy], i) => (
                <div key={i} style={{ position: "absolute", left: px + dx - (crouch ? 40 : 0), top: (crouch ? 1120 - 640 : 1060 - 760) + 70 + dy, width: 44, height: 22, borderRadius: "50% 0", background: "linear-gradient(135deg,#8BD37A,#2F7A3C)", transform: `rotate(${i * 40 - 30}deg)` }} />
              ))
            : null}
        </div>
        {!dropped && f > at("n1", 0.6) ? <Feather x={(crouch ? px - 60 : px) + 10} y={(crouch ? 1120 - 640 : 1060 - 760) + 255} s={0.8} rot={-10} /> : null}
        {dropped ? <Feather x={860} y={900} s={0.9} rot={8} /> : null}
        <Cat x={640} y={1020} s={1.05} f={f} expr={dropped ? "love" : "shock"} lookX={1} />
        {dropped ? Array.from({ length: 6 }).map((_, i) => <Heart key={i} x={600 + i * 140} y={360 + bob(f, i, 20)} s={0.6} />) : null}
      </Cam>
      <Big f={f} start={at("n2", 0.6)} text="UN REGALO" y={160} size={110} color="#FFE7A8" />
      <Grade f={f} warm="rgba(255,150,80,0.25)" />
    </AbsoluteFill>
  );
};

// ======================= CELULAR =======================
const Cel: React.FC<S> = ({ f }) => {
  if (f < L("o2").from)
    return (
      <AbsoluteFill>
        <Bedroom f={f} dim={0.85}>
          <WallClock x={960} y={330} h={0} m={0} />
          <Cat x={760} y={1010} s={1} f={f} expr="happy" />
          <Person x={1240} ground={1110} h={720} look={TU} f={f} expr={f > at("o1", 0.5) ? "happy" : "shock"} pose={f > at("o1", 0.5) ? "open" : "idle"} seed={8} />
        </Bedroom>
        <Flash f={f} at={L("o1").from + 6} len={36} />
        <Big f={f} start={at("o1", 0.55)} text="¡MANOS!" y={180} size={120} color="#FFE7A8" />
      </AbsoluteFill>
    );
  const chat = f >= L("o3").from;
  const reply = f >= at("o4", 0.15);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #FFE2C2, #D98A6A)" }}>
      <Cam f={f} a={L("o2").from} b={end("o4") + 40} z0={1} z1={1.06}>
        <Phone x={960} y={540} s={1}>
          {!chat ? (
            <div style={{ padding: "100px 34px", fontFamily: '"Segoe UI", Arial, sans-serif', color: "#2B2238" }}>
              <div style={{ fontSize: 40, fontWeight: 800 }}>🛒 Tu pedido</div>
              {[["🥫", "Latas de atún", "x40", at("o2", 0.45)], ["📦", "Caja de cartón", "talla XL", at("o2", 0.75)]].map(([ic, name, q, st]) => (
                <div key={name as string} style={{ marginTop: 34, display: "flex", alignItems: "center", gap: 18, background: "#fff", borderRadius: 24, padding: 20, boxShadow: "0 8px 20px rgba(0,0,0,0.12)", transform: `scale(${pop(f, st as number)})` }}>
                  <div style={{ fontSize: 70 }}>{ic}</div>
                  <div>
                    <div style={{ fontSize: 32, fontWeight: 700 }}>{name}</div>
                    <div style={{ fontSize: 40, fontWeight: 900, color: "#E8505B" }}>{q}</div>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 40, textAlign: "center", fontSize: 30, background: "#2FA36B", color: "#fff", borderRadius: 40, padding: 18, fontWeight: 800 }}>Pedido confirmado ✓</div>
            </div>
          ) : (
            <div style={{ padding: "90px 26px", fontFamily: '"Segoe UI", Arial, sans-serif', color: "#2B2238" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, borderBottom: "2px solid #ddd", paddingBottom: 20 }}>
                <div style={{ width: 70, height: 70, borderRadius: 35, background: "#8C6BC8", color: "#fff", fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>J</div>
                <div style={{ fontSize: 38, fontWeight: 800 }}>Jefe</div>
              </div>
              <div style={{ marginTop: 60, marginLeft: "auto", width: "fit-content", background: "#2F8CFF", color: "#fff", fontSize: 56, fontWeight: 800, padding: "18px 34px", borderRadius: "34px 34px 6px 34px", transform: `scale(${pop(f, at("o3", 0.6))})` }}>miau</div>
              {reply ? <div style={{ marginTop: 40, width: "fit-content", background: "#fff", fontSize: 44, fontWeight: 700, padding: "18px 30px", borderRadius: "34px 34px 34px 6px", boxShadow: "0 6px 14px rgba(0,0,0,0.12)", transform: `scale(${pop(f, at("o4", 0.15))})` }}>¿Estás bien? 😳</div> : null}
            </div>
          )}
        </Phone>
      </Cam>
    </AbsoluteFill>
  );
};

// ======================= LLAVES =======================
const Llaves: React.FC<S> = ({ f }) => {
  const push = at("q2", 0.45);
  const kx = f < push ? 1060 : ease(f, push, push + 12, 1060, 1180);
  const ky = f < push + 12 ? 715 : ease(f, push + 12, push + 34, 715, 1000, (t) => t * t);
  const down = f >= at("q2", 0.7);
  const catX = down ? ease(f, at("q2", 0.7), at("q2", 0.8), 900, 1180) : 900;
  const catY = down ? ease(f, at("q2", 0.7), at("q2", 0.8), 735, 1030) : 735;
  return (
    <AbsoluteFill>
      <Cam f={f} a={L("q1").from} b={end("q3") + 60} z0={1} z1={1.08}>
        <Hall f={f}>
          <WallClock x={600} y={300} h={8} m={0} />
        </Hall>
        <SideTable x={700} floorY={1040} w={620} h={300} />
        <Person x={1600} ground={1120} h={760} look={TU} f={f} expr={down ? "shock" : "smile"} pose={down ? "open" : "wave"} lean={10} seed={9} flip />
        <Keys x={kx} y={ky} s={1} rot={f > push ? (f - push) * 12 : 0} />
        <Cat x={catX} y={catY} s={0.8} f={f} expr={down ? "happy" : "annoyed"} lookX={down ? 0 : 1} />
      </Cam>
      <Speech f={f} start={at("q1", 0.4)} end={L("q2").from + 20} x={1320} y={320} text="Vuelvo a las seis" size={56} tail="right" />
      <Big f={f} start={at("q3", 0.05)} text="HOY NO TE VAS" y={170} size={110} color="#FFE7A8" />
      <Big f={f} start={at("q3", 0.55)} text="LECCIÓN 2: ÉL TAMBIÉN TE EXTRAÑA" y={300} size={56} color="#FFFFFF" rot={1} />
    </AbsoluteFill>
  );
};

// ======================= CIERRE =======================
const Cierre: React.FC<S> = ({ f }) => (
  <AbsoluteFill>
    <Hall f={f} tone="sunset" />
    <Person x={760} ground={1080} h={640} look={TU} f={f} expr="happy" pose="wave" seed={10} />
    <Cat x={1080} y={1020} s={0.95} f={f} expr="love" lookX={-1} />
    <Speech f={f} start={at("z1", 0.05)} x={880} y={330} text="¿Y tu mascota?" tail="left" size={70} />
    {f >= at("z1", 0.5) ? (
      <div style={{ position: "absolute", left: 1120, top: 560, transform: `scale(${pop(f, at("z1", 0.5))})`, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, padding: "24px 44px", fontFamily: FONT, fontSize: 46, color: INK, whiteSpace: "nowrap", boxShadow: "0 12px 0 rgba(43,34,56,0.2)" }}>💬 Cuéntamelo abajo</div>
    ) : null}
    <Grade f={f} warm="rgba(255,150,80,0.2)" />
  </AbsoluteFill>
);

// ---------- montaje ----------
const SCENES: Record<string, React.FC<S>> = { hook: Hook, rule: Rule, s7: S7, s8: S8, s9: S9, s10: S10, s13: S13, s14: S14, s16: S16, s18: S18, fin: Fin, cel: Cel, llaves: Llaves, cierre: Cierre };
const ORDER = ["hook", "rule", "s7", "s8", "s9", "s10", "s13", "s14", "s16", "s18", "fin", "cel", "llaves", "cierre"];
const START: Record<string, number> = {};
ORDER.forEach((s, i) => (START[s] = i === 0 ? 0 : LINES.find((l) => l.scene === s)!.from - 24));
const GRADED = new Set(["s13", "s14", "s18", "fin", "cierre"]);

const SFX: [number, string][] = [
  [at("h1", 0.35), "bonk.wav"], [at("h2", 0.35), "whoosh.wav"], [at("r1", 0.4), "whoosh.wav"], [L("r2").from + 10, "plop.wav"],
  [at("a2", 0.6), "plop.wav"], [at("b3", 0.05), "bonk.wav"], [at("c1", 0.1), "whoosh.wav"], [at("c2", 0.45), "bonk.wav"],
  [at("d1", 0.5), "beep.wav"], [at("d2", 0.55), "bonk.wav"], [at("d4", 0.05), "tick.wav"], [at("g1", 0.3), "beep.wav"],
  [at("g2", 0.55), "bonk.wav"], [at("g3", 0.05), "whoosh.wav"], [at("k2", 0.1), "plop.wav"], [L("n1").from + 10, "whoosh.wav"],
  [at("n2", 0.25), "plop.wav"], [L("o1").from + 6, "whoosh.wav"], [at("o3", 0.6), "plop.wav"], [at("o4", 0.15), "plop.wav"],
  [at("q2", 0.45) + 30, "bonk.wav"], [at("q3", 0.05), "plop.wav"],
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

export const GatoVideo: React.FC = () => {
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
              <Audio src={staticFile(`audio/v05/${l.id}.wav`)} />
            </Sequence>
          ))
        : null}
      {SFX.map(([fr, file], i) => (
        <Sequence key={i} from={fr} durationInFrames={50} layout="none">
          <Audio src={staticFile(`audio/${file}`)} volume={0.4} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const GatoComposition = () => (
  <Composition id="Gato" component={GatoVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
);
