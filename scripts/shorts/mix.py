# Mezcla final de un Short: voz + música (se agacha cuando hay voz) + efectos, normalizada a -14 LUFS.
# Uso: python scripts/shorts/mix.py s06   → public/audio/<S>/mix.wav
# Lee src/<S>/timeline.ts y scripts/<S>/cues.json: [[id_linea, fraccion, desfase_frames, archivo, ganancia_dB], ...]
# archivo "@x.wav" = public/audio/x.wav; si no, public/audio/<S>/sfx/<archivo>.
import glob, json, subprocess, sys
import numpy as np
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, Compressor, Reverb, Limiter, NoiseGate
from pedalboard.io import AudioFile

SR, FPS = 48000, 60
S = sys.argv[1]
CAL = "--cal" in sys.argv  # modo calibrado (desde s15): voz, música y efectos a la misma sonoridad de referencia (-20 LUFS)
tl = open(f"src/{S}/timeline.ts", encoding="utf-8").read()
LINES = json.loads(tl.split("export const LINES: Line[] = ")[1].split(";\nexport const TOTAL")[0])
TOTAL = int(tl.split("export const TOTAL_FRAMES = ")[1].split(";")[0])
N = int(TOTAL / FPS * SR)
cues = json.load(open(f"scripts/{S}/cues.json", encoding="utf-8"))
Lid = {l["id"]: l for l in LINES}

def load(path):
    with AudioFile(path).resampled_to(SR) as f:
        a = f.read(f.frames)
    return np.stack([a[0], a[0]]) if a.shape[0] == 1 else a[:2]
def put(buf, x, start, gain=1.0):
    s = int(start); e = min(N, s + x.shape[1])
    if e > s: buf[:, s:e] += x[:, : e - s] * gain
db = lambda d: 10 ** (d / 20)

# voz: una pista continua para procesarla junta (compresión y sala iguales en todo el video)
voice = np.zeros((2, N), np.float32)
for l in LINES:
    put(voice, load(f"public/audio/{S}/{l['id']}.wav"), l["from"] / FPS * SR)
vchain = Pedalboard([HighpassFilter(75), NoiseGate(-55, 4, 5, 80), LowShelfFilter(160, 1.5), PeakFilter(3200, 1.5, 0.9), PeakFilter(6500, -2.5, 1.5),
                     Compressor(-22, 2.5, 8, 120), Reverb(room_size=0.18, wet_level=0.045, dry_level=1.0, width=0.6)])
voice = vchain(voice, SR)
if CAL:
    import pyloudnorm as pyln
    meter = pyln.Meter(SR)
    LU = lambda x: meter.integrated_loudness(x.T)
    voice *= 10 ** ((-20 - LU(voice)) / 20)  # voz a -20 LUFS: la referencia de los efectos

# música con ducking: envolvente suave a partir de dónde hay voz
music = np.zeros((2, N), np.float32)
m = load(f"public/audio/{S}/sfx/music.wav")
put(music, m, 0)
talk = np.zeros(N)
for l in LINES:
    talk[int(l["from"] / FPS * SR): int((l["from"] + l["dur"]) / FPS * SR)] = 1
k = int(0.25 * SR); kern = np.hanning(2 * k); kern /= kern.sum()
talk = np.convolve(talk, kern, mode="same")
duck = (db(-17) + (db(-9) - db(-17)) * (1 - np.clip(talk, 0, 1))) if CAL else (db(-21) + (db(-13) - db(-21)) * (1 - np.clip(talk, 0, 1)))  # -21 dB bajo la voz, -13 dB en silencios
fade = np.minimum(1, np.minimum(np.arange(N) / (0.8 * SR), (N - np.arange(N)) / (1.5 * SR)))
music *= (duck * fade).astype(np.float32)

sfx = np.zeros((2, N), np.float32)
for lid, frac, off, f, g in cues:
    l = Lid[lid]
    fr = l["from"] + round(l["dur"] * frac) + off
    path = f"public/audio/{f[1:]}" if f.startswith("@") else f"public/audio/{S}/sfx/{f}"
    put(sfx, load(path), max(0, fr) / FPS * SR, db(g))

if CAL:
    sfx *= (db(-3) + (1 - db(-3)) * (1 - np.clip(talk, 0, 1))).astype(np.float32)  # los efectos se apartan 3 dB cuando hay voz
    # informe de calibración: voz frente a fondo (música + efectos) en cada frase, y picos del fondo entre frases
    bg = music + sfx
    st = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, a:b] ** 2)) + 1e-9)
    print("calibración: frase  voz  fondo  margen (objetivo ≥ 9 dB)")
    for l in LINES:
        a, b = int(l["from"] / FPS * SR), int((l["from"] + l["dur"]) / FPS * SR)
        v, g = st(voice, a, b), st(bg, a, b)
        print(f"  {l['id']:>3} {v:6.1f} {g:6.1f} {v - g:6.1f}" + ("  <-- BAJO" if v - g < 9 else ""))
    vref = np.median([st(voice, int(l["from"] / FPS * SR), int((l["from"] + l["dur"]) / FPS * SR)) for l in LINES])
    w = int(0.4 * SR); worst = max((st(bg, i, i + w), i) for i in range(0, N - w, w // 2) if talk[i + w // 2] < 0.05)
    print(f"  pico del fondo sin voz: {worst[0] - vref:+.1f} dB respecto a la voz en {worst[1] / SR:.1f} s (objetivo entre -6 y +2)")
mix = voice * db(-1) + music + sfx
mix = Pedalboard([Compressor(-14, 1.8, 15, 200)])(mix.astype(np.float32), SR)
tmp = f"public/audio/{S}/_premix.wav"
with AudioFile(tmp, "w", SR, 2) as fh:
    fh.write(mix.astype(np.float32))
ff = glob.glob("node_modules/@remotion/compositor-*/ffmpeg.exe")[0]
subprocess.run([ff, "-y", "-loglevel", "error", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", str(SR), f"public/audio/{S}/_norm.wav"], check=True)
y = load(f"public/audio/{S}/_norm.wav")
y = Pedalboard([Limiter(-2.5, 80)])(y, SR)
y = y * min(1.0, db(-1.0) / (np.max(np.abs(y)) + 1e-9))  # pico final -1 dBFS garantizado
with AudioFile(f"public/audio/{S}/mix.wav", "w", SR, 2) as fh:
    fh.write(y.astype(np.float32))
import os
os.remove(tmp); os.remove(f"public/audio/{S}/_norm.wav")
rms = 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9); pk = 20 * np.log10(np.max(np.abs(y)) + 1e-9)
print(f"mix {S}: {N / SR:.1f}s rms {rms:.1f} dBFS peak {pk:.1f} dBFS")
# revisión automática de la mezcla (Whisper + niveles + espectrograma) con el python del venv de voz
VENV = os.environ.get("TTS_VENV", "../tts-venv/Scripts/python.exe")  # python del entorno con faster_whisper
if os.path.exists(VENV): subprocess.run([VENV, "scripts/shorts/check_mix.py", S])
