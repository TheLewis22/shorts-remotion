// Tilunino en 3D (Three.js vía @remotion/three). Mundo propio: la «Isla Musical», una isla flotante con un xilófono
// gigante cuyas teclas se encienden al ritmo, flores con forma de nota musical y un arcoíris de solo rojo, amarillo y azul.
// Acabado de juguete de vinilo: material con barniz (clearcoat), reflejos de entorno y luz de contorno.
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { TL } from "./Pandilla";
import { bumpEscamas, bumpPiel, bumpPlumas, texCesped, texCorteza, texHojas, texMadera, texTierra } from "./Texturas";

const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

type V3 = [number, number, number];
type Tex = { bump?: THREE.Texture; bs?: number };
const Mat: React.FC<{ c: string; r?: number; e?: number; o?: number; cc?: number } & Tex> = ({ c, r = 0.42, e = 0, o, cc = 0.5, bump, bs = 1 }) => (
  <meshPhysicalMaterial color={c} roughness={r} metalness={0} clearcoat={cc} clearcoatRoughness={0.35} sheen={0.6} sheenColor="#FFFFFF" sheenRoughness={0.5} emissive={c} emissiveIntensity={e} transparent={o !== undefined} opacity={o ?? 1} bumpMap={bump ?? null} bumpScale={bs} />
);
const Ball: React.FC<{ p: V3; s: V3 | number; c: string; r?: number; rot?: V3; o?: number; e?: number; shadow?: boolean } & Tex> = ({ p, s, c, r, rot, o, e, shadow = true, bump, bs }) => (
  <mesh position={p} scale={s} rotation={rot} castShadow={shadow} receiveShadow>
    <sphereGeometry args={[1, 64, 48]} />
    <Mat c={c} r={r ?? 0.5} o={o} e={e} bump={bump} bs={bs} cc={bump ? 0.1 : 0.2} />
  </mesh>
);
const Cone: React.FC<{ p: V3; r: number; h: number; c: string; rot?: V3; s?: V3 }> = ({ p, r, h, c, rot, s }) => (
  <mesh position={p} rotation={rot} scale={s} castShadow>
    <coneGeometry args={[r, h, 48]} />
    <Mat c={c} />
  </mesh>
);
const Cyl: React.FC<{ p: V3; r: number; h: number; c: string; rot?: V3; r2?: number }> = ({ p, r, h, c, rot, r2 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, 40]} />
    <Mat c={c} r={0.55} cc={0.2} />
  </mesh>
);

export type Mood = "normal" | "feliz" | "sorpresa";
/** Ojo grande: blanco, iris con anillo más claro, pupila y dos brillos. «feliz» = ojo cerrado en arco (^), «sorpresa» = más grande. */
const Eye: React.FC<{ p: V3; r: number; iris?: string; blink?: boolean; look?: [number, number]; mood?: Mood }> = ({ p, r, iris = "#6B3A1E", blink, look = [0, 0], mood = "normal" }) => {
  if (mood === "feliz") {
    return (
      <group position={p}>
        <mesh position={[0, -r * 0.15, r * 0.92]}>
          <torusGeometry args={[r * 0.6, r * 0.14, 16, 48, Math.PI]} />
          <meshStandardMaterial color="#2A1E1A" roughness={0.4} />
        </mesh>
      </group>
    );
  }
  const k = mood === "sorpresa" ? 1.15 : 1;
  const [lx, ly] = [look[0] * r * 0.25, look[1] * r * 0.25];
  return (
    <group position={p} scale={[k, blink ? 0.08 : k, k]}>
      <Ball p={[0, 0, 0]} s={r} c="#FFFFFF" r={0.15} />
      <Ball p={[lx, ly, r * 0.6]} s={[r * 0.64, r * 0.64, r * 0.44]} c={iris} r={0.2} shadow={false} />
      <Ball p={[lx, ly - r * 0.1, r * 0.72]} s={[r * 0.5, r * 0.4, r * 0.36]} c="#C27A3A" r={0.2} o={0.55} shadow={false} />
      <Ball p={[lx * 1.08, ly * 1.08, r * 0.86]} s={mood === "sorpresa" ? [r * 0.24, r * 0.24, r * 0.2] : [r * 0.34, r * 0.34, r * 0.2]} c="#100A08" r={0.15} shadow={false} />
      <Ball p={[r * 0.22, r * 0.26, r * 0.99]} s={r * 0.16} c="#FFFFFF" r={0.05} e={0.6} shadow={false} />
      <Ball p={[-r * 0.16, -r * 0.2, r * 0.99]} s={r * 0.07} c="#FFFFFF" r={0.05} e={0.6} shadow={false} />
    </group>
  );
};

/** Sombra de contacto suave bajo un personaje (da sensación de luz global). */
const Contacto: React.FC<{ r: number }> = ({ r }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
    <circleGeometry args={[r, 48]} />
    <meshBasicMaterial color="#3A2A1A" transparent opacity={0.22} depthWrite={false} />
  </mesh>
);

/** Estirar y aplastar al rebotar: sube estirado, aterriza aplastado. ph = fase 0..1 del pulso. */
export const squash = (ph: number, k = 0.08): V3 => {
  const s = Math.cos(ph * Math.PI * 2) * k; // +k en el suelo (aplastado), -k en el aire (estirado)
  return [1 + s * 0.6, 1 - s, 1 + s * 0.6];
};

