// Video 08: ¿Qué pasaría si te encogieras a 1 centímetro? (horizontal, 1920x1080)
import React from "react";
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame } from "remotion";
import { ease, fadeIn, FONT, FPS, INK, Person, pop } from "../v03/kit";
import type { Look } from "../v03/kit";
import { Bed, Cat, ClockCard, Depth, Dust, Fridge, Grade, LightShafts, Plant, Room, Window } from "../v05/kit05";
import { Frame, Shots, Txt } from "../s11/Sueno";
import { Ant, Checklist, Cloth, Crumb, DataCard, Drop, Fibers, Macro, Mouse, Paw, Rice, rnd, Ruler, Shrew, Tag, Tower } from "./kit08";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const L = (id: string) => {
  const l = LINES.find((x) => x.id === id);
  if (!l) throw new Error("línea desconocida " + id);
  return l;
};
const at = (id: string, frac = 0) => L(id).from + Math.round(L(id).dur * frac);
const TOMAS: Look = { skin: "#F5C6A0", hair: "#3A2418", shirt: "#6FA8DC", pants: "#34406B", style: "short" };
const KID: Look = { skin: "#E8B48D", hair: "#2A1D17", shirt: "#FF7A59", pants: "#34406B", style: "spiky" };
const MAMA: Look = { skin: "#F2C29B", hair: "#6A3A24", shirt: "#E86FA0", pants: "#3B3355", style: "bob" };
const YEL = "#FFD166", RED = "#FF5C5C", CYAN = "#7FDBFF", GRN = "#6BCB77";
const shk = (f: number, a: number, len: number, amp: number) => (f >= a && f < a + len ? Math.sin(f * 2.9) * amp * (1 - (f - a) / len) : 0);

// ---------- escenarios ----------
/** Habitación a escala normal (para ver lo pequeño que es Tomás). */
const BedroomWide: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <Room>
    <Depth blur={1.5}>
      <Window x={1240} y={120} w={420} h={380} f={f} />
      <Plant x={1780} y={800} s={1} f={f} />
    </Depth>
    <Bed x={120} w={1000} />
    <LightShafts f={f} from={[[1240, 130], [1660, 130]]} to={[[700, 1080], [1300, 1080]]} o={0.5} />
    <Dust f={f} x={600} y={120} w={1100} h={900} n={30} />
    {children}
  </Room>
);
/** Superficie de almohada gigante (macro). */
const Pillow: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <Macro f={f} top="#F6E2C6" mid="#E9C9A4" floor={["#F4F1FA", "#C9C3DA"]} horizon={600} grain="none" bokeh={["#FFE9B8", "#FFFFFF", "#9EC9FF"]}>
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={{ position: "absolute", left: -100 + i * 460, top: 640 + (i % 2) * 40, width: 520, height: 160, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 20%, rgba(255,255,255,0.9), rgba(170,160,200,0.35) 70%)", filter: "blur(4px)" }} />
    ))}
    {children}
  </Macro>
);
const Rug: React.FC<{ f: number; children?: React.ReactNode; front?: boolean }> = ({ f, children, front = true }) => (
  <Macro f={f} top="#3A2A3E" mid="#7A4A4A" floor={["#9A3E3E", "#5A1E22"]} horizon={560} grain="none" bokeh={["#FFC98A", "#FF8F7A", "#FFE9B8"]}>
    <div style={{ filter: "blur(3px)" }}><Fibers f={f} y={620} n={70} h={200} seed={2} /></div>
    <Fibers f={f} y={900} n={40} h={300} seed={5} />
    {children}
    {front ? <Fibers f={f} y={1120} n={14} h={420} front seed={9} /> : null}
  </Macro>
);
const KitchenFloor: React.FC<{ f: number; children?: React.ReactNode; dark?: number }> = ({ f, children, dark = 0 }) => (
  <Macro f={f} top="#CFE3F2" mid="#EAF2F8" floor={["#D8DDE6", "#9AA3B5"]} horizon={600} grain="tile" bokeh={["#FFFFFF", "#BFE3FF", "#FFE9B8"]}>
    {children}
    {dark ? <AbsoluteFill style={{ background: `rgba(10,8,25,${dark})` }} /> : null}
  </Macro>
);
const Tomas: React.FC<{ f: number; x: number; g?: number; h?: number; expr?: Parameters<typeof Person>[0]["expr"]; pose?: Parameters<typeof Person>[0]["pose"]; walk?: number; flip?: boolean; lean?: number; hop?: number; tired?: number; children?: React.ReactNode }> = ({
  f, x, g = 900, h = 300, expr = "worried", pose = "idle", walk = 0, flip, lean = 0, hop = 0, tired = 0, children,
}) => <Person x={x} ground={g} h={h} look={TOMAS} f={f} expr={expr} pose={pose} walk={walk} flip={flip} lean={lean} hop={hop} tired={tired} seed={4}>{children}</Person>;

