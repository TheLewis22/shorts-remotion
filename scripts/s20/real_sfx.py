# Short 20 (coche): efectos REALES (Freesound CC0) CALIBRADOS por sonoridad percibida (LUFS), no por pico.
# Cada efecto se deja a -20 LUFS (la misma referencia que la voz en mix.py), así la ganancia de cada cue es «dB respecto a la voz».
# Escribe public/audio/s15/sfx/*.wav, music.wav (+ ambiente de playa) y scripts/s15/cues.json. Ejecutar con el python del venv (pyloudnorm).
import json
import numpy as np
import pyloudnorm as pyln
from pedalboard.io import AudioFile
from pedalboard import Pedalboard, HighpassFilter, LowpassFilter
SR, FPS, S, REF = 48000, 60, "s20", -20.0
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


for a in [("tires", 2.0, None, None, 0.5), ("glassbreak", 2.0, None, None, 0.6), ("phonedial", 2.5, None, None, 0.5), ("bigsplash", 2.2, None, None, 0.6),
          ("splash", 1.5), ("gasp", 1.2), ("heart", 2.5, None, None, 0.5), ("bubblepop", 1.0), ("pop2", 0.5), ("whoosh", 1.0), ("darkhit", 2.5, None, None, 1.0),
          ("cinehit", 3.0, None, None, 1.0), ("popup", 0.8), ("harp", 2.5, None, None, 0.8), ("tick", 0.6), ("click", 0.5), ("door", 1.5), ("strain", 1.5),
          ("creak", 1.5), ("timpani", 2.0, None, None, 0.8), ("stinger", 2.0, None, None, 0.8), ("trickle", 2.5, None, None, 0.6)]:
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

# música: tambores de tensión + suspense → aventura cuando sale. Río (agua corriendo) siempre; submarino cuando el coche está hundido.
su, ad = (to_lufs(read(k), REF) for k in ("mus_suspense", "mus_adventure"))
td = to_lufs(read("tensiondrums"), REF)
rv = to_lufs(Pedalboard([HighpassFilter(150)])(read("trickle").astype(np.float32), SR), REF)
uw = to_lufs(Pedalboard([HighpassFilter(80)])(read("underwater").astype(np.float32), SR), REF)
t2 = sec("z1", 0.5)
under = env(sec("a1"), sec("z1", 0.5))
mus = loop(su, n) * env(0, t2) + loop(td, n) * env(sec("a1"), sec("c1")) * 10 ** (-8 / 20) + loop(ad, n) * env(t2, TOTAL) * 10 ** (-4 / 20)
amb = loop(rv, n) * 10 ** (-16 / 20) * (1 - under) + loop(uw, n) * 10 ** (-12 / 20) * under
save(mus + amb, "music")

h0 = -D["h1"]["from"]
cues = [
    # gancho: el coche ya cae
    ["h1", 0.0, h0, "whoosh.wav", -16], ["h1", 0.45, -4, "bigsplash.wav", -15], ["h1", 0.45, 0, "cinehit.wav", -19], ["h1", 0.55, 0, "pop2.wav", -16],
    ["h1", 0.6, 0, "bubblepop.wav", -19], ["h1", 0.8, 0, "gasp.wav", -22],
    ["h2", 0.05, 0, "tires.wav", -11], ["h2", 0.32, 0, "splash.wav", -11], ["h2", 0.42, 0, "pop2.wav", -10], ["h2", 0.45, 0, "heart.wav", -15],
    ["h2", 0.72, 0, "whoosh.wav", -9], ["h2", 0.72, 6, "darkhit.wav", -9], ["h2", 0.72, 10, "pop2.wav", -11],
    # error 1: llamar
    ["a1", 0.0, 6, "pop2.wav", -12], ["a1", 0.0, 6, "darkhit.wav", -14], ["a1", 0.15, 0, "phonedial.wav", -16], ["a1", 0.35, 0, "popup.wav", -15],
    ["a1", 0.55, 0, "tick.wav", -19], ["a1", 0.7, 0, "tick.wav", -19], ["a1", 0.85, 0, "tick.wav", -19],
    # error 2: la puerta
    ["a2", 0.0, 6, "pop2.wav", -9], ["a2", 0.0, 6, "darkhit.wav", -11], ["a2", 0.2, 0, "door.wav", -12], ["a2", 0.35, 0, "strain.wav", -13],
    ["a2", 0.45, 0, "pop2.wav", -10], ["a2", 0.6, 0, "creak.wav", -14],
    # error 3: esperar (mito)
    ["b1", 0.0, 6, "pop2.wav", -9], ["b1", 0.0, 6, "darkhit.wav", -11], ["b1", 0.2, 0, "bubblepop.wav", -14], ["b1", 0.35, 0, "timpani.wav", -10],
    ["b1", 0.35, 2, "pop2.wav", -9], ["b1", 0.7, 0, "heart.wav", -15],
    # cinturón y ventana
    ["c1", 0.0, 0, "whoosh.wav", -11], ["c1", 0.05, 0, "pop2.wav", -10], ["c1", 0.6, 0, "click.wav", -8], ["c1", 0.6, 2, "pop2.wav", -10],
    ["c2", 0.0, 0, "whoosh.wav", -12], ["c2", 0.05, 0, "pop2.wav", -10], ["c2", 0.35, 0, "pop2.wav", -10], ["c2", 0.42, 0, "glassbreak.wav", -9],
    ["c2", 0.72, 0, "stinger.wav", -12], ["c2", 0.72, 2, "pop2.wav", -10],
    # respuesta: cuatro pasos y fuera; pregunta
    ["z1", 0.0, 4, "darkhit.wav", -11], ["z1", 0.12, 0, "pop2.wav", -9], ["z1", 0.22, 0, "pop2.wav", -9], ["z1", 0.32, 0, "pop2.wav", -9],
    ["z1", 0.42, 0, "pop2.wav", -9], ["z1", 0.55, 0, "splash.wav", -12], ["z1", 0.6, 0, "bubblepop.wav", -14], ["z1", 0.82, 0, "harp.wav", -11],
    ["z1", 0.82, 2, "phonedial.wav", -16],
    ["z2", 0.0, 0, "whoosh.wav", -13], ["z2", 0.0, 8, "pop2.wav", -11], ["z2", 0.0, 17, "pop2.wav", -11],
]
json.dump(cues, open(f"scripts/{S}/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