type CharP = { p?: V3; s?: number; ry?: number; blink?: boolean; look?: [number, number]; mood?: Mood; tilt?: number };

/** Tito, el búho (proporción chibi: cabeza grande). Pies en y=0, alto ≈ 3.0. Seña: pajarita roja. */
export const Tito3D: React.FC<CharP & { wave?: number; sing?: number; sq?: V3 }> = ({ p = [0, 0, 0], s = 1, ry = 0, wave = 0, blink, sing = 0, look, sq = [1, 1, 1], mood = "normal", tilt = 0 }) => {
  const open = mood === "sorpresa" ? 1 : sing;
  return (
    <group position={p} scale={s} rotation={[0, ry, 0]}>
      <Contacto r={0.9} />
      <group scale={sq}>
        {/* cuerpo pequeño */}
        <Ball p={[0, 0.62, 0]} s={[0.72, 0.64, 0.64]} c={TL.ORANGE} r={0.55} bump={bumpPlumas(2)} bs={0.9} />
        <Ball p={[0, 0.58, 0.3]} s={[0.5, 0.48, 0.38]} c={TL.CREAM} r={0.6} />
        {[[-0.16, 0.72], [0.16, 0.72], [0, 0.52], [-0.26, 0.5], [0.26, 0.5]].map(([x, y], i) => {
          const z = 0.3 + 0.38 * Math.sqrt(Math.max(0, 1 - (x / 0.5) ** 2 - ((y - 0.58) / 0.48) ** 2));
          return <Ball key={i} p={[x, y, z - 0.01]} s={[0.09, 0.05, 0.02]} c="#F2C79A" shadow={false} />;
        })}
        {/* peto vaquero azul con tirantes y botones */}
        <mesh position={[0, 0.62, 0]} scale={[0.745, 0.665, 0.665]} castShadow receiveShadow>
          <sphereGeometry args={[1, 48, 24, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
          <meshPhysicalMaterial color="#3F7FD0" roughness={0.75} sheen={0.5} sheenColor="#BFD8FF" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.72, 0.52]} rotation={[-0.35, 0, 0]} castShadow><boxGeometry args={[0.46, 0.32, 0.05]} /><meshPhysicalMaterial color="#3F7FD0" roughness={0.75} sheen={0.5} /></mesh>
        <Ball p={[0, 0.72, 0.565]} s={[0.1, 0.07, 0.02]} c="#FFD34D" shadow={false} />
        {[-1, 1].map((k) => (
          <group key={k}>
            <mesh position={[k * 0.2, 0.98, 0.32]} rotation={[-0.9, 0, k * 0.15]}><boxGeometry args={[0.08, 0.5, 0.03]} /><meshPhysicalMaterial color="#3F7FD0" roughness={0.75} /></mesh>
            <Ball p={[k * 0.19, 0.86, 0.53]} s={0.035} c="#FFD34D" shadow={false} />
          </group>
        ))}
        {/* alas */}
        <group position={[-0.62, 0.85, 0]} rotation={[0, 0, Math.sin(wave) * 0.15]}>
          <Ball p={[-0.08, -0.25, 0]} s={[0.16, 0.38, 0.3]} c={TL.ORANGE2} rot={[0, 0, 0.3]} />
        </group>
        <group position={[0.62, 0.85, 0]} rotation={[0, 0, wave]}>
          <Ball p={[0.08, -0.25, 0]} s={[0.16, 0.38, 0.3]} c={TL.ORANGE2} rot={[0, 0, -0.3]} />
        </group>
        {/* pajarita roja: su seña */}
        <Ball p={[-0.14, 1.12, 0.5]} s={[0.14, 0.09, 0.06]} rot={[0, 0, 0.3]} c={TL.RED} />
        <Ball p={[0.14, 1.12, 0.5]} s={[0.14, 0.09, 0.06]} rot={[0, 0, -0.3]} c={TL.RED} />
        <Ball p={[0, 1.12, 0.54]} s={0.05} c={TL.RED} />
        {/* cabeza grande, se inclina al ritmo */}
        <group position={[0, 1.1, 0]} rotation={[0, 0, tilt]}>
          <Ball p={[0, 0.8, 0]} s={[1.05, 0.95, 0.92]} c={TL.ORANGE} r={0.55} bump={bumpPlumas(3)} bs={0.8} />
          <Cone p={[-0.62, 1.62, 0]} r={0.24} h={0.55} c={TL.ORANGE2} rot={[0, 0, 0.5]} />
          <Cone p={[0.62, 1.62, 0]} r={0.24} h={0.55} c={TL.ORANGE2} rot={[0, 0, -0.5]} />
          {[-0.12, 0, 0.12].map((x, i) => <Ball key={i} p={[x, 1.72 + (i === 1 ? 0.06 : 0), 0.1]} s={[0.07, 0.2, 0.07]} rot={[0, 0, -x * 3]} c={TL.ORANGE2} />)}
          <Eye p={[-0.39, 0.9, 0.58]} r={0.38} blink={blink} look={look} mood={mood} />
          <Eye p={[0.39, 0.9, 0.58]} r={0.38} blink={blink} look={look} mood={mood} />
          <Ball p={[-0.7, 0.5, 0.55]} s={[0.17, 0.11, 0.05]} c={TL.PINK} shadow={false} />
          <Ball p={[0.7, 0.5, 0.55]} s={[0.17, 0.11, 0.05]} c={TL.PINK} shadow={false} />
          {/* cejas: arriba con sorpresa o al cantar */}
          <Ball p={[-0.42, 1.38 + open * 0.08, 0.66]} s={[0.15, 0.035, 0.05]} rot={[0, 0, -0.12]} c={TL.ORANGE2} shadow={false} />
          <Ball p={[0.42, 1.38 + open * 0.08, 0.66]} s={[0.15, 0.035, 0.05]} rot={[0, 0, 0.12]} c={TL.ORANGE2} shadow={false} />
          {/* pico de dos partes */}
          <Cone p={[0, 0.6, 0.93]} r={0.1} h={0.22} c={TL.YELLOW} rot={[Math.PI / 2 + 0.5, 0, 0]} />
          <Boca p={[0, 0.42, 0.8]} w={0.24} open={mood === "feliz" ? Math.max(0.5, open) : open} rx={-0.35} />
        </group>
      </group>
      <Ball p={[-0.28, 0.05, 0.35]} s={[0.16, 0.07, 0.22]} c={TL.YELLOW} />
      <Ball p={[0.28, 0.05, 0.35]} s={[0.16, 0.07, 0.22]} c={TL.YELLOW} />
    </group>
  );
};