/** Bocadillo de voz horizontal. */
const Say: React.FC<{ f: number; at0: number; x: number; y: number; text: string; size?: number; color?: string; tail?: "left" | "right" }> = ({ f, at0, x, y, text, size = 54, color = "#fff", tail = "left" }) => {
  if (f < at0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${pop(f, at0, 12)})`, transformOrigin: tail === "left" ? "10% 100%" : "90% 100%" }}>
      <div style={{ background: color, border: `6px solid ${INK}`, borderRadius: 34, padding: "12px 28px", fontFamily: FONT, fontSize: size, color: INK, whiteSpace: "nowrap", boxShadow: "0 14px 30px rgba(0,0,0,0.3)" }}>{text}</div>
      <div style={{ position: "absolute", [tail]: 40, bottom: -26, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: `30px solid ${INK}` }} />
    </div>
  );
};

// ======================= PLANOS =======================
// -- hook
const shRoomWide = (f: number) => {
  const s0 = 0, z = ease(f, s0 + 30, at("h1", 0.6), 1, 3.4);
  return (
    <AbsoluteFill>
      <Frame s={z} ox={560} oy={300}>
        <BedroomWide f={f}>
          <Tomas f={f} x={560} g={304} h={22} expr="shock" />
        </BedroomWide>
      </Frame>
      <ClockCard f={f} start={10} time="7:14" label="MARTES" />
      {f > at("h1", 0.3) ? (
        <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
          <circle cx={560} cy={290} r={70 + Math.sin(f / 6) * 6} stroke={YEL} strokeWidth={8} fill="none" />
          <path d="M630 260 L900 180" stroke={YEL} strokeWidth={8} />
        </svg>
      ) : null}
      <Tag f={f} at={at("h1", 0.32)} x={1180} y={170} text="← TOMÁS (1 cm)" color={YEL} size={62} rot={-3} />
    </AbsoluteFill>
  );
};
const shPillowWake = (f: number) => {
  const s0 = at("h1", 0.55);
  return (
    <Pillow f={f}>
      <Tomas f={f} x={ease(f, s0, s0 + 90, 900, 960)} g={880} h={360} expr={f > s0 + 30 ? "shock" : "neutral"} pose={f > s0 + 30 ? "open" : "idle"} />
      <Ruler f={f} at={s0 + 20} x={1180} y={840} />
      <Depth blur={10}><div style={{ position: "absolute", left: -200, top: 860, width: 2400, height: 400, background: "radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.85), transparent 70%)" }} /></Depth>
    </Pillow>
  );
};
const shCatWake = (f: number) => {
  const s0 = at("h1", 0.8);
  const open = f > s0 + 14;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #5A3A2A, #1A0F0A)" }}>
      <Frame s={ease(f, s0, s0 + 120, 1.0, 1.15)} ox={960} oy={500}>
        <Cat x={960} y={1500} s={3.2} f={f} expr={open ? "neutral" : "happy"} ears={open ? -8 : 10} lookX={open ? -0.6 : 0} />
      </Frame>
      {open ? <Tag f={f} at={s0 + 18} x={960} y={150} text="MICHI SE DESPIERTA" color={RED} size={60} rot={2} /> : null}
    </AbsoluteFill>
  );
};
const MapPlan: React.FC<{ f: number; s0: number }> = ({ f, s0 }) => {
  const p = ease(f, s0 + 20, s0 + 160, 0, 1);
  return (
    <AbsoluteFill style={{ background: "#F3E7D3" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect x={160} y={140} width={1600} height={800} fill="#FFF8EE" stroke={INK} strokeWidth={10} rx={20} />
        <rect x={220} y={200} width={420} height={280} fill="#A7C7E7" stroke={INK} strokeWidth={6} rx={14} />
        <text x={430} y={350} textAnchor="middle" fontFamily="Arial Black" fontSize={44} fill={INK}>CAMA</text>
        <rect x={1240} y={560} width={420} height={300} fill="#E3B07A" stroke={INK} strokeWidth={6} rx={14} />
        <text x={1450} y={730} textAnchor="middle" fontFamily="Arial Black" fontSize={44} fill={INK}>MESA</text>
        <path d="M430 480 C 520 760, 900 380, 1300 640" stroke={RED} strokeWidth={10} strokeDasharray="30 22" fill="none" strokeDashoffset={-f} pathLength={1000} />
        <circle cx={430 + p * 870} cy={480 + Math.sin(p * Math.PI) * 120 + p * 160} r={16} fill={TOMAS.shirt} stroke={INK} strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", left: 1350, top: 520, fontSize: 90 }}>📱</div>
      <div style={{ position: "absolute", left: 760, top: 610, fontSize: 120, transform: `translateX(${Math.sin(f / 20) * 30}px)` }}>🐈</div>
      <Tag f={f} at={s0 + 30} x={860} y={240} text="3 METROS" color={RED} size={70} rot={-2} bg="#FFF8EE" />
    </AbsoluteFill>
  );
};
const shMap = (f: number) => <MapPlan f={f} s0={L("h2").from} />;
const shCatLick = (f: number) => {
  const s0 = at("h2", 0.7);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #6A4A3A, #1A0F0A)" }}>
      <Cat x={960} y={1300} s={2.6} f={f} expr="happy" ears={-4} />
      {f > s0 + 10 ? <div style={{ position: "absolute", left: 930, top: 760, width: 60, height: 50 + Math.abs(Math.sin(f / 5)) * 20, borderRadius: "0 0 30px 30px", background: "#F27A95", border: `5px solid ${INK}` }} /> : null}
      <Tag f={f} at={s0 + 6} x={960} y={150} text="DESAYUNO: TOMÁS" color={RED} size={64} rot={-3} />
    </AbsoluteFill>
  );
};
const shFunTiny = (f: number) => {
  const s0 = L("h3").from;
  const k = f < at("h3", 0.35) ? 0 : f < at("h3", 0.62) ? 1 : 2;
  return (
    <AbsoluteFill style={{ background: ["#5A7FC9", "#4FA36B", "#C96FA0"][k] }}>
      {k === 0 ? (
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#3E5E9A,#2A4170)" }}>
          {Array.from({ length: 30 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i % 6) * 340, top: Math.floor(i / 6) * 230, width: 300, height: 4, background: "rgba(255,255,255,0.15)", transform: "rotate(35deg)" }} />)}
          <div style={{ position: "absolute", left: 560, top: 360, width: 800, height: 720, borderRadius: "0 0 160px 160px", background: "linear-gradient(180deg,#4A6DB0,#33538E)", border: "8px dashed #E8C26A" }} />
          <Tomas f={f} x={960} g={700} h={260} expr="happy" pose="wave" />
          <Tag f={f} at={s0 + 4} x={960} y={160} text="CABES EN UN BOLSILLO" color={YEL} size={60} />
        </AbsoluteFill>
      ) : k === 1 ? (
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#9ED5FF,#E8F7FF)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 760, bottom: 0, background: "#7BC67B" }} />
          <Person x={1300} ground={1060} h={900} look={KID} f={f} expr="neutral" pose="idle" />
          <Tomas f={f} x={560} g={900} h={180} expr="happy" pose="wave" />
          <Say f={f} at0={at("h3", 0.4)} x={1400} y={180} text="¿Hola? ¿Hay alguien?" size={44} tail="right" />
          <Tag f={f} at={at("h3", 0.38)} x={560} y={340} text="NADIE TE VE" color={YEL} size={60} />
        </AbsoluteFill>
      ) : (
        <Macro f={f} top="#7FD0FF" mid="#BFE9FF" floor={["#7BC67B", "#3E8E4A"]} horizon={700} grain="none">
          <div style={{ position: "absolute", left: 300, top: 260, width: 1300, height: 700, borderRadius: "50% 50% 0 0", border: "40px solid #E8505B", borderBottom: "none" }} />
          <Tomas f={f} x={ease(f, at("h3", 0.62), at("h3", 1), 500, 1400)} g={900 - Math.sin(ease(f, at("h3", 0.62), at("h3", 1), 0, Math.PI)) * 420} h={200} expr="happy" pose="open" />
          <Tag f={f} at={at("h3", 0.66)} x={960} y={150} text="TODO ES UN PARQUE" color={YEL} size={60} />
        </Macro>
      )}
    </AbsoluteFill>
  );
};
const shScience = (f: number) => {
  const s0 = L("h4").from, q = at("h4", 0.45);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2A2060, #0E0B1E)" }}>
      <Tag f={f} at={s0 + 4} x={960} y={220} text="🔬 LA CIENCIA DICE: NO" color={CYAN} size={80} rot={-2} />
      {f > q ? (
        <div style={{ position: "absolute", left: 960, top: 620, transform: `translate(-50%,-50%) scale(${pop(f, q, 12)}) rotate(${Math.sin(f / 9) * 4}deg)` }}>
          <div style={{ width: 360, height: 360, borderRadius: 40, background: "linear-gradient(135deg,#3A2E7A,#1A1440)", border: `10px solid ${YEL}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 240, color: YEL, boxShadow: `0 0 ${60 + Math.sin(f / 8) * 30}px ${YEL}88` }}>?</div>
        </div>
      ) : null}
      <Tag f={f} at={at("h4", 0.62)} x={960} y={900} text="🐈 ✗  NO ES EL GATO" color={RED} size={58} rot={2} />
    </AbsoluteFill>
  );
};

