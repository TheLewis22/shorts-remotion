# Recalcula src/<S>/timeline.ts con las duraciones reales de public/audio/<S>/*.wav (mismas pausas que tts_cb.py).
# Uso tras regenerar líneas sueltas con ONLY=id: python scripts/shorts/retime.py s11
import json, sys
from pedalboard.io import AudioFile
S = sys.argv[1]; FPS = 60; GAP, SCENE_GAP, LEAD = 0.25, 0.5, 0.35
lines = json.load(open(f"scripts/{S}/lines.json", encoding="utf-8"))
out, t, prev = [], LEAD, None
for i, scene, text in lines:
    with AudioFile(f"public/audio/{S}/{i}.wav") as f: d = f.frames / f.samplerate
    if prev is not None: t += SCENE_GAP if scene != prev else GAP
    out.append({"id": i, "scene": scene, "text": text, "from": round(t * FPS), "dur": round(d * FPS)})
    t += d; prev = scene
total = round((t + 2.2) * FPS)
assert all(l["dur"] > 30 for l in out)
with open(f"src/{S}/timeline.ts", "w", encoding="utf-8") as fh:
    fh.write("// Generado por scripts/shorts/tts_cb.py (Chatterbox) / retime.py\n")
    fh.write("export type Line = { id: string; scene: string; text: string; from: number; dur: number };\n")
    fh.write("export const LINES: Line[] = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
    fh.write(f"export const TOTAL_FRAMES = {total};\n")
print("total s", round(total / FPS, 2), [(l["id"], l["from"]) for l in out])
