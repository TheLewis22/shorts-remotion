// Short 23 (vertical, ≥ 60 s), Cartoon Modern + Fórmula 2.1: ¿Qué hacer si te ataca un enjambre de abejas?
// Amenaza en el primer segundo, tres errores (quedarse quieto, manotear, tirarse al agua) y el truco final:
// quitar los aguijones rascando cuanto antes; médico si son muchas picaduras o cuesta respirar.
// Datos: University of Arizona / USDA (abejas africanizadas): correr en línea recta, cubrir cara y cabeza, refugiarse en
// coche o edificio; la feromona de alarma (olor a plátano) atrae a más; esperan sobre el agua. Aguijón: retirar rápido.
// Mejora: enjambre de partículas que persigue a Tomás (cada abeja orbita con su propia fase alrededor del centro que persigue a Tomás).
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame, Txt } from "../s11/Sueno";
import { CM, Defs, Person, st, Star, TOMAS } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { Car, CreditCard, MessageCircle, Shirt, Siren, ThumbsDown, ThumbsUp, TriangleAlert, Waves, X } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, TEAL, CORAL, INK } = CM;
const SKY = "#DCEBD8", GRASS = "#8DB86B", GRASS2 = "#6E9A52", HIVE = "#E0A23A", OK = "#7DBA6A", RED = "#D9534F", POND = "#3A9BB5";
const G = 1500;
const tB = (b: number) => (st(b) / 4) % 2;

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
const Bee: React.FC<{ x: number; y: number; s?: number; f: number; i: number }> = ({ x, y, s = 1, f, i }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={-4} cy={-14} rx={12} ry={8} fill="#fff" opacity={0.8} transform={`rotate(${(f + i) % 2 ? -30 : 10})`} />
    <ellipse cx={0} cy={0} rx={18} ry={12} fill={MUST} stroke={INK} strokeWidth={3} />
    <path d="M-4 -11 L-4 11 M6 -10 L6 10" stroke={INK} strokeWidth={4} />
  </g>
);
/** Enjambre: n abejas alrededor de (cx,cy), radio r, cada una con fase propia. */
const Swarm: React.FC<{ f: number; cx: number; cy: number; n?: number; r?: number; s?: number }> = ({ f, cx, cy, n = 40, r = 180, s = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const a = f * (0.05 + rnd(i) * 0.08) + rnd(i + 7) * 6.28, rr = r * (0.3 + rnd(i + 3) * 0.7);
      return <Bee key={i} i={i} f={f} x={cx + Math.cos(a) * rr - Math.sin(f / 7 + i) * 10} y={cy + Math.sin(a * 1.3) * rr * 0.7} s={s * (0.7 + rnd(i + 11) * 0.5)} />;
    })}
  </g>
);
const Field: React.FC<{ f: number; children?: React.ReactNode; red?: number; pond?: boolean; car?: number }> = ({ f, children, red = 0, pond, car = 0 }) => (
  <V bg={SKY}>
    <circle cx={850} cy={330} r={80} fill={MUST} stroke={INK} strokeWidth={7} />
    <path d="M-20 1000 Q 300 940 600 990 T 1100 960 L1100 1920 L-20 1920 Z" fill={GRASS} stroke={INK} strokeWidth={7} />
    {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1080} ${1050 + rnd(i + 4) * 800} l -8 -26 m 8 26 l 8 -24`} stroke={GRASS2} strokeWidth={5} />)}
    {pond ? <ellipse cx={540} cy={1600} rx={420} ry={140} fill={POND} stroke={INK} strokeWidth={8} /> : null}
    {car > 0 ? <g transform={`translate(${1300 - car * 450},1420)`}><path d="M-220 0 L-180 -90 L120 -90 L200 0 L240 0 L240 80 L-240 80 L-240 0 Z" fill={TEAL} stroke={INK} strokeWidth={8} /><rect x={-160} y={-80} width={120} height={70} fill="#BFE3EE" stroke={INK} strokeWidth={5} /><rect x={-20} y={-80} width={120} height={70} fill="#BFE3EE" stroke={INK} strokeWidth={5} />{[-150, 150].map((wx) => <circle key={wx} cx={wx} cy={80} r={44} fill={INK} />)}</g> : null}
    {children}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
const Tomas: React.FC<{ f: number; x?: number; g?: number; s?: number; e?: any; pose?: any; walk?: number; shake?: number; flip?: boolean; cover?: boolean }> = ({ f, x = 540, g = G, s = 0.6, e = "shock", pose = "idle", walk = 0, shake = 0, flip, cover }) => (
  <g>
    <Person x={x} g={g} s={s} f={f} l={{ ...TOMAS, shirt: CORAL, sleeve: CM.CORAL2 }} e={e} pose={pose} walk={walk} seed={1} shake={shake} flip={flip} />
    {cover ? <path d={`M${x - 90 * s / 0.6} ${g - 560 * s / 0.6} Q ${x} ${g - 700 * s / 0.6} ${x + 90 * s / 0.6} ${g - 560 * s / 0.6} L${x + 80 * s / 0.6} ${g - 430 * s / 0.6} L${x - 80 * s / 0.6} ${g - 430 * s / 0.6} Z`} fill={CORAL} stroke={INK} strokeWidth={7} /> : null}
  </g>
);
const Pill: React.FC<{ f: number; t0: number; y: number; text: string; c?: string; icon?: React.ReactNode }> = ({ f, t0, y, text, c = OK, icon }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${pop(f, t0)})` }}><div style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 34px", borderRadius: 26, background: c, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 60, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>{icon}{text}</div></div>
);