/** Boca sonriente abierta (forma de D) con lengua: la expresión que más engancha a los peques. open 0..1. */
export const Boca: React.FC<{ p: V3; w: number; open: number; rx?: number }> = ({ p, w, open, rx = 0 }) => {
  const h = w * (0.35 + open * 0.55);
  return (
    <group position={p} rotation={[rx, 0, 0]}>
      <mesh scale={[w, h, w * 0.35]}>
        <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshPhysicalMaterial color="#8A1E2A" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -h * 0.62, w * 0.12]} scale={[w * 0.55, h * 0.32, w * 0.2]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshPhysicalMaterial color="#FF7A8A" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, w * 0.02]} scale={[w * 1.02, w * 0.06, w * 0.36]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshPhysicalMaterial color="#5A1018" roughness={0.5} />
      </mesh>
    </group>
  );
};

/** Lupe, la jirafa: de pie sobre dos patas, con vestido rosa y lazo (sus señas). Pies en y=0, alto ≈ 4.2. */
export const Lupe3D: React.FC<CharP & { nod?: number; sing?: number; wave?: number; sq?: V3 }> = ({ p = [0, 0, 0], s = 1, ry = 0, blink, nod = 0, look, mood = "normal", tilt = 0, sing = 0, wave = 0, sq = [1, 1, 1] }) => {
  const vestido = useMemo(() => {
    const g = new THREE.LatheGeometry([[0, 1.58], [0.36, 1.56], [0.42, 1.4], [0.46, 1.15], [0.6, 0.85], [0.74, 0.6], [0.72, 0.55], [0, 0.55]].map(([x, y]) => new THREE.Vector2(x, y)), 64);
    g.computeVertexNormals();
    return g;
  }, []);
  const open = mood === "sorpresa" ? 0.9 : mood === "feliz" ? Math.max(0.5, sing) : sing;
  return (
    <group position={p} scale={s} rotation={[0, ry, 0]}>
      <Contacto r={0.8} />
      <group scale={sq}>
        {/* patas */}
        {[-0.24, 0.24].map((x) => (
          <group key={x}>
            <Cyl p={[x, 0.42, 0]} r={0.13} r2={0.11} h={0.75} c={TL.YELLOW} />
            <Cyl p={[x, 0.07, 0.03]} r={0.15} h={0.14} c={TL.BROWN} />
          </group>
        ))}
        {/* vestido con cuello blanco y botones */}
        <mesh geometry={vestido} castShadow receiveShadow><meshPhysicalMaterial color="#FF8FB1" roughness={0.6} sheen={1} sheenColor="#FFFFFF" sheenRoughness={0.6} /></mesh>
        <mesh position={[0, 1.56, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.06, 16, 48]} /><meshPhysicalMaterial color="#FFFFFF" roughness={0.6} sheen={1} /></mesh>
        {[1.35, 1.15].map((y) => <Ball key={y} p={[0, y, 0.45 + (1.35 - y) * 0.06]} s={0.045} c="#FFFFFF" r={0.3} />)}
        <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.72, 0.03, 12, 64]} /><meshPhysicalMaterial color="#E86F96" roughness={0.6} /></mesh>
        {/* brazos */}
        <group position={[-0.42, 1.45, 0]} rotation={[0, 0, -0.35 + Math.sin(wave) * 0.1]}>
          <Cyl p={[0, -0.3, 0]} r={0.09} h={0.6} c={TL.YELLOW} />
          <Ball p={[0, -0.62, 0]} s={[0.12, 0.1, 0.12]} c={TL.BROWN} />
        </group>
        <group position={[0.42, 1.45, 0]} rotation={[0, 0, 0.35 + wave]}>
          <Cyl p={[0, -0.3, 0]} r={0.09} h={0.6} c={TL.YELLOW} />
          <Ball p={[0, -0.62, 0]} s={[0.12, 0.1, 0.12]} c={TL.BROWN} />
        </group>
        {/* cuello y cabeza grande */}
        <group position={[0, 1.55, 0.02]} rotation={[nod * 0.08, 0, tilt]}>
          <Cyl p={[0, 0.4, 0]} r={0.17} r2={0.2} h={0.8} c={TL.YELLOW} />
          {[0.25, 0.55].map((y, i) => <Ball key={i} p={[0, y, -0.17]} s={[0.06, 0.1, 0.08]} c={TL.BROWN} />)}
          <Ball p={[0.1, 0.45, 0.15]} s={[0.07, 0.07, 0.03]} c={TL.BROWN} shadow={false} />
          <group position={[0, 1.15, 0.1]} scale={1.55}>
            <Ball p={[0, 0, 0]} s={[0.55, 0.48, 0.5]} c={TL.YELLOW} r={0.55} bump={bumpPiel(3)} bs={1} />
            <Ball p={[0, -0.15, 0.38]} s={[0.4, 0.3, 0.3]} c="#FFE39A" />
            <Ball p={[-0.12, -0.06, 0.66]} s={0.035} c="#3A2418" shadow={false} />
            <Ball p={[0.12, -0.06, 0.66]} s={0.035} c="#3A2418" shadow={false} />
            <Boca p={[0, -0.22, 0.6]} w={0.17} open={open} rx={-0.25} />
            <Eye p={[-0.22, 0.12, 0.38]} r={0.18} blink={blink} look={look} mood={mood} />
            <Eye p={[0.22, 0.12, 0.38]} r={0.18} blink={blink} look={look} mood={mood} />
            {mood !== "feliz" && [-1, 1].map((k) => [0, 1, 2].map((j) => <Cyl key={`${k}${j}`} p={[k * (0.3 + j * 0.04), 0.3 - j * 0.03, 0.46]} r={0.012} h={0.08} c="#2A1E1A" rot={[0, 0, -k * (0.4 + j * 0.3)]} />))}
            <Ball p={[-0.38, -0.05, 0.35]} s={[0.08, 0.06, 0.03]} c={TL.PINK} shadow={false} />
            <Ball p={[0.38, -0.05, 0.35]} s={[0.08, 0.06, 0.03]} c={TL.PINK} shadow={false} />
            {[-1, 1].map((k) => (
              <group key={k}>
                <Cyl p={[k * 0.2, 0.55, -0.05]} r={0.05} h={0.35} c={TL.YELLOW2} rot={[0, 0, -k * 0.2]} />
                <Ball p={[k * 0.24, 0.74, -0.05]} s={0.09} c={TL.BROWN} />
                <Ball p={[k * 0.6, 0.15, -0.05]} s={[0.22, 0.09, 0.12]} c={TL.YELLOW2} rot={[0, 0, k * 0.4]} />
              </group>
            ))}
            <Ball p={[0.32, 0.42, 0.05]} s={[0.12, 0.08, 0.06]} rot={[0, 0, 0.5]} c={TL.PINK} />
            <Ball p={[0.5, 0.5, 0.05]} s={[0.12, 0.08, 0.06]} rot={[0, 0, -0.3]} c={TL.PINK} />
          </group>
        </group>
      </group>
    </group>
  );
};

