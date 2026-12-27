# Short 15 (arena movediza): efectos REALES (Freesound CC0) CALIBRADOS por sonoridad percibida (LUFS), no por pico.
# Cada efecto se deja a -20 LUFS (la misma referencia que la voz en mix.py), así la ganancia de cada cue es «dB respecto a la voz».
# Escribe public/audio/s15/sfx/*.wav, music.wav (+ ambiente de playa) y scripts/s15/cues.json. Ejecutar con el python del venv (pyloudnorm).
import json
import numpy as np
import pyloudnorm as pyln
from pedalboard.io import AudioFile
from pedalboard import Pedalboard, HighpassFilter, LowpassFilter
SR, FPS, S, REF = 48000, 60, "s15", -20.0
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

for a in [("splat", 0.9), ("squelch", 1.6), ("mud", 2.2), ("mudboot", 0.7), ("mudbubble", 2.5, None, None, 0.6), ("suck", 1.2),
          ("darkhit", 2.5, None, None, 1.0), ("timpani", 3.0, None, None, 0.8), ("riser", 4.0, None, 6.0, 0.4), ("wavecrash", 4.0, None, None, 1.5),
          ("pop2", 0.5), ("whoosh", 1.0), ("strain", 1.0), ("hydraulic", 2.5, None, None, 0.5), ("carjack", 1.5), ("trickle", 2.4, None, None, 0.6),
          ("roll", 1.6), ("studcheer", 2.6, None, None, 0.9), ("gull1", 0.5), ("heart", 2.5, None, None, 0.5), ("beachkids", 2.8, None, 3.0, 0.8),
          ("wetsand", 1.2, None, 4.0)]:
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
def env(a, b, r=1.2):  # tramo [a,b) s con fundidos de r s
    e = np.zeros(n, np.float32); i, j = int(a * SR), min(n, int(b * SR)); e[i:j] = 1; k = int(r * SR)
    if i: e[i:i + k] = np.linspace(0, 1, k)[:len(e[i:i + k])]
    if j < n: e[max(0, j - k):j] = np.linspace(1, 0, k)[-len(e[max(0, j - k):j]):]
    return e
sec = lambda i, frac=0.0: (D[i]["from"] + D[i]["dur"] * frac) / FPS

# música (nueva): suspense oscuro → tambores de tensión (desde el millón hasta el truco) → ukelele alegre al salir.
# Todas a la misma sonoridad (REF); mix.py la agacha bajo la voz. Ambiente de playa (olas + gaviotas) debajo, más fuerte con la marea.
su, dr, uk = (to_lufs(read(k), REF) for k in ("mus_suspense", "mus_drums", "mus_uke"))
wv = to_lufs(Pedalboard([LowpassFilter(5000)])(read("waves").astype(np.float32), SR), REF)
gl = to_lufs(read("gull"), REF)
t1, t2 = sec("a2") - 0.3, sec("d2", 0.5)
mus = loop(su, n) * env(0, t1) + loop(dr, n) * env(t1, t2) + loop(uk, n) * env(t2, TOTAL)
tide = env(sec("c1"), sec("d2", 1.0), 2.0)
amb = loop(wv, n) * (10 ** (-14 / 20) + (10 ** (-10 / 20) - 10 ** (-14 / 20)) * tide) + loop(gl, n) * 10 ** (-20 / 20) * (env(0, sec("a1")) + env(sec("z1", 0.5), TOTAL))
save(mus + amb, "music")

