// Short 04 (vertical): ¿Y si tu fuerza se duplicara cada día?
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FONT, FPS, INK, LOOKS, Person, Skyline } from "../v03/kit";
import type { Look } from "../v03/kit";
import { Dog, Globe } from "../v07/kit07";
import { Banner, Bubble, CommentChip, Flashes, Hud, Lids, rnd, shake, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const { L, at, end } = timing(LINES);
const YOU = LOOKS.tu;
const BOSS: Look = { skin: "#F2C29B", hair: "#B9B9B9", shirt: "#3B4A6B", pants: "#2A2E3A", style: "bald" };
const FLOOR = 1380;

const DAYS: [string, string][] = [["d1", "DÍA 1 · x2"], ["d2", "DÍA 3 · x8"], ["d3", "DÍA 5 · x32"], ["d4", "DÍA 7 · x128"], ["d5", "DÍA 10 · x1.024"], ["d6", "DÍA 15 · x32.768"], ["d7", "DÍA 20 · x1.048.576"], ["d8", "DÍA 30 · x1.073.741.824"]];

/** Interior en coordenadas verticales: pared y piso. */
const Interior: React.FC<{ wall?: [string, string]; floor?: [string, string]; children?: React.ReactNode; tiles?: boolean }> = ({ wall = ["#F7E4C9", "#E7C49C"], floor = ["#B8764A", "#7E4728"], children, tiles }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg,${wall[0]},${wall[1]})` }}>
    {tiles ? <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 3px,transparent 3px),linear-gradient(90deg,rgba(255,255,255,0.5) 3px,transparent 3px)", backgroundSize: "120px 120px" }} /> : null}
    <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR - 30, height: 30, background: "#FFF6E6", borderBottom: `5px solid ${INK}` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: FLOOR, bottom: 0, background: `linear-gradient(180deg,${floor[0]},${floor[1]})` }} />
    {Array.from({ length: 8 }).map((_, i) => <div key={i} style={{ position: "absolute", left: i * 150, top: FLOOR, width: 4, bottom: 0, background: "rgba(0,0,0,0.12)", transform: `skewX(${(i - 3.5) * 8}deg)`, transformOrigin: "0 0" }} />)}
    {children}
  </AbsoluteFill>
);

const Cracks: React.FC<{ x: number; y: number; s?: number; t: number; color?: string }> = ({ x, y, s = 1, t, color = INK }) =>
  t <= 0 ? null : (
    <svg style={{ position: "absolute", left: x - 200 * s, top: y - 200 * s, width: 400 * s, height: 400 * s, overflow: "visible" }} viewBox="-200 -200 400 400">
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2 + 0.4, r = 190 * t * (0.6 + rnd(i) * 0.4);
        const mx = Math.cos(a + 0.2) * r * 0.5, my = Math.sin(a + 0.2) * r * 0.5;
        return <path key={i} d={`M0 0 L${mx} ${my} L${Math.cos(a) * r} ${Math.sin(a) * r}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />;
      })}
    </svg>
  );

const Mitt: React.FC = () => <g><ellipse cx={0} cy={6} rx={26} ry={30} fill="#E8443A" stroke={INK} strokeWidth={4} /><ellipse cx={-22} cy={-6} rx={10} ry={14} fill="#E8443A" stroke={INK} strokeWidth={4} /></g>;

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => {
  const warn = at("h1", 0.72);
  const flex = Math.floor(f / 14) % 2 === 0;
  return (
    <AbsoluteFill>
      <Interior>
        <div style={{ position: "absolute", left: 640, top: 520, width: 300, height: 320, background: "linear-gradient(160deg,#DFF3FF,#8EC0E8)", border: `14px solid #FFF8EE`, boxShadow: "0 8px 12px rgba(0,0,0,0.2)" }} />
        <div style={{ position: "absolute", left: 540 - 300, top: FLOOR - 640, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,200,80,0.55),transparent 65%)", opacity: 0.7 + 0.3 * Math.sin(f / 6) }} />
        <Person x={540} ground={FLOOR + 40} h={560} look={YOU} f={f} expr={f >= warn ? "worried" : "happy"} pose={f >= warn ? "shy" : flex ? "open" : "sign"} seed={1} />
      </Interior>
      <Banner f={f} start={at("h1", 0.3)} endF={warn - 2} text="x2 CADA DÍA 💪" y={640} size={100} color="#9BF0A8" />
      <Banner f={f} start={warn} text={"HASTA EL\nDÍA 10... 😬"} y={620} size={100} color="#FF7A59" rot={3} />
    </AbsoluteFill>
  );
};

