# Short 11: efectos REALES (Freesound CC0) recortados a public/audio/s11/sfx/*.wav, música (orquesta cómica → música de sueño
# cuando empiezan las alucinaciones) y scripts/s11/cues.json para mix.py.
import json
import numpy as np
from pedalboard.io import AudioFile
SR, FPS, S = 48000, 60, "s11"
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
for a in [("typing", 3.5, None, None, 0.6), ("snore", 3.0, None, None, 0.6), ("clink", 1.2), ("trash", 2.0, None, None, 0.5), ("elephant", 2.5, None, None, 0.6),
          ("lock", 1.0), ("cheer", 3.5, None, None, 1.0), ("sweep", 3.0, None, None, 0.6), ("harp", 2.2, None, None, 0.6), ("halluc", 1.8, None, None, 0.5),
          ("whoosh", 1.2), ("popup", 0.6), ("powerup", 1.2), ("mclick", 0.3), ("gasp", 1.8, None, None, 0.5), ("paper", 1.2), ("jingle", 3.5, None, None, 0.8), ("hurt", 0.8), ("stinger", 3.0, None, None, 1.0)]:
    clip(*a)
t = read("tick"); t = t[:, :int(3.9 * SR)]; t = np.tile(t, 3) / (np.max(np.abs(t)) + 1e-9) * 0.7; save(t, "tick")  # tic-tac de ~12 s

tl = open(f"src/{S}/timeline.ts", encoding="utf-8").read()
L = json.loads(tl.split("export const LINES: Line[] = ")[1].split(";\nexport const TOTAL")[0]); D = {l["id"]: l for l in L}
TOTAL = int(tl.split("export const TOTAL_FRAMES = ")[1].split(";")[0]) / FPS
cut = D["c1"]["from"] / FPS - 0.4  # cambio a música de sueño justo antes del día 4
a, b = read("mus_funny"), read("mus_dream")
a, b = a / np.max(np.abs(a)) * 0.8, b / np.max(np.abs(b)) * 0.85
n, xf = int(TOTAL * SR), int(1.5 * SR)
m = np.zeros((2, n), np.float32)
ca = int(cut * SR); m[:, :ca + xf] = a[:, :ca + xf]
m[:, ca:ca + xf] *= np.linspace(1, 0, xf)
pb = b[:, :n - ca]
m[:, ca:ca + pb.shape[1]] += pb * np.concatenate([np.linspace(0, 1, xf), np.ones(pb.shape[1] - xf)])
save(m, "music")

cues = [["h1", 0.0, 0, "tick.wav", -9], ["h1", 0.0, 0, "typing.wav", -12], ["h1", 0.77, 0, "snore.wav", -5],
        ["h2", 0.1, 0, "powerup.wav", -6], ["h2", 0.15, 0, "cheer.wav", -7], ["h2", 0.32, 0, "popup.wav", -7], ["h2", 0.62, 0, "popup.wav", -6],
        ["a1", 0.0, -10, "whoosh.wav", -8], ["a1", 0.08, 0, "sweep.wav", -7], ["a1", 0.6, 0, "trash.wav", -6], ["a1", 0.9, 0, "lock.wav", -2],
        ["a2", 0.0, -10, "whoosh.wav", -8], ["a2", 0.55, 0, "clink.wav", -4], ["a2", 0.55, 8, "clink.wav", -5],
        ["b1", 0.0, 6, "clink.wav", -5], ["b1", 0.0, 14, "clink.wav", -5], ["b1", 0.0, 22, "clink.wav", -5], ["b1", 0.0, 30, "clink.wav", -5],
        ["b1", 0.35, 0, "typing.wav", -7],
        ["b2", 0.0, -10, "whoosh.wav", -8], ["b2", 0.2, 0, "mclick.wav", -9], ["b2", 0.38, 0, "mclick.wav", -8], ["b2", 0.3, 0, "snore.wav", -19],
        ["b2", 0.56, 0, "mclick.wav", -8], ["b2", 0.7, 0, "gasp.wav", -14],
        ["c1", 0.0, -10, "whoosh.wav", -8], ["c1", 0.1, 0, "trash.wav", -7], ["c1", 0.58, 0, "harp.wav", -6], ["c1", 0.6, 0, "halluc.wav", -6], ["c1", 0.62, 0, "elephant.wav", -3],
        ["c2", 0.0, -10, "whoosh.wav", -8], ["c2", 0.0, 0, "paper.wav", -4], ["c2", 0.45, 0, "tick.wav", -12],
        ["d1", 0.1, 0, "snore.wav", -7], ["d1", 0.58, 0, "powerup.wav", -6], ["d1", 0.6, 0, "sweep.wav", -7], ["d1", 0.72, 0, "jingle.wav", -6],
        ["f1", 0.0, -10, "whoosh.wav", -7], ["f1", 0.45, 0, "clink.wav", -5], ["f1", 0.64, 0, "elephant.wav", -12], ["f1", 0.64, 0, "popup.wav", -7], ["f1", 0.77, 0, "popup.wav", -7],
        ["z1", 0.0, -10, "whoosh.wav", -8], ["z1", 0.5, 0, "popup.wav", -7],
        ["h1", 0.24, 6, "popup.wav", -6], ["h1", 0.47, 0, "whoosh.wav", -5], ["h1", 0.53, 0, "harp.wav", -9], ["h1", 0.63, -6, "whoosh.wav", -9],
        ["h2", 0.32, 0, "paper.wav", -6], ["h2", 0.58, 0, "stinger.wav", -9], ["a1", 0.2, 0, "whoosh.wav", -9], ["a1", 0.56, 0, "whoosh.wav", -10],
        ["a2", 0.45, 0, "hurt.wav", -3], ["a2", 0.45, 4, "popup.wav", -8], ["b1", 0.55, -6, "whoosh.wav", -10], ["b2", 0.32, -6, "whoosh.wav", -10], ["b2", 0.68, -6, "whoosh.wav", -10],
        ["c1", 0.45, -6, "halluc.wav", -8], ["c2", 0.14, -6, "whoosh.wav", -10], ["c2", 0.55, -6, "whoosh.wav", -7], ["c2", 0.86, 0, "popup.wav", -6],
        ["d1", 0.23, -6, "whoosh.wav", -10], ["d1", 0.72, 0, "harp.wav", -7], ["f1", 0.45, 2, "lock.wav", -6], ["f1", 0.64, 2, "lock.wav", -6], ["f1", 0.77, 2, "lock.wav", -6]]
json.dump(cues, open(f"scripts/{S}/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
