# Short 14 (rayo): efectos REALES (Freesound CC0) a public/audio/s12/sfx/*.wav, música (orquesta cómica → piano en la historia del récord)
# y scripts/s12/cues.json para mix.py.
import json
import numpy as np
from pedalboard.io import AudioFile
SR, FPS, S = 48000, 60, "s14"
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
for a in [("thunder", 4.0, None, None, 2.0, 0.9), ("thunder2", 3.0, None, None, 1.5, 0.9), ("zap", 0.8), ("zap2", 0.8), ("sizzle", 2.5, None, None, 0.8),
          ("whoosh", 1.2), ("sting", 2.0, None, None, 0.6), ("popup", 0.6), ("boing", 1.2), ("gasp", 1.0), ("cheer", 2.5, None, None, 0.8),
          ("stinger", 3.0, None, None, 1.0), ("slidewhistle", 2.0, None, None, 0.4), ("paper", 1.2), ("mclick", 0.4), ("womp", 2.0, None, None, 0.6),
          ("heart", 2.5, None, None, 0.5), ("jingle", 3.5, None, None, 0.8), ("click", 0.4), ("powerup", 1.2)]:
    clip(*a)

tl = open(f"src/{S}/timeline.ts", encoding="utf-8").read()
L = json.loads(tl.split("export const LINES: Line[] = ")[1].split(";" + chr(10) + "export const TOTAL")[0]); D = {l["id"]: l for l in L}
TOTAL = int(tl.split("export const TOTAL_FRAMES = ")[1].split(";")[0]) / FPS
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

# música: cómica tensa en la tormenta → piano en las marcas → swing alegre al sobrevivir; lluvia real debajo mientras hay tormenta
fu, pi, sw, rn = (read(k) for k in ("mus_funny", "mus_piano", "mus_swing", "rain"))
fu, pi, sw = (x / np.max(np.abs(x)) * 0.8 for x in (fu, pi, sw)); rn = rn / np.max(np.abs(rn)) * 0.35
p0, p1 = D["a2"]["from"] / FPS, D["b1"]["from"] / FPS
m = loop(fu, n) * env(0, p0) + loop(pi, n) * env(p0, p1) + loop(sw, n) * env(p1, TOTAL) + loop(rn, n) * env(0, p1 + 1.5)
save(m, "music")

B = D["a1"]["from"] - 12 - D["a1"]["from"]  # B0 relativo a a1
cues = [["h1", 0.0, -21, "thunder.wav", -2], ["h1", 0.0, -21, "zap.wav", -6],
        ["h1", 0.68, 0, "sting.wav", -8], ["h1", 0.7, 0, "popup.wav", -6], ["h1", 0.86, 0, "zap2.wav", -6], ["h1", 0.88, 0, "boing.wav", -10],
        ["h2", 0.0, 0, "whoosh.wav", -9], ["h2", 0.3, 0, "stinger.wav", -10],
        ["a1", 0.0, B, "whoosh.wav", -8], ["a1", 0.0, B + 18, "zap.wav", -11], ["a1", 0.0, B + 62, "thunder2.wav", -11], ["a1", 0.0, B + 62, "zap2.wav", -7],
        ["a1", 0.55, 0, "whoosh.wav", -9], ["a1", 0.62, 0, "popup.wav", -6], ["a1", 0.62, 0, "sizzle.wav", -10],
        ["a2", 0.0, 0, "slidewhistle.wav", -10], ["a2", 0.22, 0, "mclick.wav", -4], ["a2", 0.24, 0, "womp.wav", -8],
        ["a2", 0.5, 0, "paper.wav", -8], ["a2", 0.62, 0, "popup.wav", -6], ["a2", 0.62, 0, "sizzle.wav", -12],
        ["b1", 0.0, 10, "heart.wav", -7], ["b1", 0.0, 58, "popup.wav", -6], ["b1", 0.0, 58, "powerup.wav", -10],
        ["b1", 0.5, 0, "sizzle.wav", -9], ["b1", 0.52, 0, "cheer.wav", -9], ["b1", 0.55, 0, "gasp.wav", -10],
        ["z1", 0.0, 4, "popup.wav", -6], ["z1", 0.0, 4, "stinger.wav", -11]]
cues += [["z1", 0.0, 30 + 22 * k, "zap.wav" if k % 2 == 0 else "zap2.wav", -9] for k in range(7)]
cues += [["z1", 0.0, 30 + 22 * 6 + 8, "thunder2.wav", -8], ["z1", 0.62, 0, "whoosh.wav", -9], ["z1", 0.66, 0, "click.wav", -6], ["z1", 0.72, 0, "jingle.wav", -11]]
json.dump(cues, open(f"scripts/{S}/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