/** Nino, el pez (de tres cuartos). Centro en p. */
export const Nino3D: React.FC<{ p?: V3; s?: number; ry?: number; blink?: boolean; swim?: number }> = ({ p = [0, 0, 0], s = 1, ry = -0.5, blink, swim = 0 }) => (
  <group position={p} scale={s} rotation={[0, ry, Math.sin(swim) * 0.08]}>
    <Ball p={[0, 0, 0]} s={[1.0, 0.7, 0.55]} c={TL.BLUE} r={0.3} bump={bumpEscamas(6)} bs={1.5} />
    <Ball p={[0.05, -0.25, 0.2]} s={[0.75, 0.38, 0.38]} c="#9BD6FA" />
    {/* rayas que abrazan el cuerpo */}
    {[0.15, 0.45].map((x) => {
      const k = Math.sqrt(1 - x * x);
      return (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.56 * k, 0.71 * k, 1]}>
          <torusGeometry args={[1, 0.06, 16, 64]} />
          <Mat c={TL.BLUE2} />
        </mesh>
      );
    })}
    <group position={[0.9, 0, 0]} rotation={[0, Math.sin(swim * 2) * 0.4, 0]}>
      <Cone p={[0.35, 0, 0]} r={0.5} h={0.7} c={TL.BLUE2} rot={[0, 0, Math.PI / 2]} s={[1, 1, 0.35]} />
    </group>
    <Ball p={[0.1, 0.68, 0]} s={[0.45, 0.28, 0.08]} c={TL.BLUE2} />
    <Ball p={[-0.1, -0.35, 0.45]} s={[0.25, 0.12, 0.05]} rot={[0, 0, -0.5 + Math.sin(swim * 2) * 0.3]} c={TL.BLUE2} />
    <Eye p={[-0.55, 0.18, 0.4]} r={0.24} blink={blink} iris="#1F3A5A" />
    <Ball p={[-0.85, -0.12, 0.3]} s={[0.12, 0.05, 0.05]} c="#1A2A3A" shadow={false} />
    <Ball p={[-0.35, -0.08, 0.5]} s={[0.1, 0.07, 0.03]} c={TL.PINK} shadow={false} />
  </group>
);

