// Escenas 3D del Short 13 (Three.js vía @remotion/three): el intestino enrollado y la bola de chicles.
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gz } from "../cm/motion";

const INK = "#1C1816", PINK = "#EE8FA8", GUT = "#E8A08A", WALL = "#C46A5A";

// Intestino: espiral que baja dando vueltas (6 m de tubo "enrollado").
const COIL = (() => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const a = i * 0.62, r = 1.5 + Math.sin(i * 0.45) * 0.45;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 2.6 - i * 0.09, Math.sin(a) * r));
  }
  return new THREE.CatmullRomCurve3(pts);
})();

/** Malla con contorno de tinta (cara trasera inflada) = aspecto dibujo animado. */
const Toon: React.FC<{ geo: THREE.BufferGeometry; color: string; line?: number; op?: number }> = ({ geo, color, line = 0.035, op = 1 }) => (
  <group>
    <mesh geometry={geo} renderOrder={2}><meshToonMaterial color={color} transparent={op < 1} opacity={op} depthWrite={op === 1} /></mesh>
    <mesh geometry={geo} scale={1 + line}><meshBasicMaterial color={INK} side={THREE.BackSide} transparent={op < 1} opacity={op} depthWrite={op === 1} /></mesh>
  </group>
);

const GumBlob: React.FC<{ s?: number; shock?: boolean }> = ({ s = 1, shock }) => (
  <group scale={s}>
    <mesh scale={[1, 0.85, 0.9]}><sphereGeometry args={[0.32, 32, 24]} /><meshToonMaterial color={PINK} /></mesh>
    <mesh scale={[1.06, 0.91, 0.96]}><sphereGeometry args={[0.32, 32, 24]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.06, 0.27]} scale={[1, shock ? 1.5 : 1.2, 1]}><sphereGeometry args={[0.045, 12, 12]} /><meshBasicMaterial color={INK} /></mesh>)}
    <mesh position={[0, -0.08, 0.28]} scale={shock ? [0.8, 1.1, 0.5] : [1.2, 0.5, 0.5]}><sphereGeometry args={[0.05, 12, 12]} /><meshBasicMaterial color={INK} /></mesh>
  </group>
);

const Lights = () => (
  <>
    <ambientLight intensity={0.9} />
    <directionalLight position={[3, 5, 4]} intensity={1.6} />
  </>
);

/** El chicle recorre el intestino 3D; la cámara lo sigue y al final se aleja para enseñar toda la espiral. a..b = fotogramas del plano. */
export const Tubo3D: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  const tube = useMemo(() => new THREE.TubeGeometry(COIL, 700, 0.34, 28, false), []);
  const p = gz(f, a, b, 0.02, 0.62, "power1.inOut");
  const pos = COIL.getPointAt(p);
  const back = gz(f, a + (b - a) * 0.45, b, 0, 1, "power3.inOut"); // 0 = cámara pegada al chicle, 1 = vista de toda la espiral
  const rad = Math.hypot(pos.x, pos.z) || 1;
  const near = new THREE.Vector3((pos.x / rad) * 7.2, pos.y + 0.7, (pos.z / rad) * 7.2);
  const far = new THREE.Vector3(0, 1.2, 9.5);
  const cam = near.clone().lerp(far, back);
  const look = pos.clone().lerp(new THREE.Vector3(0, -0.1, 0), back);
  return (
    <ThreeCanvas width={1080} height={1920} style={{ position: "absolute", inset: 0 }} camera={{ fov: 42, position: [cam.x, cam.y, cam.z] }}>
      <color attach="background" args={["#3A1E1C"]} />
      <Lights />
      <CamRig pos={cam} look={look} />
      <group>
        <Toon geo={tube} color={GUT} line={0.06} op={0.72} />
        {/* anillos de pared cada tanto: dan sensación de tubo y de avance */}
        {Array.from({ length: 24 }).map((_, i) => {
          const q = COIL.getPointAt(i / 24), tg = COIL.getTangentAt(i / 24);
          return <mesh key={i} position={q} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg)}><torusGeometry args={[0.36, 0.035, 8, 32]} /><meshBasicMaterial color={WALL} /></mesh>;
        })}
        <group position={pos} rotation={[0, Math.atan2(cam.x - pos.x, cam.z - pos.z), Math.sin(f / 6) * 0.15]}>
          <GumBlob s={0.95} />
        </group>
      </group>
    </ThreeCanvas>
  );
};

/** Mueve la cámara en cada fotograma (la cámara de R3F no se recrea al cambiar props). */
const CamRig: React.FC<{ pos: THREE.Vector3; look: THREE.Vector3 }> = ({ pos, look }) => {
  const { camera } = useThree();
  camera.position.copy(pos);
  camera.lookAt(look);
  return null;
};

/** Bola de chicles 3D que crece y gira (rayos X, fondo transparente). */
export const Bola3D: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const g = gz(f, a, a + 70, 0.15, 1, "back.out(1.6)");
  const lumps = useMemo(() => Array.from({ length: 18 }).map((_, i) => {
    const phi = Math.acos(1 - 2 * (i + 0.5) / 18), th = Math.PI * (1 + Math.sqrt(5)) * i;
    return [Math.sin(phi) * Math.cos(th) * 0.55, Math.cos(phi) * 0.55, Math.sin(phi) * Math.sin(th) * 0.55, 0.32 + ((i * 37) % 10) / 50] as const;
  }), []);
  return (
    <ThreeCanvas width={1080} height={1920} style={{ position: "absolute", inset: 0 }} gl={{ alpha: true }} camera={{ fov: 40, position: [0, 0, 6] }}>
      <Lights />
      <group position={[0, -0.12, 0]} scale={g * 0.62} rotation={[f * 0.01, f * 0.017, 0]}>
        {lumps.map(([x, y, z, r], i) => (
          <group key={i} position={[x, y, z]}>
            <mesh><sphereGeometry args={[r, 24, 18]} /><meshToonMaterial color={i % 3 ? PINK : "#C9667F"} /></mesh>
            <mesh scale={1.08}><sphereGeometry args={[r, 24, 18]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
          </group>
        ))}
      </group>
    </ThreeCanvas>
  );
};
