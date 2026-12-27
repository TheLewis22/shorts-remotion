// Short 22 (vertical, ≥ 60 s), Cartoon Modern + Fórmula 2.1: ¿Qué hacer si una corriente te arrastra mar adentro?
// Amenaza en el primer segundo, tres errores (nadar contra ella, pánico, no mirar antes) y el truco final:
// nadar en paralelo a la orilla y volver en diagonal.
// Datos: NOAA / US Lifesaving Association: corrientes de resaca de hasta ~2,4 m/s (más que un nadador olímpico),
// no hunden, suelen ser estrechas; flotar y pedir ayuda; señales: franja sin olas, agua más oscura, espuma hacia fuera.
// Mejora: vista cenital de la playa con flechas de flujo animadas (campo de corriente) y la ruta de escape trazada.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame } from "../s11/Sueno";
import { CM, Defs, MAMA, Person, st, Star } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { ArrowLeftRight, Eye, Hand, MessageCircle, ThumbsDown, ThumbsUp, TriangleAlert, Waves, X } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, TEAL, CORAL, INK } = CM;
const SEA = "#3A9BB5", SEA2 = "#1E6E88", DARK = "#164F66", SAND = "#E8CF9A", OK = "#7DBA6A", RED = "#D9534F", SKY = "#CFE8EC";
const tB = (b: number) => (st(b) / 4) % 2;
const LUCIA = { ...MAMA, shirt: "#8E5BB5", sleeve: "#6E4290", skirt: false };
const SHORE = 1500; // y de la orilla en la vista cenital
const RIP = [440, 640]; // x de la franja de la corriente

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
/** Playa vista desde arriba: arena abajo, olas rompiendo salvo en la franja de la corriente. */
const Top: React.FC<{ f: number; children?: React.ReactNode; arrows?: number; marks?: number; red?: number }> = ({ f, children, arrows = 1, marks = 0, red = 0 }) => (
  <V bg={SEA}>
    <rect x={RIP[0]} y={0} width={RIP[1] - RIP[0]} height={SHORE} fill={DARK} opacity={0.55} />
    {Array.from({ length: 6 }).map((_, i) => {
      const y = SHORE - 80 - i * 120 + ((f * 1.2) % 120);
      return <g key={i}>{[[0, RIP[0]], [RIP[1], 1080]].map(([a, b], j) => <path key={j} d={`M${a} ${y} ${Array.from({ length: 8 }).map((_, k) => `Q ${a + (b - a) * (k + 0.5) / 8} ${y - 18} ${a + (b - a) * (k + 1) / 8} ${y}`).join(" ")}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.75} strokeLinecap="round" />)}</g>;
    })}
    {arrows > 0 ? Array.from({ length: 6 }).map((_, i) => { const y = SHORE - ((f * 6 + i * 240) % 1400); return <path key={i} d={`M540 ${y} l 0 -120 m -36 36 l 36 -36 l 36 36`} stroke={MUST} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={arrows} />; }) : null}
    {arrows > 0 ? [[220, 1], [860, -1]].map(([x, d], i) => <path key={i} d={`M${x} ${SHORE - 200} q ${d * 120} 40 ${d * 200} 0`} stroke={MUST} strokeWidth={10} fill="none" opacity={arrows * 0.6} strokeDasharray="20 16" />) : null}
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={RIP[0] + 30 + rnd(i) * 140} cy={SHORE - ((f * 4 + rnd(i + 5) * 1400) % 1400)} r={10 + rnd(i + 2) * 10} fill="#fff" opacity={0.7 * marks} />)}
    <path d={`M0 ${SHORE} Q 270 ${SHORE - 20} 540 ${SHORE} T 1080 ${SHORE} L1080 1920 L0 1920 Z`} fill={SAND} stroke={INK} strokeWidth={8} />
    <g transform={`translate(160,${SHORE + 220})`}><path d="M0 0 L0 -160" stroke={INK} strokeWidth={10} /><path d="M-120 -150 Q 0 -250 120 -150 Z" fill={CORAL} stroke={INK} strokeWidth={6} /></g>
    <g transform={`translate(900,${SHORE + 160})`}><rect x={-60} y={-160} width={120} height={160} fill={CREAM} stroke={INK} strokeWidth={7} /><path d="M-80 -160 L0 -230 L80 -160 Z" fill={RED} stroke={INK} strokeWidth={7} /><rect x={-14} y={-300} width={28} height={70} fill={RED} /></g>
    {children}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);
/** Cabeza y brazos de Lucía vistos desde arriba. */
const Swimmer: React.FC<{ f: number; x: number; y: number; rot?: number; s?: number; stroke?: number; arm?: boolean; float?: boolean }> = ({ f, x, y, rot = 0, s = 1, stroke = 1, arm, float }) => {
  const a = Math.sin(f / 4) * 50 * stroke;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <circle r={110} fill="none" stroke="#fff" strokeWidth={6} opacity={0.6} />
      {float ? <ellipse cy={60} rx={70} ry={120} fill={LUCIA.shirt} stroke={INK} strokeWidth={6} /> : null}
      {[-1, 1].map((k) => <g key={k} transform={`rotate(${k * (float ? 70 : 30) + (k === 1 ? a : -a)})`}><rect x={k * 30 - 14} y={-110} width={28} height={100} rx={14} fill={CM.SKIN} stroke={INK} strokeWidth={5} /></g>)}
      {arm ? <g><rect x={50} y={-170} width={30} height={130} rx={15} fill={CM.SKIN} stroke={INK} strokeWidth={5} transform={`rotate(${Math.sin(f / 5) * 15} 65 -40)`} /></g> : null}
      <circle r={48} fill={INK} />
      <path d="M-20 -30 q 20 -16 40 0" stroke={CM.SKIN} strokeWidth={7} fill="none" />
    </g>
  );
};
const Pill: React.FC<{ f: number; t0: number; y: number; text: string; c?: string; icon?: React.ReactNode }> = ({ f, t0, y, text, c = OK, icon }) => (
  f < t0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${pop(f, t0)})` }}><div style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 34px", borderRadius: 26, background: c, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 60, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>{icon}{text}</div></div>
);
/** Vista lateral (cerca): Lucía en el agua con la orilla al fondo que se aleja. */
const Side: React.FC<{ f: number; far: number; e?: any; pose?: any; red?: number; shake?: number }> = ({ f, far, e = "shock", pose = "armsUp", red = 0, shake = 0 }) => (
  <V bg={SKY}>
    <g transform={`translate(540,820) scale(${1 - far * 0.6}) translate(-540,-820)`}>
      <path d="M-200 800 Q 270 770 540 800 T 1280 800 L1280 860 L-200 860 Z" fill={SAND} stroke={INK} strokeWidth={6} />
      {[200, 700].map((x, i) => <g key={i} transform={`translate(${x},790)`}><path d="M0 0 L0 -120" stroke={INK} strokeWidth={8} /><path d="M-90 -110 Q 0 -190 90 -110 Z" fill={i ? TEAL : CORAL} stroke={INK} strokeWidth={5} /></g>)}
    </g>
    <rect y={840} width={1080} height={1080} fill={SEA} />
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${((rnd(i) * 1080 + f * 1.5) % 1240) - 160} ${900 + i * 120} q 40 -22 80 0 q 40 22 80 0`} stroke="#fff" strokeWidth={7} fill="none" opacity={0.5} />)}
    <defs><clipPath id="sw"><rect width={1080} height={1186} /></clipPath></defs>
    <g clipPath="url(#sw)"><Person x={540} g={1500} s={0.62} f={f} l={LUCIA} e={e} pose={pose} seed={3} shake={shake} /></g>
    <ellipse cx={540} cy={1186} rx={170} ry={24} fill="none" stroke="#fff" strokeWidth={6} />
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);

// ======================= planos =======================
const shDrag = (f: number) => (
  <Frame s={gz(f, 0, 200, 1.2, 1.4)} ox={540} oy={1000} rot={Math.sin(f * 1.2) * 0.6}>
    <Side f={f} far={gz(f, 0, L("h2").from, 0.1, 0.7)} red={f > at("h1", 0.4) ? 1 : 0} shake={6} />
  </Frame>
);
const shDragOver = (f: number) => (
  <AbsoluteFill>
    {shDrag(f)}
    <Banner f={f} start={at("h1", 0.45)} text="¡TE ARRASTRA!" y={330} size={120} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
const shBathe = (f: number) => {
  const go = at("h2", 0.3);
  return (
    <AbsoluteFill>
      <Top f={f} arrows={gz(f, go, go + 30, 0, 1)}>
        <Swimmer f={f} x={540} y={gz(f, go, at("h2", 0.8), SHORE - 160, 700)} s={0.8} stroke={0.4} />
      </Top>
      <CommentChip f={f} start={at("h2", 0.42)} text="Casi todos hacen lo mismo…" y={300} font={DISPLAY} icon={<TriangleAlert size={56} color={RED} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
const shTease = (f: number) => {
  const s0 = at("h2", 0.75);
  return (
    <V bg={DARK}>
      <Star x={540} y={960} r={480} n={16} c={SEA2} w={14} f={f} />
      <text paintOrder="stroke" x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontSize={260} fill={CREAM} stroke={INK} strokeWidth={10} transform={`scale(${pop(f, s0 + 10)})`} style={{ transformOrigin: "540px 680px" }}>?</text>
      <g opacity={ease(f, s0 + 22, s0 + 32, 0, 1)}><text paintOrder="stroke" x={540} y={440} textAnchor="middle" fontFamily={BLOCK} fontSize={56} fill={CREAM} stroke={INK} strokeWidth={5}>LO QUE LE SALVA… AL FINAL</text></g>
      <g transform={`translate(540,1350) scale(${pop(f, s0 + 14)})`}>{[0, 1, 2].map((i) => <path key={i} d={`M0 ${120 - i * 90} l 0 -80 m -30 30 l 30 -30 l 30 30`} stroke={MUST} strokeWidth={16} fill="none" strokeLinecap="round" />)}</g>
    </V>
  );
};
// -- qué es: el río de agua + error nº 1
const shAgainst = (f: number) => {
  const s0 = L("a1").from, er = at("a1", 0.55);
  return (
    <AbsoluteFill>
      <Top f={f} red={f > er ? 1 : 0}>
        <Swimmer f={f} x={540} y={f > er ? 760 + Math.sin(f / 6) * 20 : 760} rot={180} s={0.8} stroke={f > er ? 2 : 0.5} />
      </Top>
      <Pill f={f} t0={s0 + 10} y={300} text="CORRIENTE DE RESACA" c={TEAL} icon={<Waves size={60} color={CREAM} strokeWidth={3} />} />
      <Banner f={f} start={er} text={"ERROR Nº 1:\nNADAR CONTRA ELLA"} y={440} size={86} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
    </AbsoluteFill>
  );
};
// -- más rápida que un olímpico: barra de velocidades
const shSpeed = (f: number) => {
  const s0 = L("a2").from;
  const bar = (y: number, w: number, c: string, label: string, t0: number) => {
    const k = gz(f, t0, t0 + 40, 0, 1, "power2.out");
    return <div style={{ position: "absolute", left: 90, top: y }}><div style={{ fontFamily: DISPLAY, fontSize: 54, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>{label}</div><div style={{ marginTop: 10, width: w * k, height: 90, background: c, border: `8px solid ${INK}`, borderRadius: 20 }} /></div>;
  };
  return (
    <AbsoluteFill>
      <Side f={f} far={0.8} e="sad" pose="armsUp" />
      <AbsoluteFill style={{ background: "#1C181677" }} />
      {bar(420, 820, MUST, "CORRIENTE", s0 + 10)}
      {bar(640, 600, TEAL, "CAMPEÓN DE NATACIÓN", s0 + 30)}
      {bar(860, 260, CORAL, "LUCÍA", s0 + 50)}
      <Pill f={f} t0={at("a2", 0.6)} y={1150} text="NO AVANZA · SE AGOTA" c={RED} />
    </AbsoluteFill>
  );
};
// -- error nº 2: pánico; la corriente no hunde
const shPanic = (f: number) => {
  const s0 = L("b1").from, calm = at("b1", 0.5);
  return (
    <AbsoluteFill>
      <Side f={f} far={0.85} e={f > calm ? "neutral" : "shock"} pose="armsUp" shake={f > calm ? 0 : 9} red={f > calm ? 0 : 1} />
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 2:\nEL PÁNICO"} y={330} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={110} />} />
      <Pill f={f} t0={calm} y={1150} text="NO TE HUNDE" c={OK} />
    </AbsoluteFill>
  );
};
// -- flota boca arriba y pide ayuda
const shFloat = (f: number) => {
  return (
    <AbsoluteFill>
      <Top f={f}><Swimmer f={f} x={540} y={560 + Math.sin(f / 20) * 10} s={1} stroke={0.1} float arm={f > at("b2", 0.6)} /></Top>
      <Pill f={f} t0={at("b2", 0.25)} y={300} text="FLOTA" c={TEAL} />
      <Pill f={f} t0={at("b2", 0.6)} y={440} text="BRAZO ARRIBA" c={OK} icon={<Hand size={60} color={CREAM} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};
// -- error nº 3: no mirar; las señales
const shSigns = (f: number) => {
  const s0 = L("c1").from;
  const tag = (t: string, y: number, t0: number) => f > t0 ? <div key={t} style={{ position: "absolute", right: 40, top: y, whiteSpace: "nowrap", transformOrigin: "right center", transform: `scale(${pop(f, t0)})`, padding: "8px 22px", borderRadius: 20, background: MUST, border: `7px solid ${INK}`, fontFamily: DISPLAY, fontSize: 46, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>{t}</div> : null;
  return (
    <AbsoluteFill>
      <Top f={f} arrows={0} marks={gz(f, at("c1", 0.7), at("c1", 0.8), 0, 1)}>
        <rect x={RIP[0] - 10} y={200} width={RIP[1] - RIP[0] + 20} height={SHORE - 200} fill="none" stroke={MUST} strokeWidth={10} strokeDasharray="30 20" opacity={gz(f, at("c1", 0.35), at("c1", 0.45), 0, 1)} />
      </Top>
      <Banner f={f} start={s0 + 6} text={"ERROR Nº 3:\nNO MIRAR ANTES"} y={330} size={86} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={Eye} bg={CREAM} size={110} />} />
      {tag("SIN OLAS", 600, at("c1", 0.4))}
      {tag("AGUA OSCURA", 740, at("c1", 0.55))}
      {tag("ESPUMA QUE SE VA", 880, at("c1", 0.72))}
    </AbsoluteFill>
  );
};
// -- respuesta: en paralelo a la orilla y vuelta en diagonal
const shAnswer = (f: number) => {
  const s0 = L("z1").from, out = at("z1", 0.5), back = at("z1", 0.72);
  const x = f < out ? gz(f, s0 + 20, out, 540, 820) : gz(f, back, at("z1", 1), 820, 950);
  const y = f < back ? 700 : gz(f, back, at("z1", 1), 700, SHORE - 60);
  return (
    <AbsoluteFill>
      <Top f={f}>
        <path d={`M540 700 L820 700 L950 ${SHORE - 60}`} stroke={OK} strokeWidth={14} fill="none" strokeDasharray="24 18" opacity={gz(f, s0 + 10, s0 + 30, 0, 1)} />
        <Swimmer f={f} x={x} y={y} rot={f < back ? 90 : 160} s={0.8} stroke={1.2} />
      </Top>
      <Banner f={f} start={s0 + 6} text="TRUCO FINAL" y={330} size={110} color={MUST} rot={-4} font={DISPLAY} icon={<Badge icon={ArrowLeftRight} bg={TEAL} size={110} />} />
      <Pill f={f} t0={at("z1", 0.15)} y={540} text="EN PARALELO A LA ORILLA" c={TEAL} />
      <Pill f={f} t0={back} y={1000} text="VUELVE EN DIAGONAL" c={OK} />
    </AbsoluteFill>
  );
};
const shAsk = (f: number) => {
  const z = L("z2").from;
  return (
    <AbsoluteFill>
      <Side f={f} far={0.2} e="sly" pose="wave" />
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["DIRECTA", CORAL, 70, ThumbsDown], ["DE LADO", OK, 560, ThumbsUp]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 450, height: 240, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 20px", textAlign: "center", fontFamily: DISPLAY, fontSize: 64, lineHeight: 1.05, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={64} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={z + 20} text="¿Tú cómo habrías nadado?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shDragOver], [L("h2").from, shBathe], [at("h2", 0.75), shTease]]} />;
const Contra: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shAgainst], [L("a2").from, shSpeed]]} />;
const Panico: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shPanic], [L("b2").from, shFloat]]} />;
const Ver: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shSigns]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shAnswer], [L("z2").from, shAsk]]} />;
const SCENES: Record<string, React.FC<S>> = { hook: Hook, contra: Contra, panico: Panico, ver: Ver, final: Final };
const ORDER = ["hook", "contra", "panico", "ver", "final"];

export const ResacaShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s22" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#1E6E88" font={DISPLAY}
      title={<>¿Qué hacer si el <span style={{ color: MUST }}>mar te arrastra</span>?</>}
    />
  );
};
export const ResacaComposition = () => <Composition id="ShortResaca" component={ResacaShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Frame s={1.3} ox={540} oy={1000}><Side f={40} far={0.7} red={0.5} /></Frame>
      <AbsoluteFill style={{ background: "linear-gradient(#1C1816cc, #1C181600 38%)" }} />
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 140, lineHeight: 0.95, color: CREAM, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-4deg)" }}>EL MAR<br />TE ARRASTRA…</div>
      <div style={{ position: "absolute", bottom: 120, left: 100, right: 100, padding: "26px 0", borderRadius: 30, background: MUST, border: `10px solid ${INK}`, textAlign: "center", fontFamily: DISPLAY, fontSize: 90, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", transform: "rotate(2deg)" }}>¿NADAS A LA ORILLA?</div>
    </AbsoluteFill>
  );
};
export const PortadaResacaComposition = () => <Composition id="PortadaResaca" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
