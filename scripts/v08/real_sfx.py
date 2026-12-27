# Video 08: efectos REALES (Freesound CC0) a public/audio/v08/sfx, música en bucle (cómica → piano al final) y cues.json
# y scripts/s12/cues.json para mix.py.
import json
import numpy as np
from pedalboard.io import AudioFile
SR, FPS, S = 48000, 60, "v08"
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
for a in [("growl", 2.0, None, None, 0.6), ("run", 3.0, None, None, 0.6), ("eat", 2.0, None, None, 0.5), ("cheer", 3.0, None, None, 0.8), ("gasp", 1.2), ("creak", 1.5), ("fridge", 3.0, None, None, 0.8), ("mclick", 0.4), ("shiver", 2.0, None, None, 0.5), ("powerup", 1.5), ("cloth", 1.5)]:
    clip(*a)

tl = open(f"src/{S}/timeline.ts", encoding="utf-8").read()
L = json.loads(tl.split("export const LINES: Line[] = ")[1].split(";\nexport const TOTAL")[0]); D = {l["id"]: l for l in L}
TOTAL = int(tl.split("export const TOTAL_FRAMES = ")[1].split(";")[0]) / FPS
cut = D["e4"]["from"] / FPS - 0.4  # piano cuando suena la voz de mamá
a, b = read("mus_funny"), read("mus_piano")
a, b = a / np.max(np.abs(a)) * 0.8, b / np.max(np.abs(b)) * 0.85
n, xf = int(TOTAL * SR), int(1.5 * SR)
lp = np.zeros((2, 0), np.float32)  # bucle de la cómica con fundido entre vueltas
while lp.shape[1] < n:
    if lp.shape[1] == 0: lp = a.copy(); continue
    lp[:, -xf:] = lp[:, -xf:] * np.linspace(1, 0, xf) + a[:, :xf] * np.linspace(0, 1, xf)
    lp = np.concatenate([lp, a[:, xf:]], 1)
m = np.zeros((2, n), np.float32)
ca = int(cut * SR); m[:, :ca + xf] = lp[:, :ca + xf]
m[:, ca:ca + xf] *= np.linspace(1, 0, xf)
pb = b[:, :n - ca]
m[:, ca:ca + pb.shape[1]] += pb * np.concatenate([np.linspace(0, 1, xf), np.ones(pb.shape[1] - xf)])
save(m, "music")

W = ["whoosh.wav", -10]
cues = [["h1", 0.0, 0, "tick.wav", -12], ["h1", 0.55, 0, "gasp.wav", -8], ["h1", 0.8, 0, "growl.wav", -10],
        ["h2", 0.0, -6, *W], ["h2", 0.3, 0, "popup.wav", -7], ["h2", 0.72, 0, "eat.wav", -12],
        ["h3", 0.0, 0, "popup.wav", -8], ["h3", 0.38, 0, "popup.wav", -8], ["h3", 0.66, 0, "jingle.wav", -14],
        ["h4", 0.0, 0, "sting.wav", -8], ["h4", 0.62, 0, "womp.wav", -10],
        ["t1", 0.0, 0, "paper.wav", -8], ["t2", 0.0, -6, *W],
        ["v1", 0.3, 0, "hurt.wav", -9], ["v2", 0.0, -6, *W], ["v3", 0.45, 0, "growl.wav", -10],
        ["c1", 0.0, 0, "creak.wav", -10], ["c1", 0.62, 0, "sweep.wav", -10], ["c2", 0.35, 0, "wind.wav", -12], ["c2", 0.9, 0, "cheer.wav", -14],
        ["c3", 0.0, 0, "paper.wav", -9], ["c3", 0.55, 0, "wind.wav", -12], ["c4", 0.0, -6, *W],
        ["f1", 0.55, 0, "powerup.wav", -10], ["f2", 0.0, -6, *W], ["f2", 0.45, 0, "popup.wav", -7], ["f3", 0.0, 0, "cheer.wav", -14],
        ["a1", 0.2, 0, "drop.wav", -4], ["a2", 0.0, -6, *W], ["a2", 0.5, 0, "popup.wav", -7], ["a3", 0.0, 0, "gulp.wav", -9], ["a4", 0.0, 0, "pour.wav", -12],
        ["r1", 0.0, 0, "shiver.wav", -10], ["r1", 0.1, 0, "wind.wav", -14], ["r2", 0.0, -6, *W], ["r2", 0.1, 0, "heart.wav", -8], ["r2", 0.6, 0, "popup.wav", -7], ["r3", 0.6, 0, "eat.wav", -10],
        ["o1", 0.0, -6, "sweep.wav", -10], ["o2", 0.0, 0, "sting.wav", -9],
        ["g1", 0.0, 0, "growl.wav", -9], ["g2", 0.0, -6, *W], ["g2", 0.3, 0, "popup.wav", -7], ["g3", 0.4, 0, "run.wav", -10],
        ["g4", 0.3, 0, "whoosh.wav", -8], ["g5", 0.0, 0, "fridge.wav", -12], ["g5", 0.4, 0, "growl.wav", -10],
        ["m1", 0.0, 0, "tick.wav", -12], ["m1", 0.5, 0, "cloth.wav", -10], ["m2", 0.5, 0, "powerup.wav", -10], ["m3", 0.0, 0, "sting.wav", -9],
        ["p1", 0.1, 0, "mclick.wav", -6], ["p1", 0.55, 0, "mclick.wav", -6], ["p1", 0.75, 0, "womp.wav", -10],
        ["p2", 0.0, -6, *W], ["p2", 0.5, 0, "popup.wav", -7], ["p3", 0.4, 0, "click.wav", -8], ["p4", 0.0, 0, "womp.wav", -11],
        ["e1", 0.0, 0, "drop.wav", -4], ["e1", 0.3, 0, "growl.wav", -7], ["e2", 0.3, 0, "whoosh.wav", -8], ["e3", 0.0, 0, "celldoor.wav", -6], ["e3", 0.5, 0, "mclick.wav", -5],
        ["e4", 0.0, 0, "jingle.wav", -12], ["e5", 0.4, 0, "cheer.wav", -12],
        ["z1", 0.0, 0, "popup.wav", -6], ["z1", 0.6, 0, "jingle.wav", -10]]
json.dump(cues, open(f"scripts/{S}/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
