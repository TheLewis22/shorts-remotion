// Escena 3D del Short 16 (Three.js vía @remotion/three): carrera por un sendero del bosque.
// Tomás sale con ventaja, pero el oso (56 km/h, como un caballo de carreras) le alcanza y le adelanta.
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { rnd } from "../shorts/kitV";

const INK = "#1C1816", GRASS = "#6E9A52", DIRT = "#C9A06A", PINE = "#2F5A3A", PINE2 = "#3F6B38", TRUNK = "#6B4A2E";
const BEAR = "#7A4A2A", SNOUT = "#B07A4E", SHIRT = "#E0704A", PANTS = "#3A3346", SKIN = "#E7B07E", HAIR = "#1C1816";

const CamRig: React.FC<{ pos: THREE.Vector3; look: THREE.Vector3 }> = ({ pos, look }) => {
  const { camera } = useThree();
  camera.position.copy(pos);
  camera.lookAt(look);
  return null;
};

/** Malla con contorno de tinta (cascarón invertido, como en el resto del canal). */
const Toon: React.FC<{ geo: THREE.BufferGeometry; c: string; p?: [number, number, number]; s?: [number, number, number]; r?: [number, number, number]; w?: number }> = ({ geo, c, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], w = 1.08 }) => (
  <group position={p} rotation={r}>
    <mesh geometry={geo} scale={s}><meshToonMaterial color={c} /></mesh>
    <mesh geometry={geo} scale={[s[0] * w, s[1] * w, s[2] * w]}><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
  </group>
);

const TREES = Array.from({ length: 46 }).map((_, i) => ({ x: (i % 2 ? 1 : -1) * (3.2 + rnd(i) * 4), z: 6 - i * 2.1, h: 3 + rnd(i + 5) * 2.5 }));

/** a = inicio del plano. */
export const Carrera3D: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const sph = useMemo(() => new THREE.SphereGeometry(1, 18, 12), []);
  const cone = useMemo(() => new THREE.ConeGeometry(1, 1, 8), []);
  const cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 10), []);
  const t = Math.max(0, f - a);
  const hz = -t * 0.08; // Tomás
  const bz = 14 - t * 0.15; // oso: más del doble de rápido
  const ph = t * 0.55;
  const legH = Math.sin(ph) * 0.5, bob = Math.abs(Math.sin(ph)) * 0.12;
  const gal = Math.abs(Math.sin(t * 0.32)) * 0.25, legB = Math.sin(t * 0.32) * 0.7;
  const cam = new THREE.Vector3(2.2, 3.6, hz + 8.5);
  return (
    <ThreeCanvas width={1080} height={1920} style={{ position: "absolute", inset: 0 }} camera={{ fov: 58, position: [cam.x, cam.y, cam.z] }}>
      <color attach="background" args={["#E9DDB5"]} />
      <fog attach="fog" args={["#E9DDB5", 14, 46]} />
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 8, 5]} intensity={1.3} />
      <CamRig pos={cam} look={new THREE.Vector3(0, 1.1, hz - 4)} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]}><planeGeometry args={[60, 120]} /><meshToonMaterial color={GRASS} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -40]}><planeGeometry args={[3.6, 120]} /><meshToonMaterial color={DIRT} /></mesh>
      {TREES.map((tr, i) => (
        <group key={i} position={[tr.x, 0, tr.z]}>
          <Toon geo={cyl} c={TRUNK} p={[0, 0.5, 0]} s={[0.22, 1, 0.22]} />
          <Toon geo={cone} c={i % 3 ? PINE : PINE2} p={[0, 1 + tr.h * 0.35, 0]} s={[1.2, tr.h * 0.7, 1.2]} />
          <Toon geo={cone} c={i % 3 ? PINE2 : PINE} p={[0, 1 + tr.h * 0.75, 0]} s={[0.85, tr.h * 0.55, 0.85]} />
        </group>
      ))}
      {/* Tomás corriendo (de espaldas a la cámara, hacia -z) */}
      <group position={[-0.7, bob, hz]}>
        <Toon geo={cyl} c={PANTS} p={[-0.15, 0.45, legH * 0.4]} s={[0.12, 0.9, 0.12]} r={[legH, 0, 0]} />
        <Toon geo={cyl} c={PANTS} p={[0.15, 0.45, -legH * 0.4]} s={[0.12, 0.9, 0.12]} r={[-legH, 0, 0]} />
        <Toon geo={cyl} c={SHIRT} p={[0, 1.3, 0]} s={[0.32, 0.9, 0.24]} r={[-0.25, 0, 0]} />
        <Toon geo={cyl} c={SHIRT} p={[-0.42, 1.35, -legH * 0.4]} s={[0.08, 0.6, 0.08]} r={[-legH, 0, 0.3]} />
        <Toon geo={cyl} c={SHIRT} p={[0.42, 1.35, legH * 0.4]} s={[0.08, 0.6, 0.08]} r={[legH, 0, -0.3]} />
        <Toon geo={sph} c={SKIN} p={[0, 2.05, -0.12]} s={[0.3, 0.33, 0.3]} />
        <Toon geo={sph} c={HAIR} p={[0, 2.25, -0.05]} s={[0.3, 0.18, 0.3]} />
      </group>
      {/* el oso al galope */}
      <group position={[0.8, gal, bz]}>
        <Toon geo={sph} c={BEAR} p={[0, 1.15, 0]} s={[0.85, 0.75, 1.5]} />
        <Toon geo={sph} c={BEAR} p={[0, 1.55, -0.6]} s={[0.6, 0.45, 0.6]} />
        <Toon geo={sph} c={BEAR} p={[0, 1.4, -1.55]} s={[0.55, 0.5, 0.55]} />
        <Toon geo={sph} c={SNOUT} p={[0, 1.28, -2.0]} s={[0.28, 0.22, 0.3]} />
        <Toon geo={sph} c={INK} p={[0, 1.36, -2.28]} s={[0.09, 0.07, 0.06]} w={1} />
        <Toon geo={sph} c={BEAR} p={[-0.35, 1.9, -1.4]} s={[0.16, 0.16, 0.1]} />
        <Toon geo={sph} c={BEAR} p={[0.35, 1.9, -1.4]} s={[0.16, 0.16, 0.1]} />
        {[[-0.45, -0.9, legB], [0.45, -0.9, legB], [-0.45, 0.9, -legB], [0.45, 0.9, -legB]].map(([x, z, r], i) => (
          <Toon key={i} geo={cyl} c={BEAR} p={[x, 0.45, z]} s={[0.22, 0.95, 0.22]} r={[r, 0, 0]} />
        ))}
      </group>
    </ThreeCanvas>
  );
};