// -- tomas (el pequeño)
const ClassPhoto: React.FC<{ f: number; s0: number; tiny?: boolean }> = ({ f, s0, tiny }) => (
  <AbsoluteFill style={{ background: "#2B2238" }}>
    <div style={{ position: "absolute", left: 220, top: 90, width: 1480, height: 900, background: "#F6EBD6", padding: 30, transform: `rotate(-1.5deg)`, boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "absolute", left: 30, top: 30, right: 30, bottom: 120, background: "linear-gradient(180deg,#9EC9E8,#E8DCC0)", overflow: "hidden", filter: tiny ? undefined : "sepia(0.35)" }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Person key={i} x={170 + i * 230} ground={760} h={560 + (i % 2) * 40} look={[KID, MAMA, KID, MAMA, KID, MAMA][i]} f={f} expr="smile" seed={i} shadow={false} />
        ))}
        {tiny ? (
          <>
            <Tomas f={f} x={760} g={740} h={70} expr="happy" pose="wave" />
            <Ant x={900} y={745} s={0.5} f={f} belly={1} />
          </>
        ) : (
          <div style={{ position: "absolute", left: 800, top: 330, width: 60, height: 60, borderRadius: "50%", background: TOMAS.hair }} />
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: "'Segoe Print', 'Comic Sans MS', cursive", fontSize: 54, color: INK }}>{tiny ? "Hoy, 7:15" : "3.º B — 2002"}</div>
    </div>
    {!tiny ? <Tag f={f} at={s0 + 50} x={1040} y={330} text="TOMASITO →" color={YEL} size={56} rot={-6} /> : null}
  </AbsoluteFill>
);
const shClass = (f: number) => <ClassPhoto f={f} s0={L("t1").from} />;
const shClassTiny = (f: number) => (
  <Frame s={ease(f, L("t2").from, L("t2").from + 200, 1, 2.3)} ox={830} oy={780}>
    <ClassPhoto f={f} s0={L("t2").from} tiny />
  </Frame>
);
const shClassTinyT = (f: number) => (
  <AbsoluteFill>
    {shClassTiny(f)}
    <Tag f={f} at={L("t2").from + 60} x={960} y={160} text="🐜 HORMIGA CON SOBREPESO" color={YEL} size={60} rot={-3} />
  </AbsoluteFill>
);

// -- voz
const shScream = (f: number) => {
  const s0 = L("v1").from, sc = at("v1", 0.3);
  return (
    <Rug f={f}>
      <Tomas f={f} x={900} g={960} h={380} expr={f > sc ? "shock" : "worried"} pose={f > sc ? "open" : "idle"} />
      <Say f={f} at0={sc} x={1060} y={500} text="¡SOCORRO!" size={70} />
      {f > at("v1", 0.6) ? (
        <svg style={{ position: "absolute", left: 1150, top: 380, overflow: "visible" }} width={600} height={200}>
          <path d={Array.from({ length: 60 }).map((_, i) => `${i ? "L" : "M"}${i * 10} ${100 + Math.sin(i * 2.2 + f) * (30 + (i % 3) * 8)}`).join(" ")} stroke="#FF8FE0" strokeWidth={6} fill="none" />
          <text x={300} y={20} textAnchor="middle" fontFamily="Arial Black" fontSize={56} fill="#FF8FE0">píííííí</text>
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: 0, top: 0, opacity: 0 }}>{s0}</div>
    </Rug>
  );
};
const shCords = (f: number) => {
  const s0 = L("v2").from;
  const string = (y: number, len: number, freq: number, label: string, col: string) => (
    <g>
      <text x={160} y={y - 70} fontFamily="Arial Black" fontSize={40} fill="#fff">{label}</text>
      <path d={Array.from({ length: 81 }).map((_, i) => { const x = i / 80; return `${i ? "L" : "M"}${160 + x * len} ${y + Math.sin(x * Math.PI) * Math.sin(f * freq) * 40}`; }).join(" ")} stroke={col} strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #2E2260, #120E26)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {string(380, 1300, 0.25, "Cuerdas vocales normales: vibran despacio → voz grave", YEL)}
        {f > s0 + 60 ? string(780, 420, 2.2, "Cuerdas de Tomás: ¡vibran rapidísimo! → pitido", "#FF8FE0") : null}
      </svg>
      <Tag f={f} at={at("v2", 0.6)} x={1200} y={800} text="🔊 CASI NADIE LO OYE" color={CYAN} size={56} rot={-2} />
    </AbsoluteFill>
  );
};
const shCatEars = (f: number) => {
  const s0 = L("v3").from, up = at("v3", 0.45), smile = at("v3", 0.82);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 70%, #6A4A3A, #140A06)" }}>
      <Frame s={ease(f, s0, s0 + 200, 1, 1.25)} ox={960} oy={420}>
        <Cat x={960} y={1420} s={3} f={f} expr={f > smile ? "happy" : "neutral"} ears={f > up ? -14 : 12} lookX={0.4} />
      </Frame>
      {f > up ? <Txt x={600} y={220} s={110} f={f} at0={up}>❗</Txt> : null}
    </AbsoluteFill>
  );
};

// -- caída
const shEdge = (f: number) => {
  const s0 = L("c1").from;
  return (
    <AbsoluteFill style={{ background: "#2B1E2E" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, filter: "blur(6px)", transform: `scale(${1 + Math.sin(f / 30) * 0.02})` }}>
        <Room floorY={1000}><div /></Room>
      </div>
      <div style={{ position: "absolute", left: -100, top: 0, width: 1100, height: 560, background: "linear-gradient(180deg,#E8E4F4,#B9B2D2)", borderRadius: "0 0 120px 0", boxShadow: "0 40px 60px rgba(0,0,0,0.5)" }} />
      <Tomas f={f} x={880} g={540} h={240} expr="shock" pose="open" lean={Math.sin(f / 10) * 4} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        <path d="M1020 560 L1020 1000" stroke={YEL} strokeWidth={8} strokeDasharray="22 14" />
        <path d="M995 975 L1020 1010 L1045 975" stroke={YEL} strokeWidth={8} fill="none" />
      </svg>
      <Tag f={f} at={at("c1", 0.4)} x={1300} y={780} text="60 cm" color={YEL} size={80} rot={-3} />
      <div style={{ opacity: 0 }}>{s0}</div>
    </AbsoluteFill>
  );
};
const shTower = (f: number) => {
  const s0 = at("c1", 0.62);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#5A8FD8,#BFE0FF)" }}>
      <Tower x={1100} base={1080} h={ease(f, s0, s0 + 50, 100, 1040)} w={260} />
      <Tomas f={f} x={1100} g={1080 - ease(f, s0, s0 + 50, 100, 1040) + 2} h={60} expr="shock" />
      <Tag f={f} at={s0 + 30} x={560} y={520} text="= 100 PISOS" color={YEL} size={90} rot={-3} />
    </AbsoluteFill>
  );
};
const shJump = (f: number) => {
  const s0 = L("c2").from, j = at("c2", 0.35);
  const y = f < j ? 560 : ease(f, j, j + 150, 560, 1000);
  return (
    <AbsoluteFill style={{ background: "#2B1E2E" }}>
      <div style={{ position: "absolute", inset: 0, filter: "blur(6px)" }}><Room floorY={1000}><div /></Room></div>
      <div style={{ position: "absolute", left: -100, top: 0, width: 1100, height: 560, background: "linear-gradient(180deg,#E8E4F4,#B9B2D2)", borderRadius: "0 0 120px 0" }} />
      <Tomas f={f} x={f < j ? 880 : ease(f, j, j + 150, 880, 1150)} g={y} h={240} expr={f < j ? "worried" : f < j + 150 ? "shock" : "happy"} pose={f < j ? "idle" : f < j + 150 ? "open" : "wave"} />
      {f > j + 150 ? <Tag f={f} at={j + 152} x={1150} y={400} text="¡NI UN RASGUÑO!" color={GRN} size={64} /> : null}
      <div style={{ opacity: 0 }}>{s0}</div>
    </AbsoluteFill>
  );
};
const shMine = (f: number) => {
  const s0 = L("c3").from, drop = at("c3", 0.55);
  const my = f < drop ? 120 : Math.min(ease(f, drop, drop + 70, 120, 940), 940);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#3A2E22,#120C08)" }}>
      <div style={{ position: "absolute", left: 760, top: 0, width: 400, height: 1080, background: "linear-gradient(90deg,#1A120C,#4A3A2A 50%,#1A120C)", boxShadow: "inset 0 0 80px #000" }} />
      <div style={{ position: "absolute", left: 640, top: 960, width: 640, height: 120, background: "#5A4A3A" }} />
      <Mouse x={960 + (f > drop + 80 ? (f - drop - 80) * 4 : 0)} y={my + 60} s={1} f={f} walk={f > drop + 80 ? 0.5 : 0} />
      <DataCard f={f} at={s0 + 10} x={420} y={260} icon="📜" big="1926" label="Un científico británico" color={YEL} w={560} rot={-3} />
      <DataCard f={f} at={at("c3", 0.5)} x={1500} y={520} icon="⛏️" big="~1 km" label="de pozo de mina" color={CYAN} w={560} rot={3} />
      {f > drop + 90 ? <Say f={f} at0={drop + 90} x={1300} y={880} text="¿Qué pasó?" size={44} /> : null}
    </AbsoluteFill>
  );
};
const shFluff = (f: number) => {
  const s0 = L("c4").from;
  const y = ease(f, s0, at("c4", 1), 200, 900);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#B9D7F0,#F2E4CF)" }}>
      {Array.from({ length: 14 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * 1920, top: ((rnd(i + 3) * 1080 - f * 3) % 1080 + 1080) % 1080, width: 6, height: 60, background: "rgba(255,255,255,0.6)", borderRadius: 3 }} />)}
      <Tomas f={f} x={960 + Math.sin(f / 20) * 120} g={y} h={240} expr="happy" pose="open" lean={Math.sin(f / 20) * 10} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        {[-1, 0, 1].map((i) => <path key={i} d={`M${960 + Math.sin(f / 20) * 120 + i * 80} ${y + 120} l0 -${90 + (i ? 0 : 30)}`} stroke={CYAN} strokeWidth={10} markerEnd="url(#ar)" />)}
        <defs><marker id="ar" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill={CYAN} /></marker></defs>
      </svg>
      <Tag f={f} at={s0 + 20} x={1480} y={260} text="EL AIRE TE FRENA" color={CYAN} size={58} rot={3} />
      <Tag f={f} at={at("c4", 0.6)} x={440} y={400} text="COMO UNA PELUSA" color={YEL} size={56} rot={-3} />
    </AbsoluteFill>
  );
};

