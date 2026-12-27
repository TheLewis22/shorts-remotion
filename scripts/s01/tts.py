# Narra cada línea con Edge TTS, la pasa a WAV y escribe src/s01/timeline.ts.
import array, asyncio, glob, json, subprocess, sys, wave, os
import edge_tts
VOICE, RATE, FPS = "es-MX-JorgeNeural", "+6%", 60
GAP, SCENE_GAP, LEAD = 0.22, 0.45, 0.35  # segundos
lines = json.load(open("scripts/s01/lines.json", encoding="utf-8"))
ff = glob.glob("node_modules/@remotion/compositor-*/ffmpeg.exe")[0]
os.makedirs("public/audio/s01", exist_ok=True)
async def tts(i, t):
    await edge_tts.Communicate(t, VOICE, rate=RATE).save(f"public/audio/s01/{i}.mp3")
async def main():
    await asyncio.gather(*(tts(i, t) for i, _, t in lines))
asyncio.run(main())
def trim(path, thr=600, pad=0.04):
    # recorta silencio inicial/final (16-bit mono) dejando 40 ms de margen
    with wave.open(path) as w:
        p, a = w.getparams(), array.array("h", w.readframes(w.getnframes()))
    idx = [k for k, v in enumerate(a) if abs(v) > thr]
    m = int(pad * p.framerate)
    a = a[max(0, idx[0] - m): idx[-1] + m]
    with wave.open(path, "wb") as w:
        w.setparams(p); w.writeframes(a.tobytes())
    return len(a) / p.framerate
out, t, prev = [], LEAD, None
for i, scene, text in lines:
    subprocess.run([ff, "-y", "-loglevel", "error", "-i", f"public/audio/s01/{i}.mp3", "-ar", "48000", "-ac", "1", f"public/audio/s01/{i}.wav"], check=True)
    os.remove(f"public/audio/s01/{i}.mp3")
    d = trim(f"public/audio/s01/{i}.wav")
    if prev is not None:
        t += SCENE_GAP if scene != prev else GAP
    out.append({"id": i, "scene": scene, "text": text, "from": round(t * FPS), "dur": round(d * FPS)})
    t += d; prev = scene
total = round((t + 2.2) * FPS)
assert all(l["dur"] > 30 for l in out), "línea demasiado corta"
with open("src/s01/timeline.ts", "w", encoding="utf-8") as fh:
    fh.write("// Generado por scripts/s01/tts.py\n")
    fh.write("export type Line = { id: string; scene: string; text: string; from: number; dur: number };\n")
    fh.write("export const LINES: Line[] = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
    fh.write(f"export const TOTAL_FRAMES = {total};\n")
print("total s", round(total / FPS, 2))
for l in out: print(l["id"], l["scene"], round(l["from"]/FPS,2), round(l["dur"]/FPS,2))