/** Bola de color con cara (estribillo). */
export const ColorBall: React.FC<{ p: V3; c: string; s?: number; blink?: boolean; sing?: number }> = ({ p, c, s = 1, blink, sing = 0 }) => (
  <group position={p} scale={s}>
    <Ball p={[0, 0, 0]} s={1} c={c} r={0.2} />
    <Eye p={[-0.32, 0.18, 0.78]} r={0.2} blink={blink} iris="#2A1E1A" />
    <Eye p={[0.32, 0.18, 0.78]} r={0.2} blink={blink} iris="#2A1E1A" />
    <Boca p={[0, -0.28, 0.9]} w={0.3} open={sing} rx={-0.3} />
    <Ball p={[-0.58, -0.15, 0.78]} s={[0.14, 0.09, 0.04]} c={TL.PINK} shadow={false} />
    <Ball p={[0.58, -0.15, 0.78]} s={[0.14, 0.09, 0.04]} c={TL.PINK} shadow={false} />
  </group>
);

// ---------------- objetos (modelados con forma real, acabado cartoon) ----------------
const v2 = (pts: number[][]) => new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48);
/** Pinta los vértices según la altura: abajo c0, arriba c1 a partir de y0. */
const gradY = (g: THREE.BufferGeometry, c0: string, c1: string, y0: number, y1: number) => {
  const a = new THREE.Color(c0), b = new THREE.Color(c1), pos = g.attributes.position, col = [];
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp((pos.getY(i) - y0) / (y1 - y0), 0, 1);
    const c = a.clone().lerp(b, t * t);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
};
const Hoja: React.FC<{ a: number; y: number; z: number; tilt: number; len: number; c?: string }> = ({ a, y, z, tilt, len, c = "#3E9B3A" }) => (
  <group rotation={[0, a, 0]}>
    <group position={[0, y, 0]} rotation={[tilt, 0, 0]}>
      <mesh position={[0, 0, z]} scale={[len * 0.32, 0.014, len]} castShadow>
        <sphereGeometry args={[1, 24, 12]} />
        <meshPhysicalMaterial color={c} roughness={0.5} clearcoat={0.3} />
      </mesh>
    </group>
  </group>
);

const FRESA_PERFIL = [[0, -0.6], [0.09, -0.55], [0.21, -0.42], [0.32, -0.22], [0.41, 0], [0.44, 0.15], [0.41, 0.28], [0.32, 0.37], [0.18, 0.42], [0.06, 0.43], [0, 0.41]];
export const Fresa3D: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => {
  const { geo, seeds } = useMemo(() => {
    const prof = v2(FRESA_PERFIL);
    const geo = gradY(new THREE.LatheGeometry(prof, 72), "#C8102E", "#F0646A", 0.2, 0.42);
    geo.computeVertexNormals();
    const rAt = (y: number) => { // radio del perfil a esa altura
      for (let i = 1; i < prof.length; i++) if (prof[i].y >= y) { const a = prof[i - 1], b = prof[i]; return a.x + ((y - a.y) / (b.y - a.y || 1)) * (b.x - a.x); }
      return 0;
    };
    const seeds: { pos: V3; a: number }[] = [];
    for (let row = 0; row < 13; row++) {
      const y = -0.52 + row * 0.066, r = rAt(y), n = Math.max(4, Math.round(r * 52));
      for (let k = 0; k < n; k++) {
        const a = ((k + (row % 2) * 0.5) / n) * Math.PI * 2;
        seeds.push({ pos: [Math.sin(a) * r * 0.99, y, Math.cos(a) * r * 0.99], a });
      }
    }
    return { geo, seeds };
  }, []);
  return (
    <group position={p} scale={s}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshPhysicalMaterial vertexColors roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.2} />
      </mesh>
      {seeds.map(({ pos, a }, i) => (
        <mesh key={i} position={pos} rotation={[0, a, 0]} scale={[0.013, 0.021, 0.012]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#E9CF5A" roughness={0.4} />
        </mesh>
      ))}
      {/* corona: cada hoja tiene un tramo plano encima y otro que cae sobre el «hombro» de la fresa */}
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2, d = (i % 2) * 0.03;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0, 0.455, 0.16]} rotation={[0.12, 0, 0]} scale={[0.07, 0.022, 0.17]} castShadow><sphereGeometry args={[1, 24, 12]} /><meshPhysicalMaterial color="#3E9B3A" roughness={0.5} clearcoat={0.3} /></mesh>
            <group position={[0, 0.42 - d, 0.31]} rotation={[0.95, 0, 0]}>
              <mesh position={[0, 0, 0.09]} scale={[0.055, 0.02, 0.12]} castShadow><sphereGeometry args={[1, 24, 12]} /><meshPhysicalMaterial color="#47A63F" roughness={0.5} clearcoat={0.3} /></mesh>
            </group>
          </group>
        );
      })}
      <Ball p={[0, 0.45, 0]} s={[0.1, 0.04, 0.1]} c="#3E9B3A" />
      <Cyl p={[0.01, 0.53, 0]} r={0.03} h={0.15} c="#4C8C2F" rot={[0, 0, -0.15]} />
    </group>
  );
};

