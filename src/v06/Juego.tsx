// Video 06: ¿Qué pasaría si vivieras 24 horas dentro de un videojuego de los 90?
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cam, ease, fadeIn, FONT, FPS, INK, LOOKS, Person, pop, Speech, Title } from "../v03/kit";
import { Bed, Flash, Grade, Plant, Room, Street, Window } from "../v05/kit05";
import {
  BIKE, Bricks, CAR, CART, CLOUD, COIN, CRT, FLOPPY, HAND, HEART, Hero, HUD, jumpY, PAL_CLOUD, PAL_COIN, PAL_FLOPPY, PAL_HEART,
  PAL_PROJ, PAL_TU, PAL_VEH, PBubble, PCity, Pigeon, PixelWipe, Pop, PROJ, PSky, PText, Sprite,
} from "./kit06";
import { HAS_AUDIO, LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const L = (id: string) => {
  const l = LINES.find((x) => x.id === id);
  if (!l) throw new Error("línea desconocida " + id);
  return l;
};
const at = (id: string, frac = 0) => L(id).from + Math.round(L(id).dur * frac);
const end = (id: string) => L(id).from + L(id).dur;
const lerp = (f: number, a: number, b: number, v0: number, v1: number) => (f <= a ? v0 : f >= b ? v1 : v0 + ((f - a) / (b - a)) * (v1 - v0));
const K = "#1E1630";
const GY = 900; // suelo de las escenas pixel
const PX = 10; // tamaño de pixel de los personajes

// ---------- piezas pixel ----------
const Blk: React.FC<{ x: number; y: number; w: number; h: number; c: string; o?: number; style?: React.CSSProperties }> = ({ x, y, w, h, c, o = 6, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: c, boxShadow: o ? `0 0 0 ${o}px ${K}` : undefined, ...style }} />
);

const DAY = ["#5C94FC", "#6FA4FC", "#86B6FC", "#A2C8FC", "#C0DCFC"];
const NIGHT = ["#0B0A26", "#121238", "#1A1A4A", "#22245A", "#2C306A"];

const Stars: React.FC<{ f: number; n?: number }> = ({ f, n = 60 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const x = (Math.abs(Math.sin(i * 12.9898)) * 1920) | 0, y = (Math.abs(Math.sin(i * 78.233)) * 700) | 0;
      const on = Math.sin(f / 9 + i) > -0.3;
      return <div key={i} style={{ position: "absolute", left: x - (x % 8), top: y - (y % 8), width: 8, height: 8, background: i % 5 ? "#FFFFFF" : "#FFD23F", opacity: on ? 0.9 : 0.25 }} />;
    })}
  </>
);

const Moon: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <Sprite rows={["..KKKK..", ".KWWWWK.", "KWWWKWWK", "KWWWWWWK", "KWKWWWWK", "KWWWWWWK", ".KWWWWK.", "..KKKK.."]} pal={{ K: "#C9C3A0", W: "#FFF6C8" }} px={14} x={x} y={y} glow="#FFF6C8" />
);

/** Casa pixel con techo escalonado. */
const PHouse: React.FC<{ x: number; w?: number; wall: string; roof: string; night?: boolean; door?: string }> = ({ x, w = 420, wall, roof, night, door = "#8A4A26" }) => {
  const h = 330, top = GY - h;
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <Blk key={i} x={x - 20 + i * 24} y={top - (i + 1) * 24} w={w + 40 - i * 48} h={24} c={roof} o={0} style={{ borderTop: `6px solid ${K}` }} />
      ))}
      <Blk x={x} y={top} w={w} h={h} c={wall} />
      {[0, 1].map((i) => (
        <Blk key={i} x={x + 40 + i * (w - 160)} y={top + 50} w={80} h={80} c={night ? "#FFD86A" : "#BFE6FF"} style={{ boxShadow: `0 0 0 6px ${K}${night ? ", 0 0 40px 10px rgba(255,216,106,0.45)" : ""}` }} />
      ))}
      <Blk x={x + w / 2 - 50} y={GY - 170} w={100} h={170} c={door} />
      <div style={{ position: "absolute", left: x + w / 2 + 26, top: GY - 90, width: 10, height: 10, background: "#FFD23F" }} />
    </>
  );
};

