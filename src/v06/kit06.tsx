// Kit del video 06: pixel art estilo videojuego de los 90 (sprites, fuente 5x7, HUD, fondos, CRT).
import React from "react";

export type Pal = Record<string, string>;
const K = "#1E1630";

// ---------- sprites ----------
type Run = [number, number, number, string]; // x, y, largo, color
const cache = new Map<string, Run[]>();
const runsOf = (rows: string[], pal: Pal) => {
  const key = rows.join("|") + JSON.stringify(pal);
  let r = cache.get(key);
  if (r) return r;
  r = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let n = 1;
      while (x + n < row.length && row[x + n] === c) n++;
      if (c !== "." && pal[c]) r!.push([x, y, n, pal[c]]);
      x += n;
    }
  });
  cache.set(key, r);
  return r;
};

/** Sprite anclado abajo al centro (x, y = pies). */
export const Sprite: React.FC<{ rows: string[]; pal: Pal; px: number; x: number; y: number; flip?: boolean; opacity?: number; glow?: string; rot?: number; anchor?: "bottom" | "center" }> = ({
  rows, pal, px, x, y, flip, opacity = 1, glow, rot = 0, anchor = "bottom",
}) => {
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  const top = anchor === "bottom" ? y - h * px : y - (h * px) / 2;
  return (
    <svg
      width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges"
      style={{ position: "absolute", left: x - (w * px) / 2, top, opacity, overflow: "visible", transform: `${flip ? "scaleX(-1)" : ""} rotate(${rot}deg)`, filter: glow ? `drop-shadow(0 0 ${px * 2}px ${glow})` : undefined }}
    >
      {runsOf(rows, pal).map(([rx, ry, n, c], i) => <rect key={i} x={rx} y={ry} width={n} height={1} fill={c} />)}
    </svg>
  );
};

// ---------- personajes ----------
const HEAD = [
  "....KKKKKKK.....",
  "...KHHHHHHHKK...",
  "..KHHHHHHHHHHK..",
  "..KHHHSSSSHHHK..",
  "..KHSSSSSSSSHK..",
];
const EYES = ["..KSSKWSSKWSSK..", "..KSSKKSSKKSSK..", "..KSpSSSSSSpSK.."];
const EYES_X = ["..KSKSKSSKSKSK..", "..KSSKSSSSKSSK..", "..KSpSSSSSSpSK.."];
const EYES_C = ["..KSSSSSSSSSSK..", "..KSKKSSSSKKSK..", "..KSpSSSSSSpSK.."]; // cerrados
const MOUTH = ["...KSSSKKSSSK...", "....KKSSSSKK...."];
const MOUTH_O = ["...KSSKKKKSSK...", "....KKSSSSKK...."];
const MOUTH_SAD = ["...KSSKSSKSSK...", "....KKSSSSKK...."];
const TORSO = [
  "....KKOOOOKK....",
  "...KOOOOOOOOK...",
  "..KOOOOOOOOOOK..",
  "..KOKOOOOOOKOK..",
  "..KSKOOOOOOKSK..",
  "..KKKooooooKKK..",
  "....KKBBBBKK....",
];
const TORSO_UP = [
  ".KK.KKOOOOKK.KK.",
  ".KSKOOOOOOOOKSK.",
  "..KOOOOOOOOOOK..",
  "...KOOOOOOOOK...",
  "...KOOOOOOOOK...",
  "...KKooooooKK...",
  "....KKBBBBKK....",
];
const LEGS = ["....KBBBBBBK....", "....KBBKKBBK....", "....KBBKKBBK....", "....KBBKKBBK....", "...KFFFKKFFFK...", "...KKKKKKKKKK..."];
const LEGS_W = ["....KBBBBBBK....", "...KBBKKKBBK....", "..KBBK...KBBK...", ".KBBK.....KBBK..", "KFFFK.....KFFFK.", "KKKKK.....KKKKK."];
const LEGS_J = ["....KBBBBBBK....", "...KBBBKKBBBK...", "...KFFFKKFFFK...", "...KKKKKKKKKK...", "................", "................"];

