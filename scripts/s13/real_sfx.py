# Short 13: efectos REALES (Freesound CC0) a public/audio/s12/sfx/*.wav, música (orquesta cómica → piano en la historia del récord)
# y scripts/s12/cues.json para mix.py.
import json
import numpy as np
from pedalboard.io import AudioFile
SR, FPS, S = 48000, 60, "s13"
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
for a in [("chew", 2.5, None, None, 0.5), ("bubblepop", 0.6), ("gulp", 1.2, None, None, 0.4), ("boing", 1.2), ("kidslaugh", 3.5, None, None, 1.0),
          ("whoosh", 1.2), ("slidewhistle", 2.0, None, None, 0.4), ("splash", 1.5, None, None, 0.5), ("drop", 0.8), ("sweep", 3.0, None, None, 0.6),
          ("click", 0.4), ("paper", 1.2), ("popup", 0.6), ("sting", 2.0, None, None, 0.6), ("womp", 2.0, None, None, 0.6), ("flush", 4.0, None, None, 1.0),
          ("cheer", 2.5, None, None, 0.8), ("gasp", 1.0), ("heart", 2.5, None, None, 0.5), ("stinger", 3.0, None, None, 1.0), ("jingle", 3.5, None, None, 0.8),
          ("powerup", 1.2), ("clink", 0.8), ("mclick", 0.4)]:
    clip(*a)
t = read("tick"); t = t[:, :int(3.9 * SR)] / (np.max(np.abs(t)) + 1e-9) * 0.7; save(t, "tick")

tl = open(f"src/{S}/timeline.ts", encoding="utf-8").read()
L = json.loads(tl.split("export const LINES: Line[] = ")[1].split(";" + chr(10) + "export const TOTAL")[0]); D = {l["id"]: l for l in L}
TOTAL = int(tl.split("export const TOTAL_FRAMES = ")[1].split(";")[0]) / FPS
# música: swing alegre de los 50 (en bucle con fundido) → piano serio para el caso del hospital → vuelve el swing al final
sw, pi = read("mus_swing"), read("mus_piano")
sw, pi = sw / np.max(np.abs(sw)) * 0.8, pi / np.max(np.abs(pi)) * 0.85
n, xf = int(TOTAL * SR), int(1.2 * SR)
def loop(x, length):  # bucle con fundido cruzado de xf muestras entre repeticiones
    out = np.zeros((2, length), np.float32); pos = 0
    fin, fout = np.linspace(0, 1, xf), np.linspace(1, 0, xf)
    while pos < length:
        seg = x.copy(); seg[:, -xf:] *= fout
        if pos: seg[:, :xf] *= fin
        k = min(seg.shape[1], length - pos); out[:, pos:pos + k] += seg[:, :k]; pos += seg.shape[1] - xf
    return out
def env(a, b):  # tramo [a,b) s con fundidos
    e = np.zeros(n, np.float32); i, j = int(a * SR), min(n, int(b * SR)); e[i:j] = 1
    r = np.arange(xf) / xf
    if i: e[i:i + xf] = r[:len(e[i:i + xf])]
    if j < n: e[max(0, j - xf):j] = 1 - r[:len(e[max(0, j - xf):j])]
    return e
c0, c1 = D["c2"]["from"] / FPS + 2.2, D["f1"]["from"] / FPS - 0.3  # piano desde el "pero…" hasta la conclusión
m = loop(sw, n) * (env(0, c0) + env(c1, TOTAL)) + loop(pi, n) * env(c0, c1)
save(m, "music")

cues = [["h1", 0.05, 0, "chew.wav", -8], ["h1", 0.3, 0, "bubblepop.wav", -4], ["h1", 0.36, 0, "gulp.wav", -3], ["h1", 0.37, 0, "boing.wav", -9],
        ["h1", 0.55, 0, "whoosh.wav", -10], ["h1", 0.62, 0, "sting.wav", -9],
        ["h2", 0.0, 0, "kidslaugh.wav", -9], ["h2", 0.3, 0, "slidewhistle.wav", -9], ["h2", 0.62, 0, "stinger.wav", -10],
        ["a1", 0.0, 0, "chew.wav", -6], ["a1", 0.6, 0, "drop.wav", -6], ["a1", 0.7, 0, "drop.wav", -8], ["a1", 0.86, 0, "gulp.wav", -5],
        ["a2", 0.0, 0, "slidewhistle.wav", -6], ["a2", 0.42, 0, "splash.wav", -3], ["a2", 0.62, 0, "popup.wav", -7],
        ["b1", 0.0, 0, "sweep.wav", -10], ["b1", 0.1, 0, "tick.wav", -11], ["b1", 0.56, 0, "womp.wav", -9], ["b1", 0.62, 0, "mclick.wav", -4], ["b1", 0.72, 0, "whoosh.wav", -9],
        ["b2", 0.0, 0, "slidewhistle.wav", -9], ["b2", 0.45, 0, "popup.wav", -7], ["b2", 0.5, 0, "powerup.wav", -10],
        ["c1", 0.0, 0, "paper.wav", -8], ["c1", 0.1, 0, "sting.wav", -9], ["c1", 0.4, 0, "popup.wav", -6], ["c1", 0.7, 0, "mclick.wav", -5], ["c1", 0.72, 0, "flush.wav", -5],
        ["c2", 0.0, 0, "cheer.wav", -10], ["c2", 0.6, 0, "stinger.wav", -9],
        ["d1", 0.0, 0, "paper.wav", -7], ["d1", 0.45, 0, "chew.wav", -8],
        ["d2", 0.0, 0, "heart.wav", -6], ["d2", 0.55, 0, "gasp.wav", -8], ["d2", 0.62, 0, "popup.wav", -6],
        ["f1", 0.3, 0, "clink.wav", -6], ["f1", 0.62, 0, "popup.wav", -7],
        ["z1", 0.0, 0, "popup.wav", -6], ["z1", 0.5, 0, "jingle.wav", -10]]
json.dump(cues, open(f"scripts/{S}/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