// -- fuerza
const shRice = (f: number) => {
  const s0 = L("f1").from, lift = at("f1", 0.55);
  const up = ease(f, lift, lift + 40, 0, 1);
  return (
    <Rug f={f}>
      {up < 1 ? <Rice x={1100} y={900} s={1.3} rot={-8} /> : null}
      <Tomas f={f} x={ease(f, s0, lift, 560, 900)} g={960} h={330} expr={up > 0.5 ? "happy" : "neutral"} pose={up > 0 ? "hold" : "idle"} walk={f < lift ? 0.2 : 0}>

      </Tomas>
      {up > 0 ? <Rice x={ease(f, lift, lift + 40, 1100, 900)} y={ease(f, lift, lift + 40, 900, 600)} s={1.1} rot={10} /> : null}
      <Tag f={f} at={at("f1", 0.7)} x={1400} y={300} text="🎒 MOCHILA DE ARROZ" color={YEL} size={58} />
    </Rug>
  );
};
const shAnt = (f: number) => {
  const s0 = L("f2").from;
  return (
    <Macro f={f} top="#9ED5FF" mid="#D8F0FF" floor={["#C9A26A", "#8A6A3A"]} horizon={640} grain="none">
      <Ant x={ease(f, s0, s0 + 400, 300, 900)} y={900} s={1.6} f={f} load={<div style={{ position: "relative", width: 300, height: 120 }}><Rice x={150} y={215} s={0.9} rot={-6} /></div>} />
      <DataCard f={f} at={at("f2", 0.45)} x={1360} y={360} icon="🐜" big="×10 a ×50" label="su propio peso" color={YEL} w={700} />
      <Tag f={f} at={at("f2", 0.1)} x={1360} y={680} text="FUERZA ↓ MENOS QUE PESO ↓↓↓" color={CYAN} size={44} rot={2} />
    </Macro>
  );
};
const shFlex = (f: number) => {
  const s0 = L("f3").from;
  return (
    <Rug f={f}>
      <Tomas f={f} x={960} g={980} h={420} expr="happy" pose="open" hop={Math.abs(Math.sin(f / 8)) * 0.2} />
      <Tag f={f} at={s0 + 10} x={960} y={200} text="💪 EL MÁS FUERTE*" color={YEL} size={80} />
      <Tag f={f} at={at("f3", 0.8)} x={1500} y={340} text="*en proporción" color="#fff" size={40} rot={6} />
    </Rug>
  );
};