/** Calle pixel de día/noche con scroll. */
const PStreet: React.FC<{ f: number; scroll: number; sky?: string[]; night?: boolean; children?: React.ReactNode; houses?: boolean }> = ({ f, scroll, sky = DAY, night, children, houses = true }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <PSky colors={sky} />
    {night ? <><Stars f={f} /><Moon x={1560} y={300} /></> : [0, 1, 2].map((i) => <Sprite key={i} rows={CLOUD} pal={PAL_CLOUD} px={10} x={((i * 760 + 300 - scroll * 0.15 - f * 0.3) % 2300 + 2300) % 2300 - 200} y={200 + (i % 2) * 90} />)}
    <PCity y={GY} color={night ? "#1C2050" : "#7A9AD8"} win={night ? "#FFD86A" : "#D8E8FF"} scroll={scroll * 0.25} seed={3} scale={1.1} lit={night ? 0.45 : 0.5} />
    <PCity y={GY} color={night ? "#14173C" : "#5A72B8"} win={night ? "#FFC23F" : "#BFD6FF"} scroll={scroll * 0.5} seed={7} scale={0.8} lit={night ? 0.35 : 0.4} />
    {houses ? (
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-scroll}px)` }}>
        {[["#F2B880", "#B5553A"], ["#A8D5C2", "#3E6E8E"], ["#F4D27A", "#9B4A3A"], ["#E8A6B8", "#5A4E8A"], ["#BFD39A", "#8E4A30"], ["#F2B880", "#3E6E8E"]].map(([w, r], i) => (
          <PHouse key={i} x={i * 620 + 80} wall={night ? shadeHex(w, -0.45) : w} roof={night ? shadeHex(r, -0.4) : r} night={night} />
        ))}
      </div>
    ) : null}
    <Bricks y={GY} scroll={scroll} a={night ? "#6A3A2A" : "#C8643A"} b={night ? "#552E22" : "#A84E2C"} />
    {night ? <div style={{ position: "absolute", left: 0, right: 0, top: GY, height: 16, background: "#2E6A3A" }} /> : null}
    {children}
  </AbsoluteFill>
);
const shadeHex = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 + amt))));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

/** Cuarto pixel (tu casa). */
const PRoom: React.FC<{ f: number; dark?: boolean; children?: React.ReactNode }> = ({ f, dark, children }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "#E9D3B0" }}>
    <div style={{ position: "absolute", inset: 0, bottom: 1080 - GY, backgroundImage: "repeating-linear-gradient(90deg,#E9D3B0 0 48px,#DDBF95 48px 64px)" }} />
    <Blk x={0} y={GY - 40} w={1920} h={40} c="#B07A4A" o={0} style={{ borderTop: `6px solid ${K}` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: GY, bottom: 0, background: "#8A5530", backgroundImage: "repeating-linear-gradient(90deg,#8A5530 0 152px,#5E3518 152px 160px), repeating-linear-gradient(180deg,transparent 0 56px,#6E401E 56px 64px)" }} />
    {/* ventana */}
    <Blk x={1180} y={180} w={440} h={360} c="#5C94FC" />
    <div style={{ position: "absolute", left: 1180, top: 180, width: 440, height: 360, overflow: "hidden" }}>
      <PSky colors={dark ? NIGHT : ["#FFB070", "#FFC88A", "#FFDCA6", "#BFE0FF", "#9CCBFF"]} h={360} />
      <Sprite rows={CLOUD} pal={PAL_CLOUD} px={6} x={150 + ((f * 0.4) % 300)} y={120} />
      <div style={{ position: "absolute", left: 300, top: 200, width: 96, height: 96, background: "#FFE27A", boxShadow: "0 0 40px 20px rgba(255,226,122,0.5)" }} />
    </div>
    <Blk x={1394} y={180} w={12} h={360} c={K} o={0} />
    <Blk x={1180} y={354} w={440} h={12} c={K} o={0} />
    <Blk x={1150} y={540} w={500} h={24} c="#FFFFFF" />
    {/* cama */}
    <Blk x={140} y={GY - 250} w={40} h={250} c="#7A4123" />
    <Blk x={180} y={GY - 140} w={560} h={90} c="#E04A5A" />
    <Blk x={180} y={GY - 160} w={170} h={50} c="#FFFFFF" />
    <Blk x={180} y={GY - 50} w={560} h={20} c="#7A4123" />
    <Blk x={740} y={GY - 170} w={30} h={170} c="#7A4123" />
    {/* mesa */}
    <Blk x={1320} y={GY - 200} w={360} h={30} c="#A8693A" />
    <Blk x={1350} y={GY - 170} w={30} h={170} c="#7A4123" />
    <Blk x={1620} y={GY - 170} w={30} h={170} c="#7A4123" />
    {children}
    {dark ? <div style={{ position: "absolute", inset: 0, background: "rgba(10,10,40,0.45)" }} /> : null}
  </AbsoluteFill>
);

/** Fondo negro de pantalla de juego con estrellas. */
const Black: React.FC<{ f: number; children?: React.ReactNode; stars?: boolean }> = ({ f, children, stars = true }) => (
  <AbsoluteFill style={{ background: "#07061A", overflow: "hidden" }}>
    {stars ? <Stars f={f} n={80} /> : null}
    {children}
  </AbsoluteFill>
);

const Blink: React.FC<{ f: number; children: React.ReactNode; rate?: number }> = ({ f, children, rate = 18 }) => (Math.floor(f / rate) % 2 === 0 ? <>{children}</> : null);
const Hit: React.FC<{ f: number; at: number; color?: string }> = ({ f, at: a, color = "#FF3D5E" }) => {
  const t = f - a;
  if (t < 0 || t > 16) return null;
  return <div style={{ position: "absolute", inset: 0, background: color, opacity: (1 - t / 16) * 0.55 }} />;
};
const shake = (f: number, a: number, amp = 14) => (f >= a && f < a + 18 ? Math.sin(f * 2.7) * amp * (1 - (f - a) / 18) : 0);

// ======================= GANCHO =======================
const Hook: React.FC<S> = ({ f }) => {
  const sw = at("h1", 0.38);
  const wipe = lerp(f, sw - 20, sw + 20, 0, 2);
  const h2 = L("h2").from - 10;
  if (f >= h2) {
    const z = ease(f, h2, end("h2"), 10, 34);
    const red = f > at("h2", 0.7);
    return (
      <AbsoluteFill>
        <PStreet f={f} scroll={1200} sky={NIGHT} night>
          <Hero x={420} y={GY} px={PX} f={f} pose="up" />
          <Pigeon x={ease(f, h2, end("h2"), 1500, 1000)} y={GY + z * 1.2} px={z} f={f} evil={red} />
        </PStreet>
        <HUD f={f} lives={1} level="?-?" time="20:00" blink dark />
        {red ? <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse,rgba(255,0,40,0) 30%,rgba(255,0,40,0.55))" }} /> : null}
        <Hit f={f} at={at("h2", 0.7)} />
        {red ? <PText text="!!" x={1000} y={260} px={20} color="#FF3D5E" align="center" glow="#FF3D5E" /> : null}
        <CRT f={f} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      {f < sw ? (
        <Cam f={f} a={0} b={sw} z0={1.05} z1={1.15}>
          <Room>
            <Window x={1180} y={150} w={430} h={440} f={f} />
            <Plant x={1720} y={806} s={1.05} f={f} />
            <Bed x={-160} w={1100} />
            <Person x={960} ground={1040} h={600} look={LOOKS.tu} f={f} expr="shock" pose="open" />
          </Room>
          <Grade f={f} />
        </Cam>
      ) : (
        <>
          <PRoom f={f}>
            <Hero x={960} y={GY} px={14} f={f} pose="up" />
            <PText text="¡3 VIDAS!" x={960} y={300} px={16} color="#FFD23F" align="center" glow="#FF8A3D" opacity={f > sw + 30 ? 1 : 0} />
          </PRoom>
          <HUD f={f} lives={3} level="1-1" time="7:00" gain={sw + 30} />
          <CRT f={f} />
        </>
      )}
      <PixelWipe t={wipe} color="#07061A" />
    </AbsoluteFill>
  );
};

// ======================= REGLA =======================
const Rule: React.FC<S> = ({ f }) => {
  const r2 = L("r2").from, r3 = L("r3").from;
  if (f < r2)
    return (
      <Black f={f}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, transform: `scale(${pop(f, L("r1").from)})` }}>
          <PText text="TU VIDA" x={960} y={0} px={34} color="#FFD23F" shadow="#E0413A" align="center" glow="#FF8A3D" />
        </div>
        <PText text="EL VIDEOJUEGO - 1990" x={960} y={440} px={8} color="#7FE0FF" align="center" />
        <Hero x={960} y={890} px={11} f={f} />
        {[0, 1, 2].map((i) => <Sprite key={i} rows={HEART} pal={PAL_HEART} px={10} x={890 + i * 70} y={600} />)}
        <Blink f={f}><PText text="PRESIONA START" x={1500} y={760} px={8} color="#FFFFFF" align="center" /></Blink>
        <CRT f={f} />
      </Black>
    );
  if (f < r3) {
    const lost = f > at("r2", 0.3) ? (f > at("r2", 0.62) ? 3 : 1) : 0;
    return (
      <Black f={f}>
        {[0, 1, 2].map((i) => (i < 3 - lost ? <Sprite key={i} rows={HEART} pal={PAL_HEART} px={22} x={760 + i * 200} y={480} /> : null))}
        <Pop f={f} start={at("r2", 0.3)} text="-1" x={1160} y={300} color="#FF3D5E" px={12} />
        {lost === 1 ? (
          <>
            <PText text="VUELVES A TU CAMA" x={960} y={600} px={10} color="#7FE0FF" align="center" />
            <Hero x={960} y={900} px={10} f={f} pose="sad" />
          </>
        ) : null}
        {lost === 3 ? (
          <div style={{ transform: `scale(${pop(f, at("r2", 0.62))})`, position: "absolute", inset: 0 }}>
            <PText text="GAME OVER" x={960} y={380} px={24} color="#FF3D5E" align="center" glow="#FF3D5E" />
            {f > at("r2", 0.82) ? <PText text="¿Y DESPUES?" x={960} y={620} px={10} color="#FFFFFF" align="center" /> : null}
          </div>
        ) : null}
        <CRT f={f} />
      </Black>
    );
  }
  const nodes = ["CASA", "CALLE", "PARADERO", "OFICINA", "CRUCE", "???"];
  const hx = ease(f, r3, end("r3") + 30, 0, 1);
  return (
    <Black f={f}>
      <PText text="MAPA" x={960} y={140} px={14} color="#FFD23F" align="center" />
      <div style={{ position: "absolute", left: 200, top: 596, width: 1520, height: 16, backgroundImage: "repeating-linear-gradient(90deg,#FFFFFF 0 24px,transparent 24px 48px)" }} />
      {nodes.map((n, i) => (
        <React.Fragment key={n}>
          <Blk x={200 + i * 304 - 30} y={574} w={60} h={60} c={i === 5 ? "#E0413A" : i === 0 ? "#FFD23F" : "#4C8DFF"} />
          <PText text={`${i + 1}`} x={200 + i * 304} y={584} px={5} color={K} shadow="" align="center" />
          <PText text={n} x={200 + i * 304} y={680} px={5} color="#FFFFFF" align="center" />
        </React.Fragment>
      ))}
      <Hero x={200 + hx * 304} y={560} px={8} f={f} pose="walk" />
      <CRT f={f} />
    </Black>
  );
};

// ======================= NIVEL 1: CASA =======================
const Casa: React.FC<S> = ({ f }) => {
  const hands = at("a1", 0.55), a2 = L("a2").from, a3 = L("a3").from;
  const grab = at("a3", 0.5);
  if (f >= hands && f < a2)
    return (
      <AbsoluteFill>
        <PRoom f={f} />
        <div style={{ position: "absolute", inset: 0, background: "rgba(20,14,40,0.5)" }} />
        <Sprite rows={HAND} pal={PAL_TU} px={30} x={640} y={ease(f, hands, hands + 20, 1300, 1080)} flip />
        <Sprite rows={HAND} pal={PAL_TU} px={30} x={1280} y={ease(f, hands, hands + 20, 1300, 1080)} />
        <PText text="!?" x={960} y={200} px={24} color="#FFD23F" align="center" glow="#FFD23F" opacity={f > hands + 24 ? 1 : 0} />
        <HUD f={f} lives={3} level="1-1" time="7:00" />
        <CRT f={f} />
      </AbsoluteFill>
    );
  let x = 470, y = GY - 120, pose: "idle" | "jump" | "walk" | "up" = "idle", flip = false;
  if (f < hands) {
    y = GY - 120;
  } else if (f < a3) {
    const t = f - a2;
    x = lerp(f, a2, end("a2") + 20, 470, 1100);
    const hop = t % 34;
    y = GY - (f < a2 + 34 ? 120 * (1 - t / 34) : 0) - jumpY(hop, 0, 34, 130);
    pose = "jump";
  } else {
    x = lerp(f, a3, grab - 16, 1100, 1500);
    y = GY - 200 - jumpY(f, grab - 30, 40, 220);
    if (f < grab - 30) y = GY;
    if (f > grab + 10) y = GY - 200;
    pose = f > grab - 30 && f < grab + 10 ? "jump" : f > grab + 10 ? "up" : "walk";
  }
  return (
    <AbsoluteFill>
      <PRoom f={f}>
        {f < grab ? <Sprite rows={HEART} pal={PAL_HEART} px={10} x={1500} y={GY - 330 + Math.sin(f / 10) * 12} glow="#FF3D5E" /> : null}
        <Hero x={x} y={y} px={PX} f={f} pose={pose} flip={flip} />
        <Pop f={f} start={grab} text="1UP" x={1500} y={GY - 470} px={12} color="#6BFF7A" len={70} />
        {f > grab + 20 ? <PText text="¡VIDA EXTRA!" x={960} y={260} px={14} color="#6BFF7A" align="center" glow="#3EC24F" /> : null}
      </PRoom>
      <HUD f={f} lives={f >= grab ? 4 : 3} level="1-1" time="7:00" gain={grab} />
      <CRT f={f} />
    </AbsoluteFill>
  );
};

// ======================= NIVEL 2: CALLE =======================
const COINS_X = [900, 1020, 1140, 1260, 1380, 1500, 1620];
const coinT = (i: number) => {
  const a = L("b3").from, b = end("b3");
  return Math.round(a + ((COINS_X[i] - 500) / (1700 - 500)) * (b - a));
};
const Calle: React.FC<S> = ({ f }) => {
  const b1 = L("b1").from, b2 = L("b2").from, b3 = L("b3").from, b4 = L("b4").from, b5 = L("b5").from;
  const bump = at("b2", 0.45);
  let scroll = lerp(f, b1, b2, 0, 900);
  let hx = 760, flip = false, pose: "walk" | "idle" | "jump" | "sad" = "walk", hy = GY;
  if (f >= b2 && f < b3) {
    flip = f < bump + 6;
    hx = f < bump ? lerp(f, b2, bump, 760, 300) : 300 + Math.min(60, (f - bump) * 6);
    pose = f < bump ? "walk" : "sad";
  }
  if (f >= b3 && f < b4) {
    scroll = 900;
    hx = lerp(f, b3, end("b3"), 500, 1700);
    hy = GY - jumpY((f - b3) % 30, 0, 30, 170);
    pose = "jump";
  }
  if (f >= b4) {
    scroll = lerp(f, b4 - 20, b4, 900, 1400);
    hx = 760;
    pose = "idle";
  }
  const got = COINS_X.filter((_, i) => f >= coinT(i)).length;
  const say = [b4, at("b4", 0.5), at("b4", 0.78)];
  return (
    <AbsoluteFill>
      <PStreet f={f} scroll={scroll}>
        {f >= b3 && f < b4
          ? COINS_X.map((cx, i) => (f < coinT(i) ? <div key={i} style={{ position: "absolute", left: 0, top: 0, transform: `scaleX(1)` }}><Sprite rows={COIN} pal={PAL_COIN} px={8} x={cx} y={560 + Math.sin(f / 8 + i) * 8} /></div> : <Pop key={i} f={f} start={coinT(i)} text="+1" x={cx} y={480} px={6} len={30} />))
          : null}
        {f >= b2 && f < b3 && f > bump - 2 ? (
          <div style={{ position: "absolute", left: 200, top: 300, width: 24, height: GY - 300, opacity: 0.7 * Math.max(0, 1 - (f - bump) / 60), backgroundImage: "repeating-linear-gradient(180deg,#FFFFFF 0 16px,transparent 16px 32px)", boxShadow: "0 0 30px #7FE0FF" }} />
        ) : null}
        {f >= b4 ? <Hero x={1240} y={GY} px={PX} f={f} who="vecino" flip /> : null}
        <Hero x={hx + shake(f, bump, 10)} y={hy} px={PX} f={f} pose={pose} flip={flip} />
      </PStreet>
      {f < b2 ? <Blink f={f} rate={14}><PText text="→" x={1760} y={500} px={16} color="#FFFFFF" align="center" /></Blink> : null}
      <Pop f={f} start={bump} text="¡TONK!" x={300} y={560} px={12} color="#FFFFFF" len={40} />
      {f >= bump + 20 && f < b3 ? <PText text="NO HAY VUELTA ATRAS" x={960} y={260} px={12} color="#FFD23F" align="center" glow="#FF8A3D" /> : null}
      {f >= b4 ? (
        <>
          {say.map((s, i) => <PBubble key={i} text="¡BUENOS DIAS!" x={1240} y={GY - 250} f={f} start={s} end={i < 2 ? say[i + 1] : undefined} />)}
          <PBubble text="¡HOLA!" x={760} y={GY - 250} f={f} start={at("b4", 0.3)} end={at("b4", 0.5)} />
          {f > at("b4", 0.88) ? <Pop f={f} start={at("b4", 0.88)} text="..." x={760} y={GY - 300} px={10} color="#FFFFFF" len={60} /> : null}
        </>
      ) : null}
      {f >= b5 ? (
        <div style={{ transform: `scale(${pop(f, b5)})`, transformOrigin: "1240px 380px", position: "absolute", inset: 0 }}>
          <Blk x={1110} y={250} w={260} h={84} c="#FFD23F" />
          <PText text="NPC" x={1240} y={268} px={8} color={K} shadow="" align="center" />
          <PText text="FRASES: 1" x={1240} y={360} px={6} color="#FFFFFF" align="center" />
        </div>
      ) : null}
      <HUD f={f} lives={4} coins={got} level="1-2" time="8:00" gain={got ? coinT(got - 1) : -999} />
      <CRT f={f} />
    </AbsoluteFill>
  );
};

// ======================= NIVEL 3: PARADERO =======================
const BusStop: React.FC<{ x: number }> = ({ x }) => (
  <>
    <Blk x={x} y={GY - 420} w={16} h={420} c="#8A93A8" />
    <Blk x={x - 70} y={GY - 470} w={156} h={90} c="#3E8AE0" />
    <PText text="BUS" x={x + 8} y={GY - 452} px={8} color="#FFFFFF" align="center" />
    <Blk x={x + 120} y={GY - 120} w={300} h={24} c="#A8693A" />
    <Blk x={x + 140} y={GY - 96} w={16} h={96} c="#5E3518" />
    <Blk x={x + 384} y={GY - 96} w={16} h={96} c="#5E3518" />
  </>
);
const Paradero: React.FC<S> = ({ f }) => {
  const c1 = L("c1").from, touch = at("c2", 0.18), c3 = L("c3").from, black = at("c3", 0.42), c4 = L("c4").from;
  if (f >= c3 && f < black)
    return (
      <Black f={f} stars={false}>
        <PText text="NIVEL 1-1" x={960} y={380} px={12} color="#FFFFFF" align="center" />
        <Hero x={860} y={700} px={8} f={f} />
        <PText text="x 3" x={1010} y={600} px={12} color="#FFFFFF" />
      </Black>
    );
  if (f >= black && f < c4)
    return (
      <AbsoluteFill>
        <PRoom f={f}>
          <Hero x={470} y={GY - 120} px={PX} f={f} pose="sad" />
        </PRoom>
        <HUD f={f} lives={3} level="1-1" time="7:00" />
        <CRT f={f} />
      </AbsoluteFill>
    );
  if (f >= c4)
    return (
      <AbsoluteFill>
        <PStreet f={f} scroll={1400}>
          <Hero x={1240} y={GY} px={PX} f={f} who="vecino" flip />
          <Hero x={760} y={GY} px={PX} f={f} pose="sad" />
        </PStreet>
        <PBubble text="¡BUENOS DIAS!" x={1240} y={GY - 250} f={f} start={c4 + 6} />
        <PText text="OTRA VEZ" x={960} y={260} px={12} color="#FFD23F" align="center" opacity={f > at("c4", 0.5) ? 1 : 0} />
        <HUD f={f} lives={3} level="1-2" time="8:00" />
        <CRT f={f} />
      </AbsoluteFill>
    );
  // patrulla de la paloma
  const per = 90;
  const ph = ((f - c1) % (per * 2) + per * 2) % (per * 2);
  let px = ph < per ? lerp(ph, 0, per, 1400, 1050) : lerp(ph, per, per * 2, 1050, 1400);
  let pflip = ph >= per;
  if (f >= touch - 30) {
    px = lerp(f, touch - 30, touch, 1100, 980);
    pflip = false;
  }
  const hx = f < touch ? lerp(f, L("c2").from, touch, 760, 900) : 900;
  const dead = f >= touch;
  const dy = dead ? (f - touch < 24 ? 0 : f - touch < 46 ? -Math.sin(((f - touch - 24) / 22) * Math.PI) * 260 : (f - touch - 46) * 30) : 0;
  return (
    <AbsoluteFill style={{ filter: dead && f > touch + 20 ? "grayscale(0.7)" : undefined }}>
      <PStreet f={f} scroll={1900} houses={false}>
        <BusStop x={420} />
        <Pigeon x={px} y={GY} px={PX} f={f} flip={pflip} evil={f > at("c1", 0.7)} />
        <Hero x={hx} y={GY + dy} px={PX} f={f} pose={dead ? "hurt" : f >= L("c2").from ? "walk" : "idle"} />
      </PStreet>
      {f > at("c1", 0.7) && !dead ? (
        <>
          <PText text="!" x={px} y={GY - 230} px={14} color="#FF3D5E" align="center" glow="#FF3D5E" />
          <Blk x={px - 110} y={GY - 300} w={220} h={56} c="#E0413A" />
          <PText text="ENEMIGO" x={px} y={GY - 288} px={5} color="#FFFFFF" shadow="" align="center" />
        </>
      ) : null}
      {f < L("c2").from ? (
        <PText text={["←", "→", "←"][Math.max(0, Math.min(2, Math.floor(((f - c1) / (end("c1") - c1)) * 3)))]} x={1225} y={GY - 200} px={10} color="#FFFFFF" align="center" />
      ) : null}
      <Hit f={f} at={touch} />
      <HUD f={f} lives={dead ? 3 : 4} level="1-3" time="9:00" gain={dead ? touch : -999} />
      <CRT f={f} />
    </AbsoluteFill>
  );
};

// ======================= NIVEL 4: OFICINA =======================
const Office: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "#7D8CB8" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", left: 140 + i * 600, top: 140, width: 440, height: 360, overflow: "hidden", boxShadow: `0 0 0 10px ${K}` }}>
        <PSky colors={DAY} h={360} />
        <PCity y={360} color="#5A72B8" win="#BFD6FF" scroll={i * 400} seed={i + 2} scale={0.7} />
      </div>
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: GY, bottom: 0, background: "#5A5F78", backgroundImage: "repeating-linear-gradient(90deg,#5A5F78 0 120px,#4A4E66 120px 128px)" }} />
    {[260, 900].map((x) => (
      <React.Fragment key={x}>
        <Blk x={x} y={GY - 150} w={320} h={26} c="#C99A6A" />
        <Blk x={x + 20} y={GY - 124} w={22} h={124} c="#7A5A3A" />
        <Blk x={x + 278} y={GY - 124} w={22} h={124} c="#7A5A3A" />
        <Blk x={x + 100} y={GY - 280} w={130} h={100} c="#3A3F55" />
        <Blk x={x + 112} y={GY - 268} w={106} h={76} c="#7FE0FF" o={0} />
        <Blk x={x + 150} y={GY - 180} w={30} h={30} c="#3A3F55" />
      </React.Fragment>
    ))}
    {children}
  </AbsoluteFill>
);
const Oficina: React.FC<S> = ({ f }) => {
  const d1 = L("d1").from;
  const throws = [at("d2", 0.12), at("d2", 0.55), at("d3", 0.12)];
  const kinds = ["correo", "reunion", "informe"];
  const labels = ["CORREO", "REUNION", "INFORME"];
  const FLY = 64;
  const hitAt = throws[2] + FLY;
  const hx = lerp(f, d1, at("d1", 0.4), -100, 560);
  const jumpA = throws[0] + FLY - 18, jumpB = throws[1] + FLY - 18;
  const hy = GY - jumpY(f, jumpA, 34, 230) - jumpY(f, jumpB, 34, 230);
  const hurt = f >= hitAt && f < hitAt + 40;
  const bossHp = 1;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake(f, hitAt, 18)}px)` }}>
      <Office f={f}>
        <Hero x={1500} y={GY} px={16} f={f} who="jefe" flip />
        {throws.map((t, i) => {
          if (f < t || (i === 2 && f > hitAt)) return null;
          const u = (f - t) / FLY;
          const x = 1380 - u * (1380 - 560) * (i < 2 ? 1.6 : 1);
          if (x < -200) return null;
          const y = GY - 140 - Math.sin(Math.min(u, 1) * Math.PI) * 120;
          return (
            <React.Fragment key={i}>
              <Sprite rows={PROJ[kinds[i]]} pal={PAL_PROJ} px={10} x={x} y={y} rot={(f - t) * 8} anchor="center" />
              <PText text={labels[i]} x={x} y={y + 60} px={5} color="#FFD23F" align="center" />
            </React.Fragment>
          );
        })}
        <Hero x={hx} y={hy} px={PX} f={f} pose={hurt ? "hurt" : hy < GY ? "jump" : f < at("d1", 0.4) ? "walk" : "idle"} />
      </Office>
      {/* barra de vida del jefe */}
      <PText text="JEFE" x={1500} y={150} px={7} color="#FFFFFF" align="center" />
      <Blk x={1330} y={210} w={340} h={34} c="#3A1020" />
      <Blk x={1330} y={210} w={340 * bossHp * ease(f, d1, d1 + 40, 0, 1)} h={34} c="#E0413A" o={0} />
      {f < at("d1", 0.7) ? <Blink f={f} rate={10}><PText text="¡TARDE!" x={560} y={260} px={14} color="#FF3D5E" align="center" /></Blink> : null}
      {[jumpA, jumpB].map((j, i) => <Pop key={i} f={f} start={j + 20} text="¡ESQUIVA!" x={560} y={GY - 440} px={7} color="#6BFF7A" len={40} />)}
      <Pop f={f} start={hitAt} text="-1" x={560} y={GY - 400} px={14} color="#FF3D5E" len={60} />
      <Hit f={f} at={hitAt} />
      <HUD f={f} lives={f >= hitAt ? 2 : 3} level="1-4" time="9:15" gain={f >= hitAt ? hitAt : -999} />
      <CRT f={f} />
    </AbsoluteFill>
  );
};

