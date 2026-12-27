# Short 16 (oso): efectos REALES (Freesound CC0) CALIBRADOS por sonoridad percibida (LUFS), no por pico.
# Cada efecto se deja a -20 LUFS (la misma referencia que la voz en mix.py), así la ganancia de cada cue es «dB respecto a la voz».
# Escribe public/audio/s15/sfx/*.wav, music.wav (+ ambiente de playa) y scripts/s15/cues.json. Ejecutar con el python del venv (pyloudnorm).
import json
import numpy as np
import pyloudnorm as pyln
from pedalboard.io import AudioFile
from pedalboard import Pedalboard, HighpassFilter, LowpassFilter
SR, FPS, S, REF = 48000, 60, "s16", -20.0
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

for a in [("bearroar", 3.0, None, None, 0.6), ("beargrowl", 3.0, None, 0.5, 0.8), ("bearsnort", 1.4), ("twig", 0.7), ("bush", 1.6, None, None, 0.5),
          ("barkscratch", 1.0), ("sniff", 2.2, None, None, 0.5), ("cinehit", 3.0, None, None, 1.0), ("tensiondrums", 3.5, None, None, 1.2), ("zipper", 1.0),
          ("leaves", 1.5, None, 1.0, 0.5), ("hikesteps", 1.8), ("darkhit", 2.5, None, None, 1.0), ("timpani", 3.0, None, None, 0.8), ("riser", 4.0, None, 6.0, 0.4),
          ("pop2", 0.5), ("whoosh", 1.0), ("heart", 2.5, None, None, 0.5), ("run", 2.5, None, None, 0.6), ("tick", 0.6), ("bearroar", 0.75, "roarshort", None, 0.25)]:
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

# música nueva: motivo de suspense durante toda la persecución → melodía alegre en la respuesta. Ambiente de bosque debajo.
su, ad = (to_lufs(read(k), REF) for k in ("mus_tension", "mus_adventure"))
fo = to_lufs(Pedalboard([HighpassFilter(120)])(read("forest2").astype(np.float32), SR), REF)
t2 = sec("z1")
mus = loop(su, n) * env(0, t2) + loop(ad, n) * env(t2, TOTAL) * 10 ** (-4 / 20)
amb = loop(fo, n) * 10 ** (-13 / 20) * (1 - 0.6 * env(sec("z1"), TOTAL))
save(mus + amb, "music")

