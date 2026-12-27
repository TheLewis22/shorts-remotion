# Short 10: efectos REALES (Freesound CC0, public/audio/sfx-real/) recortados a public/audio/s10/sfx/*.wav,
# música (orquesta cómica → piano cálido en la noche) y scripts/s10/cues.json para mix.py.
import json
import numpy as np
from pedalboard.io import AudioFile
SR, FPS = 48000, 60
def read(src):
    with AudioFile(f"public/audio/sfx-real/{src}.mp3").resampled_to(SR) as f: x = f.read(f.frames)
    return np.vstack([x, x]) if x.shape[0] == 1 else x[:2]
def save(x, name):
    with AudioFile(f"public/audio/s10/sfx/{name}.wav", "w", SR, 2) as fh: fh.write(x.astype(np.float32))
def clip(src, dur, name=None, start=None, fade_out=0.15, peak=0.8):
    x = read(src)
    if start is None:  # arranca en el primer golpe (primer punto a -26 dB del máximo)
        env = np.abs(x).max(0); start = max(0, np.argmax(env > env.max() * 0.05) / SR - 0.02)
    x = x[:, int(start * SR): int((start + dur) * SR)]
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    fi, fo = int(0.005 * SR), int(min(fade_out, dur / 2) * SR)
    x[:, :fi] *= np.linspace(0, 1, fi); x[:, -fo:] *= np.linspace(1, 0, fo)
    save(x, name or src)
for a in [("lighter", 1.3), ("laugh", 4.5, None, None, 0.8), ("heater_off", 4.0, None, None, 1.0), ("paper", 1.2), ("fridge", 2.2, None, None, 0.4),
          ("eat", 2.0, None, None, 0.3), ("popup", 0.6), ("powerup", 1.2), ("hurt", 0.8), ("freeze", 2.5, None, None, 0.6), ("whoosh", 1.2),
          ("cloth", 1.6, None, None, 0.4), ("shiver", 2.0, None, None, 0.4), ("mclick", 0.3), ("gasp", 1.8, None, None, 0.5), ("jingle", 3.5, None, None, 0.8),
          ("stinger", 3.0, None, None, 1.0)]:
    clip(*a)
clip("office", 14, "office", 20, 1.5, 0.5); clip("wind", 22, "wind", 5, 3.0, 0.6); clip("wind", 14, "wind_b", 20, 2.0, 0.6)
clip("fire", 30, "fire", 10, 3.0, 0.6)

tl = open("src/s10/timeline.ts", encoding="utf-8").read()
L = json.loads(tl.split("export const LINES: Line[] = ")[1].split(";\nexport const TOTAL")[0]); D = {l["id"]: l for l in L}
TOTAL = int(tl.split("export const TOTAL_FRAMES = ")[1].split(";")[0]) / FPS
# música: orquesta cómica hasta la noche, fundido cruzado de 2 s al piano
cut = D["d1"]["from"] / FPS - 0.6
a, b = read("mus_funny"), read("mus_piano")
a, b = a / np.max(np.abs(a)) * 0.8, b / np.max(np.abs(b)) * 0.9
n, xf = int(TOTAL * SR), int(2.0 * SR)
m = np.zeros((2, n), np.float32)
ca = int(cut * SR); m[:, :ca + xf] = a[:, :ca + xf]
m[:, ca:ca + xf] *= np.linspace(1, 0, xf)
pb = b[:, int(4 * SR): int(4 * SR) + n - ca]  # el piano entra ya sonando, sin la intro en silencio
m[:, ca:ca + pb.shape[1]] += pb * np.concatenate([np.linspace(0, 1, xf), np.ones(pb.shape[1] - xf)])
save(m, "music")

cues = [["h1", 0.0, 0, "wind.wav", -14], ["h1", 0.0, 6, "lighter.wav", -2], ["h1", 0.62, 0, "freeze.wav", -6],
        ["h2", 0.0, 4, "laugh.wav", -3], ["h2", 0.55, 0, "stinger.wav", -9],
        ["a1", 0.0, -10, "whoosh.wav", -8], ["a1", 0.0, 0, "office.wav", -12], ["a1", 0.3, 0, "powerup.wav", -4]]
cues += [["a1", 0.6, k * 7, "popup.wav", -9] for k in range(4)]
cues += [["a2", 0.5, 0, "popup.wav", -7],
         ["b1", 0.0, -10, "whoosh.wav", -8], ["b1", 0.22, 0, "heater_off.wav", -3], ["b1", 0.3, 0, "wind_b.wav", -10], ["b1", 0.7, 0, "cloth.wav", -5],
         ["b2", 0.15, 0, "paper.wav", -6], ["b2", 0.32, 0, "paper.wav", -6], ["b2", 0.49, 0, "paper.wav", -6], ["b2", 0.74, 0, "lighter.wav", -8], ["b2", 0.8, 0, "fire.wav", -11],
         ["c1", 0.0, -10, "whoosh.wav", -9], ["c1", 0.3, 0, "fridge.wav", -3], ["c1", 0.5, 0, "stinger.wav", -11],
         ["c2", 0.08, 0, "eat.wav", -4], ["c2", 0.36, 0, "hurt.wav", -3], ["c2", 0.38, 0, "gasp.wav", -9],
         ["d1", 0.15, 0, "shiver.wav", -5], ["d1", 0.66, 0, "cloth.wav", -4], ["d1", 0.68, 28, "powerup.wav", -7],
         ["f1", 0.0, -10, "whoosh.wav", -7]]
cues += [["f1", 0.0, 20 + i * 18 + 36, "mclick.wav", -6] for i in range(4)]
cues += [["f1", 0.6, 36, "mclick.wav", -3], ["f1", 0.82, 0, "jingle.wav", -5], ["z1", 0.0, -10, "whoosh.wav", -8], ["z1", 0.5, 0, "popup.wav", -7]]
json.dump(cues, open("scripts/s10/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