export type HeroPose = "idle" | "walk" | "jump" | "hurt" | "up" | "sad" | "blink" | "phone";
export const heroRows = (pose: HeroPose, f = 0, hair?: string[]) => {
  const head = hair ?? HEAD;
  const step = Math.floor(f / 7) % 2;
  const eyes = pose === "hurt" ? EYES_X : pose === "blink" ? EYES_C : EYES;
  const mouth = pose === "hurt" || pose === "up" ? MOUTH_O : pose === "sad" ? MOUTH_SAD : MOUTH;
  const torso = pose === "up" || pose === "jump" ? TORSO_UP : TORSO;
  const legs = pose === "jump" ? LEGS_J : pose === "walk" ? (step ? LEGS_W : LEGS) : LEGS;
  return [...head, ...eyes, ...mouth, ...torso, ...legs];
};
export const PAL_TU: Pal = { K, H: "#4A2E1C", S: "#F5C6A0", p: "#F29A8A", W: "#FFFFFF", O: "#FF7A59", o: "#D9573A", B: "#34406B", F: "#2A2030" };
export const PAL_VECINO: Pal = { ...PAL_TU, H: "#B9B9C4", S: "#C98C63", p: "#B56E4E", O: "#56B870", o: "#3D8F55", B: "#4A3F35" };
export const PAL_JEFE: Pal = { ...PAL_TU, H: "#1E1410", S: "#E8B48D", p: "#D98C70", O: "#4A4E6A", o: "#363A52", B: "#2A2D40", W: "#FFFFFF" };
export const PAL_MAMA: Pal = { ...PAL_TU, H: "#7A3A2A", S: "#F3BE98", O: "#E8667A", o: "#C24B60" };
const HAIR_BALD = ["................", "....KKKKKKK.....", "..KHSSSSSSSHK...", "..KHSSSSSSSSHK..", "..KHSSSSSSSSHK.."];
const HAIR_SLICK = ["....KKKKKKKK....", "...KHHHHHHHHK...", "..KHHHHHHHHHHK..", "..KHSSSSSSSSHK..", "..KSSSSSSSSSSK.."];
const HAIR_LONG = ["....KKKKKKK.....", "...KHHHHHHHKK...", "..KHHHHHHHHHHK..", ".KHHHSSSSSSHHHK.", ".KHHSSSSSSSSHHK."];

export const Hero: React.FC<{ x: number; y: number; px?: number; pose?: HeroPose; f: number; flip?: boolean; pal?: Pal; opacity?: number; who?: "tu" | "vecino" | "jefe" | "mama" }> = ({
  x, y, px = 8, pose = "idle", f, flip, pal, opacity, who = "tu",
}) => {
  const hair = who === "vecino" ? HAIR_BALD : who === "jefe" ? HAIR_SLICK : who === "mama" ? HAIR_LONG : undefined;
  const p = pal ?? (who === "vecino" ? PAL_VECINO : who === "jefe" ? PAL_JEFE : who === "mama" ? PAL_MAMA : PAL_TU);
  let rows = heroRows(pose === "idle" && f % 150 < 6 ? "blink" : pose, f, hair);
  if (who === "vecino") rows = rows.map((r, i) => (i === 8 ? "...KSKKKKKKSK..." : r)); // bigote
  if (who === "jefe") rows = rows.map((r, i) => (i >= 10 && i <= 14 ? r.slice(0, 7) + "RR" + r.slice(9) : r)); // corbata
  return <Sprite rows={rows} pal={{ ...p, R: "#E0413A" }} px={px} x={x} y={y} flip={flip} opacity={opacity} />;
};

export const HAND = [
  "..KK.KK.KK....",
  ".KSSKSSKSSK...",
  ".KSSKSSKSSK...",
  ".KSSKSSKSSK.KK",
  ".KSSKSSKSSKKSK",
  ".KSSSSSSSSKSSK",
  ".KSSSSSSSSSSK.",
  ".KSSSSSSSSSSK.",
  ".KpSSSSSSSSpK.",
  "..KpSSSSSSpK..",
  "...KSSSSSSK...",
  "...KOOOOOOK...",
  "...KOOOOOOK...",
];

