# Escribe src/v07/timeline.ts. Usa public/audio/v07/<id>.wav si existe; si no, estima 0.062 s por carácter.
import wave, json, os
FPS = 60
lines = json.load(open("scripts/v07/lines.json", encoding="utf-8"))
GAP = 0.3
EXTRA = {"h1": 0.3, "h2": 0.9, "r2": 0.3, "r3": 0.9, "a2": 0.5, "a3": 0.3, "a4": 0.8, "b2": 0.3, "b3": 0.8, "c2": 0.4, "c3": 0.4, "c4": 0.9, "d2": 0.3, "d3": 0.9, "e2": 0.4, "e3": 0.8, "f2": 0.4, "f3": 1.0, "g1": 0.6, "g2": 1.2, "g3": 0.8, "g4": 1.2, "k1": 0.5, "k2": 0.8, "k3": 1.4, "m1": 0.8, "m2": 0.8, "m3": 0.8}
t, out, prev, real = 0.4, [], None, 0
for l in lines:
    if prev and l["scene"] != prev:
        t += 0.6
    p = f"public/audio/v07/{l['id']}.wav"
    if os.path.exists(p):
        w = wave.open(p); dur = w.getnframes() / w.getframerate(); real += 1
    else:
        dur = len(l["text"]) * 0.062
    out.append({"id": l["id"], "scene": l["scene"], "text": l["text"], "from": round(t * FPS), "dur": round(dur * FPS)})
    t += dur + GAP + EXTRA.get(l["id"], 0)
    prev = l["scene"]
t += 1.5
with open("src/v07/timeline.ts", "w", encoding="utf-8") as f:
    f.write("// Generado por scripts/v07/timeline.py: no editar a mano.\n")
    f.write("export type Line = { id: string; scene: string; text: string; from: number; dur: number };\n")
    f.write(f"export const HAS_AUDIO = {'true' if real == len(lines) else 'false'};\n")
    f.write(f"export const TOTAL_FRAMES = {round(t * FPS)};\n")
    f.write("export const LINES: Line[] = " + json.dumps(out, ensure_ascii=False).replace("}, {", "},\n {") + ";\n")
print("total s", round(t, 1), "audio real:", real, "/", len(lines))
