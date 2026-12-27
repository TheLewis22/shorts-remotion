// Escena 3D del Short 15 (Three.js vía @remotion/three): corte de la arena movediza con granos de verdad.
// Un pie aprieta la superficie y los granos de alrededor empiezan a fluir cada vez más rápido (el «millón de veces»).
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gz } from "../cm/motion";
import { rnd } from "../shorts/kitV";

const INK = "#1C1816", SAND = "#D9B77A", SAND2 = "#B8935A", WATER = "#4E9C9E", SHOE = "#1C1816", PANTS = "#3A3346";

// granos en una caja de 7 × 3,6 × 2,4 (capas al tresbolillo)
const GRAINS = (() => {
  const out: { p: THREE.Vector3; s: number; c: string; k: number }[] = [];
  let k = 0;
  for (let y = 0; y < 9; y++)
    for (let x = 0; x < 17; x++)
      for (let z = 0; z < 3; z++) {
        const p = new THREE.Vector3(-3.4 + x * 0.42 + (y % 2) * 0.21 + (rnd(k) - 0.5) * 0.08, -3.6 + y * 0.4 + (rnd(k + 3) - 0.5) * 0.06, -0.7 + z * 0.6 + (rnd(k + 7) - 0.5) * 0.08);
        out.push({ p, s: 0.17 + rnd(k + 11) * 0.06, c: rnd(k + 13) > 0.5 ? SAND : SAND2, k: k++ });
      }
  return out;
})();

const CamRig: React.FC<{ pos: THREE.Vector3; look: THREE.Vector3 }> = ({ pos, look }) => {
  const { camera } = useThree();
  camera.position.copy(pos);
  camera.lookAt(look);
  return null;
};

/** a = inicio del plano; el pie aprieta en a+press; los granos fluyen desde ahí. */
export const Granos3D: React.FC<{ f: number; a: number; press: number }> = ({ f, a, press }) => {
  const sphere = useMemo(() => new THREE.SphereGeometry(1, 14, 10), []);
  const t = f - a;
  const foot = gz(f, a + press - 18, a + press, 2.6, 0.15, "power3.in");
  // velocidad que crece de forma exponencial tras el apretón
  const k = Math.max(0, f - a - press);
  const flow = (Math.pow(1.065, k) - 1) * 0.02;
  const cam = new THREE.Vector3(Math.sin(t / 110) * 3.0, 1.8 + Math.sin(t / 160) * 0.4, 14.5 - Math.min(2, t / 100));
  return (
    <ThreeCanvas width={1080} height={1920} style={{ position: "absolute", inset: 0 }} camera={{ fov: 52, position: [cam.x, cam.y, cam.z] }}>
      <color attach="background" args={["#2F6E72"]} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 6, 6]} intensity={1.4} />
      <CamRig pos={cam} look={new THREE.Vector3(0, -0.6, 0)} />
      {/* agua entre los granos */}
      <mesh position={[0, -1.9, 0]}><boxGeometry args={[7.6, 3.9, 2.6]} /><meshToonMaterial color={WATER} transparent opacity={0.35} /></mesh>
      {GRAINS.map((g, i) => {
        // dirección: desde el pie hacia abajo y hacia fuera; los cercanos se mueven más
        const d = new THREE.Vector3(g.p.x, g.p.y + 0.2, 0);
        const near = Math.exp(-d.length() / 1.6);
        const dir = new THREE.Vector3(Math.sign(g.p.x || 0.1) * 0.6, -1, 0).normalize();
        const jig = flow > 0 ? (rnd(g.k + Math.floor(f / 2)) - 0.5) * Math.min(0.12, flow * 0.3) : 0;
        const m = Math.min(1.6, flow * near * (0.6 + rnd(g.k) * 0.8));
        // los que bajan reaparecen arriba (corriente continua)
        let y = g.p.y + dir.y * m + jig;
        if (y < -3.8) y += 3.6;
        const p: [number, number, number] = [g.p.x + dir.x * m + jig, y, g.p.z];
        const hot = flow > 0 && near > 0.35;
        return (
          <group key={i} position={p}>
            <mesh geometry={sphere} scale={g.s}><meshToonMaterial color={hot ? "#E0A85A" : g.c} /></mesh>
            <mesh geometry={sphere} scale={g.s * 1.12}><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
          </group>
        );
      })}
      {/* pierna con zapatilla que baja y aprieta */}
      <group position={[0, foot, 0.2]}>
        <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.38, 0.34, 3, 16]} /><meshToonMaterial color={PANTS} /></mesh>
        <mesh position={[0.25, 0, 0]} scale={[0.75, 0.28, 0.42]}><sphereGeometry args={[1, 18, 12]} /><meshToonMaterial color={SHOE} /></mesh>
      </group>
      {/* paredes de la caja (vidrio con borde de tinta) */}
      <lineSegments position={[0, -1.9, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(7.6, 3.9, 2.6)]} />
        <lineBasicMaterial color={INK} />
      </lineSegments>
    </ThreeCanvas>
  );
};
