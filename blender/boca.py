# Apertura de boca por fotograma a partir de la voz de la canción (sincronía labial).
# uso: python boca.py cancion.mp3 tiempos.json inicio_s dur_s salida.json
import sys, json, subprocess, numpy as np
mp3, tj, t0, dur, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
FPS, SR = 30, 16000
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", str(t0), "-t", str(dur), "-i", mp3, "-af", "highpass=f=300,lowpass=f=3400",
                      "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32)
n = int(dur * FPS); hop = SR // FPS
rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-9) for i in range(n)])
lo, hi = np.percentile(rms, 20), np.percentile(rms, 97)
v = np.clip((rms - lo) / (hi - lo + 1e-9), 0, 1)
# solo mientras se canta una palabra (whisper) → la boca no se mueve con la música
gate = np.zeros(n)
for seg in json.load(open(tj, encoding="utf-8")):
    for i, (ts, _) in enumerate(seg["w"]):
        te = seg["w"][i + 1][0] if i + 1 < len(seg["w"]) else seg["e"]
        a, b = int((ts - t0 - 0.03) * FPS), int((min(te, ts + 0.9) - t0) * FPS)
        gate[max(a, 0):max(min(b, n), 0)] = 1
v *= gate
out_v, cur = [], 0.0
for y in v:  # ataque rápido, cierre suave
    cur = cur + (y - cur) * (0.75 if y > cur else 0.35)
    out_v.append(round(float(cur), 3))
json.dump(out_v, open(out, "w"))
print(len(out_v), "fotogramas, media", round(float(np.mean(out_v)), 3))
