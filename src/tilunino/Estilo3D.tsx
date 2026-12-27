// Muestra de estilo 3D (Tilunino, «Isla Musical»): saludo, verso del rojo y estribillo, sincronizados con la canción real.
// Sin texto en pantalla; cámara cinematográfica (grúa, cortes, contrapicado, seguimiento) y expresiones exageradas.
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TL } from "./Pandilla";
import { Cam, ColorBall, Fresa3D, Globo3D, Isla, Lupe3D, Luces, Mood, Nino3D, Splash, Tito3D, Tomate3D, squash } from "./Mundo3D";

type V3 = [number, number, number];
const FPS = 30, BEAT = (FPS * 60) / 108;
const bounce = (f: number, a: number) => Math.abs(Math.sin((Math.PI * f) / BEAT)) * a;
const sing = (f: number) => (Math.floor(f / 5) % 3 === 0 ? 0.1 : 0.55 + 0.45 * Math.abs(Math.sin(f / 3)));
const blink = (f: number) => f % 95 < 4;
const pop = (f: number, at: number) => spring({ frame: f - at, fps: FPS, config: { damping: 9, stiffness: 150 } });
const ease = { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
/** Movimiento de cámara suave entre dos posiciones. */
const mv = (f: number, a: number, b: number, p0: V3, p1: V3): V3 => p0.map((v, i) => interpolate(f, [a, b], [v, p1[i]], ease)) as V3;
const moodAt = (f: number, spans: [number, number, Mood][]): Mood => spans.find(([a, b]) => f >= a && f < b)?.[2] ?? "normal";

const Escenario: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={1920} height={1080} shadows dpr={2} gl={{ alpha: true, antialias: true }} style={{ position: "absolute", inset: 0, background: "linear-gradient(#7CC8F2 0%, #BFE6FB 55%, #FFE9D6 100%)" }}>
    <fog attach="fog" args={["#D9EFFB", 35, 110]} />
    <Luces />
    {children}
  </ThreeCanvas>
);

// 1.0 s → 4.3 s: «¡Hola, amigos! Soy Tito». Grúa que baja desde un plano general hasta Tito.
const Saludo = () => {
  const f = useCurrentFrame();
  const g = f + 30; // fotograma de la canción (para el pulso)
  const pos = f < 45 ? mv(f, 0, 45, [3.5, 6, 13], [0.6, 2.3, 6]) : mv(f, 45, 100, [0.6, 2.3, 6], [0.2, 2.25, 5.2]);
  const look = mv(f, 0, 45, [0, 1.2, 0], [0, 1.9, 0]);
  return (
    <AbsoluteFill>
      <Escenario>
        <Cam pos={pos} look={look} />
        <Isla f={f} beat={g / BEAT} />
        <Tito3D p={[0, bounce(g, 0.15), 0]} sq={squash((g / BEAT) % 1)} wave={0.7 + Math.sin(f / 3) * 0.8} tilt={Math.sin(f / 9) * 0.12}
          blink={blink(f + 50)} sing={f > 12 ? sing(f) : 0} mood={moodAt(f, [[42, 66, "feliz"]])} />
      </Escenario>
    </AbsoluteFill>
  );
};

// 10.6 s → 19.8 s: fresa, tomate y el globo que sube y se va. Tres planos con cortes.
const Rojo = () => {
  const f = useCurrentFrame();
  const g = f + 318;
  const at = (s: number) => Math.round((s - 10.6) * FPS);
  const sube = Math.max(0, f - at(18.0));
  const globoY = 2.1 + sube * 0.05;
  let pos: V3, look: V3;
  if (f < 100) [pos, look] = [mv(f, 0, 100, [0.2, 2.4, 9], [0.6, 2.2, 7.8]), [0, 1.6, 0]];
  else if (f < 175) [pos, look] = [mv(f, 100, 175, [0.9, 0.6, 7.2], [0.5, 0.65, 6.6]), [-0.2, 1.7, 0]]; // contrapicado
  else [pos, look] = [[0.4, 2.2 + sube * 0.02, 10], [1.4, 1.6 + Math.max(0, globoY - 2.1) * 0.75, 0]]; // sigue al globo
  const mood = moodAt(f, [[at(12.44), at(12.44) + 22, "sorpresa"], [at(12.44) + 22, at(13.4), "feliz"], [at(14.46), at(14.46) + 20, "sorpresa"], [at(18.0), 276, "feliz"]]);
  return (
    <AbsoluteFill>
      <Escenario>
        <Cam pos={pos} look={look} />
        <Isla f={f} beat={g / BEAT} />
        <Tito3D p={[-2.4, bounce(g, 0.12), 0.6]} ry={0.45} sq={squash((g / BEAT) % 1)} wave={0.3 + Math.sin(f / 5) * 0.4} tilt={Math.sin(f / 10) * 0.1}
          blink={blink(f)} sing={sing(f)} mood={mood} look={f >= 175 ? [0.6, 1] : [0.7, 0]} />
        <Splash p={[-0.2, 1.5, 0.5]} c={TL.RED} t={f - at(12.44)} />
        <Splash p={[1.6, 1.4, 0.5]} c={TL.RED} t={f - at(14.46)} />
        <Splash p={[3.3, 2.1, 0.3]} c={TL.RED} t={f - at(16.7)} />
        <group scale={pop(f, at(12.44))}><Fresa3D p={[-0.2, 1.5 + bounce(g + 4, 0.15), 0.5]} s={1.15} /></group>
        <group scale={pop(f, at(14.46))}><Tomate3D p={[1.6, 1.4 + bounce(g + 8, 0.15), 0.5]} s={1.2} /></group>
        <group scale={pop(f, at(16.7))}><Globo3D p={[3.3 + sube * 0.01, globoY, 0.3]} s={1.1} t={f} /></group>
      </Escenario>
    </AbsoluteFill>
  );
};