const PIGEON = [
  ".....KKKK.......",
  "....KLLLLK......",
  "...KLWKLLLK.....",
  ".KKYLLLLLLK.....",
  "...KPPPLLLK.....",
  "....KPPGGGGKK...",
  "....KGGGGGGGGKK.",
  "...KGGLLLLGGGGgK",
  "...KGLLLLLLGgggK",
  "....KGGGGGGgggK.",
  ".....KKRKKRKKK..",
];
const PIGEON_EVIL = PIGEON.map((r, i) => (i === 2 ? "...KLRKLLLK....." : r));
export const PAL_PIGEON: Pal = { K, L: "#C4CAD8", W: "#FFFFFF", Y: "#F2A33A", P: "#5FA08A", G: "#8C93A8", g: "#5E6478", R: "#E05A5A" };
export const Pigeon: React.FC<{ x: number; y: number; px?: number; f: number; flip?: boolean; evil?: boolean; still?: boolean }> = ({ x, y, px = 8, f, flip, evil, still }) => {
  const step = still ? 0 : Math.floor(f / 8) % 2;
  const head = still ? 0 : Math.round(Math.sin(f / 4) * 1);
  const body = evil ? PIGEON_EVIL : PIGEON;
  const feet = step ? "......R...R....." : ".....R.....R....";
  const rows = [...body.slice(0, 5).map((r) => (head > 0 ? "." + r.slice(0, -1) : r)), ...body.slice(5), feet];
  return <Sprite rows={rows} pal={PAL_PIGEON} px={px} x={x} y={y} flip={flip} />;
};

// ---------- objetos ----------
export const HEART = [".KK.KK.", "KRWKRRK", "KRRRRRK", ".KRRRK.", "..KRK..", "...K..."];
export const PAL_HEART: Pal = { K, R: "#FF3D5E", W: "#FFFFFF" };
export const COIN = [".KKKK.", "KYYYYK", "KYWYoK", "KYWYoK", "KYWYoK", "KYWYoK", "KYYYYK", ".KKKK."];
export const PAL_COIN: Pal = { K, Y: "#FFD23F", W: "#FFF6C2", o: "#E59A1A" };
export const FLOPPY = ["KKKKKKKKK.", "KbKWWWKbbK", "KbKWWWKbbK", "KbKKKKKbbK", "KbbbbbbbbK", "KbWWWWWWbK", "KbWKKKKWbK", "KbWWWWWWbK", "KbWWWWWWbK", "KKKKKKKKKK"];
export const PAL_FLOPPY: Pal = { K, b: "#3D6BE0", W: "#EEF2FF" };
export const CLOUD = ["....KKKK........", "...KWWWWK.KKK...", ".KKWWWWWWKWWWK..", "KWWWWWWWWWWWWWK.", "KWWWWWWWWWWWWWWK", ".KKKKKKKKKKKKKK."];
export const PAL_CLOUD: Pal = { K: "#9FB8E8", W: "#FFFFFF" };
const ENVELOPE = ["KKKKKKKKKK", "KWKWWWWKWK", "KWWKWWKWWK", "KWWWKKWWWK", "KWWWWWWWWK", "KKKKKKKKKK"];
const CALENDAR = ["KKKKKKKKKK", "KRRRRRRRRK", "KWKWKWKWWK", "KWWWWWWWWK", "KWKWKWKWWK", "KWWWWWWWWK", "KKKKKKKKKK"];
const DOC = ["KKKKKKK..", "KWWWWWKK.", "KWKKKWWKK", "KWWWWWWWK", "KWKKKKKWK", "KWWWWWWWK", "KWKKKKKWK", "KWWWWWWWK", "KKKKKKKKK"];
export const PROJ: Record<string, string[]> = { correo: ENVELOPE, reunion: CALENDAR, informe: DOC };
export const PAL_PROJ: Pal = { K, W: "#FFFFFF", R: "#E0413A" };