export const Tomate3D: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 96, 64), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), th = Math.atan2(z, x);
      const k = 1 + 0.035 * Math.cos(5 * th) * (1 - y * y); // gajos
      let yy = y * 0.78;
      if (y > 0.8) yy -= (y - 0.8) * 0.45; // hueco de arriba
      pos.setXYZ(i, x * k, yy, z * k);
    }
    gradY(g, "#D41E1E", "#EE6A22", 0.35, 0.72);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={p} scale={s * 0.58}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshPhysicalMaterial vertexColors roughness={0.22} clearcoat={1} clearcoatRoughness={0.12} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => <Hoja key={i} a={(i / 6) * Math.PI * 2 + 0.3} y={0.74} z={0.28} tilt={0.05 - (i % 2) * 0.2} len={0.34} c="#3F8F2E" />)}
      <Cyl p={[0, 0.8, 0]} r={0.05} h={0.2} c="#4C8C2F" />
      <Ball p={[0, 0.9, 0]} s={[0.06, 0.03, 0.06]} c="#4C8C2F" />
    </group>
  );
};

const GLOBO_PERFIL = [[0, -0.7], [0.05, -0.69], [0.14, -0.62], [0.31, -0.46], [0.46, -0.22], [0.53, 0.05], [0.52, 0.3], [0.42, 0.5], [0.24, 0.63], [0, 0.68]];
export const Globo3D: React.FC<{ p: V3; s?: number; t?: number }> = ({ p, s = 1, t = 0 }) => {
  const geo = useMemo(() => { const g = new THREE.LatheGeometry(v2(GLOBO_PERFIL), 72); g.computeVertexNormals(); return g; }, []);
  const hilo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
    Array.from({ length: 8 }).map((_, i) => new THREE.Vector3(Math.sin(i * 1.3 + t / 9) * 0.06 * i * 0.5, -0.76 - i * 0.2, Math.cos(i * 1.1 + t / 11) * 0.04 * i * 0.5))), 64, 0.009, 6), [t]);
  return (
    <group position={p} scale={s}>
      <mesh geometry={geo} castShadow>
        <meshPhysicalMaterial color="#E0202A" roughness={0.15} clearcoat={1} clearcoatRoughness={0.05} sheen={0.4} sheenColor="#FF8A8A" />
      </mesh>
      <Ball p={[0, -0.72, 0]} s={[0.065, 0.05, 0.065]} c="#C8141E" r={0.2} />
      <mesh position={[0, -0.765, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.045, 0.018, 10, 24]} /><meshPhysicalMaterial color="#C8141E" roughness={0.25} clearcoat={1} /></mesh>
      <mesh geometry={hilo}><meshStandardMaterial color="#F4F0E8" roughness={0.7} /></mesh>
    </group>
  );
};

/** Salpicadura de pintura: gotas que salen del objeto al aparecer (firma de Tilunino: los colores «se pintan»). */
export const Splash: React.FC<{ p: V3; c: string; t: number }> = ({ p, c, t }) => {
  if (t < 0 || t > 22) return null;
  const k = t / 22;
  return (
    <group position={p}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2, v = 2.2 + ((i * 7) % 5) * 0.35;
        const x = Math.cos(a) * v * k, y = Math.sin(a) * v * k * 0.8 - 2.5 * k * k, z = Math.sin(a * 3) * 0.4 * k;
        return <Ball key={i} p={[x, y, z]} s={0.13 * (1 - k) + 0.02} c={c} shadow={false} />;
      })}
    </group>
  );
};