h0 = -D["h1"]["from"]
P = D["a2"]["from"] - 8 + 40 - D["a2"]["from"]  # apretón del pie en el plano 3D (relativo a a2)
cues = [
    # gancho: el pie se hunde en el fotograma 0
    ["h1", 0.0, h0, "splat.wav", -1], ["h1", 0.0, h0 + 2, "squelch.wav", -9], ["h1", 0.0, h0 + 6, "mudbubble.wav", -16],
    ["h1", 0.5, 0, "darkhit.wav", -12], ["h1", 0.5, 0, "pop2.wav", -11],
    ["h2", 0.0, 0, "beachkids.wav", -11], ["h2", 0.0, 8, "pop2.wav", -12], ["h2", 0.0, 20, "pop2.wav", -13], ["h2", 0.0, 32, "pop2.wav", -14],
    ["h2", 0.72, 0, "whoosh.wav", -9], ["h2", 0.72, 0, "wavecrash.wav", -10], ["h2", 0.72, 10, "darkhit.wav", -8],
    # patalear
    ["a1", 0.0, 6, "pop2.wav", -9], ["a1", 0.0, 6, "darkhit.wav", -11],
    ["a1", 0.08, 0, "mud.wav", -10], ["a1", 0.3, 0, "squelch.wav", -11], ["a1", 0.3, 0, "mudbubble.wav", -14],
    ["a1", 0.6, 0, "whoosh.wav", -10], ["a1", 0.62, 0, "suck.wav", -4], ["a1", 0.66, 0, "pop2.wav", -9],
    # millón (3D)
    ["a2", 0.0, -8, "whoosh.wav", -9], ["a2", 0.0, 6, "pop2.wav", -10], ["a2", 0.0, P - 4, "mudboot.wav", -3], ["a2", 0.0, P, "riser.wav", -10], ["a2", 0.0, P + 10, "mudbubble.wav", -11],
    # cintura
    ["b1", 0.0, 10, "pop2.wav", -9], ["b1", 0.0, 10, "squelch.wav", -12],
    ["b1", 0.55, 0, "strain.wav", -9], ["b1", 0.62, 0, "mudboot.wav", -8], ["b1", 0.72, 0, "strain.wav", -10], ["b1", 0.82, 0, "darkhit.wav", -7],
    # coche
    ["b2", 0.0, 0, "whoosh.wav", -9], ["b2", 0.45, 0, "hydraulic.wav", -8], ["b2", 0.5, 0, "pop2.wav", -9], ["b2", 0.6, 0, "carjack.wav", -10],
    # marea
    ["c1", 0.0, 0, "wavecrash.wav", -14], ["c1", 0.1, 0, "riser.wav", -16], ["c1", 0.55, 0, "timpani.wav", -8], ["c1", 0.55, 0, "pop2.wav", -10],
    ["c2", 0.0, 0, "heart.wav", -12], ["c2", 0.0, 20, "pop2.wav", -10], ["c2", 0.6, 0, "wavecrash.wav", -14],
    # truco
    ["d1", 0.0, 30, "pop2.wav", -9], ["d1", 0.3, 0, "mud.wav", -13], ["d1", 0.6, 0, "trickle.wav", -10], ["d1", 0.8, 0, "trickle.wav", -11],
    ["d2", 0.15, 0, "suck.wav", -6], ["d2", 0.35, 0, "suck.wav", -8], ["d2", 0.5, 0, "roll.wav", -9], ["d2", 0.52, 0, "wetsand.wav", -13],
    ["d2", 0.6, 0, "studcheer.wav", -15], ["d2", 0.6, 0, "pop2.wav", -10], ["d2", 0.75, 0, "wavecrash.wav", -10],
    # respuesta y pregunta
    ["z1", 0.0, 30, "darkhit.wav", -9], ["z1", 0.25, 10, "mudboot.wav", -10], ["z1", 0.55, 0, "whoosh.wav", -10], ["z1", 0.56, 0, "pop2.wav", -9], ["z1", 0.56, 0, "gull1.wav", -15],
    ["z1", 0.8, 0, "pop2.wav", -9], ["z1", 0.8, 0, "wavecrash.wav", -15],
    ["z2", 0.0, 0, "whoosh.wav", -10], ["z2", 0.0, 8, "pop2.wav", -8], ["z2", 0.0, 17, "pop2.wav", -8], ["z2", 0.0, 20, "pop2.wav", -10],
]
json.dump(cues, open(f"scripts/{S}/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues; música", round(TOTAL, 1), "s")
