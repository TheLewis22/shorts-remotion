# Lee los WAV de narración y escribe src/timeline.ts con los tiempos de cada línea (en frames).
import wave, json, os
FPS = 30
lines = json.load(open("scripts/lines.json", encoding="utf-8"))
# Voz: Andrea (vidIQ). Duraciones en segundos por línea.
DUR = {i: d for i, _, d in json.load(open("scripts/andrea.json"))}
VOICE = "andrea"
GAP = 0.35
EXTRA = {"h4": 0.8, "f4": 1.6, "f5": 2.2, "c1": 3.0}
t = 0.6
out = []
prev_scene = None
for l in lines:
    if prev_scene and l["scene"] != prev_scene:
        t += 0.6
    dur = DUR[l["id"]]
    out.append({"id": l["id"], "scene": l["scene"], "text": l["text"],
                "from": round(t * FPS), "dur": round(dur * FPS)})
    t += dur + GAP + EXTRA.get(l["id"], 0)
    prev_scene = l["scene"]
total = round(t * FPS)
with open("src/timeline.ts", "w", encoding="utf-8") as f:
    f.write("// Generado por scripts/timeline.py: no editar a mano.\n")
    f.write("export type Line = {id: string; scene: string; text: string; from: number; dur: number};\n")
    f.write("export const FPS = 30;\n")
    f.write(f'export const VOICE = "{VOICE}";\n')
    f.write(f"export const TOTAL_FRAMES = {total};\n")
    f.write("export const LINES: Line[] = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
print("total s", round(t, 1))
