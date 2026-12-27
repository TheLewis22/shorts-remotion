// Short 21 (vertical, ≥ 60 s), Cartoon Modern + Fórmula 2.1: ¿Qué hacer si te pilla una avalancha?
// Amenaza en el primer segundo, tres errores (huir montaña abajo, dejarse llevar, gritar sin parar) y el truco final:
// bolsa de aire delante de la cara y un brazo hacia arriba antes de que la nieve frene y se endurezca.
// Datos: avalanchas de placa 30–130 km/h; consejos de supervivencia de Avalanche Canada / National Avalanche Center:
// salir hacia un lado, «nadar» para quedarse arriba, crear espacio de aire ante la cara al frenar, empujar una mano arriba.
// Mejora: ladera en perspectiva con la placa de nieve que se rompe por la grieta y una ola de nieve con capas de partículas.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame, Txt } from "../s11/Sueno";
import { CM, Defs, Person, st, Star, TOMAS } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { ArrowRight, Gauge, Hand, MessageCircle, Snowflake, ThumbsDown, ThumbsUp, TriangleAlert, Wind, X } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, TEAL, CORAL, INK } = CM;
const SKY = "#CFE3EE", SNOW = "#F4F8FA", SNOW2 = "#D5E2EA", ROCK = "#5E6670", PINE = "#2F6B55", OK = "#7DBA6A", RED = "#D9534F", JACKET = "#E07A3F";
const tB = (b: number) => (st(b) / 4) % 2;
const SKIER = { ...TOMAS, shirt: JACKET, sleeve: "#B85A28" };

