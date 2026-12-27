# Short 21: efectos REALES (Freesound CC0) CALIBRADOS por sonoridad percibida (LUFS), no por pico.
# Cada efecto se deja a -20 LUFS (la misma referencia que la voz en mix.py), así la ganancia de cada cue es «dB respecto a la voz».
# Escribe public/audio/s15/sfx/*.wav, music.wav (+ ambiente de playa) y scripts/s15/cues.json. Ejecutar con el python del venv (pyloudnorm).
import json
import numpy as np
import pyloudnorm as pyln
from pedalboard.io import AudioFile
from pedalboard import Pedalboard, HighpassFilter, LowpassFilter
SR, FPS, S, REF = 48000, 60, "s21", -20.0
meter = pyln.Meter(SR)

def read(src):
    with AudioFile(f"public/audio/sfx-real/{src}.mp3").resampled_to(SR) as f: x = f.read(f.frames)
    return np.vstack([x, x]) if x.shape[0] == 1 else x[:2]
def lufs(x):
    y = x.T if x.shape[1] >= int(0.5 * SR) else np.pad(x, ((0, 0), (0, int(0.5 * SR) - x.shape[1]))).T
    v = meter.integrated_loudness(y)
    return v if np.isfinite(v) else -70.0
def to_lufs(x, target):
    x = x * 10 ** ((target - lufs(x)) / 20)
    pk = np.max(np.abs(x))
    return x * (0.95 / pk) if pk > 0.95 else x  # nunca recorta
def save(x, name):
    with AudioFile(f"public/audio/{S}/sfx/{name}.wav", "w", SR, 2) as fh: fh.write(x.astype(np.float32))
def clip(src, dur, name=None, start=None, fade_out=0.15, hp=40):
    x = read(src)
    if start is None:  # arranca en el primer golpe
        env = np.abs(x).max(0); start = max(0, np.argmax(env > env.max() * 0.05) / SR - 0.02)
    x = x[:, int(start * SR): int((start + dur) * SR)].astype(np.float32)
    x = Pedalboard([HighpassFilter(hp)])(x, SR)  # fuera el retumbe que solo ensucia
    fi, fo = int(0.005 * SR), int(min(fade_out, dur / 2) * SR)
    x[:, :fi] *= np.linspace(0, 1, fi); x[:, -fo:] *= np.linspace(1, 0, fo)
    save(to_lufs(x, REF), name or src)


for a in [("rumble", 4.0, None, None, 1.0), ("icecrack", 2.5), ("snowcrunch", 2.5, None, None, 0.5), ("frightbreath", 3.0, None, None, 0.6), ("gasp", 1.2),
          ("heart", 2.5, None, None, 0.5), ("pop2", 0.5), ("whoosh", 1.0), ("darkhit", 2.5, None, None, 1.0), ("cinehit", 3.0, None, None, 1.0), ("popup", 0.8),
          ("harp", 2.5, None, None, 0.8), ("timpani", 2.0, None, None, 0.8), ("stinger", 2.0, None, None, 0.8), ("riser", 2.0, None, None, 0.3), ("freeze", 2.5, None, None, 0.8),
          ("shiver", 2.0, None, None, 0.5), ("cloth", 1.0), ("hurt", 1.5)]:
    clip(*a)
tl = open(f"src/{S}/timeline.ts", encoding="utf-8").read()
L = json.loads(tl.split("export const LINES: Line[] = ")[1].split(";" + chr(10) + "export const TOTAL")[0]); D = {l["id"]: l for l in L}
TOTAL = int(tl.split("export const TOTAL_FRAMES = ")[1].split(";")[0]) / FPS
n, xf = int(TOTAL * SR), int(1.2 * SR)
def loop(x, length):  # bucle con fundido cruzado
    out = np.zeros((2, length), np.float32); pos = 0
    fin, fout = np.linspace(0, 1, xf), np.linspace(1, 0, xf)
    while pos < length:
        seg = x.copy(); seg[:, -xf:] *= fout
        if pos: seg[:, :xf] *= fin
        k = min(seg.shape[1], length - pos); out[:, pos:pos + k] += seg[:, :k]; pos += seg.shape[1] - xf
    return out
def env(a, b, r=1.2):
    e = np.zeros(n, np.float32); i, j = int(a * SR), min(n, int(b * SR)); e[i:j] = 1; k = int(r * SR)
    if i: e[i:i + k] = np.linspace(0, 1, k)[:len(e[i:i + k])]
    if j < n: e[max(0, j - k):j] = np.linspace(1, 0, k)[-len(e[max(0, j - k):j]):]
    return e
