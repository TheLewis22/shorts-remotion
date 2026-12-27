// Texturas procedurales (canvas → THREE.CanvasTexture) para dar realismo al mundo de Tilunino sin archivos externos.
// Deterministas (ruido con semilla) para que cada fotograma del render sea idéntico: sin parpadeos.
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const make = (key: string, size: number, rep: number, draw: (g: CanvasRenderingContext2D, n: number) => void, color = true) => {
  const k = `${key}:${rep}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep, rep);
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  cache.set(k, t);
  return t;
};

/** Manchas suaves de ruido sobre un color base (variación natural). */
const motas = (g: CanvasRenderingContext2D, n: number, base: string, cols: string[], count: number, rMin: number, rMax: number, alpha: number, seed: number) => {
  g.fillStyle = base; g.fillRect(0, 0, n, n);
  for (let i = 0; i < count; i++) {
    const x = rnd(seed + i) * n, y = rnd(seed + i * 3.1) * n, r = rMin + rnd(seed + i * 7.7) * (rMax - rMin);
    g.globalAlpha = alpha * (0.4 + rnd(seed + i * 2.3) * 0.6);
    g.fillStyle = cols[i % cols.length];
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
};

/** Césped visto desde arriba: verdes variados con briznas. */
export const texCesped = (rep = 10) => make("cesped", 512, rep, (g, n) => {
  motas(g, n, "#6FBF4A", ["#5BAA3C", "#7FCC55", "#8ED65E", "#4E9A35"], 900, 6, 26, 0.5, 1);
  g.lineCap = "round";
  for (let i = 0; i < 2600; i++) {
    const x = rnd(i * 1.3) * n, y = rnd(i * 2.9) * n, l = 4 + rnd(i * 4.1) * 9, a = -Math.PI / 2 + (rnd(i * 5.3) - 0.5) * 0.9;
    g.strokeStyle = ["#4B9232", "#86D45C", "#5DB03F", "#A2DE73"][i % 4];
    g.globalAlpha = 0.55; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  g.globalAlpha = 1;
});

/** Camino de tierra clara con piedrecitas. */
export const texTierra = (rep = 4) => make("tierra", 512, rep, (g, n) => {
  motas(g, n, "#E9D2A0", ["#D9BE86", "#F3E0B6", "#CDB07A", "#E2C893"], 1400, 2, 14, 0.45, 9);
  for (let i = 0; i < 260; i++) {
    const x = rnd(i * 8.1) * n, y = rnd(i * 3.7) * n, r = 1.5 + rnd(i * 6.6) * 3.5;
    g.fillStyle = ["#B89868", "#C9B08A", "#A98A60", "#F7EEDC"][i % 4];
    g.beginPath(); g.ellipse(x, y, r * 1.3, r, rnd(i) * 3, 0, Math.PI * 2); g.fill();
  }
});

/** Vetas de madera (gris claro: multiplica el color de la tecla). */
export const texMadera = (rep = 1) => make("madera", 512, rep, (g, n) => {
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, n, n);
  for (let y = 0; y < n; y++) {
    const v = Math.sin(y * 0.09 + Math.sin(y * 0.013) * 6) * 0.5 + 0.5;
    const w = Math.sin(y * 0.41 + 2) * 0.5 + 0.5;
    const l = 222 + v * 26 + w * 7;
    g.fillStyle = `rgb(${l},${l},${l})`;
    g.fillRect(0, y, n, 1);
  }
  for (let i = 0; i < 18; i++) { // nudos
    const x = rnd(i * 4.4) * n, y = rnd(i * 9.2) * n;
    g.strokeStyle = "rgba(180,180,180,0.5)"; g.lineWidth = 1.5;
    for (let r = 3; r < 14; r += 3) { g.beginPath(); g.ellipse(x, y, r * 2.4, r, 0, 0, Math.PI * 2); g.stroke(); }
  }
});

/** Corteza: vetas verticales marrones. */
export const texCorteza = (rep = 1) => make("corteza", 256, rep, (g, n) => {
  g.fillStyle = "#8A5A36"; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 160; i++) {
    const x = rnd(i * 2.2) * n, w = 1 + rnd(i * 3.3) * 4;
    g.fillStyle = ["#6E4428", "#A2714A", "#5A361F", "#9A6844"][i % 4];
    g.globalAlpha = 0.6;
    g.fillRect(x, 0, w, n);
  }
  g.globalAlpha = 1;
});

/** Copa de árbol: grupos de hojas (color). */
export const texHojas = (rep = 2) => make("hojas", 512, rep, (g, n) => {
  motas(g, n, "#4FA03A", ["#3E8A2E", "#67B84A", "#2F7424", "#7CC95A", "#5AAE40"], 2600, 3, 11, 0.85, 21);
});

/** Relieve de plumas superpuestas (escamas redondeadas), en gris para bumpMap. */
export const bumpPlumas = (rep = 6) => make("plumas", 256, rep, (g, n) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, n, n);
  const s = n / 8;
  for (let row = -1; row < 10; row++) for (let col = -1; col < 10; col++) {
    const x = col * s + (row % 2) * s * 0.5, y = row * s * 0.7;
    const gr = g.createRadialGradient(x, y + s * 0.1, 1, x, y, s * 0.62);
    gr.addColorStop(0, "#B8B8B8"); gr.addColorStop(0.8, "#8C8C8C"); gr.addColorStop(1, "#555555");
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, s * 0.6, 0, Math.PI); g.fill();
  }
}, false);

/** Escamas de pez, en gris para bumpMap. */
export const bumpEscamas = (rep = 8) => make("escamas", 256, rep, (g, n) => {
  g.fillStyle = "#707070"; g.fillRect(0, 0, n, n);
  const s = n / 10;
  for (let row = 0; row < 12; row++) for (let col = -1; col < 12; col++) {
    const x = col * s + (row % 2) * s * 0.5, y = row * s * 0.75;
    g.strokeStyle = "#B0B0B0"; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, s * 0.55, 0.1, Math.PI - 0.1); g.stroke();
  }
}, false);

/** Piel suave con poro muy fino (bumpMap). */
export const bumpPiel = (rep = 4) => make("piel", 256, rep, (g, n) => {
  motas(g, n, "#808080", ["#8E8E8E", "#727272"], 3000, 0.6, 2, 0.8, 33);
}, false);