// ======================= planos =======================
const shAttack = (f: number) => (
  <Frame s={gz(f, 0, 200, 1.2, 1.4)} ox={540} oy={1100} rot={Math.sin(f * 1.4) * 0.8}>
    <Field f={f} red={f > at("h1", 0.4) ? 1 : 0}>
      <Tomas f={f} e="shock" pose="armsUp" shake={6} />
      <Swarm f={f} cx={540 + Math.sin(f / 15) * 40} cy={gz(f, 0, 60, 500, 800)} n={60} r={300} s={1.4} />
    </Field>
  </Frame>
);
const shAttackOver = (f: number) => (
  <AbsoluteFill>
    {shAttack(f)}
    <Banner f={f} start={at("h1", 0.45)} text="¡ENJAMBRE!" y={330} size={130} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
const shHive = (f: number) => {
  const s0 = L("h2").from, kick = at("h2", 0.25);
  return (
    <AbsoluteFill>
      <Field f={f}>
        <g transform={`translate(700,${G - 40}) rotate(${f > kick ? gz(f, kick, kick + 10, 0, 25) : 0})`}><ellipse cx={0} cy={-80} rx={110} ry={90} fill={HIVE} stroke={INK} strokeWidth={8} />{[0, 1, 2].map((i) => <path key={i} d={`M-100 ${-130 + i * 40} Q 0 ${-150 + i * 40} 100 ${-130 + i * 40}`} stroke={INK} strokeWidth={5} fill="none" />)}<circle cx={0} cy={-60} r={20} fill={INK} /></g>
        <Tomas f={f} x={gz(f, s0, kick, 300, 560)} e={f > kick ? "shock" : "happy"} pose={f > kick ? "armsUp" : "idle"} walk={f < kick ? 1 : 0} />
        {f > kick ? <Swarm f={f} cx={700} cy={gz(f, kick, kick + 60, G - 120, 900)} n={Math.round(gz(f, kick, kick + 60, 5, 60))} r={gz(f, kick, kick + 60, 40, 280)} /> : null}
      </Field>
      <Txt x={760} y={1150} s={100} c={CREAM} f={f} at0={kick} rot={8}>¡BZZZ!</Txt>
    </AbsoluteFill>
  );
};
const shTease = (f: number) => {
  const s0 = at("h2", 0.7);
  return (
    <V bg="#3A3324">
      <Star x={540} y={960} r={480} n={16} c="#4E4430" w={14} f={f} />
      <Swarm f={f} cx={540} cy={1350} n={30} r={240} />
      <text paintOrder="stroke" x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontSize={260} fill={CREAM} stroke={INK} strokeWidth={10} transform={`scale(${pop(f, s0 + 10)})`} style={{ transformOrigin: "540px 680px" }}>?</text>
      <g opacity={ease(f, s0 + 22, s0 + 32, 0, 1)}><text paintOrder="stroke" x={540} y={440} textAnchor="middle" fontFamily={BLOCK} fontSize={56} fill={CREAM} stroke={INK} strokeWidth={5}>LO QUE LE SALVA… AL FINAL</text></g>
    </V>
  );
};
// -- error nº 1: quedarse quieto
const shStill = (f: number) => {
  const s0 = L("a1").from, run = at("a1", 0.6);
  return (
    <AbsoluteFill>
      <Field f={f} red={f < run ? 1 : 0}>
        <Tomas f={f} x={f > run ? gz(f, run, at("a1", 1), 540, 900) : 540} e={f > run ? "angry" : "shock"} pose={f > run ? "idle" : "idle"} walk={f > run ? 2 : 0} />
        <Swarm f={f} cx={f > run ? gz(f, run, at("a1", 1), 540, 760) : 540} cy={1000} n={50} r={f < run ? 200 : 280} />
      </Field>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 1:\nQUEDARSE QUIETO"} y={300} size={90} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
      <Pill f={f} t0={run} y={560} text="¡CORRE Y NO PARES!" c={OK} />
    </AbsoluteFill>
  );
};
// -- error nº 2: manotear → feromona de alarma
const shSwat = (f: number) => {
  const s0 = L("a2").from, al = at("a2", 0.45);
  const cloud = gz(f, al, al + 60, 0, 1);
  return (
    <AbsoluteFill>
      <Field f={f} red={1}>
        {cloud > 0 ? <circle cx={540} cy={900} r={420 * cloud} fill={MUST} opacity={0.25} /> : null}
        <Tomas f={f} e="angry" pose={tB(f) ? "armsUp" : "point"} shake={5} />
        <Swarm f={f} cx={540} cy={900} n={Math.round(30 + cloud * 60)} r={200 + cloud * 160} />
      </Field>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 2:\nMANOTEAR"} y={300} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
      <Pill f={f} t0={al} y={560} text="OLOR DE ALARMA = MÁS ABEJAS" c={RED} />
    </AbsoluteFill>
  );
};
// -- error nº 3: tirarse al agua
const shWater = (f: number) => {
  const s0 = L("b1").from, up = at("b1", 0.65);
  return (
    <AbsoluteFill>
      <Field f={f} pond red={f > up ? 1 : 0}>
        <defs><clipPath id="pd"><rect width={1080} height={1600} /></clipPath></defs>
        <g clipPath="url(#pd)"><Tomas f={f} x={540} g={f > up ? 1880 : 2200} s={0.55} e={f > up ? "shock" : "neutral"} pose="idle" /></g>
        <Swarm f={f} cx={540} cy={1420} n={50} r={260} />
      </Field>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 3:\nTIRARSE AL AGUA"} y={300} size={90} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={Waves} bg={CREAM} size={110} />} />
      <Pill f={f} t0={at("b1", 0.35)} y={600} text="TE ESPERAN ENCIMA" c={RED} />
    </AbsoluteFill>
  );
};
// -- corre en línea recta tapándose la cara
const shRun = (f: number) => {
  const s0 = L("c1").from;
  return (
    <AbsoluteFill>
      <Field f={f}>
        <Tomas f={f} x={gz(f, s0, at("c1", 1), 200, 760)} e="angry" pose="armsUp" walk={2.4} cover={f > at("c1", 0.4)} />
        <Swarm f={f} cx={gz(f, s0, at("c1", 1), 60, 520)} cy={1000} n={50} r={260} />
        <path d={`M200 ${G + 30} L900 ${G + 30}`} stroke={OK} strokeWidth={12} strokeDasharray="30 20" />
      </Field>
      <Pill f={f} t0={s0 + 10} y={330} text="EN LÍNEA RECTA" c={OK} />
      <Pill f={f} t0={at("c1", 0.4)} y={470} text="TÁPATE CARA Y CABEZA" c={TEAL} icon={<Shirt size={60} color={CREAM} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- hasta un coche o una casa
const shCar = (f: number) => {
  const s0 = L("c2").from, inn = at("c2", 0.45);
  return (
    <AbsoluteFill>
      <Field f={f} car={1}>
        {f < inn ? <Tomas f={f} x={gz(f, s0, inn, 300, 760)} e="angry" pose="armsUp" walk={2.4} cover /> : null}
        <Swarm f={f} cx={gz(f, s0, inn, 200, 700)} cy={f < inn ? 1000 : 1100} n={Math.round(f < inn ? 50 : gz(f, inn, inn + 60, 50, 6))} r={f < inn ? 260 : 400} />
      </Field>
      <Pill f={f} t0={s0 + 10} y={330} text="COCHE O CASA" c={OK} icon={<Car size={60} color={CREAM} strokeWidth={3} />} />
      <Pill f={f} t0={at("c2", 0.7)} y={470} text="MUCHAS MENOS" c={TEAL} />
    </AbsoluteFill>
  );
};
// -- respuesta: rascar los aguijones
const shStinger = (f: number) => {
  const s0 = L("z1").from, scrape = at("z1", 0.2), med = at("z1", 0.75);
  const k = gz(f, scrape, scrape + 90, 0, 1);
  return (
    <AbsoluteFill>
      <V bg="#F2C9A0">
        <rect y={1000} width={1080} height={920} fill={CM.SKIN} />
        {[[300, 1100], [520, 1180], [760, 1120]].map(([x, y], i) => {
          const gone = k > (i + 1) / 3.2;
          return gone ? <circle key={i} cx={x} cy={y} r={20} fill="#E88" opacity={0.6} /> : <g key={i}><circle cx={x} cy={y} r={34} fill="#E88" opacity={0.6} /><path d={`M${x} ${y} l 8 -90`} stroke={INK} strokeWidth={8} /><ellipse cx={x + 9} cy={y - 96} rx={16} ry={20} fill="#C9A06A" stroke={INK} strokeWidth={5} /></g>;
        })}
        {f > scrape && f < med ? <g transform={`translate(${200 + k * 700},1060) rotate(-18)`}><rect x={-150} y={-100} width={300} height={190} rx={20} fill={MUST} stroke={INK} strokeWidth={8} /><rect x={-110} y={-50} width={80} height={55} rx={8} fill={CORAL} stroke={INK} strokeWidth={5} /></g> : null}
      </V>
      <Banner f={f} start={s0 + 6} text="TRUCO FINAL" y={300} size={110} color={MUST} rot={-4} font={DISPLAY} icon={<Badge icon={CreditCard} bg={TEAL} size={110} />} />
      <Pill f={f} t0={scrape} y={560} text="RASCA LOS AGUIJONES" c={TEAL} />
      <Pill f={f} t0={at("z1", 0.45)} y={700} text="CADA SEGUNDO CUENTA" c={CORAL} />
      <Pill f={f} t0={med} y={1180} text="¡AL MÉDICO!" c={RED} icon={<Siren size={56} color={CREAM} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
const shAsk = (f: number) => {
  const z = L("z2").from;
  return (
    <AbsoluteFill>
      <Field f={f} pond><Tomas f={f} x={300} e="sly" pose="shrug" /></Field>
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["AL AGUA", CORAL, 70, ThumbsDown], ["A CORRER", OK, 560, ThumbsUp]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 450, height: 240, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 20px", textAlign: "center", fontFamily: DISPLAY, fontSize: 64, lineHeight: 1.05, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={64} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={z + 20} text="¿Tú qué habrías hecho?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shAttackOver], [L("h2").from, shHive], [at("h2", 0.7), shTease]]} />;
const Quieto: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shStill]]} />;
const Manotear: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shSwat]]} />;
const Agua: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shWater]]} />;
const Correr: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shRun], [L("c2").from, shCar]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shStinger], [L("z2").from, shAsk]]} />;
const SCENES: Record<string, React.FC<S>> = { hook: Hook, quieto: Quieto, manotear: Manotear, agua: Agua, correr: Correr, final: Final };
const ORDER = ["hook", "quieto", "manotear", "agua", "correr", "final"];

export const AbejasShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s23" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#8A6A1E" font={DISPLAY}
      title={<>¿Qué hacer si te ataca un <span style={{ color: MUST }}>enjambre</span>?</>}
    />
  );
};
export const AbejasComposition = () => <Composition id="ShortAbejas" component={AbejasShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Frame s={1.3} ox={540} oy={1100}><Field f={40} red={0.5}><Tomas f={40} e="shock" pose="armsUp" /><Swarm f={40} cx={540} cy={800} n={70} r={320} s={1.4} /></Field></Frame>
      <AbsoluteFill style={{ background: "linear-gradient(#1C1816cc, #1C181600 38%)" }} />
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 140, lineHeight: 0.95, color: MUST, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-4deg)" }}>CIENTOS<br />DE ABEJAS…</div>
      <div style={{ position: "absolute", bottom: 120, left: 100, right: 100, padding: "26px 0", borderRadius: 30, background: CORAL, border: `10px solid ${INK}`, textAlign: "center", fontFamily: DISPLAY, fontSize: 96, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", transform: "rotate(2deg)" }}>¿AL AGUA?</div>
    </AbsoluteFill>
  );
};
export const PortadaAbejasComposition = () => <Composition id="PortadaAbejas" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