// ======================= BAÑO =======================
const BanoBG: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "#CFEAF2", backgroundImage: "linear-gradient(#9FC8D6 0 6px, transparent 6px), linear-gradient(90deg,#9FC8D6 0 6px, transparent 6px)", backgroundSize: "80px 80px" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: GY, bottom: 0, background: "#E8E8F0", backgroundImage: "linear-gradient(90deg,#C8C8D8 0 6px, transparent 6px)", backgroundSize: "100px 100px" }} />
    <Blk x={760} y={240} w={400} h={300} c="#BFE6FF" />
    <Blk x={790} y={270} w={80} h={20} c="#FFFFFF" o={0} />
    <Blk x={780} y={GY - 300} w={360} h={60} c="#FFFFFF" />
    <Blk x={900} y={GY - 240} w={120} h={240} c="#FFFFFF" />
    <Blk x={945} y={GY - 340} w={30} h={40} c="#8A93A8" />
    <Blk x={1400} y={GY - 260} w={180} h={110} c="#FFFFFF" />
    <Blk x={1380} y={GY - 150} w={220} h={150} c="#FFFFFF" />
    {children}
  </AbsoluteFill>
);
const Bano: React.FC<S> = ({ f }) => {
  const d4 = L("d4").from, save = at("d4", 0.62);
  const hx = lerp(f, d4, save - 20, 300, 860);
  const hy = GY - jumpY(f, save - 24, 30, 200);
  return (
    <AbsoluteFill>
      <BanoBG f={f}>
        {f < save ? <Sprite rows={FLOPPY} pal={PAL_FLOPPY} px={12} x={960} y={GY - 400 + Math.sin(f / 9) * 14} glow="#7FB8FF" rot={Math.sin(f / 20) * 8} /> : null}
        <Hero x={hx} y={hy} px={PX} f={f} pose={f < save - 24 ? "walk" : f < save + 6 ? "jump" : "up"} />
      </BanoBG>
      <Flash f={f} at={save} len={24} />
      {f > save ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 200, transform: `scale(${pop(f, save)})` }}>
          <Blk x={460} y={0} w={1000} h={120} c="#1E1630" />
          <PText text="PARTIDA GUARDADA" x={960} y={34} px={9} color="#6BFF7A" align="center" glow="#3EC24F" />
        </div>
      ) : null}
      {f > at("d5", 0.25) ? <Title f={f} start={at("d5", 0.25)} text="¡Por fin tiene sentido!" y={460} size={80} color="#FFD23F" /> : null}
      <HUD f={f} lives={2} level="1-4" time="9:30" />
      <CRT f={f} />
    </AbsoluteFill>
  );
};