// ---------------- escenario: la Isla Musical ----------------
const KEYS = [TL.RED, TL.ORANGE, TL.YELLOW, TL.GREEN, TL.BLUE, TL.PURPLE, TL.PINK];
/** Nota musical (corchea) con forma de flor. */
const FlorNota: React.FC<{ p: V3; c: string; s?: number; sway: number }> = ({ p, c, s = 1, sway }) => (
  <group position={p} scale={s} rotation={[0, 0, Math.sin(sway) * 0.08]}>
    <Cyl p={[0.18, 0.75, 0]} r={0.04} h={1.5} c="#4E9A3A" />
    <Ball p={[0, 0.05, 0]} s={[0.24, 0.18, 0.18]} c={c} rot={[0, 0, 0.35]} />
    <Ball p={[0.32, 1.32, 0]} s={[0.22, 0.12, 0.06]} rot={[0, 0, -0.7]} c={c} />
    <Ball p={[0.1, 0.1, 0.12]} s={0.05} c="#FFFFFF" e={0.4} shadow={false} />
  </group>
);
/** Árbol frondoso: tronco con corteza y copa de varios racimos de hojas. */
const Arbol: React.FC<{ p: V3; s?: number; tint?: string; seed?: number }> = ({ p, s = 1, tint = "#FFFFFF", seed = 0 }) => {
  const hojas = texHojas(2), corteza = texCorteza(2);
  const clumps = useMemo(() => Array.from({ length: 9 }).map((_, i) => {
    const a = i * 2.4 + seed, r = i === 0 ? 0 : 0.75 + ((i * 37 + seed * 11) % 10) / 25;
    return { pos: [Math.cos(a) * r, 2.6 + ((i * 53) % 7) / 10 - (i === 0 ? -0.3 : 0), Math.sin(a) * r] as V3, k: i === 0 ? 1.05 : 0.6 + ((i * 29) % 6) / 20 };
  }), [seed]);
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow><cylinderGeometry args={[0.14, 0.24, 2.1, 24]} /><meshStandardMaterial map={corteza} roughness={0.95} /></mesh>
      <mesh position={[0.25, 1.75, 0]} rotation={[0, 0, -0.8]} castShadow><cylinderGeometry args={[0.05, 0.08, 0.7, 12]} /><meshStandardMaterial map={corteza} roughness={0.95} /></mesh>
      {clumps.map((c, i) => (
        <mesh key={i} position={c.pos} scale={c.k} castShadow receiveShadow>
          <icosahedronGeometry args={[1, 3]} />
          <meshStandardMaterial map={hojas} color={tint} roughness={0.85} bumpMap={hojas} bumpScale={2} />
        </mesh>
      ))}
    </group>
  );
};
const Nube: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {[[0, 0, 0, 1], [-1.1, -0.2, 0.1, 0.75], [1.1, -0.2, 0, 0.8], [0.4, 0.45, -0.1, 0.7], [-0.5, 0.35, 0.2, 0.6], [1.7, -0.35, -0.1, 0.5], [-1.8, -0.35, 0, 0.45]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} scale={r}><icosahedronGeometry args={[1, 4]} /><meshStandardMaterial color="#FFFFFF" roughness={1} emissive="#FFFFFF" emissiveIntensity={0.18} /></mesh>
    ))}
  </group>
);
const IslaChica: React.FC<{ p: V3; s: number; tint: string }> = ({ p, s, tint }) => (
  <group position={p} scale={s}>
    <mesh><cylinderGeometry args={[2, 1.6, 0.5, 48]} /><meshStandardMaterial map={texCesped(2)} roughness={0.95} /></mesh>
    <mesh position={[0, -1.3, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[1.6, 2.2, 48]} /><meshStandardMaterial map={texTierra(1)} color="#C99872" roughness={0.95} /></mesh>
    <Arbol p={[0, 0.25, 0]} s={0.7} tint={tint} seed={3} />
  </group>
);

/** Hierba de verdad: miles de briznas que se mecen con el viento. */
const Hierba: React.FC<{ f: number }> = ({ f }) => {
  const { mesh, items } = useMemo(() => {
    const geo = new THREE.ConeGeometry(0.03, 0.34, 3); geo.translate(0, 0.17, 0);
    const items: { x: number; z: number; ry: number; k: number }[] = [];
    let i = 0;
    while (items.length < 9000 && i < 60000) {
      i++;
      const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 0.5)) * 13.6, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.hypot(x, z - 1.2) < 5.0) continue; // camino
      if (Math.abs(x) < 7.6 && z > -4.7 && z < -1.7) continue; // xilófono
      items.push({ x, z, ry: rnd(i + 2) * 6.28, k: 0.6 + rnd(i + 3) * 0.9 });
    }
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), items.length);
    const greens = ["#4E9A35", "#6FBF4A", "#86D45C", "#5DB03F", "#9ADB6A"].map((c) => new THREE.Color(c));
    items.forEach((_, j) => mesh.setColorAt(j, greens[j % greens.length]));
    mesh.receiveShadow = true;
    return { mesh, items };
  }, []);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  items.forEach((it, j) => {
    e.set(Math.sin(f / 22 + it.x * 0.4) * 0.12, it.ry, Math.sin(f / 18 + it.z * 0.5) * 0.15);
    m.compose(v.set(it.x, 0, it.z), q.setFromEuler(e), sc.set(1, it.k, 1));
    mesh.setMatrixAt(j, m);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

/** Margaritas sueltas por el césped. */
const Margaritas: React.FC = () => {
  const { petals, centers } = useMemo(() => {
    const spots: [number, number][] = [];
    for (let i = 0; spots.length < 40 && i < 2000; i++) {
      const a = rnd(i * 3.3) * 6.28, r = 5.5 + rnd(i * 1.7) * 7.5, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) < 7.6 && z > -4.7 && z < -1.7) continue;
      spots.push([x, z]);
    }
    const pg = new THREE.SphereGeometry(1, 12, 8), petals = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.6 }), spots.length * 10);
    const centers = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: "#F6C232", roughness: 0.7 }), spots.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    spots.forEach(([x, z], i) => {
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        e.set(0, -a, 0);
        m.compose(new THREE.Vector3(x + Math.cos(a) * 0.07, 0.3, z + Math.sin(a) * 0.07), q.setFromEuler(e), new THREE.Vector3(0.075, 0.01, 0.025));
        petals.setMatrixAt(i * 10 + k, m);
      }
      m.compose(new THREE.Vector3(x, 0.31, z), new THREE.Quaternion(), new THREE.Vector3(0.035, 0.02, 0.035));
      centers.setMatrixAt(i, m);
    });
    return { petals, centers };
  }, []);
  return <><primitive object={petals} /><primitive object={centers} /></>;
};

