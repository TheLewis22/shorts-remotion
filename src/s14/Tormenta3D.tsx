// Escena 3D del Short 14 (Three.js vía @remotion/three): la cámara baja entre nubes de tormenta y el rayo cae sobre el árbol.
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gz } from "../cm/motion";
import { rnd } from "../shorts/kitV";

const INK = "#1C1816", CLOUD = "#5D6B7C", CLOUD2 = "#7C8A9A", BOLT = "#FFF3A0", GRASS = "#6F9A55", LEAF = "#3F7A55", TRUNK = "#6B4A2E";

const Toon: React.FC<{ geo: THREE.BufferGeometry; color: string; line?: number; pos?: [number, number, number]; scale?: [number, number, number] }> = ({ geo, color, line = 0.05, pos = [0, 0, 0], scale = [1, 1, 1] }) => (
  <group position={pos} scale={scale}>
    <mesh geometry={geo}><meshToonMaterial color={color} /></mesh>
    <mesh geometry={geo} scale={1 + line}><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
  </group>
);

// nubes: grupos de esferas en tres capas de altura
const CLOUDS = Array.from({ length: 26 }).map((_, i) => {
  const layer = i % 3;
  return { x: (rnd(i) - 0.5) * 9, y: 5.5 - layer * 2.6 + (rnd(i + 40) - 0.5), z: (rnd(i + 80) - 0.5) * 5 - 1, s: 0.8 + rnd(i + 120) * 0.9, c: layer % 2 ? CLOUD : CLOUD2 };
});
// rayo: zigzag del cielo al árbol (punta en 0, -4.1, 0)
const BOLT_PTS = (() => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, y = 8 - t * 12.1;
    const off = i === 14 ? 0 : (rnd(i + 7) - 0.5) * 1.3 * (1 - t * 0.6);
    pts.push(new THREE.Vector3(off, y, (rnd(i + 19) - 0.5) * 0.6 * (1 - t)));
  }
  return pts;
})();

const CamRig: React.FC<{ pos: THREE.Vector3; look: THREE.Vector3 }> = ({ pos, look }) => {
  const { camera } = useThree();
  camera.position.copy(pos);
  camera.lookAt(look);
  return null;
};

/** a = inicio del plano; el rayo cae entre a+r0 y a+r1 (fotogramas). */
export const Tormenta3D: React.FC<{ f: number; a: number; r0: number; r1: number }> = ({ f, a, r0, r1 }) => {
  const sphere = useMemo(() => new THREE.SphereGeometry(1, 24, 18), []);
  const segs = useMemo(() => BOLT_PTS.slice(1).map((p, i) => {
    const q = BOLT_PTS[i], mid = q.clone().add(p).multiplyScalar(0.5), len = q.distanceTo(p);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().sub(q).normalize());
    return { mid, len, quat };
  }), []);
  const y = gz(f, a, a + r1, 9.8, -1.2, "power2.inOut");
  const cam = new THREE.Vector3(Math.sin((f - a) / 50) * 0.6, y, 7.5);
  const look = new THREE.Vector3(0, y - 2.2, 0);
  const shown = Math.floor(gz(f, a + r0, a + r1, 0, segs.length, "power1.in"));
  const flash = f >= a + r1 ? Math.max(0, 1 - (f - a - r1) / 18) : 0;
  const bg = new THREE.Color("#25303D").lerp(new THREE.Color("#EAF2FF"), flash * 0.85);
  const flick = (Math.floor((f - a) / 3) % 2) * 0.15;
  return (
    <ThreeCanvas width={1080} height={1920} style={{ position: "absolute", inset: 0 }} camera={{ fov: 50, position: [cam.x, cam.y, cam.z] }}>
      <color attach="background" args={[bg.getStyle()]} />
      <ambientLight intensity={0.8 + flash * 1.5} />
      <directionalLight position={[3, 6, 5]} intensity={1.3} />
      <pointLight position={[0, -3, 1]} intensity={shown > 0 ? 6 + flick * 10 : 0} color={BOLT} distance={12} />
      <CamRig pos={cam} look={look} />
      {CLOUDS.map((c, i) => (
        <group key={i} position={[c.x + Math.sin((f + i * 20) / 90) * 0.15, c.y, c.z]}>
          <Toon geo={sphere} color={c.c} scale={[c.s * 1.4, c.s * 0.7, c.s]} />
          <Toon geo={sphere} color={c.c} pos={[c.s * 0.9, 0.1, 0.2]} scale={[c.s * 0.8, c.s * 0.55, c.s * 0.7]} />
          <Toon geo={sphere} color={c.c} pos={[-c.s * 0.9, -0.05, 0.1]} scale={[c.s * 0.7, c.s * 0.5, c.s * 0.6]} />
        </group>
      ))}
      {segs.slice(0, shown).map((s, i) => (
        <group key={i} position={s.mid} quaternion={s.quat}>
          <mesh><cylinderGeometry args={[0.07, 0.07, s.len + 0.05, 8]} /><meshBasicMaterial color={BOLT} /></mesh>
          <mesh><cylinderGeometry args={[0.22 + flick, 0.22 + flick, s.len + 0.05, 8]} /><meshBasicMaterial color={BOLT} transparent opacity={0.3} /></mesh>
        </group>
      ))}
      {/* suelo y árbol */}
      <mesh position={[0, -6.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[9, 48]} /><meshToonMaterial color={GRASS} /></mesh>
      <Toon geo={sphere} color={TRUNK} pos={[0, -5.3, 0]} scale={[0.18, 0.9, 0.18]} />
      <Toon geo={sphere} color={LEAF} pos={[0, -4.6, 0]} scale={[0.7, 0.55, 0.7]} />
      <Toon geo={sphere} color={LEAF} pos={[0.35, -4.35, 0.1]} scale={[0.45, 0.4, 0.45]} />
    </ThreeCanvas>
  );
};