// ======================= NIVEL 5: CRUCE =======================
const LANES = [400, 540, 680, 820];
const Cruce: React.FC<S> = ({ f }) => {
  const e1 = L("e1").from, hitT = at("e2", 0.12), back = at("e2", 0.5);
  if (f >= back)
    return (
      <AbsoluteFill>
        <BanoBG f={f}>
          <Sprite rows={FLOPPY} pal={PAL_FLOPPY} px={12} x={960} y={GY - 400 + Math.sin(f / 9) * 14} glow="#6BFF7A" />
          <Hero x={700} y={GY} px={PX} f={f} pose="sad" />
        </BanoBG>
        <Blink f={f} rate={8}><PText text="TE QUEDA UNA" x={960} y={220} px={14} color="#FF3D5E" align="center" glow="#FF3D5E" /></Blink>
        <HUD f={f} lives={1} level="1-4" time="18:10" blink />
        <CRT f={f} />
      </AbsoluteFill>
    );
  const step = (t: number) => Math.max(0, Math.min(3, Math.floor((t - e1 - 20) / 70)));
  const lane = f >= hitT - 50 ? 2 : step(f);
  const hy = f < e1 + 20 ? 1010 : LANES[3 - lane] + 50;
  const vehicles: { lane: number; speed: number; off: number; kind: "car" | "bike"; color: string }[] = [
    { lane: 0, speed: 9, off: 0, kind: "car", color: "#E04848" }, { lane: 0, speed: 9, off: 900, kind: "car", color: "#3FA796" },
    { lane: 1, speed: -7, off: 300, kind: "bike", color: "#000" }, { lane: 1, speed: -7, off: 1300, kind: "car", color: "#FFC233" },
    { lane: 2, speed: 11, off: 600, kind: "car", color: "#8C6BC8" },
    { lane: 3, speed: -6, off: 100, kind: "bike", color: "#000" }, { lane: 3, speed: -6, off: 1100, kind: "car", color: "#4C8DFF" },
  ];
  const cartX = 960 + (f - hitT) * 34;
  const dead = f >= hitT;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake(f, hitT, 20)}px)` }}>
      <div style={{ position: "absolute", inset: 0, background: "#3A3D4A" }} />
      <Blk x={-10} y={120} w={1940} h={210} c="#B9B0A4" o={0} style={{ backgroundImage: "repeating-linear-gradient(90deg,#B9B0A4 0 120px,#A69C8E 120px 128px)" }} />
      <Blk x={-10} y={960} w={1940} h={140} c="#B9B0A4" o={0} style={{ backgroundImage: "repeating-linear-gradient(90deg,#B9B0A4 0 120px,#A69C8E 120px 128px)" }} />
      {[470, 610, 750].map((y) => <div key={y} style={{ position: "absolute", left: 0, right: 0, top: y, height: 10, backgroundImage: "repeating-linear-gradient(90deg,#F6E7B0 0 80px,transparent 80px 160px)" }} />)}
      {vehicles.map((v, i) => {
        const x = (((v.off + (f - e1) * v.speed) % 2400) + 2400) % 2400 - 240;
        return <Sprite key={i} rows={v.kind === "car" ? CAR : BIKE} pal={PAL_VEH(v.color)} px={v.kind === "car" ? 9 : 8} x={x} y={LANES[v.lane] + 56} flip={v.speed < 0} />;
      })}
      {f > hitT - 50 && cartX < 2300 ? (
        <>
          <Sprite rows={CART} pal={PAL_VEH("#000")} px={10} x={Math.min(cartX, dead ? 2400 : cartX)} y={LANES[1] + 56 + 50} />
          {!dead ? <PText text="¡DING DING!" x={cartX} y={LANES[1] - 110} px={6} color="#FFFFFF" align="center" /> : null}
        </>
      ) : null}
      <Hero x={960 + (dead ? (f - hitT) * 14 : 0)} y={hy} px={8} f={f} pose={dead ? "hurt" : "jump"} />
      {dead ? <Pop f={f} start={hitT} text="¡DING DING!" x={1100} y={LANES[1] - 150} px={12} color="#FFD23F" len={60} /> : null}
      <Hit f={f} at={hitT} />
      <HUD f={f} lives={dead ? 1 : 2} level="1-5" time="18:00" gain={dead ? hitT : -999} />
      <CRT f={f} />
    </AbsoluteFill>
  );
};

// ======================= GIRO =======================
const Giro: React.FC<S> = ({ f }) => {
  const g1 = L("g1").from, g2 = L("g2").from;
  const scroll = f < g2 ? (f - g1) * 1.6 : (g2 - g1) * 1.6 + Math.max(0, Math.min(f - g2, at("g2", 0.45) - g2)) * 1.6;
  const walking = f < at("g2", 0.45);
  const look = f > at("g2", 0.55) && f < at("g2", 0.72);
  return (
    <AbsoluteFill>
      <PStreet f={f} scroll={scroll + 600} sky={NIGHT} night>
        {[0, 1, 2, 3].map((i) => {
          const x = 1300 + i * 140 - scroll;
          return x > -50 && x < 2000 ? <Sprite key={i} rows={COIN} pal={PAL_COIN} px={8} x={x} y={560 + Math.sin(f / 8 + i) * 8} opacity={0.85} /> : null;
        })}
        <Hero x={760} y={GY} px={PX} f={walking ? Math.floor(f / 2) : f} pose={walking ? "walk" : "idle"} flip={look} />
        <Sprite rows={HEART} pal={PAL_HEART} px={9} x={760} y={GY - 280 + Math.sin(f / 12) * 8} glow="#FF3D5E" />
      </PStreet>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 40% 70%, transparent 25%, rgba(0,0,10,0.55) 75%)" }} />
      {f > at("g1", 0.55) && f < g2 ? <PText text="UNA VIDA" x={960} y={240} px={16} color="#FF3D5E" align="center" glow="#FF3D5E" /> : null}
      {f > at("g2", 0.5) ? <PText text={look ? "←" : "→"} x={760} y={GY - 360} px={10} color="#FFFFFF" align="center" /> : null}
      <HUD f={f} lives={1} level="1-6" time="20:00" blink dark />
      <CRT f={f} />
    </AbsoluteFill>
  );
};

const Llamada: React.FC<S> = ({ f }) => {
  const g3 = L("g3").from, g4 = L("g4").from;
  const msgs = [["¿COMO ESTAS?", at("g3", 0.4)], ["¿QUE COMISTE?", at("g3", 0.62)], ["¿CUANDO ME VISITAS?", at("g3", 0.8)]] as const;
  const z = ease(f, g4, end("g4"), 1, 1.12);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: "35% 60%" }}>
        <PStreet f={f} scroll={2200} sky={NIGHT} night houses={false}>
          <Blk x={700} y={GY - 520} w={20} h={520} c="#3A3F55" />
          <Blk x={660} y={GY - 540} w={100} h={30} c="#3A3F55" />
          <div style={{ position: "absolute", left: 470, top: GY - 520, width: 560, height: 520, background: "linear-gradient(180deg,rgba(255,226,140,0.55),rgba(255,226,140,0.08))", clipPath: "polygon(45% 0,55% 0,100% 100%,0 100%)" }} />
          <Blk x={440} y={GY - 110} w={420} h={22} c="#A8693A" />
          <Blk x={470} y={GY - 88} w={16} h={88} c="#5E3518" />
          <Blk x={810} y={GY - 88} w={16} h={88} c="#5E3518" />
          <Hero x={640} y={GY - 40} px={PX} f={f} pose={f > g4 ? "idle" : "blink"} />
          <Blk x={690} y={GY - 210} w={22} h={36} c="#2A2D40" o={3} />
          <Sprite rows={HEART} pal={PAL_HEART} px={9} x={640} y={GY - 330 + Math.sin(f / 12) * 8} glow="#FF3D5E" />
        </PStreet>
      </div>
      {/* teléfono */}
      <div style={{ position: "absolute", left: 1180, top: 150, width: 560, height: 780, background: "#2A2D40", boxShadow: `0 0 0 10px ${K}, 0 20px 0 10px rgba(0,0,0,0.3)`, transform: `translateY(${(1 - pop(f, g3)) * 900}px)` }}>
        <div style={{ position: "absolute", left: 30, top: 60, right: 30, bottom: 60, background: "#F4EEDC", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, background: "#FFD6DE" }} />
          <div style={{ position: "absolute", left: 60, top: 10, width: 140, height: 140, overflow: "hidden" }}><Hero x={70} y={217} px={9} f={f} who="mama" /></div>
          <PText text="MAMA" x={230} y={56} px={7} color={K} shadow="" />
          {msgs.map(([t, s], i) => (f >= s ? (
            <div key={i} style={{ position: "absolute", left: 24, top: 200 + i * 130, transform: `scale(${pop(f, s)})`, transformOrigin: "0 50%" }}>
              <Blk x={0} y={0} w={(t.length * 6 + 4) * 4} h={64} c="#FFFFFF" o={4} />
              <PText text={t} x={10} y={18} px={4} color={K} shadow="" />
            </div>
          ) : null))}
        </div>
      </div>
      {f > at("g4", 0.35) ? <Title f={f} start={at("g4", 0.35)} text="Solo tienes una" y={180} size={110} color="#FFD23F" x={600} /> : null}
      <HUD f={f} lives={1} level="1-6" time="20:20" dark />
      <CRT f={f} strength={0.8} />
    </AbsoluteFill>
  );
};

// ======================= PALOMA =======================
const Paloma: React.FC<S> = ({ f }) => {
  const p1 = L("p1").from, zoom = at("p1", 0.6), p2 = L("p2").from, hitT = at("p2", 0.78);
  const hx = lerp(f, p1, at("p1", 0.5), 300, 860);
  let px = 1150, flip = false;
  if (f >= p2) {
    const u = (f - p2) / (hitT - p2);
    px = u < 0.33 ? lerp(u, 0, 0.33, 1150, 1100) : u < 0.66 ? lerp(u, 0.33, 0.66, 1100, 1180) : lerp(u, 0.66, 1, 1180, 950);
    flip = u >= 0.33 && u < 0.66;
  }
  const z = f < zoom ? 1 : ease(f, zoom, zoom + 40, 1, 1.9);
  const dead = f >= hitT;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${z}) translateX(${shake(f, hitT, 16)}px)`, transformOrigin: `1050px ${GY - 60}px` }}>
        <PStreet f={f} scroll={3000} sky={NIGHT} night houses={false}>
          <PHouse x={820} w={640} wall="#7A6A8A" roof="#4A2E3A" night door="#5A2E18" />
          <div style={{ position: "absolute", left: 1040, top: GY - 170, width: 100, height: 170, background: "linear-gradient(90deg,#FFE3A0,#FFC870)", boxShadow: "0 0 60px 20px rgba(255,200,110,0.4)", opacity: 0.85 }} />
          <Blk x={980} y={GY - 10} w={220} h={24} c="#8A3A2A" />
          <Pigeon x={px} y={GY - 10} px={PX} f={f} flip={flip} evil={f > zoom} still={f < p2} />
          <Hero x={hx} y={GY} px={PX} f={f} pose={dead ? "hurt" : f < at("p1", 0.5) ? "walk" : f > zoom ? "up" : "idle"} />
        </PStreet>
      </div>
      {f > zoom ? <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse,rgba(255,0,40,0) 35%,rgba(255,0,40,0.5))" }} /> : null}
      {f >= p2 && !dead ? <PText text={f < at("p2", 0.3) ? "←" : f < at("p2", 0.6) ? "→" : "!"} x={960} y={230} px={18} color="#FFFFFF" align="center" /> : null}
      <Hit f={f} at={hitT} color="#FFFFFF" />
      <HUD f={f} lives={dead ? 0 : 1} level="1-6" time="20:59" blink dark />
      <CRT f={f} />
    </AbsoluteFill>
  );
};