// -- agua
const PlantPot: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <Macro f={f} top="#BFE3C9" mid="#E8F4E0" floor={["#B8764A", "#7E4728"]} horizon={700}>
    <div style={{ position: "absolute", left: 1150, top: 0, width: 760, height: 760, borderRadius: "0 0 80px 80px", background: "linear-gradient(90deg,#B5522E,#E07A4A 50%,#9A3E1E)", filter: "blur(2px)" }} />
    {Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 200 + i * 240, top: -160 + (i % 2) * 60, width: 420, height: 180, borderRadius: "0 100% 0 100%", background: "linear-gradient(135deg,#4FA36B,#2E6E44)", transform: `rotate(${20 + i * 10 + Math.sin(f / 50 + i) * 3}deg)`, filter: "blur(5px)", opacity: 0.9 }} />)}
    {children}
  </Macro>
);
const shDropFall = (f: number) => {
  const s0 = L("a1").from, d0 = at("a1", 0.5), hit = at("a1", 0.85);
  return (
    <PlantPot f={f}>
      <Tomas f={f} x={760} g={940} h={300} expr={f > hit ? "shock" : "neutral"} walk={f < d0 ? 0.18 : 0} />
      {f > d0 && f < hit ? <Drop x={760} y={ease(f, d0, hit, -200, 760)} r={170} falling /> : null}
      {f >= hit ? <Drop x={760} y={940} r={300} /> : null}
      <ClockCard f={f} start={s0 + 4} time="7:22" label="LA PLANTA" />
    </PlantPot>
  );
};
const shScale = (f: number) => {
  const s0 = L("a2").from, tilt = ease(f, at("a2", 0.45), at("a2", 0.6), 0, -14);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2E4A70, #101A2A)" }}>
      <div style={{ position: "absolute", left: 950, top: 300, width: 20, height: 600, background: "#C9D3DF" }} />
      <div style={{ position: "absolute", left: 360, top: 300, width: 1200, height: 18, background: "#E8EEF6", transform: `rotate(${tilt}deg)`, transformOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", left: -40, top: 18, width: 300, height: 300, transform: `rotate(${-tilt}deg)` }}>
          <div style={{ position: "absolute", left: 0, top: 220, width: 300, height: 30, borderRadius: 15, background: "#A9B6C9" }} />
          <Tomas f={f} x={150} g={222} h={110} expr="worried" />
          <Txt x={150} y={290} s={40}>14 mg</Txt>
        </div>
        <div style={{ position: "absolute", left: 940, top: 18, width: 300, height: 300, transform: `rotate(${-tilt}deg)` }}>
          <div style={{ position: "absolute", left: 0, top: 220, width: 300, height: 30, borderRadius: 15, background: "#A9B6C9" }} />
          {f > at("a2", 0.4) ? <Drop x={150} y={222} r={110} /> : null}
          {f > at("a2", 0.4) ? <Txt x={150} y={290} s={40}>50 mg</Txt> : null}
        </div>
      </div>
      <Tag f={f} at={at("a2", 0.7)} x={960} y={140} text="UNA GOTA = ×3 TU PESO" color={CYAN} size={66} />
      <div style={{ opacity: 0 }}>{s0}</div>
    </AbsoluteFill>
  );
};
const shStuck = (f: number) => {
  const s0 = L("a3").from;
  return (
    <PlantPot f={f}>
      <Drop x={900} y={960} r={420}>
        <div style={{ position: "absolute", left: 300, top: 60, transform: `rotate(${Math.sin(f / 6) * 6}deg)` }}>
          <Person x={120} ground={330} h={300} look={TOMAS} f={f} expr="shock" pose="open" seed={4} />
        </div>
      </Drop>
      <Tag f={f} at={s0 + 30} x={1450} y={240} text="TENSIÓN SUPERFICIAL = PEGAMENTO" color={CYAN} size={46} rot={3} />
      <Tag f={f} at={at("a3", 0.7)} x={480} y={200} text="🪲 ADIÓS, INSECTOS" color={RED} size={50} rot={-3} />
    </PlantPot>
  );
};
const shCrawl = (f: number) => {
  const s0 = L("a4").from, out = at("a4", 0.5);
  return (
    <PlantPot f={f}>
      <Drop x={600} y={960} r={330} />
      <Tomas f={f} x={ease(f, s0, out, 700, 1100)} g={960} h={280} expr={f > out ? "sad" : "worried"} lean={f < out ? 30 : Math.sin(f) * 3} tired={0.6} walk={f < out ? 0.12 : 0} />
      {f > out ? Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 1080 + Math.sin(i * 2) * 60, top: 720 + ((f * 4 + i * 30) % 200), width: 14, height: 22, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: CYAN, opacity: 0.8 }} />) : null}
      <Tag f={f} at={at("a4", 0.78)} x={1480} y={300} text="🥶 EMPAPADO" color={CYAN} size={64} />
    </PlantPot>
  );
};

// -- frío
const shHeat = (f: number) => {
  const s0 = L("r1").from;
  const arrows = (cx: number, cy: number, r: number, n: number, len: number) =>
    Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2, t = ((f / 40 + i * 0.13) % 1);
      return <path key={i} d={`M${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r} l${Math.cos(a) * len * t} ${Math.sin(a) * len * t}`} stroke="#FF8A5C" strokeWidth={8} opacity={1 - t} strokeLinecap="round" />;
    });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #1E2A4A, #0A0E1E)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={520} cy={560} r={260} fill="#FF7A59" opacity={0.85} />
        {arrows(520, 560, 260, 10, 90)}
        <circle cx={1400} cy={560} r={40} fill="#6FA8DC" opacity={0.9} />
        {arrows(1400, 560, 40, 14, 260)}
      </svg>
      <Txt x={520} y={880} s={46}>{"CUERPO GRANDE:\nguarda el calor"}</Txt>
      <Txt x={1400} y={880} s={46}>{"CUERPO DIMINUTO:\nlo pierde volando"}</Txt>
      <Tag f={f} at={s0 + 30} x={960} y={140} text="🌡️ SIGUIENTE PROBLEMA: EL FRÍO" color={CYAN} size={58} />
    </AbsoluteFill>
  );
};
const shShrew = (f: number) => {
  const s0 = L("r2").from;
  const beat = Math.abs(Math.sin(f * 1.4));
  return (
    <Macro f={f} top="#3E5A3A" mid="#7A9A5A" floor={["#6A4A2A", "#3A2A16"]} horizon={640} grain="none" bokeh={["#E8F4B0", "#FFFFFF"]}>
      <Shrew x={620} y={880} s={2} f={f} />
      <div style={{ position: "absolute", left: 1100, top: 160, width: 680, height: 320, background: "#0E1A12", border: "8px solid #3A4A3E", borderRadius: 24, overflow: "hidden" }}>
        <svg width={680} height={240}><path d={Array.from({ length: 70 }).map((_, i) => `${i ? "L" : "M"}${i * 10} ${120 - (((i * 3 + Math.floor(f * 2)) % 9) === 0 ? 90 : 0)}`).join(" ")} stroke="#6BFF8A" strokeWidth={5} fill="none" /></svg>
        <div style={{ position: "absolute", right: 30, bottom: 16, fontFamily: FONT, fontSize: 60, color: "#6BFF8A" }}>♥ 1.000+ /min</div>
      </div>
      <div style={{ position: "absolute", left: 1000, top: 600, fontSize: 90, transform: `scale(${1 + beat * 0.15})` }}>❤️</div>
      <DataCard f={f} at={at("r2", 0.6)} x={1440} y={700} icon="🍽️" big="≈ SU PESO" label="en comida, cada día" color={YEL} w={720} rot={2} />
      <Tag f={f} at={s0 + 10} x={560} y={200} text="MUSARAÑA" color="#fff" size={58} rot={-3} />
    </Macro>
  );
};
const shCrumb = (f: number) => {
  const s0 = L("r3").from, eat = at("r3", 0.65);
  return (
    <KitchenFloor f={f} dark={0.25}>
      <div style={{ position: "absolute", left: 120, top: -60, width: 140, height: 900, background: "linear-gradient(90deg,#6A4A2A,#A8784A,#6A4A2A)", filter: "blur(6px)" }} />
      <div style={{ position: "absolute", left: 1600, top: -60, width: 140, height: 900, background: "linear-gradient(90deg,#6A4A2A,#A8784A,#6A4A2A)", filter: "blur(6px)" }} />
      <Crumb x={1000} y={900} s={1.5 * (f > eat ? Math.max(0.25, 1 - (f - eat) / 200) : 1)} />
      <Tomas f={f} x={ease(f, s0, eat - 10, 400, 640)} g={960} h={300} expr={f > eat ? "happy" : "love"} walk={f < eat - 10 ? 0.2 : 0} />
      <Tag f={f} at={at("r3", 0.4)} x={1100} y={260} text="🛋️ MIGA TAMAÑO SOFÁ" color={YEL} size={60} />
    </KitchenFloor>
  );
};

