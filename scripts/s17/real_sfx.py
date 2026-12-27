# Short 17 (hielo): efectos REALES (Freesound CC0) CALIBRADOS por sonoridad percibida (LUFS), no por pico.
# Cada efecto se deja a -20 LUFS (la misma referencia que la voz en mix.py), así la ganancia de cada cue es «dB respecto a la voz».
# Escribe public/audio/s15/sfx/*.wav, music.wav (+ ambiente de playa) y scripts/s15/cues.json. Ejecutar con el python del venv (pyloudnorm).
import json
import numpy as np
import pyloudnorm as pyln
from pedalboard.io import AudioFile
from pedalboard import Pedalboard, HighpassFilter, LowpassFilter
SR, FPS, S, REF = 48000, 60, "s17", -20.0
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

for a in [("icecrack", 2.5), ("icecrack2", 2.0), ("icebreak", 3.0, None, None, 0.6), ("bigsplash", 2.2, None, None, 0.6), ("frightbreath", 3.0, None, None, 0.6),
          ("skating", 2.5, None, None, 0.5), ("splash", 1.5), ("gasp", 1.2), ("breath", 2.5, None, None, 0.6), ("bubblepop", 1.0), ("gulp", 1.0),
          ("freeze", 2.5, None, None, 0.8), ("heart", 2.5, None, None, 0.5), ("tick", 0.6), ("pop2", 0.5), ("whoosh", 1.0), ("darkhit", 2.5, None, None, 1.0),
          ("cinehit", 3.0, None, None, 1.0), ("popup", 0.8), ("cloth", 1.0), ("roll", 1.5), ("harp", 2.5, None, None, 0.8), ("creak", 1.5)]:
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

# música: suspense orquestal durante el peligro → piano tranquilo en la respuesta. Viento de invierno siempre;
# ambiente submarino solo en las vistas en corte (b1, b2, c2).
su, pi = (to_lufs(read(k), REF) for k in ("mus_orch", "mus_piano"))
ww = to_lufs(Pedalboard([HighpassFilter(150)])(read("winterwind").astype(np.float32), SR), REF)
uw = to_lufs(Pedalboard([HighpassFilter(80)])(read("underwater").astype(np.float32), SR), REF)
t2 = sec("z1")
mus = loop(su, n) * env(0, t2) + loop(pi, n) * env(t2, TOTAL) * 10 ** (-4 / 20)
cut = env(sec("b1"), sec("c1")) + env(sec("c2"), sec("d1"))
amb = loop(ww, n) * 10 ** (-14 / 20) * (1 - 0.5 * cut) + loop(uw, n) * 10 ** (-12 / 20) * cut
save(mus + amb, "music")

h0 = -D["h1"]["from"]
cues = [
    # gancho: el hielo ya cruje en el fotograma 0 y se rompe
    ["h1", 0.0, h0, "icecrack.wav", -9], ["h1", 0.0, h0 + 4, "icecrack2.wav", -10], ["h1", 0.35, -4, "icebreak.wav", -11], ["h1", 0.35, 0, "bigsplash.wav", -9],
    ["h1", 0.35, 0, "cinehit.wav", -14], ["h1", 0.55, 0, "frightbreath.wav", -17], ["h1", 0.6, 0, "pop2.wav", -10], ["h1", 0.6, 0, "whoosh.wav", -12],
    ["h2", 0.0, 0, "skating.wav", -12], ["h2", 0.28, 0, "skating.wav", -14], ["h2", 0.3, 0, "pop2.wav", -10],
    ["h2", 0.7, 0, "whoosh.wav", -9], ["h2", 0.7, 6, "darkhit.wav", -9], ["h2", 0.7, 10, "bubblepop.wav", -12],
    # error 1: salir ya (jadeo) → respira 1 minuto
    ["a1", 0.0, 6, "pop2.wav", -9], ["a1", 0.0, 6, "darkhit.wav", -11], ["a1", 0.08, 0, "splash.wav", -12], ["a1", 0.2, 0, "frightbreath.wav", -12],
    ["a1", 0.4, 0, "pop2.wav", -10], ["a1", 0.4, 0, "gasp.wav", -12], ["a1", 0.7, 0, "gulp.wav", -12], ["a1", 0.7, 4, "splash.wav", -12],
    ["a2", 0.1, 0, "breath.wav", -18], ["a2", 0.25, 0, "pop2.wav", -10], ["a2", 0.55, 0, "popup.wav", -14],
    ["a2", 0.65, 0, "tick.wav", -17], ["a2", 0.75, 0, "tick.wav", -17], ["a2", 0.85, 0, "tick.wav", -17], ["a2", 0.95, 0, "tick.wav", -17],
    # 10 minutos y el abrigo (vista en corte)
    ["b1", 0.0, 0, "whoosh.wav", -10], ["b1", 0.0, 6, "popup.wav", -11], ["b1", 0.25, 0, "heart.wav", -14], ["b1", 0.5, 0, "freeze.wav", -10],
    ["b2", 0.0, 6, "pop2.wav", -9], ["b2", 0.0, 6, "darkhit.wav", -14], ["b2", 0.3, 0, "bubblepop.wav", -13], ["b2", 0.3, 0, "pop2.wav", -10], ["b2", 0.55, 0, "popup.wav", -13],
    # salida: girarse, patalear, arrastrarse
    ["c1", 0.0, 0, "whoosh.wav", -10], ["c1", 0.0, 6, "pop2.wav", -9], ["c1", 0.15, 0, "splash.wav", -15], ["c1", 0.15, 0, "pop2.wav", -10],
    ["c1", 0.45, 0, "pop2.wav", -10], ["c1", 0.75, 0, "cloth.wav", -11],
    ["c2", 0.0, 0, "splash.wav", -11], ["c2", 0.15, 0, "pop2.wav", -10], ["c2", 0.25, 0, "splash.wav", -12], ["c2", 0.35, 0, "pop2.wav", -10],
    ["c2", 0.6, 0, "creak.wav", -13], ["c2", 0.6, 0, "cloth.wav", -11],
    # error 3: de pie → ¡crac!; rueda
    ["d1", 0.0, 6, "pop2.wav", -9], ["d1", 0.0, 6, "darkhit.wav", -11], ["d1", 0.4, 0, "whoosh.wav", -12], ["d1", 0.5, 0, "icecrack.wav", -13],
    ["d1", 0.75, -2, "icebreak.wav", -11], ["d1", 0.75, 4, "pop2.wav", -8], ["d1", 0.75, 12, "bigsplash.wav", -15],
    ["d2", 0.1, 0, "roll.wav", -11], ["d2", 0.15, 0, "pop2.wav", -10], ["d2", 0.4, 0, "roll.wav", -12], ["d2", 0.6, 0, "pop2.wav", -10],
    # respuesta y pregunta
    ["z1", 0.0, 4, "darkhit.wav", -10], ["z1", 0.18, 0, "pop2.wav", -9], ["z1", 0.18, 0, "whoosh.wav", -11], ["z1", 0.3, 0, "pop2.wav", -10],
    ["z1", 0.4, 0, "freeze.wav", -8], ["z1", 0.5, 0, "pop2.wav", -10], ["z1", 0.78, 0, "harp.wav", -10], ["z1", 0.78, 0, "pop2.wav", -9],
    ["z2", 0.0, 0, "whoosh.wav", -13], ["z2", 0.0, 8, "pop2.wav", -11], ["z2", 0.0, 17, "pop2.wav", -11], ["z2", 0.0, 20, "pop2.wav", -13],
]
json.dump(cues, open(f"scripts/{S}/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
