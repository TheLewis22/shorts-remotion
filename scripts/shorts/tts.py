# Narra cada ESCENA de corrido con Edge TTS (entonación natural), le aplica efectos,
# la corta en frases por los tiempos de palabra y escribe src/{S}/timeline.ts.
import array, asyncio, glob, json, subprocess, sys, wave, os
from itertools import groupby
import edge_tts
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, Compressor, Reverb
from pedalboard.io import AudioFile
S = sys.argv[1]  # uso: python scripts/shorts/tts.py s02 [rate]
VOICE, RATE, FPS = "en-US-BrianMultilingualNeural", (sys.argv[2] if len(sys.argv) > 2 else "+0%"), 60
GAP, SCENE_GAP, LEAD = 0.22, 0.45, 0.35  # segundos
SR = 48000
BOARD = Pedalboard([HighpassFilter(70), LowShelfFilter(180, 3), PeakFilter(3500, 2, 1), Compressor(-20, 3, 5, 80), Reverb(0.12, wet_level=0.06, dry_level=1)])
lines = json.load(open(f"scripts/{S}/lines.json", encoding="utf-8"))
ff = glob.glob("node_modules/@remotion/compositor-*/ffmpeg.exe")[0]
D = f"public/audio/{S}"
os.makedirs(D, exist_ok=True)
scenes = [(sc, list(g)) for sc, g in groupby(lines, key=lambda l: l[1])]

async def tts(k, group):
    text = " ".join(t for _, _, t in group)
    words = []  # (segundos, posición del carácter en text)
    with open(f"{D}/_scene{k}.mp3", "wb") as f:
        pos = 0
        async for c in edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary").stream():
            if c["type"] == "audio":
                f.write(c["data"])
            elif c["type"] == "WordBoundary":
                j = text.find(c["text"], pos)
                if j >= 0:
                    pos = j + len(c["text"])
                    words.append((c["offset"] / 1e7, j))
    # inicio de cada frase = primera palabra cuya posición cae dentro de ella
    starts, ci = [], 0
    for _, _, t in group:
        starts.append(next(s for s, j in words if j >= ci))
        ci += len(t) + 1
    return starts

async def main():
    return await asyncio.gather(*(tts(k, g) for k, (_, g) in enumerate(scenes)))
all_starts = asyncio.run(main())

for k, (_, group) in enumerate(scenes):
    src = f"{D}/_scene{k}.mp3"
    with AudioFile(src).resampled_to(SR) as f:
        a = f.read(f.frames)
    with AudioFile(f"{D}/_scene{k}fx.wav", "w", SR, a.shape[0]) as f:
        f.write(BOARD(a, SR))
    subprocess.run([ff, "-y", "-loglevel", "error", "-i", f"{D}/_scene{k}fx.wav", "-af", "loudnorm=I=-14:TP=-1",
                    "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", f"{D}/_scene{k}.wav"], check=True)
    with wave.open(f"{D}/_scene{k}.wav") as w:
        p, pcm = w.getparams(), array.array("h", w.readframes(w.getnframes()))
    st = all_starts[k]
    for n, (i, _, _) in enumerate(group):
        a0 = max(0, int((st[n] - 0.05) * SR))  # 50 ms antes de la primera palabra
        a1 = int((st[n + 1] - 0.05) * SR) if n + 1 < len(st) else len(pcm)
        with wave.open(f"{D}/{i}.wav", "wb") as w:
            w.setparams(p); w.writeframes(pcm[a0:a1].tobytes())
    for e in (".mp3", ".wav", "fx.wav"):
        os.remove(f"{D}/_scene{k}{e}")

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
    d = trim(f"public/audio/{S}/{i}.wav")
    if prev is not None:
        t += SCENE_GAP if scene != prev else GAP
    out.append({"id": i, "scene": scene, "text": text, "from": round(t * FPS), "dur": round(d * FPS)})
    t += d; prev = scene
total = round((t + 2.2) * FPS)
assert all(l["dur"] > 30 for l in out), "línea demasiado corta"
with open(f"src/{S}/timeline.ts", "w", encoding="utf-8") as fh:
    fh.write("// Generado por scripts/shorts/tts.py\n")
    fh.write("export type Line = { id: string; scene: string; text: string; from: number; dur: number };\n")
    fh.write("export const LINES: Line[] = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
    fh.write(f"export const TOTAL_FRAMES = {total};\n")
print("total s", round(total / FPS, 2))
for l in out: print(l["id"], l["scene"], round(l["from"]/FPS,2), round(l["dur"]/FPS,2))