const V: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = CREAM }) => (
  <AbsoluteFill>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      <rect width={1080} height={1920} fill={bg} />
      {children}
      <rect width={1080} height={1920} filter="url(#cmGrain)" />
    </svg>
  </AbsoluteFill>
);
const Pine: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-8} y={-10} width={16} height={40} fill="#6B4A2A" />
    {[0, 1, 2].map((i) => <path key={i} d={`M0 ${-150 + i * 45} L${-50 - i * 12} ${-60 + i * 45} L${50 + i * 12} ${-60 + i * 45} Z`} fill={PINE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
    <path d="M0 -150 L-22 -112 L22 -112 Z" fill={SNOW} />
  </g>
);
/** Ladera diagonal: de arriba a la izquierda a abajo a la derecha. slope(x) = y de la superficie. */
const slope = (x: number) => 520 + x * 0.9;
/**
 * Montaña con la placa de nieve. k 0..1 = cuánto ha bajado la ola (frente de la avalancha en x = -200 + k*1500).
 * crack 0..1 = grieta en lo alto.
 */
const Mountain: React.FC<{ f: number; k?: number; crack?: number; children?: React.ReactNode; red?: number }> = ({ f, k = 0, crack = 0, children, red = 0 }) => {
  const front = -200 + k * 1500;
  return (
    <V bg={SKY}>
      <path d="M-100 700 L200 260 L420 520 L620 180 L900 600 L1180 380 L1180 1920 L-100 1920 Z" fill={SNOW2} stroke={INK} strokeWidth={6} />
      <path d="M200 260 L250 330 L170 330 Z M620 180 L680 270 L570 270 Z" fill={SNOW} />
      <path d={`M-20 ${slope(-20)} L1100 ${slope(1100)} L1100 1920 L-20 1920 Z`} fill={SNOW} stroke={INK} strokeWidth={8} />
      {[[160, 0.8], [880, 1], [980, 0.9]].map(([x, s], i) => <Pine key={i} x={x} y={slope(x) + 40} s={s} />)}
      {crack > 0 ? <path d={`M-20 ${slope(-20) + 10} ${Array.from({ length: 8 }).map((_, i) => `L${-20 + i * 40 * crack} ${slope(-20 + i * 40) + (i % 2 ? 30 : 10)}`).join(" ")}`} stroke={INK} strokeWidth={8} fill="none" /> : null}
      {k > 0 ? (
        <g>
          <path d={`M-40 ${slope(-40) - 20} L${front} ${slope(front) - 60} Q ${front + 120} ${slope(front) - 260} ${front + 160} ${slope(front) + 40} L${front + 200} 1920 L-40 1920 Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          {Array.from({ length: 30 }).map((_, i) => {
            const x = front - rnd(i) * 900 + Math.sin(f / 6 + i) * 20;
            return <circle key={i} cx={x} cy={slope(x) - 60 - rnd(i + 9) * 280 + Math.sin(f / 4 + i) * 16} r={30 + rnd(i + 2) * 60} fill="#fff" stroke={SNOW2} strokeWidth={4} opacity={0.9} />;
          })}
        </g>
      ) : null}
      {children}
      {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
    </V>
  );
};
/** Esquiador sobre la ladera. */
const Skier: React.FC<{ f: number; x: number; s?: number; e?: any; pose?: any; flip?: boolean; dy?: number }> = ({ f, x, s = 0.45, e = "happy", pose = "idle", flip, dy = 0 }) => (
  <g transform={`translate(${x},${slope(x) + dy})`}>
    <g transform="rotate(42)"><rect x={-140 * s / 0.45} y={-6} width={280 * s / 0.45} height={12} rx={6} fill={CORAL} stroke={INK} strokeWidth={4} /></g>
    <Person x={0} g={0} s={s} f={f} l={SKIER} e={e} pose={pose} seed={1} flip={flip} />
  </g>
);
/** Corte de la nieve: Tomás enterrado. pocket = bolsa de aire; arm = brazo arriba; hard 0..1 = endurece. */
const Buried: React.FC<{ f: number; pocket?: number; arm?: number; hard?: number; y?: number; children?: React.ReactNode; red?: number; flow?: number }> = ({ f, pocket = 0, arm = 0, hard = 0, y = 1100, children, red = 0, flow = 0 }) => (
  <V bg={SKY}>
    <rect y={420} width={1080} height={1500} fill={hard > 0.5 ? "#C9D6DE" : SNOW} />
    <path d="M0 420 Q 270 380 540 420 T 1080 410" stroke={INK} strokeWidth={8} fill="none" />
    {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={((rnd(i) * 1080) + f * flow * (2 + rnd(i + 3) * 4)) % 1080} cy={460 + rnd(i + 20) * 1400} r={8 + rnd(i + 5) * 14} fill="#fff" stroke={SNOW2} strokeWidth={3} />)}
    {hard > 0 ? Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1080} ${500 + rnd(i + 40) * 1300} l 60 20 l 40 -30`} stroke={ROCK} strokeWidth={5} fill="none" opacity={hard} />) : null}
    {pocket > 0 ? <ellipse cx={500} cy={y - 230} rx={140 * pocket} ry={110 * pocket} fill="#20303A" stroke={INK} strokeWidth={6} opacity={0.85} /> : null}
    <g transform={`translate(540,${y}) rotate(-15)`}>
      <Person x={0} g={0} s={0.55} f={f} l={SKIER} e={pocket > 0 ? "angry" : "shock"} pose={arm > 0 ? "point" : "armsUp"} seed={1} />
    </g>
    {arm > 0 ? <g><path d={`M600 ${y - 380} L${640} ${y - 380 - arm * (y - 380 - 400)}`} stroke={SKIER.shirt} strokeWidth={34} strokeLinecap="round" /><circle cx={640} cy={y - 380 - arm * (y - 380 - 400)} r={26} fill={CM.SKIN} stroke={INK} strokeWidth={5} /></g> : null}
    {children}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
const Pill: React.FC<{ f: number; t0: number; y: number; text: string; c?: string; icon?: React.ReactNode }> = ({ f, t0, y, text, c = OK, icon }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${pop(f, t0)})` }}><div style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 34px", borderRadius: 26, background: c, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 60, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>{icon}{text}</div></div>
);
const Stamp: React.FC<{ f: number; t0: number; text: string; y: number; c?: string; size?: number }> = ({ f, t0, text, y, c = RED, size = 140 }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `rotate(-8deg) scale(${gz(f, t0, t0 + 14, 3, 1, "back.out(1.6)")})`, opacity: gz(f, t0, t0 + 6, 0, 1) }}>
    <div style={{ padding: "10px 46px", border: `18px solid ${c}`, borderRadius: 30, fontFamily: DISPLAY, fontSize: size, color: c, background: "#ffffffaa" }}>{text}</div>
  </div>
);

// ======================= planos =======================
// -- fotograma 0: la ola de nieve ya baja hacia Tomás
const shWave = (f: number) => {
  const k = gz(f, 0, L("h2").from, 0.15, 0.6);
  return (
    <Frame s={gz(f, 0, 200, 1.15, 1.35)} ox={600} oy={1200} rot={Math.sin(f * 1.3) * 0.8}>
      <Mountain f={f} k={k} red={f > at("h1", 0.4) ? 1 : 0}><Skier f={f} x={760} e="shock" pose="armsUp" s={0.5} /></Mountain>
    </Frame>
  );
};
const shWaveOver = (f: number) => (
  <AbsoluteFill>
    {shWave(f)}
    <Banner f={f} start={at("h1", 0.45)} text="¡AVALANCHA!" y={300} size={120} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
// -- fuera de pista, crujido, la placa se rompe
const shCrack = (f: number) => {
  const s0 = L("h2").from, cr = at("h2", 0.3);
  return (
    <AbsoluteFill>
      <Frame s={gz(f, s0, s0 + 120, 1.0, 1.2)} ox={400} oy={900}>
        <Mountain f={f} crack={gz(f, cr, cr + 30, 0, 1)} k={gz(f, at("h2", 0.5), at("h2", 0.7), 0, 0.2)}><Skier f={f} x={gz(f, s0, cr, 260, 420)} e={f > cr ? "shock" : "happy"} pose={f > cr ? "armsUp" : "idle"} /></Mountain>
      </Frame>
      <Txt x={300} y={700} s={110} c={CREAM} f={f} at0={cr} rot={-8}>¡CRAC!</Txt>
    </AbsoluteFill>
  );
};
const shTease = (f: number) => {
  const s0 = at("h2", 0.72);
  return (
    <V bg="#2B3A48">
      <Star x={540} y={960} r={480} n={16} c="#3D5163" w={14} f={f} />
      <text paintOrder="stroke" x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontSize={260} fill={CREAM} stroke={INK} strokeWidth={10} transform={`scale(${pop(f, s0 + 10)})`} style={{ transformOrigin: "540px 680px" }}>?</text>
      <g opacity={ease(f, s0 + 22, s0 + 32, 0, 1)}><text paintOrder="stroke" x={540} y={440} textAnchor="middle" fontFamily={BLOCK} fontSize={56} fill={CREAM} stroke={INK} strokeWidth={5}>LO QUE LE SALVA… AL FINAL</text></g>
      <g transform={`translate(540,1350) scale(${pop(f, s0 + 14)})`}><circle r={200} fill={SNOW} stroke={INK} strokeWidth={10} /><circle r={80} fill="#20303A" /></g>
    </V>
  );
};
// -- error nº 1: huir montaña abajo (la ola es más rápida)
const shDown = (f: number) => {
  const s0 = L("a1").from;
  const k = gz(f, s0, at("a1", 1), 0.2, 0.75);
  return (
    <AbsoluteFill>
      <Mountain f={f} k={k} red={1}><Skier f={f} x={gz(f, s0, at("a1", 1), 400, 820)} e="shock" pose="armsUp" /></Mountain>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 1:\nHUIR HACIA ABAJO"} y={300} size={90} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
      <Pill f={f} t0={at("a1", 0.45)} y={700} text="+100 KM/H" c={RED} icon={<Gauge size={60} color={CREAM} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- de lado: sale del camino (vista frontal de la ladera con flecha)
const shSide = (f: number) => {
  const s0 = L("a2").from;
  const sx = gz(f, s0, at("a2", 1), 540, 940);
  return (
    <AbsoluteFill>
      <V bg={SKY}>
        <path d="M-100 1920 L540 300 L1180 1920 Z" fill={SNOW} stroke={INK} strokeWidth={8} />
        <rect x={330} y={300} width={420} height={gz(f, s0, at("a2", 1), 200, 1500)} fill="#fff" stroke={SNOW2} strokeWidth={10} />
        {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={330 + rnd(i) * 420} cy={300 + gz(f, s0, at("a2", 1), 200, 1500) - rnd(i + 3) * 120} r={30 + rnd(i + 6) * 40} fill="#fff" stroke={SNOW2} strokeWidth={4} />)}
        <g transform={`translate(${sx},1350)`}><Person x={0} g={0} s={0.5} f={f} l={SKIER} e="angry" pose="point" seed={1} walk={1} /></g>
        <Pine x={140} y={1700} /><Pine x={1000} y={1650} s={0.9} />
      </V>
      <Pill f={f} t0={at("a2", 0.3)} y={420} text="HACIA UN LADO" c={OK} icon={<ArrowRight size={60} color={CREAM} strokeWidth={4} />} />
    </AbsoluteFill>
  );
};
// -- error nº 2: dejarse llevar → nadar
const shSwim = (f: number) => {
  const s0 = L("b1").from, sw = at("b1", 0.5);
  return (
    <AbsoluteFill>
      <Buried f={f} flow={1} y={gz(f, s0, sw, 1500, 1000)} red={f < sw ? 1 : 0} />
      <Banner f={f} start={at("b1", 0.25)} text={"ERROR Nº 2:\nDEJARSE LLEVAR"} y={300} size={90} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
      <Pill f={f} t0={sw} y={700} text="¡NADA HACIA ARRIBA!" c={OK} icon={<Wind size={60} color={CREAM} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- error nº 3: gritar sin parar
const shShout = (f: number) => {
  const s0 = L("b2").from;
  const air = gz(f, s0, at("b2", 1), 1, 0.15);
  return (
    <AbsoluteFill>
      <Buried f={f} pocket={0.6} y={1300}>
        {Array.from({ length: 4 }).map((_, i) => <text key={i} x={480 + i * 40} y={1030 - ((f * 3 + i * 30) % 160)} fontFamily={DISPLAY} fontSize={60} fill={RED} stroke={INK} strokeWidth={3} paintOrder="stroke" opacity={0.8}>¡AH!</text>)}
        <g transform="translate(140,700)"><rect width={90} height={400} rx={20} fill={CREAM} stroke={INK} strokeWidth={8} /><rect x={8} y={8 + 384 * (1 - air)} width={74} height={384 * air} rx={14} fill={TEAL} /></g>
        <text x={185} y={1160} textAnchor="middle" fontFamily={DISPLAY} fontSize={46} fill={CREAM} stroke={INK} strokeWidth={3} paintOrder="stroke">AIRE</text>
      </Buried>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 3:\nGRITAR"} y={300} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
    </AbsoluteFill>
  );
};
// -- al frenar: mano a la cara y brazo arriba
const shHands = (f: number) => {
  const s0 = L("c1").from;
  return (
    <AbsoluteFill>
      <Buried f={f} flow={gz(f, s0, at("c1", 1), 1, 0.1)} pocket={gz(f, at("c1", 0.35), at("c1", 0.55), 0, 1)} arm={gz(f, at("c1", 0.65), at("c1", 0.95), 0, 1)} y={1250} />
      <Pill f={f} t0={at("c1", 0.35)} y={420} text="MANO ANTE LA CARA" c={TEAL} icon={<Hand size={60} color={CREAM} strokeWidth={3} />} />
      <Pill f={f} t0={at("c1", 0.7)} y={560} text="BRAZO ARRIBA" c={OK} icon={<Hand size={60} color={CREAM} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- respuesta: bolsa de aire + mano asomando, la nieve se endurece
const shAnswer = (f: number) => {
  const s0 = L("z1").from, hard = at("z1", 0.62), found = at("z1", 0.4);
  return (
    <AbsoluteFill>
      <Buried f={f} pocket={1} arm={1} hard={gz(f, hard, hard + 40, 0, 1)} y={1250}>
        {f > found ? <g transform={`translate(${gz(f, found, found + 60, 1200, 820)},420)`}><Person x={0} g={0} s={0.4} f={f} l={{ ...TOMAS, shirt: RED, sleeve: "#A33" }} e="shock" pose="point" seed={5} flip walk={f < found + 60 ? 1 : 0} /></g> : null}
      </Buried>
      <Banner f={f} start={s0 + 6} text="TRUCO FINAL" y={300} size={110} color={MUST} rot={-4} font={DISPLAY} icon={<Badge icon={Snowflake} bg={TEAL} size={110} />} />
      <Pill f={f} t0={at("z1", 0.15)} y={560} text="BOLSA DE AIRE" c={TEAL} />
      <Pill f={f} t0={found} y={700} text="LA MANO SE VE" c={OK} />
      <Stamp f={f} t0={hard} text="COMO CEMENTO" y={1180} size={100} c={INK} />
    </AbsoluteFill>
  );
};
const shAsk = (f: number) => {
  const z = L("z2").from;
  return (
    <AbsoluteFill>
      <Mountain f={f}><Skier f={f} x={500} e="sly" pose="wave" /></Mountain>
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["LO SABÍA", OK, 70, ThumbsUp], ["NI IDEA", CORAL, 560, ThumbsDown]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 450, height: 240, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 20px", textAlign: "center", fontFamily: DISPLAY, fontSize: 64, lineHeight: 1.05, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={64} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={z + 20} text="¿Lo de la bolsa de aire?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shWaveOver], [L("h2").from, shCrack], [at("h2", 0.72), shTease]]} />;
const Huir: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shDown], [L("a2").from, shSide]]} />;
const Nadar: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shSwim]]} />;
const Gritar: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shShout]]} />;
const Manos: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shHands]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shAnswer], [L("z2").from, shAsk]]} />;
const SCENES: Record<string, React.FC<S>> = { hook: Hook, huir: Huir, nadar: Nadar, gritar: Gritar, manos: Manos, final: Final };
const ORDER = ["hook", "huir", "nadar", "gritar", "manos", "final"];

export const AvalanchaShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s21" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#3D5163" font={DISPLAY}
      title={<>¿Qué hacer si te pilla una <span style={{ color: MUST }}>avalancha</span>?</>}
    />
  );
};
export const AvalanchaComposition = () => <Composition id="ShortAvalancha" component={AvalanchaShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Frame s={1.3} ox={600} oy={1200}>
        <Mountain f={40} k={0.5} red={0.5}><Skier f={40} x={760} e="shock" pose="armsUp" s={0.55} /></Mountain>
      </Frame>
      <AbsoluteFill style={{ background: "linear-gradient(#1C1816cc, #1C181600 38%)" }} />
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 150, lineHeight: 0.95, color: CREAM, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-4deg)" }}>¡AVALANCHA!</div>
      <div style={{ position: "absolute", bottom: 120, left: 100, right: 100, padding: "26px 0", borderRadius: 30, background: MUST, border: `10px solid ${INK}`, textAlign: "center", fontFamily: DISPLAY, fontSize: 96, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", transform: "rotate(2deg)" }}>¿HUYES?</div>
    </AbsoluteFill>
  );
};
export const PortadaAvalanchaComposition = () => <Composition id="PortadaAvalancha" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