// -- ojos
const shBlurry = (f: number) => {
  const s0 = L("o1").from, b = ease(f, s0, s0 + 90, 0, 22);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, filter: `blur(${b}px)` }}>
        <KitchenFloor f={f}>
          <Fridge x={1300} floorY={700} h={820} />
          <div style={{ position: "absolute", left: 300, top: 300, width: 300, height: 400, background: "#E3B07A" }} />
        </KitchenFloor>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(0,0,0,0.75) 75%)" }} />
      <Tag f={f} at={at("o1", 0.45)} x={960} y={880} text="👁️ OJO DIMINUTO = POCA LUZ" color={CYAN} size={56} />
    </AbsoluteFill>
  );
};
const shBlob = (f: number) => {
  const s0 = L("o2").from, z = ease(f, s0, at("o2", 1) + 20, 0.6, 1.4);
  return (
    <AbsoluteFill style={{ background: "#B9C2D0" }}>
      <div style={{ position: "absolute", inset: 0, filter: "blur(24px)" }}>
        <div style={{ position: "absolute", left: 960 - 500 * z, top: 540 - 420 * z, width: 1000 * z, height: 1100 * z, borderRadius: "45%", background: "#E8893A" }} />
        <div style={{ position: "absolute", left: 960 - 200 * z, top: 540 - 150 * z, width: 120 * z, height: 120 * z, borderRadius: "50%", background: "#8CFF6A", boxShadow: "0 0 80px #8CFF6A" }} />
        <div style={{ position: "absolute", left: 960 + 80 * z, top: 540 - 150 * z, width: 120 * z, height: 120 * z, borderRadius: "50%", background: "#8CFF6A", boxShadow: "0 0 80px #8CFF6A" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(0,0,0,0.75) 75%)" }} />
    </AbsoluteFill>
  );
};

// -- gato
const shCatTower = (f: number) => {
  const s0 = L("g1").from;
  return (
    <KitchenFloor f={f}>
      <Frame s={ease(f, s0, s0 + 240, 1, 1.12)} ox={960} oy={900}>
        <Cat x={1100} y={1180} s={2.5} f={f} expr="neutral" lookX={-0.6} lookY={0.8} />
        <Tomas f={f} x={420} g={980} h={150} expr="shock" />
      </Frame>
      <Tag f={f} at={at("g1", 0.3)} x={420} y={220} text="4 kg DE GATO" color={RED} size={64} rot={-3} />
      <Tag f={f} at={at("g1", 0.65)} x={420} y={360} text="= UNA MONTAÑA 🏔️" color={YEL} size={56} rot={2} />
    </KitchenFloor>
  );
};
const shBirds = (f: number) => {
  const s0 = L("g2").from;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#2E3A5A,#121828)" }}>
      {Array.from({ length: 60 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i % 12) * 160 + 40, top: 520 + Math.floor(i / 12) * 100, fontSize: 60, opacity: f > s0 + 20 + i * 2 ? 1 : 0 }}>🐦</div>)}
      <DataCard f={f} at={at("g2", 0.35)} x={960} y={260} icon="🐦" big="1.300 – 4.000 MILLONES" label="de pájaros cazados por gatos al año (solo en EE. UU.)" color={RED} w={1300} rot={-1} />
    </AbsoluteFill>
  );
};
const shWiggle = (f: number) => {
  const s0 = L("g3").from, run = at("g3", 0.7);
  return (
    <KitchenFloor f={f}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `rotate(${f < run ? Math.sin(f / 3) * 3 : 0}deg)`, transformOrigin: "1400px 900px" }}>
        <Cat x={1400} y={1000} s={1.8} f={f} expr="annoyed" lookX={-1} lookY={0.6} tilt={f < run ? Math.sin(f / 3) * 6 : 0} />
      </div>
      <Tomas f={f} x={f < run ? 560 : ease(f, run, run + 60, 560, 0)} g={960} h={170} expr="shock" walk={f > run ? 0.45 : 0} flip={f > run} />
      <Tag f={f} at={at("g3", 0.35)} x={1300} y={200} text="MODO CAZA 🎯" color={RED} size={64} />
      <div style={{ opacity: 0 }}>{s0}</div>
    </KitchenFloor>
  );
};
const shChase = (f: number) => {
  const s0 = L("g4").from, turn = at("g4", 0.55);
  const tx = f < turn ? ease(f, s0, turn, 200, 1100) : ease(f, turn, turn + 40, 1100, 700);
  const cx = f < turn + 10 ? ease(f, s0, turn + 10, -300, 1000) : ease(f, turn + 10, turn + 60, 1000, 1900);
  return (
    <KitchenFloor f={f}>
      <Cat x={cx} y={1020} s={1.3} f={f} expr={f > turn + 10 ? "shock" : "annoyed"} tilt={f > turn + 10 ? 25 : -10} lookX={1} />
      <Tomas f={f} x={tx} g={960} h={170} expr="shock" walk={0.5} flip={f > turn} />
      {f > turn + 10 ? <Tag f={f} at={turn + 12} x={1500} y={300} text="¡DERRAPE!" color={YEL} size={70} rot={6} /> : null}
      {f > turn + 10 ? Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 1000 + i * 80, top: 980 + Math.sin(i) * 20, width: 60, height: 8, background: "rgba(80,80,100,0.4)", borderRadius: 4 }} />) : null}
      <Tag f={f} at={at("g4", 0.35)} x={500} y={200} text="GIRO EN SECO ↩" color={CYAN} size={56} rot={-3} />
    </KitchenFloor>
  );
};
const shUnderFridge = (f: number) => {
  const s0 = L("g5").from, paw = at("g5", 0.3);
  const reach = f < paw ? 0 : 0.6 + Math.sin((f - paw) / 9) * 0.4;
  return (
    <AbsoluteFill style={{ background: "#0A0812" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 300, background: "linear-gradient(180deg,#2A2E3A,#14161E)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, bottom: 0, background: "linear-gradient(180deg,#1A1A26,#0A0A12)" }} />
      {Array.from({ length: 8 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * 1800, top: 700 + rnd(i + 2) * 200, width: 80, height: 40, borderRadius: "50%", background: "#3A3A4A", filter: "blur(2px)" }} />)}
      <div style={{ position: "absolute", left: 1500, top: 300, width: 420, height: 780, background: "radial-gradient(ellipse at 100% 60%, rgba(255,240,200,0.5), transparent 60%)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${(1 - reach) * 1300}px)` }}>
        <Paw x={720} y={760} s={1.3} rot={-90} claws={reach > 0.6 ? 1 : 0} />
      </div>
      <Tomas f={f} x={380} g={900} h={200} expr="shock" lean={-6} />
      <Tag f={f} at={at("g5", 0.8)} x={700} y={160} text="1 MILÍMETRO 😰" color={YEL} size={64} />
      <div style={{ opacity: 0 }}>{s0}</div>
    </AbsoluteFill>
  );
};

// -- mesa
const shClimb = (f: number) => {
  const s0 = L("m1").from;
  return (
    <AbsoluteFill>
      <Cloth f={f} scroll={(f - s0) * 2.4} />
      <Tomas f={f} x={960 + Math.sin(f / 14) * 20} g={700} h={320} expr="worried" pose={Math.floor(f / 18) % 2 ? "open" : "wave"} lean={Math.sin(f / 9) * 4} />
      <ClockCard f={f} start={s0 + 4} time="7:58" label="EL MANTEL" />
      <Tag f={f} at={at("m1", 0.6)} x={1450} y={880} text="🧗 MODO ALPINISTA" color={YEL} size={56} />
    </AbsoluteFill>
  );
};
const shHeight = (f: number) => {
  const s0 = L("m2").from, p = ease(f, s0, at("m2", 0.9), 0, 1);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#F2E4CF,#D9C2A0)" }}>
      <div style={{ position: "absolute", left: 700, top: 160, width: 900, height: 40, background: "#C8323A", borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 1520, top: 200, width: 80, height: 880, background: "linear-gradient(90deg,#B02A32,#E04A50,#B02A32)" }} />
      <Tomas f={f} x={1560} g={1080 - p * 880} h={60} expr="worried" />
      <div style={{ position: "absolute", left: 1700, top: 160, width: 12, height: 920, background: INK }} />
      <Txt x={1760} y={620} s={60} rot={90}>75 cm</Txt>
      <Tag f={f} at={at("m2", 0.4)} x={700} y={560} text="FUERZA DE HORMIGA 🐜" color={YEL} size={60} rot={-3} />
    </AbsoluteFill>
  );
};
const PhoneTop: React.FC<{ f: number; ring?: boolean; mama?: boolean }> = ({ f, ring, mama }) => (
  <div style={{ position: "absolute", left: 260, top: 420, width: 1500, height: 520, transform: "perspective(1400px) rotateX(58deg)", transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 80, background: "linear-gradient(135deg,#3A3F4E,#14161D)", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }} />
    <div style={{ position: "absolute", left: 30, top: 30, right: 30, bottom: 30, borderRadius: 60, background: ring ? "linear-gradient(180deg,#2E7D4A,#14301E)" : "linear-gradient(180deg,#1C2030,#0A0C14)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 120, top: 90, fontFamily: FONT, fontSize: 90, color: "#fff" }}>{ring ? "Llamando…" : "Contactos"}</div>
      {mama || !ring ? (
        <div style={{ position: "absolute", left: 120, top: 230, display: "flex", alignItems: "center", gap: 30 }}>
          <div style={{ width: 130, height: 130, borderRadius: "50%", background: "#E86FA0", border: "6px solid #fff" }} />
          <div style={{ fontFamily: FONT, fontSize: 110, color: "#fff" }}>Mamá</div>
        </div>
      ) : null}
      <div style={{ position: "absolute", right: 120, top: 220, width: 180, height: 180, borderRadius: "50%", background: ring ? "#E8505B" : "#3BC46A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 100, boxShadow: `0 0 ${ring ? 40 + Math.sin(f / 4) * 20 : 0}px #fff` }}>📞</div>
    </div>
  </div>
);
const TableTop: React.FC<{ f: number; children?: React.ReactNode; ring?: boolean }> = ({ f, children, ring }) => (
  <Macro f={f} top="#F6E2C6" mid="#F2D2A8" floor={["#C8323A", "#8A1A22"]} horizon={520} grain="none" bokeh={["#FFE9B8", "#FFFFFF"]}>
    <PhoneTop f={f} ring={ring} mama />
    {children}
  </Macro>
);
const shPhoneReveal = (f: number) => {
  const s0 = L("m3").from;
  return (
    <Frame s={ease(f, s0, s0 + 240, 1.3, 1)} ox={960} oy={700}>
      <TableTop f={f}>
        <Tomas f={f} x={300} g={980} h={260} expr="love" pose="open" />
        <Tag f={f} at={at("m3", 0.45)} x={1100} y={200} text="✈️ PISTA DE ATERRIZAJE" color={YEL} size={56} />
      </TableTop>
    </Frame>
  );
};

// -- pantalla
const shTap = (f: number) => {
  const s0 = L("p1").from, j1 = at("p1", 0.1), j2 = at("p1", 0.55);
  const hop = (j: number) => (f > j && f < j + 30 ? Math.sin(((f - j) / 30) * Math.PI) : 0);
  return (
    <TableTop f={f}>
      <Tomas f={f} x={f < j2 ? 900 : 1360} g={860 - hop(j1) * 160 - hop(j2) * 200} h={240} expr={f > j2 + 30 ? "sad" : "worried"} pose={hop(j1) + hop(j2) > 0 ? "open" : "idle"} />
      {f > j1 + 28 && f < j1 + 70 ? <Tag f={f} at={j1 + 28} x={900} y={430} text="…nada" color="#fff" size={44} /> : null}
      {f > j2 + 28 ? <Tag f={f} at={j2 + 28} x={1360} y={430} text="…NADA" color={RED} size={56} /> : null}
      <div style={{ opacity: 0 }}>{s0}</div>
    </TableTop>
  );
};
const shCharge = (f: number) => {
  const s0 = L("p2").from;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #1E2A4A, #080C18)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, height: 40, background: "linear-gradient(90deg,#3A4A6A,#7FA7C9,#3A4A6A)" }} />
      {Array.from({ length: 12 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 60 + i * 160, top: 762, width: 4, height: 36, background: "#BFE3FF", opacity: 0.6 }} />)}
      <div style={{ position: "absolute", left: 760, top: 0, width: 400, height: 760, borderRadius: "0 0 200px 200px", background: "linear-gradient(90deg,#D99A6C,#F5C6A0 50%,#C98C63)", transform: `translateY(${ease(f, s0, s0 + 60, -300, 0)}px)` }} />
      {f > s0 + 60 ? Array.from({ length: 8 }).map((_, i) => { const t = ((f / 30 + i / 8) % 1); return <div key={i} style={{ position: "absolute", left: 960 - 260 * t, top: 760 - 60 * t, width: 520 * t, height: 120 * t, borderRadius: "50%", border: `4px solid ${YEL}`, opacity: 1 - t }} />; }) : null}
      <Tag f={f} at={at("p2", 0.5)} x={960} y={920} text="⚡ LA PANTALLA NOTA TU CARGA" color={YEL} size={56} />
    </AbsoluteFill>
  );
};
const shNobody = (f: number) => {
  const s0 = L("p3").from;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #1E2A4A, #080C18)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, height: 40, background: "linear-gradient(90deg,#3A4A6A,#7FA7C9,#3A4A6A)" }} />
      <Tomas f={f} x={960} g={762} h={300} expr="sad" pose="open" />
      <div style={{ position: "absolute", left: 640, top: 60, width: 640, padding: 20, textAlign: "center", border: `6px solid ${RED}`, borderRadius: 20, fontFamily: "Consolas, monospace", fontSize: 54, color: RED, background: "rgba(0,0,0,0.6)", opacity: f > at("p3", 0.4) && Math.floor(f / 15) % 2 ? 1 : f > at("p3", 0.4) ? 0.6 : 0 }}>
        TOQUE NO DETECTADO
      </div>
      <Tag f={f} at={at("p3", 0.75)} x={960} y={300} text="👻 PARA TU MÓVIL, NO EXISTES" color="#fff" size={52} />
      <div style={{ opacity: 0 }}>{s0}</div>
    </AbsoluteFill>
  );
};
const shDefeat = (f: number) => {
  const s0 = L("p4").from;
  return (
    <TableTop f={f}>
      <Tomas f={f} x={1000} g={900} h={240} expr="sad" pose="idle" tired={0.5} />
      <Checklist f={f} at={s0 + 20} x={80} y={60} items={[["La caída", true], ["La gota", true], ["El frío", true], ["El gato", true], ["Un teléfono", false]]} />
    </TableTop>
  );
};

// -- final
const shCatLand = (f: number) => {
  const s0 = L("e1").from, land = at("e1", 0.2);
  return (
    <TableTop f={f}>
      <div style={{ transform: `translate(${shk(f, land, 25, 18)}px, ${shk(f, land, 25, 12)}px)`, position: "absolute", inset: 0 }}>
        <Cat x={1500} y={f < land ? ease(f, s0, land, -200, 980) : 980} s={1.8} f={f} expr="annoyed" lookX={-1} />
        <Tomas f={f} x={700} g={900} h={200} expr="shock" />
      </div>
      {f > land ? <Tag f={f} at={land} x={1500} y={160} text="¡¡MIAU!! (rugido)" color={RED} size={60} rot={4} /> : null}
    </TableTop>
  );
};
const shDodge = (f: number) => {
  const s0 = L("e2").from, dodge = at("e2", 0.7);
  return (
    <TableTop f={f}>
      <Paw x={960} y={ease(f, s0, dodge, 200, 420)} s={1} claws={1} />
      <Tomas f={f} x={f < dodge ? 960 : ease(f, dodge, dodge + 12, 960, 1500)} g={900} h={200} expr="shock" walk={f > dodge ? 0.5 : 0} />
    </TableTop>
  );
};
const shSmash = (f: number) => {
  const s0 = L("e3").from, hit = at("e3", 0.25);
  return (
    <AbsoluteFill style={{ transform: `translate(${shk(f, hit, 25, 20)}px, ${shk(f, hit, 25, 14)}px)` }}>
      <TableTop f={f} ring={f > at("e3", 0.85)}>
        <Paw x={700} y={f < hit ? ease(f, s0, hit, 0, 880) : 880} s={1.1} />
        <Tomas f={f} x={1500} g={900} h={200} expr="shock" />
      </TableTop>
      {f > at("e3", 0.7) ? <Tag f={f} at={at("e3", 0.7)} x={960} y={160} text="👉 MAMÁ" color="#FF8FE0" size={80} rot={-3} /> : null}
    </AbsoluteFill>
  );
};
const shCall = (f: number) => {
  const s0 = L("e4").from, voice = at("e4", 0.25);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(90deg,#2E7D4A,#2B2238 50%,#4A2A50)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1080, overflow: "hidden" }}>
        <TableTop f={f} ring>
          <Cat x={700} y={980} s={1.6} f={f} expr="shock" lookX={0.5} />
          <Tomas f={f} x={300} g={900} h={180} expr="happy" pose="wave" />
        </TableTop>
      </div>
      <div style={{ position: "absolute", left: 960, top: 0, width: 960, height: 1080, background: "linear-gradient(180deg,#F7E4C9,#E7C49C)", overflow: "hidden", borderLeft: `10px solid ${INK}` }}>
        <Person x={480} ground={1060} h={820} look={MAMA} f={f} expr={f > voice + 60 ? "shock" : "talk"} pose="hold" seed={7} />
        <Say f={f} at0={voice} x={480} y={250} text="¿Tomás? ¿Por qué me llama tu gato?" size={33} />
      </div>
      <div style={{ opacity: 0 }}>{s0}</div>
    </AbsoluteFill>
  );
};
const shHero = (f: number) => {
  const s0 = L("e5").from;
  return (
    <Macro f={f} top="#FFD9A0" mid="#FFE9C8" floor={["#C8323A", "#8A1A22"]} horizon={620} grain="none" bokeh={["#FFE9B8", "#FFFFFF", "#FFC98A"]} n={26}>
      <LightShafts f={f} from={[[1300, 0], [1700, 0]]} to={[[600, 1080], [1300, 1080]]} o={0.6} />
      <Cat x={1080} y={1060} s={2} f={f} expr="love" lookX={-0.5} lookY={0.3} />
      <Tomas f={f} x={620} g={960} h={220} expr="happy" pose="wave" />
      <Tag f={f} at={at("e5", 0.15)} x={560} y={200} text="EL CHICO AL QUE NADIE VEÍA" color={YEL} size={52} rot={-3} />
      <Tag f={f} at={at("e5", 0.7)} x={1300} y={300} text="🐾 NECESITAS UNA PATA GRANDE" color="#fff" size={52} rot={3} />
      <div style={{ opacity: 0 }}>{s0}</div>
    </Macro>
  );
};
const shOutro = (f: number) => {
  const s0 = L("z1").from;
  const opts: [string, string][] = [["🍰", "Comer una tarta entera"], ["🐜", "Montar en hormiga"], ["🙈", "Esconderme de todo"]];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #3A2E7A, #120E26)" }}>
      <Tag f={f} at={s0 + 4} x={960} y={170} text="¿Y TÚ QUÉ HARÍAS PRIMERO?" color={YEL} size={72} rot={-2} />
      {opts.map(([e, t], i) => {
        const a = s0 + 30 + i * 18;
        if (f < a) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 230 + i * 520, top: 380, width: 440, height: 380, borderRadius: 34, background: "rgba(255,255,255,0.08)", border: `6px solid ${[CYAN, GRN, "#FF8FE0"][i]}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, transform: `scale(${pop(f, a, 12)})` }}>
            <div style={{ fontSize: 140 }}>{e}</div>
            <div style={{ fontFamily: FONT, fontSize: 40, color: "#fff", textAlign: "center", padding: "0 20px" }}>{t}</div>
          </div>
        );
      })}
      <Tag f={f} at={at("z1", 0.55)} x={960} y={900} text="💬 ESCRÍBELO EN LOS COMENTARIOS" color="#fff" size={54} />
    </AbsoluteFill>
  );
};

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shRoomWide], [at("h1", 0.55), shPillowWake], [at("h1", 0.8), shCatWake], [L("h2").from, shMap], [at("h2", 0.7), shCatLick], [L("h3").from, shFunTiny], [L("h4").from, shScience]]} />;
const TomasS: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shClass], [L("t2").from, shClassTinyT]]} />;
const Voz: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shScream], [L("v2").from, shCords], [L("v3").from, shCatEars]]} />;
const Caida: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shEdge], [at("c1", 0.62), shTower], [L("c2").from, shJump], [L("c3").from, shMine], [L("c4").from, shFluff]]} />;
const Fuerza: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shRice], [L("f2").from, shAnt], [L("f3").from, shFlex]]} />;
const Agua: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shDropFall], [L("a2").from, shScale], [L("a3").from, shStuck], [L("a4").from, shCrawl]]} />;
const Frio: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shHeat], [L("r2").from, shShrew], [L("r3").from, shCrumb]]} />;
const Ojos: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shBlurry], [L("o2").from, shBlob]]} />;
const Gato: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shCatTower], [L("g2").from, shBirds], [L("g3").from, shWiggle], [L("g4").from, shChase], [L("g5").from, shUnderFridge]]} />;
const Mesa: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shClimb], [L("m2").from, shHeight], [L("m3").from, shPhoneReveal]]} />;
const Pantalla: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTap], [L("p2").from, shCharge], [L("p3").from, shNobody], [L("p4").from, shDefeat]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shCatLand], [L("e2").from, shDodge], [L("e3").from, shSmash], [L("e4").from, shCall], [L("e5").from, shHero]]} />;
const Cierre: React.FC<S> = ({ f }) => shOutro(f);

const SCENES: Record<string, React.FC<S>> = { hook: Hook, tomas: TomasS, voz: Voz, caida: Caida, fuerza: Fuerza, agua: Agua, frio: Frio, ojos: Ojos, gato: Gato, mesa: Mesa, pantalla: Pantalla, final: Final, cierre: Cierre };
const ORDER = ["hook", "tomas", "voz", "caida", "fuerza", "agua", "frio", "ojos", "gato", "mesa", "pantalla", "final", "cierre"];
const START: Record<string, number> = {};
ORDER.forEach((s, i) => (START[s] = i === 0 ? 0 : LINES.find((l) => l.scene === s)!.from - 20));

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

export const TinyVideo: React.FC = () => {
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
      <Grade f={f} />
      <Captions f={f} />
      <Audio src={staticFile("audio/v08/mix.wav")} />
    </AbsoluteFill>
  );
};

export const TinyComposition = () => (
  <Composition id="Tiny" component={TinyVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
);
