// Short 16 (vertical, ≥ 60 s), Cartoon Modern + Fórmula 2.1: ¿Qué hacer si te persigue un oso?
// Amenaza en el primer segundo («Un oso te persigue. ¿Corres?»), dos errores, la carga de farol y la respuesta al final.
// Datos: National Park Service (EE. UU.), «Staying Safe Around Bears»: no correr (corren como un caballo de carreras, ~56 km/h),
// no trepar (pardos y negros trepan), cargas de farol, pardo → hacerse el muerto boca abajo; negro → pelear apuntando a la cara.
// Mejora: carrera 3D (Carrera3D), oso geométrico propio con galope y rugido, vista cenital de la postura «hazte el muerto».
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FPS, pop } from "../v03/kit";
import { Banner, CommentChip, rnd, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { Shots, Frame, Txt } from "../s11/Sueno";
import { CM, Defs, NINO, Person, st, Star, TOMAS } from "../cm/kitCM";
import { LINES, TOTAL_FRAMES } from "./timeline";
import { Badge, BLOCK, DISPLAY, gz, useFonts } from "../cm/motion";
import { Carrera3D } from "./Carrera3D";
import { Check, Hand, MessageCircle, MoveHorizontal, PawPrint, Shield, Swords, ThumbsDown, ThumbsUp, Timer, TreePine, TriangleAlert, Volume2, X, Zap } from "lucide-react";

type S = { f: number };
const { L, at } = timing(LINES);
const { CREAM, MUST, TEAL, TEAL2, CORAL, INK, ORANGE } = CM;
const SKY = "#E9DDB5", GRASS = "#6E9A52", GRASS2 = "#557F42", DIRT = "#C9A06A", DIRT2 = "#A98552", PINE = "#2F5A3A", PINE2 = "#3F6B38";
const BROWN = "#7A4A2A", BROWN2 = "#5E3820", SNOUT = "#B07A4E", BLACKB = "#2E2724", OK = "#7DBA6A", RED = "#D9534F";
const G = 1560; // suelo de los personajes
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

const Pine: React.FC<{ x: number; b: number; h: number; c?: string; o?: number }> = ({ x, b, h, c = PINE, o = 1 }) => (
  <g opacity={o}>
    <rect x={x - h * 0.05} y={b - h * 0.18} width={h * 0.1} height={h * 0.18} fill={BROWN2} stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((i) => {
      const y0 = b - h * 0.15 - i * h * 0.27, w = h * (0.42 - i * 0.1);
      return <path key={i} d={`M${x - w} ${y0} L${x} ${y0 - h * 0.42} L${x + w} ${y0} Z`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
    })}
  </g>
);

/** Bosque con sendero. pan = desplazamiento lateral (parallax); who entre el fondo y los árboles de delante. */
const Forest: React.FC<{ f: number; pan?: number; who?: React.ReactNode; front?: React.ReactNode; red?: number; dusk?: number }> = ({ f, pan = 0, who, front, red = 0, dusk = 0 }) => (
  <V bg={SKY}>
    <circle cx={820} cy={330} r={90} fill={ORANGE} stroke={INK} strokeWidth={8} />
    <Star x={820} y={330} r={150} n={14} c={MUST} w={10} f={f} />
    <path d={`M${-200 + pan * 0.1} 1000 L${200 + pan * 0.1} 640 L${520 + pan * 0.1} 960 L${760 + pan * 0.1} 700 L${1300 + pan * 0.1} 1000 Z`} fill={TEAL2} opacity={0.55} />
    {Array.from({ length: 11 }).map((_, i) => <Pine key={i} x={((i * 120 + pan * 0.3) % 1320 + 1320) % 1320 - 120} b={1080} h={260 + rnd(i) * 80} c={TEAL2} o={0.75} />)}
    <rect y={1060} width={1080} height={860} fill={GRASS} />
    <path d={`M${470 + pan * 0.2} 1060 L${610 + pan * 0.2} 1060 L${880 + pan * 0.4} 1920 L${200 + pan * 0.4} 1920 Z`} fill={DIRT} />
    {Array.from({ length: 8 }).map((_, i) => <Pine key={i} x={((i * 180 + pan * 0.6) % 1440 + 1440) % 1440 - 180} b={1180} h={400 + rnd(i + 9) * 120} c={i % 2 ? PINE : PINE2} />)}
    {[[120, 1300], [930, 1340], [300, 1760], [820, 1800]].map(([x, y], i) => <path key={i} d={`M${x + pan * 0.5 - 40} ${y} q 10 -30 20 0 q 10 -40 20 0 q 10 -30 20 0`} stroke={GRASS2} strokeWidth={8} fill="none" strokeLinecap="round" />)}
    {who}
    {/* árboles de primer plano (marco) */}
    <Pine x={-30 + pan * 0.9} b={1980} h={1100} c={PINE} />
    <Pine x={1110 + pan * 0.9} b={1980} h={1000} c={PINE2} />
    {front}
    {dusk > 0 ? <rect width={1080} height={1920} fill={INK} opacity={dusk * 0.35} /> : null}
    {red > 0 ? <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + tB(f) * 0.08)} /> : null}
  </V>
);