/** Xilófono gigante de madera lacada; se enciende la tecla del pulso actual. */
const Xilofono: React.FC<{ beat: number }> = ({ beat }) => {
  const veta = texMadera(1), marco = texCorteza(4);
  return (
    <group position={[0, 0, -3.2]}>
      {KEYS.map((c, i) => {
        const on = Math.floor(beat) % KEYS.length === i ? 1 - (beat % 1) : 0;
        return (
          <group key={i} position={[-6 + i * 2, 0.32 + on * 0.12, 0]}>
            <mesh castShadow receiveShadow scale={[1.7, 0.3, 2.6 - i * 0.12]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshPhysicalMaterial color={c} map={veta} roughness={0.3} clearcoat={0.9} clearcoatRoughness={0.15} emissive={c} emissiveIntensity={on * 0.5} />
            </mesh>
            {[0.9, -0.9].map((z) => <Ball key={z} p={[0, 0.16, z * (1 - i * 0.04)]} s={[0.08, 0.04, 0.08]} c="#D9D9E0" r={0.2} />)}
          </group>
        );
      })}
      {[1.0, -1.0].map((z) => (
        <mesh key={z} position={[0, 0.1, z]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow><cylinderGeometry args={[0.1, 0.1, 14.5, 24]} /><meshStandardMaterial map={marco} roughness={0.8} /></mesh>
      ))}
    </group>
  );
};

export const Isla: React.FC<{ f: number; beat: number }> = ({ f, beat }) => (
  <group>
    {/* la isla */}
    <mesh position={[0, -0.25, 0]} receiveShadow><cylinderGeometry args={[14, 12.5, 0.5, 128]} /><meshStandardMaterial map={texCesped(9)} roughness={0.95} /></mesh>
    <mesh position={[0, -4, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[12.5, 7, 96]} /><meshStandardMaterial map={texTierra(3)} color="#C99872" roughness={0.95} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 1.2]} receiveShadow><circleGeometry args={[4.8, 96]} /><meshStandardMaterial map={texTierra(3)} roughness={0.95} /></mesh>
    <Hierba f={f} />
    <Margaritas />
    <Xilofono beat={beat} />
    {/* flores-nota */}
    {[[-6.5, 2.2, TL.PINK], [-4.8, 3.5, TL.PURPLE], [5.2, 2.8, TL.ORANGE], [6.8, 1.2, TL.PINK], [-7.4, 0.2, TL.YELLOW], [4.3, 4.2, TL.BLUE]].map(([x, z, c], i) => (
      <FlorNota key={i} p={[x as number, 0, z as number]} c={c as string} s={0.9} sway={f / 18 + i} />
    ))}
    <Arbol p={[-9, 0, -6]} s={1.5} seed={1} />
    <Arbol p={[9.5, 0, -5]} s={1.6} tint="#FFD3E0" seed={2} />
    <Arbol p={[-12, 0, -1]} s={1.2} seed={4} />
    <Arbol p={[12, 0, 0.5]} s={1.3} tint="#E8FFD0" seed={5} />
    {/* arcoíris de los tres colores de la canción */}
    {[TL.RED, TL.YELLOW, TL.BLUE].map((c, i) => (
      <mesh key={c} position={[0, -2, -42]}>
        <torusGeometry args={[26 - i * 1.6, 0.8, 16, 96, Math.PI]} />
        <meshStandardMaterial color={c} roughness={0.8} fog={false} transparent opacity={0.92} />
      </mesh>
    ))}
    <IslaChica p={[-24, 3, -34]} s={1.3} tint="#FFD3E0" />
    <IslaChica p={[22, 6, -38]} s={1.1} tint="#FFFFFF" />
    <Nube p={[-14 + Math.sin(f / 90) * 1.5, 11, -24]} s={1.8} />
    <Nube p={[12 + Math.sin(f / 70) * 1.5, 13, -28]} s={2.2} />
    <Nube p={[-30, -6, -30]} s={3} />
    <Nube p={[30, -5, -26]} s={2.6} />
  </group>
);

/** Reflejos de entorno suaves (da el brillo de juguete de vinilo). */
const Entorno: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35;
    gl.toneMapping = THREE.NeutralToneMapping; // conserva la saturación mejor que ACES
    pm.dispose();
  }, [gl, scene]);
  return null;
};

export const Luces: React.FC = () => (
  <>
    <Entorno />
    <hemisphereLight args={["#E8F6FF", "#9CCB78", 0.55]} />
    <directionalLight color="#FFF1DC" position={[6, 11, 9]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0004} shadow-radius={8} />
    {/* luz de contorno por detrás: separa a los personajes del fondo */}
    <directionalLight color="#CFE6FF" position={[-4, 6, -10]} intensity={1.6} />
  </>
);

export const Cam: React.FC<{ pos: V3; look: V3; fov?: number }> = ({ pos, look, fov = 35 }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  (camera as THREE.PerspectiveCamera).fov = fov;
  camera.lookAt(...look);
  camera.updateProjectionMatrix();
  return null;
};