export const CAR = [
  "......KKKKKKKKK.........",
  ".....KCCWWKWWCCK........",
  "....KCCCWWKWWCCCK.......",
  "..KKCCCCCCCCCCCCCKKKK...",
  ".KCCCCCCCCCCCCCCCCCCCK..",
  "KYCCCCCCCCCCCCCCCCCCCCK.",
  "KCCCCCCCCCCCCCCCCCCCCRK.",
  "KKKKKKKKKKKKKKKKKKKKKKK.",
  "...KTTK.........KTTK....",
  "....KK...........KK.....",
];
export const BIKE = [
  "......KHHK.....",
  "......KSSK.....",
  ".......KOK.....",
  "......KOOK.....",
  "...K..KBBKK....",
  "..KKKKKKKKK....",
  ".K...K.K...K...",
  "K.K.K...K.K.K..",
  ".K...K..K..K...",
];
export const CART = [
  "....KKKKKKKKKK....",
  "...KRWRWRWRWRWK...",
  "..KKKKKKKKKKKKKK..",
  "......K....K......",
  ".KKKKKKKKKKKKKKKK.",
  ".KWWWWWWWWWWWWWWK.",
  ".KWpWyWbWpWyWbWWK.",
  ".KWWWWWWWWWWWWWWK.",
  ".KKKKKKKKKKKKKKKK.",
  "..KTTK......KTTK..",
  "...KK........KK...",
];
export const PAL_VEH = (c: string): Pal => ({ K, C: c, W: "#BFE6FF", Y: "#FFE27A", R: "#FF5A4A", T: "#3A3A48", H: "#4A2E1C", S: "#F5C6A0", O: "#3FA796", B: "#34406B", p: "#FF8FB8", y: "#FFE27A", b: "#7FC8FF" });

// ---------- fuente 5x7 ----------
const G: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"], B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"], D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"], F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."], H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"], J: ["..###", "...#.", "...#.", "...#.", "#..#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"], L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"], N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  "Ñ": [".###.", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"], O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."], Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"], S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."], U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."], W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"], Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."], "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"], "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."], "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."], "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."], "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."], "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "¡": ["..#..", ".....", "..#..", "..#..", "..#..", "..#..", "..#.."], "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "¿": ["..#..", ".....", "..#..", ".#...", "#....", "#...#", ".###."], ":": [".....", "..#..", "..#..", ".....", "..#..", "..#..", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."], ",": [".....", ".....", ".....", ".....", ".##..", "..#..", ".#..."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."], "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  x: [".....", ".....", "#...#", ".#.#.", "..#..", ".#.#.", "#...#"], "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
  "→": [".....", "..#..", "...#.", "#####", "...#.", "..#..", "....."], "←": [".....", "..#..", ".#...", "#####", ".#...", "..#..", "....."],
  "'": ["..#..", "..#..", ".....", ".....", ".....", ".....", "....."], "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
};
const strip = (s: string) => (s ?? "").toUpperCase().replace(/Á/g, "A").replace(/É/g, "E").replace(/Í/g, "I").replace(/Ó/g, "O").replace(/Ú/g, "U").replace(/X(?=[^A-Z]|$)/g, "X");

/** Texto en fuente pixel 5x7. x es el centro si align="center". */
export const PText: React.FC<{ text: string; x: number; y: number; px?: number; color?: string; shadow?: string; align?: "left" | "center" | "right"; opacity?: number; glow?: string; chars?: number }> = ({
  text, x, y, px = 6, color = "#FFFFFF", shadow = "#1E1630", align = "left", opacity = 1, glow, chars,
}) => {
  const t = strip(text).slice(0, chars ?? 999);
  const full = strip(text);
  const cols = full.length * 6 - 1;
  const left = align === "center" ? x - (cols * px) / 2 : align === "right" ? x - cols * px : x;
  const rects: React.ReactNode[] = [];
  [...t].forEach((ch, i) => {
    const g = G[ch] ?? G[ch.toUpperCase()] ?? G["?"];
    g.forEach((row, ry) => {
      let cx = 0;
      while (cx < 5) {
        if (row[cx] === "#") {
          let n = 1;
          while (cx + n < 5 && row[cx + n] === "#") n++;
          rects.push(<rect key={`${i}-${ry}-${cx}`} x={i * 6 + cx} y={ry} width={n} height={1} />);
          cx += n;
        } else cx++;
      }
    });
  });
  return (
    <svg width={(cols + 1) * px} height={8 * px} viewBox={`0 0 ${cols + 1} 8`} shapeRendering="crispEdges" style={{ position: "absolute", left, top: y, opacity, overflow: "visible", filter: glow ? `drop-shadow(0 0 ${px * 1.5}px ${glow})` : undefined }}>
      {shadow ? <g fill={shadow} transform="translate(0.5 0.5)">{rects}</g> : null}
      <g fill={color}>{rects}</g>
    </svg>
  );
};