/**
 * Oso geométrico de perfil, mirando a la izquierda (flip → a la derecha). Suelo en g.
 * run = velocidad de galope (0 = quieto), roar 0..1 = boca abierta, head = grados de cabeza (+ = baja), hump = joroba de pardo.
 */
const Bear: React.FC<{ x: number; g: number; s?: number; f: number; run?: number; roar?: number; head?: number; flip?: boolean; c?: string; c2?: string; hump?: boolean; shake?: number }> = ({
  x, g, s = 1, f, run = 0, roar = 0, head = 0, flip, c = BROWN, c2 = BROWN2, hump = true, shake = 0,
}) => {
  const t = st(f);
  const ph = t * 0.32 * (run ? 1 : 0);
  const sw = run ? Math.sin(ph) * 28 * Math.min(1, run) : 0;
  const bob = run ? -Math.abs(Math.sin(ph)) * 18 : Math.sin(t / 22) * 4;
  const sh = shake ? Math.sin(t * 1.9) * shake : 0;
  const leg = (lx: number, a: number, back?: boolean) => (
    <g transform={`translate(${lx},-170) rotate(${a})`}>
      <path d="M-34 0 L34 0 L30 160 Q30 176 10 176 L-44 176 Q-56 168 -40 150 Z" fill={back ? c2 : c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    </g>
  );
  return (
    <g transform={`translate(${x + sh},${g}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={6} rx={280} ry={22} fill={INK} opacity={0.18} />
      <g transform={`translate(0,${bob})`}>
        {leg(-120, sw, true)}{leg(150, -sw, true)}
        <path d="M-200 -170 Q-230 -320 -60 -350 Q120 -380 230 -300 Q300 -240 250 -150 Q200 -110 -150 -120 Q-205 -130 -200 -170 Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {hump ? <path d="M-150 -300 Q-110 -400 -20 -360" fill={c} stroke={INK} strokeWidth={8} /> : null}
        <path d="M-40 -330 q 30 -12 60 0 M60 -330 q 30 -12 60 0 M-10 -290 q 30 -12 60 0" stroke={c2} strokeWidth={6} fill="none" />
        {leg(-170, -sw)}{leg(190, sw)}
        <g transform={`rotate(${-head} -180 -250)`}>
          <circle cx={-240} cy={-300} r={30} fill={c} stroke={INK} strokeWidth={7} /><circle cx={-240} cy={-300} r={12} fill={c2} />
          <circle cx={-300} cy={-292} r={28} fill={c} stroke={INK} strokeWidth={7} />
          <path d="M-190 -300 Q-180 -200 -250 -175 Q-310 -160 -340 -200 Q-360 -250 -330 -290 Q-290 -320 -190 -300 Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M-330 -250 Q-400 -248 -410 ${-222 + roar * 6} Q-400 -200 -330 -205 Z`} fill={SNOUT} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <ellipse cx={-404} cy={-236} rx={14} ry={11} fill={INK} />
          {roar > 0.05 ? (
            <g>
              <path d={`M-395 -207 Q-360 ${-205 + roar * 70} -315 ${-200 + roar * 40} L-318 -204 Z`} fill="#5A1E1E" stroke={INK} strokeWidth={6} />
              {[0, 1, 2].map((i) => <path key={i} d={`M${-385 + i * 22} -206 l 8 ${14 * roar + 4} l 8 ${-14 * roar - 4} Z`} fill={CREAM} />)}
            </g>
          ) : <path d="M-395 -207 Q-360 -196 -330 -206" stroke={INK} strokeWidth={6} fill="none" />}
          <circle cx={-300} cy={-262} r={10} fill={INK} />
          <path d={`M-325 ${-285 + (roar > 0.3 ? 6 : 0)} L-280 -276`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

/** Tomás de pie (s ≈ 0.62 → 560 px de alto). */
const Tomas: React.FC<{ f: number; x?: number; g?: number; s?: number; e?: any; pose?: any; walk?: number; shake?: number; flip?: boolean; talk?: boolean; pack?: boolean }> = ({ f, x = 540, g = G, s = 0.62, e = "shock", pose = "idle", walk = 0, shake = 0, flip, talk, pack = true }) => (
  <g>
    {pack ? <rect x={x - 70 * s} y={g - 560 * s} width={140 * s} height={190 * s} rx={20 * s} fill={TEAL} stroke={INK} strokeWidth={6} /> : null}
    <Person x={x} g={g} s={s} f={f} l={TOMAS} e={e} pose={pose} walk={walk} seed={1} shake={shake} flip={flip} talk={talk} />
  </g>
);
const Amigo: React.FC<{ f: number; e?: any; pose?: any; x?: number; g?: number; s?: number }> = ({ f, e = "shock", pose = "point", x = 880, g = G + 120, s = 0.58 }) => (
  <Person x={x} g={g} s={s} f={f} l={NINO} e={e} pose={pose} flip seed={4} shake={e === "shock" ? 3 : 0} talk />
);

/** Polvo de frenazo / pisotón. */
const Dust: React.FC<{ f: number; t0: number; x: number; y: number; dir?: number }> = ({ f, t0, x, y, dir = 1 }) => {
  const t = (f - t0) / 30;
  if (t < 0 || t > 1) return null;
  return <>{Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={x + dir * (40 + i * 30) * t + (rnd(i) - 0.5) * 60} cy={y - 20 - rnd(i + 3) * 90 * t} r={(20 + rnd(i + 7) * 30) * (0.4 + t)} fill={DIRT2} stroke={INK} strokeWidth={4} opacity={1 - t} />)}</>;
};

/** Vista cenital: Tomás boca abajo. arms 0→1 manos a la nuca; legs 0→1 piernas abiertas. */
const TomasTop: React.FC<{ x: number; y: number; s?: number; arms: number; legs: number; jig?: number }> = ({ x, y, s = 1, arms, legs, jig = 0 }) => (
  <g transform={`translate(${x + jig},${y}) scale(${s})`}>
    {[-1, 1].map((k) => (
      <g key={k} transform={`translate(${k * 40},120) rotate(${-k * (6 + legs * 22)})`}>
        <rect x={-30} y={0} width={60} height={300} rx={26} fill={CM.PANTS} stroke={INK} strokeWidth={7} />
        <ellipse cx={0} cy={310} rx={34} ry={44} fill={INK} />
      </g>
    ))}
    <rect x={-95} y={-170} width={190} height={300} rx={40} fill={CORAL} stroke={INK} strokeWidth={8} />
    {[0, 1, 2].map((i) => <path key={i} d={`M-90 ${-110 + i * 70} L90 ${-110 + i * 70}`} stroke={CREAM} strokeWidth={8} opacity={0.7} />)}
    <rect x={-80} y={-130} width={160} height={190} rx={26} fill={TEAL} stroke={INK} strokeWidth={8} />
    <rect x={-50} y={-90} width={100} height={60} rx={12} fill={TEAL2} stroke={INK} strokeWidth={6} />
    {[-1, 1].map((k) => {
      const a = k * (20 + arms * 140);
      return (
        <g key={k} transform={`translate(${k * 90},-150) rotate(${a})`}>
          <rect x={-24} y={0} width={48} height={150} rx={22} fill={CM.CORAL2} stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={158} r={28} fill={CM.SKIN} stroke={INK} strokeWidth={6} />
        </g>
      );
    })}
    <circle cx={0} cy={-230} r={80} fill={INK} />
    <path d="M-40 -280 q 40 -40 80 0" stroke="#3a302c" strokeWidth={10} fill="none" />
  </g>
);
/** Vista cenital del oso (cabeza hacia -y). */
const BearTop: React.FC<{ x: number; y: number; rot: number; s?: number; sniff?: number }> = ({ x, y, rot, s = 1, sniff = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {[[-130, -120], [130, -120], [-130, 200], [130, 200]].map(([px, py], i) => <ellipse key={i} cx={px} cy={py} rx={50} ry={70} fill={BROWN2} stroke={INK} strokeWidth={7} />)}
    <ellipse cx={0} cy={40} rx={170} ry={260} fill={BROWN} stroke={INK} strokeWidth={9} />
    <path d="M-60 -120 q 60 -30 120 0 M-70 0 q 70 -30 140 0" stroke={BROWN2} strokeWidth={8} fill="none" />
    <g transform={`translate(${sniff * 14},${-260 - sniff * 10})`}>
      <circle cx={-70} cy={-40} r={34} fill={BROWN} stroke={INK} strokeWidth={7} /><circle cx={70} cy={-40} r={34} fill={BROWN} stroke={INK} strokeWidth={7} />
      <circle cx={0} cy={0} r={110} fill={BROWN} stroke={INK} strokeWidth={9} />
      <ellipse cx={0} cy={-90} rx={50} ry={60} fill={SNOUT} stroke={INK} strokeWidth={7} />
      <ellipse cx={0} cy={-130} rx={22} ry={16} fill={INK} />
      <circle cx={-45} cy={-30} r={11} fill={INK} /><circle cx={45} cy={-30} r={11} fill={INK} />
    </g>
  </g>
);
const Ground: React.FC<{ children: React.ReactNode; f: number }> = ({ children, f }) => (
  <V bg={GRASS}>
    {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1080} ${rnd(i + 40) * 1920} q 8 -26 16 0 q 8 -30 16 0`} stroke={GRASS2} strokeWidth={7} fill="none" />)}
    {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={rnd(i + 90) * 1080} cy={rnd(i + 99) * 1920} rx={30} ry={18} fill={DIRT2} opacity={0.6} />)}
    {children}
    <Star x={1000} y={120} r={60} n={8} c={GRASS2} w={6} f={f} />
  </V>
);
/** Etiqueta con flecha (vista cenital). */
const Tag: React.FC<{ f: number; t0: number; x: number; y: number; tx: number; ty: number; text: string; c?: string }> = ({ f, t0, x, y, tx, ty, text, c = MUST }) => {
  const k = gz(f, t0, t0 + 14, 0, 1, "back.out(1.6)");
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)}>
      <path d={`M${tx} ${ty} L${x} ${y}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={x} cy={y} r={14} fill={INK} />
      <g transform={`translate(${tx},${ty}) scale(${k})`}>
        <rect x={-210} y={-52} width={420} height={96} rx={22} fill={c} stroke={INK} strokeWidth={8} />
        <text x={0} y={16} textAnchor="middle" fontFamily={DISPLAY} fontSize={52} fill={CREAM} stroke={INK} strokeWidth={4} paintOrder="stroke">{text}</text>
      </g>
    </g>
  );
};

// ======================= planos =======================
// -- fotograma 0: el oso ya sale de los arbustos rugiendo hacia la cámara
const shBurst = (f: number) => {
  const s = gz(f, 0, 70, 1.1, 1.35, "power2.in");
  return (
    <Frame s={gz(f, 0, 70, 1.15, 1.45)} ox={540} oy={1350} rot={Math.sin(f * 1.3) * (f < 40 ? 1.2 : 0.4)}>
      <Forest f={f} pan={f * 2}
        who={<Bear x={gz(f, 0, 70, 760, 820)} g={G - 40} s={s} f={f} run={1} roar={0.6 + Math.sin(f / 5) * 0.4} head={8} />}
        front={<>{f < 26 ? [0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={640 + (rnd(i) - 0.5) * 500 + (i % 2 ? 1 : -1) * f * 9} cy={1350 - f * 6 + rnd(i + 2) * 200} rx={60} ry={34} fill={i % 2 ? PINE2 : GRASS2} stroke={INK} strokeWidth={5} />) : null}</>} />
    </Frame>
  );
};
const shBurstOver = (f: number) => (
  <AbsoluteFill>
    {shBurst(f)}
    <Banner f={f} start={at("h1", 0.45)} text="¿CORRES?" y={420} size={140} color={CORAL} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
// -- cara de Tomás (corte rápido) con el oso detrás
const shFace = (f: number) => {
  const s0 = at("h1", 0.55);
  return (
    <Frame s={gz(f, s0, s0 + 50, 2.1, 2.4)} ox={540} oy={1160}>
      <Forest f={f} red={1} who={<><Bear x={900} g={G - 80} s={0.8} f={f} run={0.4} roar={0.8} head={4} /><Tomas f={f} x={460} e="shock" pose="armsUp" shake={6} /></>} />
    </Frame>
  );
};
const shFaceOver = (f: number) => (
  <AbsoluteFill>
    {shFace(f)}
    <Banner f={f} start={at("h1", 0.55)} text="¿CORRES?" y={420} size={140} color={CORAL} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
// -- el amigo grita «¡corre y súbete a un árbol!»
const shFriend = (f: number) => {
  const s0 = L("h2").from;
  return (
    <Frame s={gz(f, s0, s0 + 90, 1.05, 1.18)} ox={600} oy={1450}>
      <Forest f={f}
        who={<><Bear x={180} g={G - 160} s={0.55} f={f} flip head={-4} /><Tomas f={f} x={520} e="shock" pose="armsUp" shake={3} /></>}
        front={<Amigo f={f} x={860} pose="point" />} />
    </Frame>
  );
};
const shFriendOver = (f: number) => (
  <AbsoluteFill>
    {shFriend(f)}
    <CommentChip f={f} start={at("h2", 0.25)} text="¡Corre y súbete a un árbol!" y={1000} font={DISPLAY} icon={<TreePine size={56} color={INK} strokeWidth={3} />} />
  </AbsoluteFill>
);
// -- promesa: lo que le salva la vida llega al final (silueta del oso + ?)
const shTease = (f: number) => {
  const s0 = at("h2", 0.7);
  return (
    <V bg={PINE}>
      <Star x={540} y={960} r={480} n={16} c={PINE2} w={14} f={f} />
      <g transform={`translate(0,${gz(f, s0, s0 + 30, 300, 0, "power3.out")})`}><Bear x={620} g={1500} s={1.3} f={f} c={INK} c2={INK} roar={0.3} head={6} /></g>
      <text paintOrder="stroke" x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontSize={260} fill={CREAM} stroke={INK} strokeWidth={10} transform={`scale(${pop(f, s0 + 10)})`} style={{ transformOrigin: "540px 680px" }}>?</text>
      <g opacity={ease(f, s0 + 22, s0 + 32, 0, 1)}><text paintOrder="stroke" x={540} y={440} textAnchor="middle" fontFamily={BLOCK} fontSize={56} fill={CREAM} stroke={INK} strokeWidth={5}>LO QUE LE SALVA… AL FINAL</text></g>
    </V>
  );
};
// -- error nº 1: correr → carrera 3D
const shRace = (f: number) => {
  const a = L("a1").from;
  const kmh = Math.round(gz(f, at("a1", 0.45), at("a1", 0.8), 0, 56, "power2.out"));
  return (
    <AbsoluteFill>
      <Carrera3D f={f} a={a} />
      <Banner f={f} start={a + 6} text={"ERROR Nº 1:\nCORRER"} y={380} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={120} />} />
      {f > at("a1", 0.45) ? <Txt x={540} y={1180} s={150} c={MUST} rot={-4}>{kmh} KM/H</Txt> : null}
    </AbsoluteFill>
  );
};
// -- eres una presa: Tomás huye, mira de caza encima
const shPrey = (f: number) => {
  const s0 = L("a2").from;
  const lock = gz(f, s0 + 20, at("a2", 0.5), 1.8, 1, "power2.out");
  return (
    <AbsoluteFill>
      <Forest f={f} pan={-f * 7}
        who={<><Tomas f={f} x={380} e="shock" pose="armsUp" walk={2.2} flip /><Bear x={gz(f, s0, at("a2", 1), 980, 820)} g={G} s={0.75} f={f} run={1} roar={0.5} head={8} /></>}
        front={<g transform={`translate(380,1260) scale(${lock}) rotate(${f * 2})`} opacity={ease(f, s0 + 20, s0 + 30, 0, 1)}>
          <circle r={190} fill="none" stroke={RED} strokeWidth={14} /><circle r={110} fill="none" stroke={RED} strokeWidth={10} />
          {[0, 90, 180, 270].map((r) => <rect key={r} x={-8} y={-250} width={16} height={110} fill={RED} transform={`rotate(${r})`} />)}
        </g>} />
      <Txt x={540} y={560} s={170} c={RED} f={f} at0={at("a2", 0.32)} rot={-6}>¡PRESA!</Txt>
    </AbsoluteFill>
  );
};
// -- error nº 2: el árbol (el oso trepa más rápido)
const shTree = (f: number) => {
  const s0 = L("b1").from;
  const ty = gz(f, s0, at("b1", 1), 1250, 1000, "power1.out");
  const by = gz(f, at("b1", 0.35), at("b1", 1), 2100, 1330, "power2.in");
  const cl = Math.sin(st(f) / 3) * 16;
  return (
    <V bg={SKY}>
      <Star x={540} y={700} r={520} n={18} c={MUST} w={10} f={f} />
      {[180, 900].map((x, i) => <Pine key={i} x={x} b={1920} h={1500} c={i ? PINE2 : PINE} o={0.6} />)}
      <rect x={430} y={0} width={220} height={1920} fill={BROWN2} stroke={INK} strokeWidth={10} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${450 + rnd(i) * 150} ${i * 170} q 20 40 0 90`} stroke={INK} strokeWidth={6} fill="none" opacity={0.5} />)}
      <Tomas f={f} x={540} g={ty} s={0.55} e="shock" pose="armsUp" shake={4} />
      <g transform={`translate(540,${by}) rotate(90)`}><Bear x={0} g={-60} s={0.7} f={f} roar={0.4} head={-cl / 2} hump /></g>
    </V>
  );
};
const shTreeOver = (f: number) => (
  <AbsoluteFill>
    {shTree(f)}
    <Banner f={f} start={L("b1").from + 6} text={"ERROR Nº 2:\nEL ÁRBOL"} y={360} size={100} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={X} bg={CREAM} size={120} />} />
    <Banner f={f} start={at("b1", 0.5)} text="¡LOS OSOS TREPAN!" y={680} size={84} color={MUST} rot={3} font={DISPLAY} icon={<Badge icon={PawPrint} bg={CORAL} size={100} />} />
  </AbsoluteFill>
);
// -- quieto, habla tranquilo, parece grande, de lado
const shStill = (f: number) => {
  const side = gz(f, at("b2", 0.75), at("b2", 1), 0, -160, "power1.inOut");
  const big = f > at("b2", 0.4);
  const items: [string, React.ElementType, number][] = [["QUIETO", Hand, 0.05], ["HABLA TRANQUILO", Volume2, 0.2], ["PARECE GRANDE", Zap, 0.42], ["DE LADO, DESPACIO", MoveHorizontal, 0.72]];
  return (
    <AbsoluteFill>
      <Frame s={1.12} ox={540} oy={1500}>
        <Forest f={f} who={<><Bear x={250} g={G - 120} s={0.62} f={f} flip head={-6} /><Tomas f={f} x={720 + side} e={big ? "angry" : "neutral"} pose={big ? "armsUp" : "idle"} talk={f > at("b2", 0.2)} /></>} />
      </Frame>
      {items.map(([t, I, fr], i) => {
        const k = gz(f, at("b2", fr), at("b2", fr) + 16, 0, 1, "back.out(1.6)");
        return k > 0 ? (
          <div key={i} style={{ position: "absolute", left: 70, top: 330 + i * 140, transform: `scale(${k})`, transformOrigin: "left center", display: "flex", alignItems: "center", gap: 18, padding: "14px 30px", borderRadius: 26, background: OK, border: `8px solid ${INK}`, fontFamily: DISPLAY, fontSize: 58, color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>
            <Check size={54} color={CREAM} strokeWidth={4} /><I size={54} color={INK} strokeWidth={3} />{t}
          </div>
        ) : null;
      })}
    </AbsoluteFill>
  );
};
// -- lo peor: el oso baja la cabeza y carga
const shCharge = (f: number) => {
  const s0 = L("c1").from, go = at("c1", 0.55);
  const bx = gz(f, go, go + 70, 250, 560, "power2.in");
  const bs = gz(f, go, go + 70, 0.62, 1.15, "power2.in");
  return (
    <Frame s={gz(f, s0, go, 1.1, 1.3)} ox={540} oy={1450} rot={f > go ? Math.sin(f * 1.7) * 0.9 : 0}>
      <Forest f={f} red={f > go ? 1 : 0} pan={f > go ? Math.sin(f) * 6 : 0}
        who={<><Bear x={bx} g={G - 120 + (bs - 0.62) * 200} s={bs} f={f} flip run={f > go ? 1.2 : 0} head={gz(f, s0 + 20, go, 0, 22)} roar={f > go ? 0.7 : 0} /><Tomas f={f} x={760} e="shock" pose="armsUp" /></>}
        front={<Dust f={f} t0={go} x={bx - 100} y={G} dir={-1} />} />
    </Frame>
  );
};
const shChargeOver = (f: number) => (
  <AbsoluteFill>
    {shCharge(f)}
    <Banner f={f} start={at("c1", 0.55)} text="¡CARGA!" y={400} size={150} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={TriangleAlert} bg={MUST} size={120} />} />
  </AbsoluteFill>
);
// -- frena a pocos metros: era un farol
const shBluff = (f: number) => {
  const s0 = L("c2").from, stop = at("c2", 0.62);
  const bx = gz(f, s0, stop, 120, 470, "power3.out");
  return (
    <Frame s={1.15} ox={600} oy={1480}>
      <Forest f={f} red={f < stop ? 1 : 0}
        who={<><Bear x={bx} g={G} s={0.85} f={f} flip run={f < stop ? 1 : 0} head={f < stop ? 18 : -6} roar={f < stop ? 0.5 : 0} /><Tomas f={f} x={860} e={f > stop + 20 ? "sly" : "shock"} pose="armsUp" shake={f < stop ? 2 : 0} /></>}
        front={<><Dust f={f} t0={stop - 14} x={bx + 160} y={G} /><Amigo f={f} x={1000} g={G + 260} s={0.5} e="shock" pose="armsUp" /></>} />
    </Frame>
  );
};
const shBluffOver = (f: number) => {
  const stop = at("c2", 0.62);
  return (
    <AbsoluteFill>
      {shBluff(f)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", transform: `rotate(-8deg) scale(${gz(f, stop + 20, stop + 34, 3, 1, "back.out(1.6)")})`, opacity: gz(f, stop + 20, stop + 26, 0, 1) }}>
        <div style={{ padding: "10px 50px", border: `18px solid ${RED}`, borderRadius: 30, fontFamily: DISPLAY, fontSize: 150, color: RED }}>¡FAROL!</div>
      </div>
    </AbsoluteFill>
  );
};
// -- vuelve: Tomás se tumba (vista cenital) — boca abajo, mochila, manos en la nuca, piernas abiertas
const shDown = (f: number) => {
  const s0 = L("d1").from;
  const arms = gz(f, at("d1", 0.45), at("d1", 0.62), 0, 1, "power2.inOut");
  const legs = gz(f, at("d1", 0.75), at("d1", 0.9), 0, 1, "power2.inOut");
  const by = gz(f, s0, at("d1", 0.4), -500, 110, "power1.out");
  return (
    <Ground f={f}>
      <BearTop x={540} y={by} rot={180} s={0.9} sniff={Math.sin(f / 6)} />
      <TomasTop x={540} y={1150} s={1.05} arms={arms} legs={legs} />
      <Tag f={f} t0={at("d1", 0.3)} x={480} y={1100} tx={260} ty={880} text="BOCA ABAJO" />
      <Tag f={f} t0={at("d1", 0.38)} x={600} y={1060} tx={820} ty={1080} text="CON MOCHILA" c={TEAL} />
      <Tag f={f} t0={at("d1", 0.55)} x={460} y={950} tx={260} ty={1280} text="MANOS EN LA NUCA" c={CORAL} />
      <Tag f={f} t0={at("d1", 0.8)} x={640} y={1480} tx={820} ty={1440} text="PIERNAS ABIERTAS" c={OK} />
    </Ground>
  );
};
const shDownOver = (f: number) => (
  <AbsoluteFill>
    {shDown(f)}
    <Banner f={f} start={L("d1").from + 6} text="¡VUELVE!" y={330} size={110} color={RED} rot={-4} font={DISPLAY} icon={<Badge icon={PawPrint} bg={MUST} size={110} />} />
  </AbsoluteFill>
);
// -- le huele, le empuja, se aburre y se marcha
const shSniff = (f: number) => {
  const s0 = L("d2").from, push = at("d2", 0.25), go = at("d2", 0.5);
  const jig = f > push && f < push + 24 ? Math.sin(f * 1.6) * 26 : 0;
  const bx = gz(f, go, at("d2", 0.8), 540, 1300, "power1.in");
  const rot = gz(f, go - 20, go + 10, 180, 90);
  return (
    <Ground f={f}>
      <TomasTop x={540} y={1150} s={1.05} arms={1} legs={1} jig={jig} />
      <BearTop x={bx} y={gz(f, s0, push, 300, 420)} rot={rot} s={0.9} sniff={f < go ? Math.sin(f / 4) : 0} />
      {f > s0 + 10 && f < go ? [0, 1, 2].map((i) => <text key={i} x={660 + i * 50} y={620 - ((f + i * 12) % 36) * 2} fontFamily={DISPLAY} fontSize={56} fill={CREAM} stroke={INK} strokeWidth={4} paintOrder="stroke">sniff</text>) : null}
    </Ground>
  );
};
const shSniffOver = (f: number) => {
  const wait = at("d2", 0.75);
  const secs = Math.min(5, Math.floor(Math.max(0, f - wait) / 12));
  return (
    <AbsoluteFill>
      {shSniff(f)}
      <Txt x={540} y={520} s={130} c={MUST} f={f} at0={at("d2", 0.5)} rot={-5}>SE ABURRE</Txt>
      {f > wait ? <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 18, alignItems: "center", fontFamily: DISPLAY, fontSize: 90, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><Timer size={90} color={CREAM} strokeWidth={3} />ESPERA… {secs + 1} MIN</div> : null}
    </AbsoluteFill>
  );
};
// -- respuesta: ¡NUNCA! y depende del oso
const shAnswer = (f: number) => {
  const s0 = L("z1").from, split = at("z1", 0.3);
  return (
    <V bg={TEAL}>
      <Star x={540} y={1000} r={560} n={18} c={TEAL2} w={12} f={f} />
      <g transform={`translate(540,${f > split ? 420 : 820}) rotate(-8) scale(${gz(f, s0 + 30, s0 + 44, 3, f > split ? 0.5 : 1, "back.out(1.6)")})`} opacity={gz(f, s0 + 30, s0 + 36, 0, 1)}>
        <rect x={-330} y={-110} width={660} height={220} rx={30} fill="none" stroke={RED} strokeWidth={20} />
        <text x={0} y={60} textAnchor="middle" fontFamily={DISPLAY} fontSize={170} fill={RED}>¡NUNCA!</text>
      </g>
      {f > split ? (
        <>
          <rect x={0} y={540} width={540} height={1380} fill={BROWN} opacity={0.35} />
          <rect x={540} y={540} width={540} height={1380} fill={INK} opacity={0.35} />
          <path d="M540 540 L540 1920" stroke={INK} strokeWidth={10} />
          <g transform={`translate(0,${gz(f, split, split + 20, 600, 0, "back.out(1.4)")})`}><Bear x={300} g={1060} s={0.62} f={f} hump /></g>
          <g transform={`translate(0,${gz(f, split + 8, split + 28, 600, 0, "back.out(1.4)")})`}><Bear x={830} g={1060} s={0.55} f={f} c={BLACKB} c2="#1A1513" hump={false} /></g>
          <text paintOrder="stroke" x={270} y={680} textAnchor="middle" fontFamily={DISPLAY} fontSize={90} fill={CREAM} stroke={INK} strokeWidth={6}>PARDO</text>
          <text paintOrder="stroke" x={810} y={680} textAnchor="middle" fontFamily={DISPLAY} fontSize={90} fill={CREAM} stroke={INK} strokeWidth={6}>NEGRO</text>
        </>
      ) : null}
    </V>
  );
};
const shAnswerOver = (f: number) => {
  const a = at("z1", 0.42), b = at("z1", 0.72);
  const card = (t: string, I: React.ElementType, c: string, x: number, t0: number) => (
    <div style={{ position: "absolute", left: x, top: 1160, width: 460, transform: `scale(${gz(f, t0, t0 + 18, 0, 1, "elastic.out(1,0.5)")}) rotate(${x < 500 ? -3 : 3}deg)`, padding: "22px 0", borderRadius: 28, background: c, border: `10px solid ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, fontFamily: DISPLAY, fontSize: 58, lineHeight: 1.05, textAlign: "center", color: CREAM, WebkitTextStroke: `3px ${INK}`, paintOrder: "stroke fill" }}>
      <I size={80} color={CREAM} strokeWidth={3} />{t}
    </div>
  );
  return (
    <AbsoluteFill>
      {shAnswer(f)}
      {f > a ? card("HAZTE EL MUERTO", Shield, OK, 40, a) : null}
      {f > b ? card("¡PELEA! A LA CARA", Swords, RED, 580, b) : null}
    </AbsoluteFill>
  );
};
// -- pregunta final
const shAsk = (f: number) => {
  const z = L("z2").from;
  return (
    <AbsoluteFill>
      <Forest f={f} who={<><Bear x={250} g={G - 120} s={0.62} f={f} flip head={-6} /><Tomas f={f} x={720} e="sly" pose="shrug" /></>} />
      <AbsoluteFill style={{ background: "#1C181688" }} />
      {([["CORRER", CORAL, 70, ThumbsDown], ["HACERME EL MUERTO", OK, 560, ThumbsUp]] as const).map(([t, c, x, I], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 420 + (tB(f + i * 4) ? 10 : 0), width: 450, height: 240, transform: `scale(${gz(f, z + 8 + i * 9, z + 38 + i * 9, 0, 1, "elastic.out(1,0.45)")}) rotate(${i ? 4 : -4}deg)`, borderRadius: 30, background: c, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 20px", textAlign: "center", fontFamily: DISPLAY, fontSize: 60, lineHeight: 1.05, color: CREAM, WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}><I size={64} color={CREAM} strokeWidth={3} />{t}</div>
      ))}
      <CommentChip f={f} start={z + 20} text="¿Tú qué harías?" y={1000} font={DISPLAY} icon={<MessageCircle size={56} color={INK} strokeWidth={3} />} />
    </AbsoluteFill>
  );
};

// ======================= escenas =======================
const Hook: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shBurstOver], [at("h1", 0.55), shFaceOver], [L("h2").from, shFriendOver], [at("h2", 0.7), shTease]]} />;
const Corre: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shRace], [L("a2").from, shPrey]]} />;
const Arbol: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shTreeOver]]} />;
const Quieto: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shStill]]} />;
const Carga: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shChargeOver], [L("c2").from, shBluffOver]]} />;
const Muerto: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shDownOver], [L("d2").from, shSniffOver]]} />;
const Final: React.FC<S> = ({ f }) => <Shots f={f} list={[[0, shAnswerOver], [L("z2").from, shAsk]]} />;
const SCENES: Record<string, React.FC<S>> = { hook: Hook, corre: Corre, arbol: Arbol, quieto: Quieto, carga: Carga, muerto: Muerto, final: Final };
const ORDER = ["hook", "corre", "arbol", "quieto", "carga", "muerto", "final"];