h0 = -D["h1"]["from"]
over = 200 - D["a1"]["from"] * 0  # el oso adelanta a Tomás ~200 fotogramas tras empezar a1
cues = [
    # gancho: el oso sale de los arbustos rugiendo en el fotograma 0
    ["h1", 0.0, h0, "bush.wav", -14], ["h1", 0.0, h0, "roarshort.wav", -6], ["h1", 0.0, h0 + 2, "cinehit.wav", -14], ["h1", 0.0, h0 + 10, "twig.wav", -8],
    ["h1", 0.45, 0, "pop2.wav", -10], ["h1", 0.55, 0, "whoosh.wav", -10], ["h1", 0.55, 0, "heart.wav", -12],
    ["h2", 0.0, 0, "hikesteps.wav", -12], ["h2", 0.25, 0, "pop2.wav", -10], ["h2", 0.25, 4, "twig.wav", -12],
    ["h2", 0.7, 0, "whoosh.wav", -9], ["h2", 0.7, 6, "darkhit.wav", -8], ["h2", 0.7, 10, "beargrowl.wav", -12],
    # error 1: correr (carrera 3D)
    ["a1", 0.0, 6, "pop2.wav", -9], ["a1", 0.0, 6, "darkhit.wav", -11], ["a1", 0.0, 0, "run.wav", -18], ["a1", 0.3, 0, "run.wav", -18],
    ["a1", 0.0, over - 40, "beargrowl.wav", -15], ["a1", 0.0, over - 6, "whoosh.wav", -9], ["a1", 0.0, over, "bearroar.wav", -11], ["a1", 0.45, 0, "riser.wav", -15],
    ["a2", 0.0, 0, "whoosh.wav", -12], ["a2", 0.0, 20, "tick.wav", -13], ["a2", 0.32, 0, "cinehit.wav", -14], ["a2", 0.32, 0, "pop2.wav", -11], ["a2", 0.5, 0, "bearsnort.wav", -15],
    # error 2: el árbol
    ["b1", 0.0, 6, "pop2.wav", -9], ["b1", 0.0, 6, "darkhit.wav", -11], ["b1", 0.1, 0, "barkscratch.wav", -11],
    ["b1", 0.38, 0, "barkscratch.wav", -8], ["b1", 0.5, 0, "pop2.wav", -10], ["b1", 0.55, 0, "bearsnort.wav", -9], ["b1", 0.62, 0, "barkscratch.wav", -8], ["b1", 0.85, 0, "barkscratch.wav", -8],
    # quieto
    ["b2", 0.05, 0, "pop2.wav", -10], ["b2", 0.2, 0, "pop2.wav", -10], ["b2", 0.42, 0, "pop2.wav", -10], ["b2", 0.42, 0, "whoosh.wav", -12], ["b2", 0.72, 0, "pop2.wav", -10], ["b2", 0.75, 0, "leaves.wav", -12],
    # la carga
    ["c1", 0.0, 0, "heart.wav", -14], ["c1", 0.3, 0, "beargrowl.wav", -14], ["c1", 0.55, 0, "tensiondrums.wav", -13], ["c1", 0.55, 0, "bearroar.wav", -10], ["c1", 0.6, 0, "run.wav", -16],
    ["c2", 0.0, 0, "run.wav", -10], ["c2", 0.2, 0, "twig.wav", -9], ["c2", 0.45, 0, "twig.wav", -9], ["c2", 0.62, -14, "leaves.wav", -6], ["c2", 0.62, 0, "bearsnort.wav", -8],
    ["c2", 0.62, 20, "pop2.wav", -8], ["c2", 0.62, 20, "timpani.wav", -10],
    # hacerse el muerto
    ["d1", 0.0, 6, "pop2.wav", -9], ["d1", 0.0, 10, "bearsnort.wav", -9], ["d1", 0.25, 0, "bush.wav", -10],
    ["d1", 0.3, 0, "pop2.wav", -11], ["d1", 0.38, 0, "pop2.wav", -11], ["d1", 0.38, 4, "zipper.wav", -14], ["d1", 0.45, 0, "leaves.wav", -13], ["d1", 0.55, 0, "pop2.wav", -11],
    ["d1", 0.75, 0, "leaves.wav", -12], ["d1", 0.8, 0, "pop2.wav", -11],
    ["d2", 0.0, 0, "sniff.wav", -17], ["d2", 0.25, 0, "bearsnort.wav", -15], ["d2", 0.25, 0, "leaves.wav", -18], ["d2", 0.5, 0, "pop2.wav", -12],
    ["d2", 0.55, 0, "twig.wav", -16], ["d2", 0.66, 0, "twig.wav", -17], ["d2", 0.75, 0, "tick.wav", -15], ["d2", 0.85, 0, "tick.wav", -15],
    # respuesta y pregunta
    ["z1", 0.0, 30, "darkhit.wav", -9], ["z1", 0.0, 30, "pop2.wav", -9], ["z1", 0.3, 0, "whoosh.wav", -9], ["z1", 0.3, 4, "bearsnort.wav", -12],
    ["z1", 0.42, 0, "pop2.wav", -8], ["z1", 0.72, 0, "pop2.wav", -8], ["z1", 0.72, 0, "cinehit.wav", -12],
    ["z2", 0.0, 0, "whoosh.wav", -10], ["z2", 0.0, 8, "pop2.wav", -8], ["z2", 0.0, 17, "pop2.wav", -8], ["z2", 0.0, 20, "pop2.wav", -10],
]
json.dump(cues, open(f"scripts/{S}/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
