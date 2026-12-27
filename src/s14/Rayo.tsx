// Short 14 (vertical, versión corta ~40 s), Cartoon Modern + Fórmula 2.1: ¿Qué pasa si te cae un rayo?
// Tomás se esconde bajo el árbol más alto; datos reales (NWS / National Geographic) y el récord de Roy Sullivan (7 rayos).
// Mejora: plano 3D en el que la cámara baja entre nubes de tormenta y el rayo cae en directo; cortes cada 1-2 s al principio.
import React from "react";
import { AbsoluteFill, Composition, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame, Txt } from "../s11/Sueno";
import { CM, CMLook, Defs, Person, st, Star, TOMAS } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { Tormenta3D } from "./Tormenta3D";
import { Footprints, HeartPulse, Leaf, MessageCircle, PersonStanding, Sun, ThumbsDown, ThumbsUp, TriangleAlert, X, Zap } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, MUST2, TEAL, TEAL2, CORAL, INK, ORANGE } = CM;
const BOLT = "#FFF3A0", SKY = "#2F4652", SKY2 = "#233540", GRASS = "#5E8A4E", GRASS2 = "#4A7040", LEAF = "#3F7A55", LEAF2 = "#2F5F42", TRUNK = "#6B4A2E", OK = "#7DBA6A", BURN = "#D9534F";
export const SPIKY: CMLook = { ...TOMAS, style: "spiky" };
const RANGER: CMLook = { ...TOMAS, style: "bald", shirt: "#8A9A5B", sleeve: "#6E7C45", pants: "#5B5236", stripes: undefined, tie: undefined };
const tB = (b: number) => (st(b) / 4) % 2;

// ======================= piezas =======================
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

/** Rayo dibujado (zigzag) de (x0,y0) a (x1,y1). */
export const Bolt2D: React.FC<{ x0: number; y0: number; x1: number; y1: number; seed?: number; w?: number }> = ({ x0, y0, x1, y1, seed = 0, w = 16 }) => {
  const n = 7;
  const pts = Array.from({ length: n + 1 }).map((_, i) => {
    const t = i / n, j = i === 0 || i === n ? 0 : (rnd(i + seed * 13) - 0.5) * 120;
    return `${x0 + (x1 - x0) * t + j},${y0 + (y1 - y0) * t}`;
  }).join(" ");
  return (
    <g>
      <polyline points={pts} fill="none" stroke={BOLT} strokeWidth={w * 3} opacity={0.3} strokeLinejoin="miter" />
      <polyline points={pts} fill="none" stroke={INK} strokeWidth={w + 8} strokeLinejoin="miter" />
      <polyline points={pts} fill="none" stroke={BOLT} strokeWidth={w} strokeLinejoin="miter" />
    </g>
  );
};

const Rain: React.FC<{ f: number; n?: number; op?: number }> = ({ f, n = 70, op = 0.55 }) => (
  <>{Array.from({ length: n }).map((_, i) => {
    const x = rnd(i) * 1180 - 50, y = ((st(f, 2) * 38 + rnd(i + 9) * 2100) % 2100) - 120;
    return <path key={i} d={`M${x} ${y} l -18 70`} stroke="#CFE3EA" strokeWidth={5} opacity={op} strokeLinecap="round" />;
  })}</>
);