export const OsoShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  return (
    <ShortShell
      f={f} S="s16" lines={LINES} scenes={SCENES} order={ORDER} sfx={[]} shrinkAt={-30} mixed cam intro={false} total={TOTAL_FRAMES} tint="#3F6B38" font={DISPLAY}
      title={<>¿Qué hacer si te persigue un <span style={{ color: MUST }}>oso</span>?</>}
    />
  );
};
export const OsoComposition = () => <Composition id="ShortOso" component={OsoShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;

/** Portada: el oso rugiendo encima de Tomás y la amenaza en grande. */
const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Frame s={1.3} ox={540} oy={1450}>
        <Forest f={40} red={0.6} who={<><Bear x={830} g={G - 40} s={1.0} f={40} run={1} roar={1} head={-4} /><Tomas f={40} x={210} e="shock" pose="armsUp" /></>} />
      </Frame>
      <AbsoluteFill style={{ background: "linear-gradient(#1C1816cc, #1C181600 38%)" }} />
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 170, lineHeight: 0.95, color: CORAL, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-4deg)" }}>UN OSO TE<br />PERSIGUE…</div>
      <div style={{ position: "absolute", bottom: 120, left: 140, right: 140, padding: "26px 0", borderRadius: 30, background: MUST, border: `10px solid ${INK}`, textAlign: "center", fontFamily: DISPLAY, fontSize: 110, color: CREAM, WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill", transform: "rotate(2deg)" }}>¿CORRES?</div>
    </AbsoluteFill>
  );
};
export const PortadaOsoComposition = () => <Composition id="PortadaOso" component={Portada} durationInFrames={1} fps={FPS} width={VW} height={VH} />;