/** Globo de diálogo pixel. */
export const PBubble: React.FC<{ text: string; x: number; y: number; px?: number; f: number; start: number; end?: number; tail?: "left" | "right" | "center" }> = ({ text, x, y, px = 6, f, start, end, tail = "center" }) => {
  if (f < start || (end !== undefined && f >= end)) return null;
  const n = Math.min(strip(text).length, Math.floor((f - start) / 2) + 1);
  const w = (strip(text).length * 6 + 5) * px, h = 16 * px;
  const s = Math.min(1, (f - start) / 6);
  const tx = tail === "left" ? 0 : tail === "right" ? -w : -w / 2;
  const tl = tail === "left" ? 4 * px : tail === "right" ? w - 7 * px : w / 2 - 1.5 * px;
  return (
    <div style={{ position: "absolute", left: x + tx, top: y - h - 3 * px, width: w, height: h, transform: `scale(${s})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", boxShadow: `0 ${-px}px 0 0 ${K}, 0 ${px}px 0 0 ${K}, ${-px}px 0 0 0 ${K}, ${px}px 0 0 0 ${K}, 0 ${px * 2}px 0 0 rgba(0,0,0,0.25)` }} />
      <div style={{ position: "absolute", left: tl, top: h, width: 3 * px, height: 2 * px, background: "#FFFFFF", boxShadow: `${-px}px 0 0 0 ${K}, ${px}px 0 0 0 ${K}` }} />
      <div style={{ position: "absolute", left: tl + px, top: h + 2 * px, width: px, height: px, background: K }} />
      <PText text={text} chars={n} x={3 * px} y={4 * px} px={px} color={K} shadow="" />
    </div>
  );
};

// ---------- HUD ----------
export const HUD: React.FC<{ f: number; lives: number; coins?: number; level: string; time: string; blink?: boolean; gain?: number; dark?: boolean }> = ({ f, lives, coins = 0, level, time, blink, gain = -999, dark }) => {
  const on = !blink || Math.floor(f / 10) % 2 === 0;
  const pulse = f - gain >= 0 && f - gain < 40 ? 1 + 0.4 * Math.sin(((f - gain) / 40) * Math.PI) : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: dark ? "linear-gradient(180deg,rgba(0,0,0,0.55),rgba(0,0,0,0))" : "linear-gradient(180deg,rgba(20,14,40,0.45),rgba(0,0,0,0))" }}>
      <PText text="VIDAS" x={60} y={28} px={6} color="#FFFFFF" />
      <div style={{ position: "absolute", left: 60, top: 76, transform: `scale(${pulse})`, transformOrigin: "0 50%" }}>
        {on ? Array.from({ length: lives }).map((_, i) => <Sprite key={i} rows={HEART} pal={PAL_HEART} px={5} x={20 + i * 44} y={34} />) : null}
      </div>
      <Sprite rows={COIN} pal={PAL_COIN} px={5} x={640} y={72} />
      <PText text={`x${String(coins).padStart(2, "0")}`} x={672} y={36} px={6} color="#FFFFFF" />
      <PText text="NIVEL" x={1010} y={28} px={6} color="#FFFFFF" align="center" />
      <PText text={level} x={1010} y={76} px={6} color="#FFD23F" align="center" />
      <PText text="HORA" x={1840} y={28} px={6} color="#FFFFFF" align="right" />
      <PText text={time} x={1840} y={76} px={6} color="#7FE0FF" align="right" />
    </div>
  );
};

// ---------- fondos ----------
/** Cielo en franjas (como paleta limitada). */
export const PSky: React.FC<{ colors: string[]; h?: number }> = ({ colors, h = 1080 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, display: "flex", flexDirection: "column" }}>
    {colors.map((c, i) => <div key={i} style={{ flex: i === 0 ? 3 : 1, background: c }} />)}
  </div>
);

/** Fila de edificios pixel con ventanas; scroll = desplazamiento de cámara. */
export const PCity: React.FC<{ y: number; color: string; win: string; scroll?: number; seed?: number; scale?: number; lit?: number }> = ({ y, color, win, scroll = 0, seed = 1, scale = 1, lit = 0.35 }) => {
  const b: React.ReactNode[] = [];
  let x = -((scroll % 2400) + 2400) % 2400 - 200;
  let i = 0;
  while (x < 2200 + 2400) {
    const r = Math.abs(Math.sin(seed * 31 + i * 12.9898)) % 1;
    const w = Math.round((120 + r * 160) / 8) * 8 * scale, hh = Math.round((160 + ((r * 7) % 1) * 300) / 8) * 8 * scale;
    const cols = Math.floor((w - 16) / 32), rows = Math.floor((hh - 24) / 40);
    b.push(
      <div key={i} style={{ position: "absolute", left: x, top: y - hh, width: w, height: hh, background: color }}>
        {Array.from({ length: cols * rows }).map((_, k) => {
          const on = Math.abs(Math.sin(k * 7.1 + i * 3.3 + seed)) % 1 < lit;
          return <div key={k} style={{ position: "absolute", left: 12 + (k % cols) * 32, top: 16 + Math.floor(k / cols) * 40, width: 16, height: 20, background: on ? win : "rgba(0,0,0,0.18)" }} />;
        })}
      </div>,
    );
    x += w + 8;
    i++;
  }
  return <div style={{ position: "absolute", inset: 0 }}>{b}</div>;
};

/** Suelo de ladrillos pixel. */
export const Bricks: React.FC<{ y: number; scroll?: number; a?: string; b?: string; line?: string; h?: number }> = ({ y, scroll = 0, a = "#C8643A", b = "#A84E2C", line = "#5A2A18", h = 1080 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, height: h - y, overflow: "hidden" }}>
    <div style={{ position: "absolute", top: 0, left: -(((scroll % 96) + 96) % 96), width: 2200, height: "100%", backgroundColor: a,
      backgroundImage: `linear-gradient(${line} 0 8px, transparent 8px), linear-gradient(90deg, ${line} 0 8px, transparent 8px), linear-gradient(${b} 0 8px, transparent 8px)`,
      backgroundSize: "96px 48px, 96px 48px, 96px 48px", backgroundPosition: "0 0, 0 0, 0 40px" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 16, background: "#6BD06B", boxShadow: "0 8px 0 #3E9A4A" }} />
  </div>
);

/** Superposición de pantalla CRT (líneas, viñeta, brillo). */
export const CRT: React.FC<{ f: number; strength?: number }> = ({ f, strength = 1 }) => (
  <>
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.22 * strength, backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0.6) 0 2px, transparent 2px 5px)" }} />
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: strength, background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.05 * strength * (0.7 + 0.3 * Math.sin(f / 3)), background: "#FFFFFF" }} />
  </>
);

/** Destello de "+1" o etiqueta que sube y se desvanece. */
export const Pop: React.FC<{ f: number; start: number; text: string; x: number; y: number; color?: string; px?: number; len?: number }> = ({ f, start, text, x, y, color = "#FFD23F", px = 6, len = 50 }) => {
  if (f < start || f > start + len) return null;
  const t = (f - start) / len;
  return <PText text={text} x={x} y={y - t * 90} px={px} color={color} align="center" opacity={1 - t * t} glow={color} />;
};

/** Transición pixelada: cuadrados que cubren la pantalla (t 0..1). */
export const PixelWipe: React.FC<{ t: number; color?: string; cell?: number }> = ({ t, color = "#000", cell = 120 }) => {
  if (t <= 0 || t >= 2) return null;
  const cols = Math.ceil(1920 / cell), rows = Math.ceil(1080 / cell);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: cols * rows }).map((_, k) => {
        const cx = k % cols, cy = Math.floor(k / cols);
        const d = (cx / cols) * 0.5 + (Math.abs(Math.sin(k * 9.7)) % 1) * 0.5;
        const s = t <= 1 ? Math.max(0, Math.min(1, (t - d * 0.6) / 0.4)) : Math.max(0, Math.min(1, 1 - (t - 1 - d * 0.6) / 0.4));
        return s > 0 ? <div key={k} style={{ position: "absolute", left: cx * cell + (cell * (1 - s)) / 2, top: cy * cell + (cell * (1 - s)) / 2, width: cell * s, height: cell * s, background: color }} /> : null;
      })}
    </div>
  );
};

/** Arco de salto: altura (px) en el frame f para un salto que empieza en a y dura len. */
export const jumpY = (f: number, a: number, len = 30, hgt = 160) => (f < a || f > a + len ? 0 : 4 * hgt * ((f - a) / len) * (1 - (f - a) / len));