const Casa: React.FC<S> = ({ f }) => {
  const d1 = L("d1").from, d2 = L("d2").from, d3 = L("d3").from;
  if (f < d2 - 8) {
    const popT = at("d1", 0.42);
    const lidY = f < popT ? 0 : -(f - popT) * 26 + ((f - popT) ** 2) * 0.35;
    return (
      <AbsoluteFill>
        <Interior wall={["#FFF0D8", "#F2D2A8"]}>
          <div style={{ position: "absolute", left: 120, top: 1160, width: 840, height: 40, background: "#9A5A34", border: `6px solid ${INK}`, borderRadius: 10 }} />
          <Person x={240} ground={FLOOR + 30} h={430} look={LOOKS.mama} f={f} expr={f >= at("d1", 0.7) ? "love" : "worried"} pose={f >= at("d1", 0.7) ? "open" : "idle"} seed={3} />
          <Person x={860} ground={FLOOR + 30} h={300} look={LOOKS.nina} f={f} expr={f >= at("d1", 0.7) ? "happy" : "neutral"} pose={f >= at("d1", 0.7) ? "open" : "idle"} seed={4} />
          <Person x={540} ground={FLOOR + 60} h={480} look={YOU} f={f} expr={f >= popT ? "happy" : "talk"} pose="hold" seed={1} />
          {/* frasco */}
          <div style={{ position: "absolute", left: 590, top: 960, width: 120, height: 160, background: "linear-gradient(90deg,rgba(170,220,160,0.8),rgba(120,190,110,0.9))", border: `6px solid ${INK}`, borderRadius: "18px 18px 24px 24px" }}>
            {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", left: 14 + k * 30, top: 30 + (k % 2) * 40, width: 24, height: 80, borderRadius: 12, background: "#4E8A3A", border: "3px solid #2E5A22" }} />)}
          </div>
          <div style={{ position: "absolute", left: 582, top: 932 + lidY, width: 136, height: 36, background: "#D8B030", border: `6px solid ${INK}`, borderRadius: 8, transform: `rotate(${f >= popT ? (f - popT) * 18 : 0}deg)` }} />
        </Interior>
        <Banner f={f} start={at("d1", 0.75)} text="¡HÉROE! 🏆" y={640} size={120} color="#FFE27A" />
        <Flashes f={f} a={at("d1", 0.75)} b={end("d1") + 20} x0={100} x1={980} y0={700} y1={1100} color="#FFE27A" />
        <Hud f={f} start={d1} text={DAYS[0][1]} />
      </AbsoluteFill>
    );
  }
  if (f < d3 - 8) {
    const grip = at("d2", 0.55);
    return (
      <AbsoluteFill style={{ transform: `translate(${shake(f, grip, 30, 8)}px,0)` }}>
        <Interior wall={["#E8EEF6", "#C9D6E6"]} floor={["#8A8A96", "#5A5A66"]}>
          <div style={{ position: "absolute", left: 80, top: 560, width: 300, height: 200, background: "#fff", border: `6px solid ${INK}`, borderRadius: 8, fontFamily: FONT, fontSize: 40, color: INK, textAlign: "center", paddingTop: 50 }}>📈 VENTAS</div>
          <Person x={360} ground={FLOOR + 60} h={500} look={YOU} f={f} expr={f >= grip ? "shy" : "smile"} pose="point" seed={1} />
          <Person x={720} ground={FLOOR + 60} h={500} look={BOSS} f={f} expr={f >= grip ? "cry" : "smile"} pose={f >= grip ? "cry" : "point"} flip seed={6} hop={f >= grip ? Math.abs(Math.sin(f / 3)) * 30 : 0} />
        </Interior>
        <Bubble f={f} start={grip} x={760} y={900} text="¡AAAAY! 😱" size={66} />
        <Hud f={f} start={L("d2").from} text={DAYS[1][1]} />
      </AbsoluteFill>
    );
  }
  const slam = at("d3", 0.5);
  const open = f < at("d3", 0.25) ? 0.7 : ease(f, at("d3", 0.25), slam, 0.7, 0);
  return (
    <AbsoluteFill style={{ transform: `translate(${shake(f, slam, 40, 18)}px,${shake(f + 3, slam, 40, 10)}px)` }}>
      <Interior wall={["#DDF2F2", "#B7DADA"]} floor={["#E8E8EE", "#B8B8C4"]} tiles>
        <div style={{ position: "absolute", left: 300, top: 620, width: 420, height: 760, background: "#2A2838" }} />
        <div style={{ position: "absolute", left: 300, top: 620, width: 420, height: 760, background: "linear-gradient(90deg,#B07A4A,#C98E5A)", border: `8px solid ${INK}`, transformOrigin: "0 50%", transform: `perspective(1400px) rotateY(${-open * 80}deg) translateZ(${f >= slam ? -30 : 0}px)`, borderRadius: 6 }}>
          <div style={{ position: "absolute", right: 40, top: 360, width: 36, height: 36, borderRadius: "50%", background: "#FFD23F", border: `5px solid ${INK}` }} />
          <div style={{ position: "absolute", left: 120, top: 60, fontSize: 90 }}>🚽</div>
        </div>
        <Cracks x={510} y={1000} s={1.6} t={ease(f, slam, slam + 12, 0, 1)} />
        <Person x={880} ground={FLOOR + 60} h={460} look={YOU} f={f} expr={f >= slam ? "shock" : "neutral"} pose={f >= slam - 10 && f < slam + 10 ? "point" : f >= slam ? "shy" : "idle"} flip seed={1} />
      </Interior>
      <Banner f={f} start={slam + 10} text={"AHORA ES\nPARTE DE LA PARED"} y={620} size={84} color="#FFE27A" rot={-3} />
      <Hud f={f} start={L("d3").from} text={DAYS[2][1]} />
    </AbsoluteFill>
  );
};

const Techo: React.FC<S> = ({ f }) => {
  const sneeze = at("d4", 0.28);
  const fly = f >= sneeze ? f - sneeze : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake(f, sneeze, 50, 20)}px,${shake(f + 5, sneeze, 50, 14)}px)` }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#6FB8F2,#CFEAFF 60%,#FFF1D6)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1450, bottom: 0, background: "linear-gradient(180deg,#7CC46A,#4E9A44)" }} />
        {/* casa */}
        <div style={{ position: "absolute", left: 140, top: 900, width: 800, height: 560, background: "linear-gradient(180deg,#F4D27A,#E8B860)", border: `8px solid ${INK}` }}>
          {[60, 520].map((x) => <div key={x} style={{ position: "absolute", left: x, top: 90, width: 200, height: 180, background: "linear-gradient(160deg,#DFF3FF,#8EC0E8)", border: "10px solid #FFF8EE" }} />)}
          <div style={{ position: "absolute", left: 330, top: 300, width: 140, height: 260, background: "#7A4123", borderRadius: "70px 70px 0 0" }} />
        </div>
        <div style={{ position: "absolute", left: 100, top: 620, width: 880, height: 300, background: "linear-gradient(180deg,#B5553A,#8E3E2A)", clipPath: "polygon(50% 0,100% 100%,0 100%)", transformOrigin: "50% 100%", transform: `translateY(${-fly * 34}px) rotate(${fly * 4}deg) scale(${1 - Math.min(0.7, fly / 120)})` }} />
        {f >= sneeze ? <Person x={540} ground={1220} h={360} look={YOU} f={f} expr="shock" pose="open" seed={1} shadow={false} /> : null}
        {f >= at("d4", 0.62) ? <Person x={860} ground={1560} h={360} look={LOOKS.mama} f={f} expr="worried" pose="point" flip seed={3} /> : null}
        {f >= sneeze && f < sneeze + 40 ? Array.from({ length: 14 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 540 + Math.cos(i) * (f - sneeze) * 18, top: 900 + Math.sin(i * 1.7) * (f - sneeze) * 12, width: 30, height: 30, borderRadius: "50%", background: "rgba(255,255,255,0.8)" }} />) : null}
      </AbsoluteFill>
      <Bubble f={f} start={at("d4", 0.1)} endF={sneeze + 30} x={540} y={820} text="¡AAA-CHÚÚ!" size={70} />
      <Bubble f={f} start={at("d4", 0.66)} x={720} y={1180} text="¡Estornuda AFUERA!" size={50} />
      <Hud f={f} start={L("d4").from} text={DAYS[3][1]} />
    </AbsoluteFill>
  );
};

const Guantes: React.FC<S> = ({ f }) => {
  const bend = ease(f, at("d5", 0.78), at("d5", 0.9), 0, 1);
  const broke = at("d5", 0.25);
  return (
    <AbsoluteFill>
      <Interior wall={["#FFF0D8", "#F2D2A8"]}>
        <div style={{ position: "absolute", left: 60, top: 1180, width: 960, height: 50, background: "#9A5A34", border: `6px solid ${INK}`, borderRadius: 10 }} />
        <Person x={540} ground={FLOOR + 160} h={620} look={YOU} f={f} expr={bend > 0 ? "shock" : "worried"} pose="hold" seed={1}>
          <Mitt />
          <g transform="translate(10 -10)"><path d={`M0 0 L0 -60 Q${bend * 50} -90 ${bend * 70} -120`} stroke="#B8B8C8" strokeWidth={10} fill="none" strokeLinecap="round" /><ellipse cx={bend * 70} cy={-130} rx={14} ry={20} fill="#D8D8E4" stroke={INK} strokeWidth={3} transform={`rotate(${bend * 50} ${bend * 70} -130)`} /></g>
        </Person>
        {[[200, 0], [840, 1]].map(([x, k]) => (
          <div key={x} style={{ position: "absolute", left: x - 90, top: 1150 }}>
            {f < broke ? <div style={{ width: 180, height: 34, borderRadius: "50%", background: "#fff", border: `5px solid ${INK}` }} /> : [0, 1, 2].map((p) => <div key={p} style={{ position: "absolute", left: p * 60 + (f - broke) * (p - 1) * 0.8, top: Math.min(60, (f - broke) * 3) * (p % 2), width: 60, height: 26, background: "#fff", border: `4px solid ${INK}`, transform: `rotate(${(p - 1) * 30 + k * 10}deg)`, clipPath: "polygon(0 0,100% 20%,80% 100%,10% 80%)" }} />)}
          </div>
        ))}
        <Cracks x={540} y={1205} s={0.9} t={ease(f, broke, broke + 10, 0, 1)} />
      </Interior>
      <Banner f={f} start={at("d5", 0.25)} endF={at("d5", 0.55)} text="TODO SE ROMPE 💥" y={640} size={90} color="#FF7A59" />
      <Banner f={f} start={at("d5", 0.55)} endF={at("d5", 0.86)} text={"GUANTES\nDE COCINA 🧤"} y={620} size={96} color="#FFE27A" />
      <Banner f={f} start={at("d5", 0.88)} text="🥄😵" y={640} size={140} color="#fff" />
      <Hud f={f} start={L("d5").from} text={DAYS[4][1]} />
    </AbsoluteFill>
  );
};

const Salto: React.FC<S> = ({ f }) => {
  const step = at("d6", 0.15), jump = at("d6", 0.5);
  const up = f >= jump;
  const rise = ease(f, jump, jump + 50, 0, 1);
  return (
    <AbsoluteFill style={{ transform: `translate(0,${shake(f, step, 30, 16)}px)` }}>
      {!up || rise < 0.5 ? (
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#6FB8F2,#CFEAFF 55%,#FFF1D6)", transform: `translateY(${rise * 1900}px)` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1300, bottom: 0, background: "linear-gradient(180deg,#8A8A96,#5A5A66)" }} />
          <div style={{ position: "absolute", left: 300, top: 1380, width: 480, height: 120, borderRadius: "50%", background: "radial-gradient(ellipse,#2A2830 30%,#4A4850 60%,transparent 72%)", transform: `scale(${ease(f, step, step + 8, 0, 1)})` }} />
          <Cracks x={540} y={1440} s={1.4} t={ease(f, step, step + 10, 0, 1)} />
          {!up ? <Person x={540} ground={1440} h={420} look={YOU} f={f} expr={f >= step ? "shock" : "neutral"} pose={f >= at("d6", 0.4) ? "sign" : "idle"} seed={1} /> : null}
          <div style={{ position: "absolute", left: 660, top: 520, fontSize: 80, transform: "rotate(20deg)" }}>📺</div>
        </AbsoluteFill>
      ) : null}
      {up ? (
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#1E4A9A,#6FB8F2 70%)", opacity: ease(f, jump + 20, jump + 40, 0, 1) }}>
          {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i % 3) * 400 - 120 + Math.sin(f / 40 + i) * 20, top: 1200 + Math.floor(i / 3) * 180 - (f - jump) * 0.3, width: 520, height: 160, borderRadius: 90, background: "rgba(255,255,255,0.95)", boxShadow: "120px -40px 0 20px rgba(255,255,255,0.9)" }} />)}
          <Person x={540} ground={1150 + Math.sin(f / 10) * 20} h={420} look={YOU} f={f} expr="shock" pose="open" seed={1} shadow={false}>
            <rect x={-10} y={-40} width={22} height={60} rx={6} fill="#2A2838" stroke={INK} strokeWidth={3} />
          </Person>
        </AbsoluteFill>
      ) : null}
      <Banner f={f} start={step + 6} endF={jump - 2} text="CRÁTER 🕳️" y={640} size={120} color="#FFE27A" />
      <Banner f={f} start={jump + 40} text={"ENCIMA DE\nLAS NUBES ☁️"} y={620} size={96} color="#fff" rot={3} />
      <Hud f={f} start={L("d6").from} text={DAYS[5][1]} />
    </AbsoluteFill>
  );
};

const Ciudad: React.FC<S> = ({ f }) => {
  const d8 = L("d8").from;
  if (f < d8 - 8) {
    const clap = at("d7", 0.45);
    const broken = f >= clap;
    return (
      <AbsoluteFill style={{ transform: `translate(${shake(f, clap, 50, 22)}px,${shake(f + 2, clap, 50, 12)}px)` }}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#0E0B2E,#2A2060 60%,#5A3A7A)" }}>
          <div style={{ position: "absolute", left: -400, top: 0, width: 1920, height: 1920 }}>
            <Skyline y={1000} color="#3A3270" seed={2} scale={1.1} windows={broken ? undefined : "#FFE9A8"} />
            <Skyline y={1250} color="#241E4A" seed={5} scale={1.3} windows={broken ? undefined : "#FFD86A"} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1250, bottom: 0, background: "#1A1636" }} />
          <Person x={540} ground={1560} h={460} look={YOU} f={f} expr={broken ? "shock" : "happy"} pose={f >= clap - 12 && f < clap ? "open" : f >= clap && f < clap + 20 ? "hugR" : broken ? "shy" : "idle"} seed={1} />
          {broken ? Array.from({ length: 40 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: 500 + rnd(i + 4) * 700 + (f - clap) * (4 + rnd(i) * 6), width: 18, height: 14, background: "rgba(200,230,255,0.85)", clipPath: "polygon(0 0,100% 30%,60% 100%)", transform: `rotate(${f * 8 + i * 30}deg)` }} />) : null}
        </AbsoluteFill>
        <Flashes f={f} a={clap} b={clap + 40} x0={0} x1={1080} y0={500} y1={1200} color="#BFE3FF" />
        <Bubble f={f} start={clap - 6} endF={clap + 30} x={540} y={980} text="👏 CLAP" size={70} />
        <Banner f={f} start={clap + 30} text={"TODAS LAS\nVENTANAS 💥"} y={620} size={96} color="#9BE3FF" />
        <Hud f={f} start={L("d7").from} text={DAYS[6][1]} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%,#1A1440,#05040A 70%)" }}>
      {Array.from({ length: 60 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: rnd(i + 7) * 1900, width: 4, height: 4, borderRadius: "50%", background: "#fff", opacity: 0.3 + 0.6 * Math.abs(Math.sin(f / 30 + i)) }} />)}
      <Globe x={540} y={1650} r={620} f={f} />
      <Cracks x={540} y={1150} s={1.3} t={ease(f, at("d8", 0.75), at("d8", 0.9), 0, 0.6)} color="#3A2A10" />
      <Person x={540 + Math.sin(f / 3) * 1.5} ground={1040} h={190} look={YOU} f={f} expr="worried" pose="idle" seed={1} shadow={false} />
      <Banner f={f} start={at("d8", 0.5)} text={"NO TE\nMUEVAS 😬"} y={620} size={110} color="#FF7A59" />
      <Hud f={f} start={d8} text={DAYS[7][1]} color="#FF7A59" />
    </AbsoluteFill>
  );
};

const Perro: React.FC<S> = ({ f }) => {
  const reach = ease(f, L("f1").from, at("f1", 0.6), 0, 1);
  return (
    <AbsoluteFill>
      <Interior wall={["#FFE6C8", "#F2C89A"]}>
        <div style={{ position: "absolute", left: 140, top: 500, width: 800, height: 800, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,220,150,0.5),transparent 65%)" }} />
        <Person x={380} ground={FLOOR + 80} h={560} look={YOU} f={f} expr="sad" pose="hugR" poseT={reach} pose2="hugR" lean={reach * 8} seed={1} />
        <Dog x={760} y={FLOOR + 80} s={0.95} f={f} flip />
        {f >= at("f1", 0.65) ? <div style={{ position: "absolute", left: 560, top: 980 - (f - at("f1", 0.65)) * 0.8, fontSize: 90, opacity: ease(f, at("f1", 0.65), at("f1", 0.75), 0, 1) }}>❤️</div> : null}
      </Interior>
      <Banner f={f} start={at("f1", 0.55)} text={"...SIN MIEDO 🐶"} y={640} size={96} color="#FFE27A" />
    </AbsoluteFill>
  );
};

const Cierre: React.FC<S> = ({ f }) => {
  const a = L("z1").from;
  const close = ease(f, end("z1") + 30, TOTAL_FRAMES - 6, 0, 1);
  return (
    <AbsoluteFill>
      <Interior wall={["#FFE6C8", "#F2C89A"]}>
        <Person x={420} ground={FLOOR + 80} h={560} look={YOU} f={f} expr="happy" pose={Math.floor(f / 18) % 2 ? "wave" : "open"} seed={1} />
        <Dog x={780} y={FLOOR + 80} s={0.95} f={f} flip bark={Math.floor(f / 30) % 3 === 0} />
      </Interior>
      <Banner f={f} start={a + 4} text={"¿EN QUÉ DÍA\nTE RENDIRÍAS?"} y={620} size={96} color="#FFE27A" />
      <CommentChip f={f} start={at("z1", 0.5)} text="💬 Día ___" y={900} />
      <Lids t={close} />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, casa: Casa, techo: Techo, guantes: Guantes, salto: Salto, ciudad: Ciudad, perro: Perro, cierre: Cierre };
const ORDER = ["hook", "casa", "techo", "guantes", "salto", "ciudad", "perro", "cierre"];

const SFX: [number, string, number][] = [
  [at("h1", 0.3), "@plop.wav", 0.4],
  [at("h1", 0.72), "hum.wav", 0.4],
  ...DAYS.map(([id]) => [L(id).from, "@whoosh.wav", 0.3] as [number, string, number]),
  [at("d1", 0.42), "pop.wav", 0.8],
  [at("d1", 0.75), "@beep.wav", 0.3],
  [at("d2", 0.55), "creak.wav", 0.7],
  [at("d2", 0.55) + 6, "boing.wav", 0.5],
  [at("d3", 0.5), "crash.wav", 0.9],
  [at("d4", 0.28), "boom.wav", 0.9],
  [at("d5", 0.25), "glass.wav", 0.6],
  [at("d5", 0.78), "creak.wav", 0.7],
  [at("d6", 0.15), "thud.wav", 0.9],
  [at("d6", 0.5), "@whoosh.wav", 0.6],
  [at("d7", 0.45), "boom.wav", 0.6],
  [at("d7", 0.45) + 4, "glass.wav", 0.9],
  [L("d8").from, "hum.wav", 0.6],
  [at("d8", 0.75), "creak.wav", 0.6],
  [at("f1", 0.65), "@plop.wav", 0.3],
  [at("z1", 0.5), "@plop.wav", 0.5],
];

export const FuerzaShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ShortShell
      f={f} S="s04" lines={LINES} scenes={SCENES} order={ORDER} sfx={SFX} shrinkAt={at("h1", 0.25)}
      musicVol={(fr) => (fr >= L("d8").from && fr < end("f1") ? 0.05 : 0.14)}
      title={<>¿Y si tu fuerza se <span style={{ color: "#FFD23F" }}>duplicara cada día</span>?</>}
    />
  );
};

export const FuerzaComposition = () => <Composition id="ShortFuerza" component={FuerzaShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;