// 28.9 s → 33.6 s: estribillo. La cámara rodea al grupo.
const Estribillo = () => {
  const f = useCurrentFrame();
  const g = f + 867;
  const at = (s: number) => Math.round((s - 28.9) * FPS);
  const a = interpolate(f, [0, 140], [-0.45, 0.3], ease);
  const balls: [string, number, number][] = [[TL.RED, -2.4, 29.1], [TL.YELLOW, 0, 30.2], [TL.BLUE, 2.4, 30.9]];
  const mood = moodAt(f, [[at(30.9) + 4, at(31.5) + 6, "feliz"], [at(33.12), 140, "feliz"]]);
  return (
    <AbsoluteFill>
      <Escenario>
        <Cam pos={[Math.sin(a) * 12.5, 3.1, Math.cos(a) * 12.5]} look={[0, 2.4, 0]} />
        <Isla f={f} beat={g / BEAT} />
        {balls.map(([c, x, s], i) => (
          <group key={c} scale={pop(f, at(s))} position={[x, 4.6 + bounce(g + i * 5, 0.35), -0.5]}>
            <ColorBall p={[0, 0, 0]} c={c} s={0.75} blink={blink(f + i * 30)} sing={sing(f + i * 7)} />
          </group>
        ))}
        {balls.map(([c, x, s]) => <Splash key={"s" + c} p={[x, 4.6, -0.5]} c={c} t={f - at(s)} />)}
        <Tito3D p={[-3.4, bounce(g, 0.15), 0.8]} ry={0.3} s={0.9} sq={squash((g / BEAT) % 1)} wave={0.5 + Math.sin(f / 3.5) * 0.7} tilt={Math.sin(f / 8) * 0.14}
          blink={blink(f + 10)} sing={sing(f)} mood={mood} look={[0.3, 0.8]} />
        <mesh position={[0, 0.35, 1]} castShadow receiveShadow><cylinderGeometry args={[0.55, 0.6, 0.7, 32]} /><meshStandardMaterial color="#9A6A3E" roughness={0.8} /></mesh>
        <mesh position={[0, 1.55, 1]}><sphereGeometry args={[0.85, 64, 48]} /><meshPhysicalMaterial color="#DDF3FF" transparent opacity={0.28} roughness={0.02} clearcoat={1} /></mesh>
        <Nino3D p={[Math.sin(f / 14) * 0.15, 1.5 + bounce(g + 8, 0.08), 1]} s={0.42} swim={f / 4} blink={blink(f + 60)} />
        <Lupe3D p={[3.4, bounce(g + 4, 0.1), 0.4]} ry={-0.35} s={0.85} nod={Math.sin(f / 4)} tilt={Math.sin(f / 9) * 0.1} blink={blink(f + 40)} sing={sing(f + 3)} mood={mood} />
      </Escenario>
    </AbsoluteFill>
  );
};

const SONG = staticFile("tilunino/k01.mp3");
const Muestra3D = () => (
  <AbsoluteFill style={{ background: "#9FD8F7" }}>
    <Sequence durationInFrames={100}><Audio src={SONG} startFrom={30} /><Saludo /></Sequence>
    <Sequence from={100} durationInFrames={276}><Audio src={SONG} startFrom={318} /><Rojo /></Sequence>
    <Sequence from={376}><Audio src={SONG} startFrom={867} /><Estribillo /></Sequence>
  </AbsoluteFill>
);

export const Estilo3DComposition = () => <Composition id="TiluninoEstilo3D" component={Muestra3D} durationInFrames={516} fps={FPS} width={1920} height={1080} />;

/** Plano de revisión de objetos (primer plano, sin animación). */
const Objetos = () => (
  <AbsoluteFill>
    <Escenario>
      <Cam pos={[0, 1.6, 4.2]} look={[0, 1.35, 0]} />
      <Isla f={0} beat={0} />
      <Fresa3D p={[-1.3, 1.4, 0.5]} s={1.1} />
      <Tomate3D p={[0, 1.35, 0.5]} s={1.1} />
      <Globo3D p={[1.35, 1.65, 0.5]} s={0.9} t={0} />
    </Escenario>
  </AbsoluteFill>
);
export const ObjetosComposition = () => <Composition id="TiluninoObjetos" component={Objetos} durationInFrames={1} fps={FPS} width={1920} height={1080} />;
