# Short 12: efectos REALES (Freesound CC0) a public/audio/s12/sfx/*.wav, música (orquesta cómica → piano en la historia del récord)
# y scripts/s12/cues.json para mix.py.
import json
import numpy as np
from pedalboard.io import AudioFile
SR, FPS, S = 48000, 60, "s12"
def read(src):
    with AudioFile(f"public/audio/sfx-real/{src}.mp3").resampled_to(SR) as f: x = f.read(f.frames)
    return np.vstack([x, x]) if x.shape[0] == 1 else x[:2]
def save(x, name):
    with AudioFile(f"public/audio/{S}/sfx/{name}.wav", "w", SR, 2) as fh: fh.write(x.astype(np.float32))
def clip(src, dur, name=None, start=None, fade_out=0.15, peak=0.8):
    x = read(src)
    if start is None:  # arranca en el primer golpe
        env = np.abs(x).max(0); start = max(0, np.argmax(env > env.max() * 0.05) / SR - 0.02)
    x = x[:, int(start * SR): int((start + dur) * SR)]
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    fi, fo = int(0.005 * SR), int(min(fade_out, dur / 2) * SR)
    x[:, :fi] *= np.linspace(0, 1, fi); x[:, -fo:] *= np.linspace(1, 0, fo)
    save(x, name or src)
for a in [("pour", 2.5, None, None, 0.6), ("drop", 0.8), ("gulp", 1.2, None, None, 0.4), ("celldoor", 2.0, None, None, 0.6), ("heart", 2.5, None, None, 0.5),
          ("wind", 3.0, None, None, 1.0), ("whoosh", 1.2), ("popup", 0.6), ("sting", 2.0, None, None, 0.6), ("womp", 2.0, None, None, 0.6), ("sweep", 3.0, None, None, 0.6),
          ("click", 0.4), ("paper", 1.2), ("hurt", 0.8), ("stinger", 3.0, None, None, 1.0), ("jingle", 3.5, None, None, 0.8), ("lock", 1.0)]:
    clip(*a)
t = read("tick"); t = t[:, :int(3.9 * SR)] / (np.max(np.abs(t)) + 1e-9) * 0.7; save(t, "tick")

tl = open(f"src/{S}/timeline.ts", encoding="utf-8").read()
L = json.loads(tl.split("export const LINES: Line[] = ")[1].split(";\nexport const TOTAL")[0]); D = {l["id"]: l for l in L}
TOTAL = int(tl.split("export const TOTAL_FRAMES = ")[1].split(";")[0]) / FPS
cut = D["c1"]["from"] / FPS - 0.4  # cambio a piano justo antes de la historia del récord
a, b = read("mus_funny"), read("mus_piano")
a, b = a / np.max(np.abs(a)) * 0.8, b / np.max(np.abs(b)) * 0.85
n, xf = int(TOTAL * SR), int(1.5 * SR)
m = np.zeros((2, n), np.float32)
ca = int(cut * SR); m[:, :ca + xf] = a[:, :ca + xf]
m[:, ca:ca + xf] *= np.linspace(1, 0, xf)
pb = b[:, :n - ca]
m[:, ca:ca + pb.shape[1]] += pb * np.concatenate([np.linspace(0, 1, xf), np.ones(pb.shape[1] - xf)])
save(m, "music")

cues = [["h1", 0.0, 0, "pour.wav", -8], ["h1", 0.22, 0, "gulp.wav", -6], ["h1", 0.38, 0, "drop.wav", -4], ["h1", 0.6, 0, "click.wav", -4], ["h1", 0.62, 4, "womp.wav", -10],
        ["h2", 0.0, -6, "whoosh.wav", -9], ["h2", 0.28, 0, "popup.wav", -7], ["h2", 0.62, 0, "sting.wav", -8],
        ["a1", 0.0, -6, "whoosh.wav", -9], ["a1", 0.42, 0, "hurt.wav", -9], ["a1", 0.86, 0, "popup.wav", -7],
        ["a2", 0.0, 0, "drop.wav", -6], ["a2", 0.62, 0, "paper.wav", -8],
        ["b1", 0.0, -6, "whoosh.wav", -9], ["b1", 0.12, 0, "sweep.wav", -9], ["b1", 0.36, 0, "heart.wav", -6], ["b1", 0.7, 0, "wind.wav", -14],
        ["b2", 0.0, -6, "whoosh.wav", -9], ["b2", 0.5, 0, "stinger.wav", -9],
        ["c1", 0.0, 0, "paper.wav", -8], ["c1", 0.36, 0, "celldoor.wav", -5], ["c1", 0.8, 0, "tick.wav", -11],
        ["c2", 0.0, 0, "popup.wav", -7], ["c2", 0.45, 0, "drop.wav", -6], ["c2", 0.62, 0, "drop.wav", -8],
        ["f1", 0.0, -6, "whoosh.wav", -9], ["f1", 0.55, 0, "pour.wav", -8],
        ["z1", 0.0, 0, "popup.wav", -6], ["z1", 0.5, 0, "jingle.wav", -10]]
json.dump(cues, open(f"scripts/{S}/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