sec = lambda i, frac=0.0: (D[i]["from"] + D[i]["dur"] * frac) / FPS

# música: orquesta de suspense → piano al final. Viento de montaña; bajo la nieve, todo apagado (paso bajo).
su, pi = (to_lufs(read(k), REF) for k in ("mus_orch", "mus_piano"))
ww = to_lufs(Pedalboard([HighpassFilter(150)])(read("winterwind").astype(np.float32), SR), REF)
rb = to_lufs(Pedalboard([LowpassFilter(300)])(read("rumble").astype(np.float32), SR), REF)
t2 = sec("z1", 0.3)
burial = env(sec("b1"), sec("z2"))
mus = loop(su, n) * env(0, t2) * (1 - 0.4 * burial) + loop(pi, n) * env(t2, TOTAL) * 10 ** (-4 / 20)
amb = loop(ww, n) * 10 ** (-14 / 20) * (1 - 0.7 * burial) + loop(rb, n) * 10 ** (-18 / 20) * (env(0, sec("h2", 0.2)) + env(sec("h2", 0.5), sec("b1", 0.5)))
save(mus + amb, "music")

h0 = -D["h1"]["from"]
cues = [
    ["h1", 0.0, h0, "rumble.wav", -15], ["h1", 0.0, h0 + 6, "darkhit.wav", -16], ["h1", 0.45, -4, "cinehit.wav", -18], ["h1", 0.5, 0, "pop2.wav", -15],
    ["h1", 0.5, 0, "whoosh.wav", -17],
    ["h2", 0.0, 0, "snowcrunch.wav", -16], ["h2", 0.3, 0, "icecrack.wav", -13], ["h2", 0.32, 0, "pop2.wav", -13], ["h2", 0.5, 0, "rumble.wav", -17],
    ["h2", 0.72, 0, "whoosh.wav", -12], ["h2", 0.72, 6, "darkhit.wav", -12], ["h2", 0.72, 10, "pop2.wav", -14],
    ["a1", 0.0, 6, "pop2.wav", -9], ["a1", 0.0, 6, "darkhit.wav", -11], ["a1", 0.2, 0, "frightbreath.wav", -17], ["a1", 0.45, 0, "pop2.wav", -10],
    ["a1", 0.45, 2, "riser.wav", -14],
    ["a2", 0.0, 0, "whoosh.wav", -11], ["a2", 0.1, 0, "snowcrunch.wav", -14], ["a2", 0.3, 0, "pop2.wav", -10], ["a2", 0.8, 0, "rumble.wav", -16],
    ["b1", 0.0, 0, "cinehit.wav", -12], ["b1", 0.1, 0, "hurt.wav", -16], ["b1", 0.25, 0, "pop2.wav", -9], ["b1", 0.25, 2, "darkhit.wav", -12],
    ["b1", 0.5, 0, "cloth.wav", -12], ["b1", 0.5, 2, "pop2.wav", -10], ["b1", 0.7, 0, "cloth.wav", -13],
    ["b2", 0.0, 6, "pop2.wav", -9], ["b2", 0.0, 6, "darkhit.wav", -11], ["b2", 0.3, 0, "gasp.wav", -16], ["b2", 0.5, 0, "heart.wav", -14],
    ["c1", 0.0, 0, "whoosh.wav", -12], ["c1", 0.35, 0, "pop2.wav", -10], ["c1", 0.35, 2, "cloth.wav", -13], ["c1", 0.7, 0, "pop2.wav", -10],
    ["c1", 0.7, 2, "stinger.wav", -13],
    ["z1", 0.0, 4, "darkhit.wav", -11], ["z1", 0.0, 8, "pop2.wav", -9], ["z1", 0.15, 0, "pop2.wav", -10], ["z1", 0.4, 0, "snowcrunch.wav", -14],
    ["z1", 0.4, 2, "pop2.wav", -10], ["z1", 0.62, 0, "freeze.wav", -10], ["z1", 0.62, 2, "timpani.wav", -12], ["z1", 0.85, 0, "harp.wav", -12],
    ["z2", 0.0, 0, "whoosh.wav", -13], ["z2", 0.0, 8, "pop2.wav", -11], ["z2", 0.0, 17, "pop2.wav", -11],
]
json.dump(cues, open(f"scripts/{S}/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
