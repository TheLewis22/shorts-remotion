// Motor 3D mínimo compartido (nació en s09): cámara x/y/z/yaw/pitch, recorte en plano cercano, niebla y orden por profundidad.
import React from "react";
import { VW, VH } from "./kitV";
export type V3 = [number, number, number];
export type Cam = { x: number; y: number; z: number; yaw: number; pitch: number };
export const FOC = 950, CX = 540, CY = 900, NEAR = 25;
export const FLOOR = 170; // el ojo está en y=0, el suelo 170 más abajo (y crece hacia abajo)

export const view = (c: Cam, [x, y, z]: V3): V3 => {
  let dx = x - c.x, dy = y - c.y, dz = z - c.z;
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
  [dx, dz] = [dx * cy - dz * sy, dx * sy + dz * cy];
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  [dy, dz] = [dy * cp - dz * sp, dy * sp + dz * cp];
  return [dx, dy, dz];
};
export const scr = (v: V3) => [CX + (FOC * v[0]) / v[2], CY + (FOC * v[1]) / v[2]];
/** Proyecta un punto del mundo: posición en pantalla, escala y profundidad (null si queda detrás). */
export const proj = (c: Cam, p: V3) => {
  const v = view(c, p);
  if (v[2] < NEAR) return null;
  const [sx, sy] = scr(v);
  return { sx, sy, s: FOC / v[2], d: v[2] };
};
// recorte contra el plano cercano para que nada "explote" al pasar junto a la cámara
const clipNear = (pts: V3[]) => {
  const out: V3[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const ia = a[2] >= NEAR, ib = b[2] >= NEAR;
    if (ia) out.push(a);
    if (ia !== ib) {
      const t = (NEAR - a[2]) / (b[2] - a[2]);
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), NEAR]);
    }
  }
  return out;
};
export const hex = (c: string) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** Color con niebla: se apaga con la distancia (k=1 color pleno, 0 negro). */
export const fogC = (c: string, d: number, fog: number, lift = 0, mul = 1) => {
  const k = Math.max(0, Math.min(1, Math.exp(-d / fog) * 1.25 + lift)) * mul;
  const [r, g, b] = hex(c);
  return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;
};
export type Poly = { pts: V3[]; color: string; stroke?: string; glow?: boolean; hole?: boolean }; // hole: solo borde (ventanas que dejan ver el fondo)
/** Dibuja polígonos del mundo ordenados de lejos a cerca (algoritmo del pintor) con niebla por profundidad. */
/** Luz difusa (Lambert): cada cara se aclara u oscurece según mira hacia la luz. amb = luz mínima. */
const lambert = (pts: V3[], L: V3, amb: number) => {
  const [a, b, c] = pts;
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const ln = Math.hypot(...n) || 1, ll = Math.hypot(...L) || 1;
  return amb + (1 - amb) * Math.abs((n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / (ln * ll));
};
/** Sprite HTML (persona, objeto) colocado a una profundidad de cámara d (proj().d): se intercala con los polígonos. */
export type Sprite = [number, React.ReactNode];
export const World: React.FC<{ c: Cam; polys: Poly[]; fog?: number; light?: V3; amb?: number; children?: React.ReactNode; sprites?: (Sprite | null)[]; bg?: (p: Poly) => boolean }> = ({ c, polys, fog = 900, light, amb = 0.55, children, sprites, bg }) => {
  const items = polys
    .map((p) => {
      const v = clipNear(p.pts.map((q) => view(c, q)));
      if (v.length < 3) return null;
      const d = v.reduce((a, q) => a + q[2], 0) / v.length;
      return { d, pts: v.map((q) => scr(q).map((n) => n.toFixed(1)).join(",")).join(" "), p, m: light ? lambert(p.pts, light, amb) : 1 };
    })
    .filter(Boolean) as { d: number; pts: string; p: Poly; m: number }[];
  items.sort((a, b) => b.d - a.d);
  const draw = (list: typeof items, key: string, extra?: React.ReactNode) => (
    <svg key={key} width={VW} height={VH} style={{ position: "absolute", inset: 0 }}>
      {list.map((it, i) => (
        <polygon key={i} points={it.pts} fill={it.p.hole ? "none" : it.p.glow ? it.p.color : fogC(it.p.color, it.d, fog, 0, it.m)} stroke={it.p.stroke ? fogC(it.p.stroke, it.d, fog, 0, it.m) : it.p.glow ? it.p.color : fogC(it.p.color, it.d, fog, 0, it.m)} strokeWidth={it.p.stroke ? 3 : 0.8} strokeLinejoin="round" />
      ))}
      {extra}
    </svg>
  );
  const sp = (sprites ?? []).filter(Boolean) as Sprite[];
  if (!sp.length) return draw(items, "all", children);
  // capas por profundidad: fondo (suelo, paredes, techo: bg) siempre detrás; el resto se reparte entre los sprites
  sp.sort((a, b) => b[0] - a[0]);
  const back = items.filter((it) => bg?.(it.p)), rest = items.filter((it) => !bg?.(it.p));
  const out: React.ReactNode[] = [];
  let i = 0;
  const first: typeof items = [...back];
  sp.forEach(([d, node], k) => {
    const chunk: typeof items = k === 0 ? first : [];
    while (i < rest.length && rest[i].d > d) chunk.push(rest[i++]);
    out.push(draw(chunk, `l${k}`));
    out.push(<React.Fragment key={`s${k}`}>{node}</React.Fragment>);
  });
  out.push(draw(rest.slice(i), "near", children));
  return <>{out}</>;
};

export const quad = (a: V3, b: V3, cc: V3, d: V3, color: string, stroke?: string): Poly => ({ pts: [a, b, cc, d], color, stroke });