/** Parque con tormenta y el árbol alto. flashF = destellos lejanos cada 80 fotogramas (uno en el fotograma 0). */
const Park: React.FC<{ f: number; children?: React.ReactNode; calm?: boolean }> = ({ f, children, calm }) => {
  const fl = !calm && st(f) % 80 < 6, big = !calm && f < 16;
  return (
    <V bg={calm ? "#7FA8B0" : SKY}>
      <rect width={1080} height={700} fill={calm ? "#9DC0C4" : SKY2} />
      {big ? <><rect width={1080} height={1920} fill="#EAF2FF" opacity={0.6 - f / 40} /><Bolt2D x0={900} y0={0} x1={860} y1={1340} seed={3} w={24} /></> : null}
      {fl && !big ? <><rect width={1080} height={1920} fill="#EAF2FF" opacity={0.45} /><Bolt2D x0={180} y0={0} x1={120} y1={560} seed={Math.floor(st(f) / 80)} w={10} /></> : null}
      {/* nubes planas */}
      {[[150, 300, 1.2], [620, 220, 1.5], [960, 380, 1]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x + Math.sin(f / 70 + i) * 14},${y}) scale(${s})`}>
          <path d="M-160 40 Q-170 -30 -100 -30 Q-80 -90 -10 -80 Q40 -130 100 -70 Q170 -70 160 40 Z" fill={calm ? CREAM : "#56677A"} stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <path d="M0 1180 Q300 1080 600 1170 T1080 1140 L1080 1920 L0 1920 Z" fill={TEAL2} opacity={0.8} />
      <rect y={1330} width={1080} height={590} fill={GRASS} />
      {[...Array(9)].map((_, i) => <path key={i} d={`M${60 + i * 120} 1420 l 14 -34 l 14 34`} stroke={GRASS2} strokeWidth={6} fill="none" />)}
      {/* árbol alto */}
      <path d="M505 1400 L520 760 L560 760 L578 1400 Z" fill={TRUNK} stroke={INK} strokeWidth={6} />
      <path d="M540 980 L640 860 M540 1060 L450 950" stroke={TRUNK} strokeWidth={22} strokeLinecap="round" />
      <ellipse cx={540} cy={640} rx={300} ry={330} fill={LEAF} stroke={INK} strokeWidth={8} />
      <ellipse cx={600} cy={560} rx={150} ry={170} fill={LEAF2} opacity={0.6} />
      <path d="M540 330 L540 940" stroke={LEAF2} strokeWidth={8} />
      {[...Array(5)].map((_, i) => <path key={i} d={`M540 ${430 + i * 100} l ${i % 2 ? 120 : -120} -60`} stroke={LEAF2} strokeWidth={7} />)}
      {children}
      {!calm ? <Rain f={f} /> : null}
    </V>
  );
};

/** Sombrero de guardabosques sobre una Person (mismas x, g, s). */
const Hat: React.FC<{ x: number; g: number; s: number }> = ({ x, g, s }) => (
  <g transform={`translate(${x},${g}) scale(${s})`}>
    <ellipse cx={4} cy={-790} rx={150} ry={26} fill="#B08850" stroke={INK} strokeWidth={7} />
    <path d="M-66 -792 L-40 -890 L4 -868 L48 -890 L74 -792 Z" fill="#B08850" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-62 -812 L70 -812" stroke="#6B4A2E" strokeWidth={14} />
  </g>
);

/** Helecho de Lichtenberg que se dibuja (p 0..1). */
const FERN = (() => {
  const out: { x1: number; y1: number; x2: number; y2: number; d: number; w: number }[] = [];
  const grow = (x: number, y: number, a: number, len: number, d: number, k: number) => {
    if (len < 18 || d > 6) return;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    out.push({ x1: x, y1: y, x2, y2, d, w: Math.max(3, 16 - d * 2.4) });
    grow(x2, y2, a + (rnd(k) - 0.5) * 0.5, len * 0.78, d + 1, k * 3 + 1);
    grow(x2, y2, a + 0.75 + rnd(k + 5) * 0.3, len * 0.55, d + 1, k * 3 + 2);
    grow(x2, y2, a - 0.75 - rnd(k + 9) * 0.3, len * 0.55, d + 1, k * 3 + 3);
  };
  grow(300, 1360, -1.0, 210, 0, 1);
  return out;
})();
const Fern: React.FC<{ p: number }> = ({ p }) => (
  <>{FERN.filter((b) => b.d <= p * 7).map((b, i) => <path key={i} d={`M${b.x1} ${b.y1} L${b.x2} ${b.y2}`} stroke={BURN} strokeWidth={b.w} strokeLinecap="round" opacity={0.85} />)}</>
);

// ======================= planos =======================
// -- 0 s: Tomás bajo el árbol, con destello desde el primer fotograma
const shPark = (f: number) => {
  const bad = at("h1", 0.68);
  return (
    <Frame s={gz(f, 0, bad, 1, 1.22, "power1.inOut")} ox={600} oy={1100}>
      <Park f={f}>
        <Person x={610} g={1560} s={0.72} f={f} l={TOMAS} e={f < bad ? "happy" : "shock"} pose={f < bad ? "idle" : "armsUp"} seed={1} shake={f >= bad ? 5 : 0} />
        <path d="M670 1050 q30 -40 60 0" stroke="#CFE3EA" strokeWidth={6} fill="none" opacity={0.8} />
      </Park>
    </Frame>
  );
};
const shParkOver = (f: number) => (
  <AbsoluteFill>
    {shPark(f)}
    <Banner f={f} start={at("h1", 0.7)} text="¡MALA IDEA!" y={430} size={120} color={CORAL} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
// -- el pelo se le pone de punta (aviso real antes del rayo)
const shHair = (f: number) => {
  const s0 = at("h1", 0.86);
  return (
    <Frame s={2.1} ox={610} oy={1000}>
      <Park f={f}>
        <Person x={610} g={1560} s={0.72} f={f} l={f < s0 + 8 ? TOMAS : SPIKY} e="shock" pose="armsUp" seed={1} shake={4} />
        {f > s0 + 8 ? [[540, 930], [690, 920], [610, 880]].map(([x, y], i) => (tB(f + i * 4) ? <Star key={i} x={x} y={y} r={26} n={8} c={BOLT} w={5} /> : null)) : null}
      </Park>
    </Frame>
  );
};
// -- promesa: el hombre de los siete rayos
const shTease = (f: number) => {
  const s0 = L("h2").from;
  return (
    <V bg={SKY2}>
      <Star x={540} y={900} r={430} n={16} c={SKY} w={14} f={f} />
      <circle cx={540} cy={900} r={250} fill={MUST} stroke={INK} strokeWidth={10} />
      <g transform="translate(540,1060) scale(0.55)">
        <ellipse cx={4} cy={-120} rx={240} ry={40} fill={INK} />
        <path d="M-110 -122 L-70 -290 L4 -255 L78 -290 L118 -122 Z" fill={INK} />
        <path d="M-110 -122 Q4 160 118 -122 Z" fill={INK} />
      </g>
      <text paintOrder="stroke" x={540} y={830} textAnchor="middle" fontFamily={DISPLAY} fontSize={150} fill={CREAM} stroke={INK} strokeWidth={8}>?</text>
      {[...Array(7)].map((_, i) => {
        const a = (i / 7) * Math.PI * 2 - Math.PI / 2, show = f > s0 + 8 + i * 5;
        return show ? <g key={i} transform={`translate(${540 + Math.cos(a) * 340 - 45},${900 + Math.sin(a) * 340 - 45}) scale(${pop(f, s0 + 8 + i * 5)})`}><Zap size={90} color={INK} fill={BOLT} strokeWidth={2.2} /></g> : null;
      })}
      <g opacity={ease(f, s0 + 44, s0 + 54, 0, 1)}><text paintOrder="stroke" x={540} y={1330} textAnchor="middle" fontFamily={BLOCK} fontSize={96} fill={CREAM} stroke={INK} strokeWidth={5}>7 VECES</text></g>
    </V>
  );
};
// -- 3D: bajamos entre las nubes y cae el rayo
const B0 = () => L("a1").from - 12;
const shBolt3D = (f: number) => (
  <AbsoluteFill>
    <Tormenta3D f={f} a={B0()} r0={18} r1={62} />
    <Banner f={f} start={B0() + 66} text={"300 MILLONES\nDE VOLTIOS"} y={420} size={96} color={BOLT} rot={-3} font={DISPLAY} icon={<Badge icon={Zap} bg={BOLT} size={120} />} />
  </AbsoluteFill>
);
// -- más caliente que el Sol
const shSun = (f: number) => {
  const s0 = at("a1", 0.55);
  const sweat = (st(f) % 40) / 40;
  return (
    <V bg={MUST}>
      <Star x={540} y={960} r={520} n={18} c={MUST2} w={12} f={f} />
      {/* Sol con calor */}
      <g transform={`translate(290,1000) scale(${gz(f, s0, s0 + 20, 0.6, 1, "back.out(1.7)")})`}>
        <Star x={0} y={0} r={230} n={12} c={ORANGE} w={16} />
        <circle r={160} fill={ORANGE} stroke={INK} strokeWidth={8} />
        <ellipse cx={-50} cy={-20} rx={14} ry={20} fill={INK} /><ellipse cx={50} cy={-20} rx={14} ry={20} fill={INK} />
        <ellipse cx={0} cy={60} rx={26} ry={30} fill={INK} />
        <path d={`M110 ${-60 + sweat * 80} q 14 26 0 36 q -14 -10 0 -36`} fill="#CDEBF0" stroke={INK} strokeWidth={4} opacity={1 - sweat} />
      </g>
      {/* el rayo gigante */}
      <g transform={`translate(0,${gz(f, s0, s0 + 16, -900, 0, "power3.out")})`}>
        <path d="M800 520 L700 960 L800 960 L690 1460 L940 860 L830 860 L930 520 Z" fill={BOLT} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      </g>
      <Txt x={560} y={1000} s={170} c={CREAM} f={f} at0={s0 + 16} rot={-6}>×5</Txt>
    </V>
  );
};
const shSunOver = (f: number) => (
  <AbsoluteFill>
    {shSun(f)}
    <Banner f={f} start={at("a1", 0.62)} text="MÁS QUE EL SOL" y={420} size={104} color={CORAL} rot={-3} font={DISPLAY} icon={<Badge icon={Sun} bg={ORANGE} size={120} />} />
  </AbsoluteFill>
);
// -- zapatillas de goma: no sirven
const shShoes = (f: number) => {
  const s0 = L("a2").from, x0 = at("a2", 0.2);
  const shoe = (x: number, fl: boolean) => (
    <g transform={`translate(${x},1180) scale(${fl ? -1 : 1},1)`}>
      <path d="M-150 0 L-150 -120 Q-150 -170 -90 -170 L0 -170 Q60 -100 160 -80 Q200 -70 200 -20 L200 0 Z" fill={CORAL} stroke={INK} strokeWidth={8} />
      <rect x={-160} y={-6} width={370} height={50} rx={20} fill={CREAM} stroke={INK} strokeWidth={8} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${-60 + i * 40} -150 l 30 30`} stroke={CREAM} strokeWidth={8} />)}
    </g>
  );
  return (
    <V bg={GRASS}>
      <Rain f={f} op={0.4} />
      <g transform={`translate(0,${gz(f, s0, s0 + 14, 60, 0)})`}>{shoe(330, false)}{shoe(760, true)}</g>
      {f > x0 ? (
        <g transform={`translate(540,1100) scale(${gz(f, x0, x0 + 14, 3, 1, "back.out(1.4)")}) rotate(-8)`} opacity={gz(f, x0, x0 + 6, 0, 1)}>
          <circle r={260} fill="none" stroke={BURN} strokeWidth={34} />
          <g transform="translate(-200,-200)"><X size={400} color={BURN} strokeWidth={3.2} /></g>
        </g>
      ) : null}
    </V>
  );
};
const shShoesOver = (f: number) => (
  <AbsoluteFill>
    {shShoes(f)}
    <Banner f={f} start={at("a2", 0.24)} text="LA GOMA NO PROTEGE" y={420} size={88} color={CREAM} rot={-3} font={DISPLAY} icon={<Badge icon={Footprints} bg={CORAL} size={110} />} />
  </AbsoluteFill>
);
// -- el helecho rojo en la piel
const shFern = (f: number) => {
  const s0 = at("a2", 0.5);
  return (
    <V bg={TEAL}>
      <path d="M-100 1800 L380 760 Q430 660 540 690 Q650 730 610 840 L240 1900 Z" fill={TOMAS.skin} stroke={INK} strokeWidth={10} />
      <path d="M-100 1800 L380 760" stroke={TOMAS.skin2} strokeWidth={20} opacity={0.5} />
      <Fern p={gz(f, s0, s0 + 50, 0, 1, "power2.out")} />
    </V>
  );
};
const shFernOver = (f: number) => (
  <AbsoluteFill>
    {shFern(f)}
    <Banner f={f} start={at("a2", 0.62)} text="RAMAS ROJAS" y={420} size={100} color={CORAL} rot={-3} font={DISPLAY} icon={<Badge icon={Leaf} bg={OK} size={120} />} />
  </AbsoluteFill>
);
// -- 9 de cada 10 sobreviven
const shTen = (f: number) => {
  const s0 = L("b1").from + 10;
  return (
    <V bg={TEAL2}>
      {[...Array(10)].map((_, i) => {
        const x = 150 + (i % 5) * 195, y = i < 5 ? 640 : 1040, on = i < 9 && f > s0 + i * 5;
        return (
          <g key={i} transform={`translate(${x - 90},${y}) scale(${on ? pop(f, s0 + i * 5) : 1})`}>
            <rect x={0} y={0} width={180} height={300} rx={30} fill={on ? OK : "#5B6670"} stroke={INK} strokeWidth={8} />
            <g transform="translate(20,40)"><PersonStanding size={140} color={INK} strokeWidth={2.6} /></g>
            {on ? <g transform="translate(110,-30)"><circle cx={30} cy={30} r={34} fill={CREAM} stroke={INK} strokeWidth={6} /><path d="M14 30 l12 12 l22 -24" stroke={INK} strokeWidth={8} fill="none" /></g> : null}
          </g>
        );
      })}
    </V>
  );
};
const shTenOver = (f: number) => (
  <AbsoluteFill>
    {shTen(f)}
    <Banner f={f} start={L("b1").from + 58} text="9 DE CADA 10" y={420} size={120} color={OK} rot={-3} font={DISPLAY} icon={<Badge icon={HeartPulse} bg={CREAM} size={120} />} />
  </AbsoluteFill>
);
// -- Tomás vivo, con el pelo echando humo
const shSmoke = (f: number) => {
  const s0 = at("b1", 0.5);
  return (
    <Frame s={1.45} ox={600} oy={1100}>
      <Park f={f} calm>
        <Person x={610} g={1560} s={0.72} f={f} l={SPIKY} e={f < s0 + 30 ? "shock" : "happy"} pose="shrug" seed={1} />
        {[0, 1, 2, 3].map((i) => {
          const t = ((st(f) - s0 + i * 18) % 72) / 72;
          return <circle key={i} cx={600 + Math.sin(t * 6 + i) * 30} cy={930 - t * 300} r={24 + t * 50} fill="#8C8C8C" stroke={INK} strokeWidth={4} opacity={(1 - t) * 0.85} />;
        })}
      </Park>
    </Frame>
  );
};
const shSmokeOver = (f: number) => {
  const s0 = at("b1", 0.5);
  return (
    <AbsoluteFill>
      {shSmoke(f)}
      <Txt x={330} y={560} s={150} c={OK} f={f} at0={s0 + 10} rot={-8}>¡VIVO!</Txt>
    </AbsoluteFill>
  );
};
// -- Roy Sullivan: siete rayos
const shRoy = (f: number) => {
  const s0 = L("z1").from + 30, step = 22;
  const k = Math.min(7, Math.max(0, Math.floor((f - s0) / step) + 1));
  const hit = f >= s0 && (f - s0) % step < 7 && k <= 7 && f < s0 + step * 7;
  return (
    <V bg={hit ? "#EAF2FF" : SKY}>
      <rect y={1330} width={1080} height={590} fill={GRASS} />
      <path d="M0 1340 L180 1060 L340 1340 Z M760 1340 L940 980 L1120 1340 Z" fill={LEAF2} stroke={INK} strokeWidth={6} />
      {hit ? <Bolt2D x0={340 + rnd(k) * 120} y0={0} x1={405} y1={720} seed={k} /> : null}
      <Person x={400} g={1560} s={0.9} f={f} l={RANGER} e={hit ? "shock" : "happy"} pose={hit ? "armsUp" : "wave"} seed={3} shake={hit ? 8 : 0} />
      <Hat x={400} g={1560 + (Math.sin(st(f) / 30 + 3) * 3)} s={0.9} />
      <rect x={590} y={1060} width={440} height={90} rx={14} fill={CREAM} stroke={INK} strokeWidth={6} transform="rotate(-4 810 1105)" />
      <text transform="rotate(-4 810 1105)" x={810} y={1122} textAnchor="middle" fontFamily={BLOCK} fontSize={52} fill={INK}>ROY SULLIVAN</text>
      {k > 0 ? <text paintOrder="stroke" x={850} y={820} textAnchor="middle" fontFamily={DISPLAY} fontSize={190} fill={BOLT} stroke={INK} strokeWidth={10} transform={`rotate(8 850 820)`}>×{k}</text> : null}
    </V>
  );
};
const shRoyOver = (f: number) => (
  <AbsoluteFill>
    {shRoy(f)}
    <Banner f={f} start={L("z1").from + 4} text={"RÉCORD:\n7 RAYOS"} y={360} size={100} color={BOLT} rot={-3} font={DISPLAY} icon={<Badge icon={Zap} bg={BOLT} size={120} />} />
  </AbsoluteFill>
);
// -- pregunta final, con Tomás otra vez bajo el árbol (vuelve al principio)
const shAsk = (f: number) => {
  const z = at("z1", 0.62);
  return (
    <AbsoluteFill>
      <Park f={f}><Person x={610} g={1560} s={0.72} f={f} l={TOMAS} e="sly" pose="idle" seed={1} /></Park>
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["SÍ", OK, 220, ThumbsUp], ["NO", CORAL, 600, ThumbsDown]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 260, height: 220, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: DISPLAY, fontSize: 78, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={70} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={z + 20} text="¿Bajo el árbol?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

// ======================= escenas =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shParkOver], [at("h1", 0.86), shHair], [L("h2").from, shTease]]} />;
const Rayo: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shBolt3D], [at("a1", 0.55), shSunOver]]} />;
const Piel: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shShoesOver], [at("a2", 0.5), shFernOver]]} />;
const Vivo: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTenOver], [at("b1", 0.5), shSmokeOver]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shRoyOver], [at("z1", 0.62), shAsk]]} />;
const SCENES: Record<string, React.FC<S>> = { hook: Hook, rayo: Rayo, piel: Piel, vivo: Vivo, final: Final };
const ORDER = ["hook", "rayo", "piel", "vivo", "final"];

export const RayoShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s14" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#2F4652" font={DISPLAY}
      title={<>¿Qué pasa si te <span style={{ color: BOLT }}>cae un rayo</span>?</>}
    />
  );
};
export const RayoComposition = () => <Composition id="ShortRayo" component={RayoShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

/** Portada montada en Penpot (public/s14/portada.svg, optimizada con SVGO); en línea para usar las fuentes de Fontsource. */
const Portada: React.FC = () => {
  useFonts();
  const [svg, setSvg] = React.useState("");
  const [h] = React.useState(() => delayRender("portada"));
  React.useEffect(() => { fetch(staticFile("s14/portada.svg")).then((r) => r.text()).then((t) => { setSvg(t); continueRender(h); }); }, [h]);
  return <AbsoluteFill dangerouslySetInnerHTML={{ __html: svg }} />;
};
export const PortadaRayoComposition = () => <Composition id="PortadaRayo" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