// ======================= GAME OVER / CONTINUAR =======================
const GameOver: React.FC<S> = ({ f }) => {
  const p3 = L("p3").from, cont = at("p3", 0.4), v1 = L("v1").from, coinIn = at("v1", 0.3), v2 = L("v2").from, v3 = L("v3").from;
  const n = f < at("p3", 0.55) ? 10 : f < at("p3", 0.72) ? 9 : f < at("p3", 0.88) ? 8 : f < coinIn ? 7 : 7;
  if (f >= v3) {
    const fl = at("v3", 0.35);
    return (
      <Black f={f}>
        <PText text="00:00" x={960} y={360} px={28} color="#7FE0FF" align="center" glow="#7FE0FF" />
        <PText text="MEDIANOCHE" x={960} y={640} px={10} color="#FFFFFF" align="center" />
        <Flash f={f} at={fl} len={50} color="#FFFFFF" />
        <PixelWipe t={lerp(f, fl, end("v3") + 30, 0, 1)} color="#FFFFFF" />
        <CRT f={f} />
      </Black>
    );
  }
  return (
    <Black f={f} stars={f >= coinIn}>
      {f < coinIn ? (
        <>
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${ease(f, p3, p3 + 30, -400, 0)}px)` }}>
            <PText text="GAME OVER" x={960} y={220} px={26} color="#FF3D5E" align="center" glow="#FF3D5E" />
          </div>
          {f > cont ? (
            <>
              <PText text="¿CONTINUAR?" x={960} y={520} px={12} color="#FFFFFF" align="center" />
              <PText text={String(n)} x={960} y={680} px={24} color="#FFD23F" align="center" glow="#FFD23F" />
            </>
          ) : null}
          {f >= v1 ? <Sprite rows={COIN} pal={PAL_COIN} px={22} x={960} y={ease(f, v1, coinIn, -100, 700)} anchor="center" glow="#FFD23F" /> : null}
        </>
      ) : (
        <>
          <PText text="CREDITO 1" x={960} y={140} px={10} color="#FFD23F" align="center" glow="#FFD23F" />
          <div style={{ transform: `scale(${pop(f, coinIn + 10)})`, position: "absolute", inset: 0, opacity: f < v2 ? 1 : 0 }}>
            <PText text="¡SE UNIO EL JUGADOR 2!" x={960} y={260} px={9} color="#6BFF7A" align="center" />
          </div>
          <Hero x={700} y={920} px={18} f={f} who="vecino" />
          {f >= v2 ? <Hero x={1260} y={920} px={18} f={f} pose="up" /> : null}
          <PBubble text="¡BUENAS NOCHES!" x={620} y={470} px={8} f={f} start={at("v2", 0.55)} tail="left" />
          {f > at("v2", 0.55) ? <Pop f={f} start={at("v2", 0.6)} text="¡FRASE NUEVA!" x={960} y={250} px={8} color="#FFD23F" len={80} /> : null}
          <HUD f={f} lives={1} level="CONT" time="23:59" dark />
        </>
      )}
      <CRT f={f} />
    </Black>
  );
};

// ======================= MAÑANA SIGUIENTE (estilo normal) =======================
const VPigeon: React.FC<{ x: number; y: number; s?: number; f: number; flip?: boolean }> = ({ x, y, s = 1, f, flip }) => {
  const step = Math.sin(f / 3) * 6;
  return (
    <svg style={{ position: "absolute", left: x - 90 * s, top: y - 150 * s, width: 180 * s, height: 160 * s, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }} viewBox="0 0 180 160">
      <line x1={80} y1={128} x2={80 + step} y2={152} stroke="#E05A5A" strokeWidth={7} strokeLinecap="round" />
      <line x1={104} y1={128} x2={104 - step} y2={152} stroke="#E05A5A" strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={100} cy={96} rx={66} ry={42} fill="#9AA1B6" stroke={INK} strokeWidth={5} />
      <path d="M110 80 Q150 70 172 96 Q140 112 110 104Z" fill="#6F768C" stroke={INK} strokeWidth={4} />
      <circle cx={52} cy={52 + Math.sin(f / 3) * 3} r={28} fill="#B9BFCF" stroke={INK} strokeWidth={5} />
      <path d="M44 74 Q60 92 80 76" fill="#5FA08A" opacity={0.8} />
      <path d={`M26 ${52 + Math.sin(f / 3) * 3} L8 ${58 + Math.sin(f / 3) * 3} L26 ${62 + Math.sin(f / 3) * 3}Z`} fill="#F2A33A" stroke={INK} strokeWidth={3} />
      <circle cx={46} cy={46 + Math.sin(f / 3) * 3} r={6} fill="#fff" stroke={INK} strokeWidth={2} />
      <circle cx={45} cy={46 + Math.sin(f / 3) * 3} r={3} fill={INK} />
    </svg>
  );
};
const Manana: React.FC<S> = ({ f }) => {
  const m1 = L("m1").from, jump = at("m1", 0.68), m2 = L("m2").from;
  const pgx = lerp(f, m1, jump + 40, 1500, 600);
  return (
    <AbsoluteFill>
      <Cam f={f} a={m1} b={end("m2")} z0={1} z1={1.06}>
        <Street f={f}>
          <div style={{ position: "absolute", left: 380, top: 380, width: 22, height: 400, background: "linear-gradient(90deg,#8A93A8,#C4CAD8)" }} />
          <div style={{ position: "absolute", left: 320, top: 340, width: 142, height: 84, borderRadius: 14, background: "#3E8AE0", border: `6px solid ${INK}`, color: "#fff", fontFamily: FONT, fontSize: 46, textAlign: "center", lineHeight: "72px" }}>BUS</div>
          <Person x={1240} ground={940} h={470} look={LOOKS.senora} f={f} expr={f > jump ? "shock" : "neutral"} seed={2} flip />
          <Person x={1450} ground={950} h={500} look={LOOKS.amigo} f={f} expr={f > jump ? "shock" : "neutral"} seed={4} flip />
          <Person x={1660} ground={940} h={380} look={LOOKS.nina} f={f} expr={f > jump ? "happy" : "neutral"} seed={6} flip />
          <VPigeon x={pgx} y={965} s={1.1} f={f} />
          <Person x={760} ground={960} h={520} look={LOOKS.tu} f={f} expr={f > jump - 10 ? "happy" : "neutral"} pose={f > jump - 10 && f < jump + 40 ? "open" : "idle"} hop={jumpY(f, jump - 10, 44, 230)} />
        </Street>
      </Cam>
      <Pop f={f} start={jump + 12} text="+100" x={980} y={260} px={10} color="#FFD23F" len={60} />
      {f >= m2 ? (
        <>
          <Speech f={f} start={m2 + 4} end={at("m2", 0.4)} x={1450} y={400} text="¿...?" size={60} />
          <Title f={f} start={at("m2", 0.4)} text="LECCIÓN: SOLO TIENES UNA VIDA" y={160} size={76} color="#FFD23F" />
          <Title f={f} start={at("m2", 0.4) + 20} text="Cuidado con las palomas" y={270} size={56} bg="#fff" color={INK} rot={1} />
        </>
      ) : null}
      <Grade f={f} />
    </AbsoluteFill>
  );
};

// ======================= CIERRE =======================
const Cierre: React.FC<S> = ({ f }) => {
  const items: [string[], Record<string, string>, string][] = [[HEART, PAL_HEART, "VIDAS EXTRA"], [FLOPPY, PAL_FLOPPY, "GUARDAR"], [COIN, PAL_COIN, "MONEDAS"]];
  return (
    <Black f={f}>
      <PText text="¿QUE TE GUSTARIA TENER" x={960} y={140} px={11} color="#FFD23F" align="center" />
      <PText text="EN LA VIDA REAL?" x={960} y={240} px={11} color="#FFD23F" align="center" />
      {items.map(([r, p, t], i) => (
        <React.Fragment key={t}>
          <Sprite rows={r} pal={p} px={12} x={560 + i * 400} y={560 + Math.sin(f / 10 + i) * 12} glow="#FFFFFF" />
          <PText text={t} x={560 + i * 400} y={620} px={6} color="#FFFFFF" align="center" />
        </React.Fragment>
      ))}
      {f > at("z1", 0.55) ? (
        <Blink f={f} rate={20}>
          <Blk x={560} y={740} w={800} h={70} c="#E0413A" />
          <PText text="CUENTAMELO ABAJO" x={960} y={756} px={7} color="#FFFFFF" align="center" />
        </Blink>
      ) : null}
      <CRT f={f} />
    </Black>
  );
};

// ---------- montaje ----------
const SCENES: Record<string, React.FC<S>> = {
  hook: Hook, rule: Rule, casa: Casa, calle: Calle, paradero: Paradero, oficina: Oficina, bano: Bano, cruce: Cruce,
  giro: Giro, llamada: Llamada, paloma: Paloma, gameover: GameOver, manana: Manana, cierre: Cierre,
};
const ORDER = Object.keys(SCENES);
const START: Record<string, number> = {};
ORDER.forEach((s, i) => (START[s] = i === 0 ? 0 : LINES.find((l) => l.scene === s)!.from - 20));

const SFX: [number, string, number?][] = [
  [at("h1", 0.38), "sfx/start.wav"], [at("h1", 0.38) + 30, "sfx/oneup.wav"], [at("h2", 0.7), "sfx/hurt.wav"],
  [L("r1").from + 4, "sfx/start.wav"], [at("r2", 0.3), "sfx/hurt.wav"], [at("r2", 0.62), "sfx/gameover.wav", 0.5],
  ...[0, 1, 2, 3, 4].map((i) => [L("r3").from + i * 24, "sfx/tick.wav"] as [number, string]),
  [at("a1", 0.55), "sfx/powerup.wav"],
  ...Array.from({ length: 8 }).map((_, i) => [L("a2").from + i * 34, "sfx/jump.wav"] as [number, string]).filter(([t]) => t < L("a3").from),
  [at("a3", 0.5) - 30, "sfx/jump.wav"], [at("a3", 0.5), "sfx/oneup.wav"],
  [at("b2", 0.45), "sfx/bump.wav"],
  ...COINS_X.map((_, i) => [coinT(i), "sfx/coin.wav"] as [number, string]),
  [L("b4").from, "sfx/tick.wav"], [at("b4", 0.5), "sfx/tick.wav"], [at("b4", 0.78), "sfx/tick.wav"], [L("b5").from, "sfx/start.wav"],
  [at("c1", 0.7), "sfx/hurt.wav", 0.25], [at("c2", 0.18), "sfx/die.wav"], [L("c4").from + 6, "sfx/tick.wav"],
  [L("d1").from, "sfx/powerup.wav"],
  ...[at("d2", 0.12), at("d2", 0.55), at("d3", 0.12)].map((t) => [t, "sfx/hit.wav"] as [number, string]),
  [at("d2", 0.12) + 46, "sfx/jump.wav"], [at("d2", 0.55) + 46, "sfx/jump.wav"], [at("d3", 0.12) + 64, "sfx/hurt.wav"],
  [at("d4", 0.62), "sfx/save.wav"],
  ...[0, 1, 2].map((i) => [L("e1").from + 20 + i * 70, "sfx/jump.wav"] as [number, string]),
  [at("e2", 0.12), "sfx/die.wav"],
  [at("g3", 0.4), "sfx/tick.wav"], [at("g3", 0.62), "sfx/tick.wav"], [at("g3", 0.8), "sfx/tick.wav"],
  [at("p1", 0.6), "sfx/hurt.wav", 0.2], [at("p2", 0.78), "sfx/die.wav"],
  [L("p3").from, "sfx/gameover.wav"], [at("p3", 0.55), "sfx/tick.wav"], [at("p3", 0.72), "sfx/tick.wav"], [at("p3", 0.88), "sfx/tick.wav"],
  [at("v1", 0.3), "sfx/coin.wav"], [at("v1", 0.3) + 10, "sfx/start.wav"], [at("v2", 0.55), "sfx/oneup.wav"], [at("v3", 0.35), "sfx/powerup.wav"],
  [at("m1", 0.68) - 10, "sfx/jump.wav"], [at("m1", 0.68) + 12, "sfx/coin.wav"], [at("z1", 0.55), "sfx/start.wav"],
];
// Música 8-bit: suena mientras "juegas"; se corta al morir y desaparece en el giro.
const MUSIC: [number, number][] = [
  [START.casa, at("c2", 0.18)], [at("c3", 0.42), at("e2", 0.12)], [at("e2", 0.5), L("g1").from + 30], [L("z1").from, TOTAL_FRAMES],
];

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const l = LINES.find((x) => f >= x.from && f < x.from + x.dur + 14);
  if (!l) return null;
  const o = Math.min(fadeIn(f, l.from, 8), 1 - fadeIn(f, l.from + l.dur + 6, 8));
  return (
    <div style={{ position: "absolute", left: "50%", bottom: 26, transform: "translateX(-50%)", width: "max-content", maxWidth: 1700, background: "rgba(14,10,30,0.85)", color: "#fff", fontFamily: '"Segoe UI", Arial, sans-serif', fontWeight: 700, fontSize: 34, lineHeight: 1.25, padding: "10px 30px", borderRadius: 8, border: "3px solid rgba(255,255,255,0.25)", textAlign: "center", opacity: o }}>
      {l.text}
    </div>
  );
};

export const JuegoVideo: React.FC = () => {
  const f = useCurrentFrame();
  let scene = ORDER[0];
  for (const s of ORDER) if (f >= START[s]) scene = s;
  const Scene = SCENES[scene];
  const t = scene === "hook" ? 1 : fadeIn(f, START[scene], 10);
  return (
    <AbsoluteFill style={{ background: "#07061A" }}>
      <AbsoluteFill style={{ opacity: t }}>
        <Scene f={f} />
      </AbsoluteFill>
      <Captions f={f} />
      {HAS_AUDIO
        ? LINES.map((l) => (
            <Sequence key={l.id} from={l.from} durationInFrames={l.dur + 12} layout="none">
              <Audio src={staticFile(`audio/v06/${l.id}.wav`)} />
            </Sequence>
          ))
        : null}
      {MUSIC.map(([a, b], i) => (
        <Sequence key={"m" + i} from={a} durationInFrames={Math.max(1, b - a)} layout="none">
          <Audio src={staticFile("audio/v06/sfx/music.wav")} loop volume={(fr) => 0.1 * Math.min(1, fr / 20, (b - a - fr) / 12)} />
        </Sequence>
      ))}
      {SFX.map(([fr, file, vol], i) => (
        <Sequence key={i} from={Math.max(0, fr)} durationInFrames={120} layout="none">
          <Audio src={staticFile(`audio/v06/${file}`)} volume={vol ?? 0.35} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const JuegoComposition = () => (
  <Composition id="Juego" component={JuegoVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
);
