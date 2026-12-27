# Revisa la mezcla final como "oído" automático. Uso (venv con faster-whisper): python scripts/shorts/check_mix.py s09
# 1) Whisper transcribe cada frase SOBRE la mezcla final: si no la entiende, la música/efectos la tapan.
# 2) Volumen por escena: voz (con música debajo) vs huecos sin voz, y golpes bruscos de efectos.
# 3) Espectrograma PNG con las frases marcadas: public/audio/<S>/espectro.png
import difflib, json, re, sys, unicodedata
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw
from faster_whisper import WhisperModel

S = sys.argv[1]; FPS = 60
tl = open(f"src/{S}/timeline.ts", encoding="utf-8").read()
LINES = json.loads(tl.split("export const LINES: Line[] = ")[1].split(";\nexport const TOTAL")[0])
y, SR = sf.read(f"public/audio/{S}/mix.wav", dtype="float32")
y = y.mean(axis=1) if y.ndim == 2 else y
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
norm = lambda t: re.sub(r"[^a-z0-9 ]", "", unicodedata.normalize("NFKD", t.lower()).encode("ascii", "ignore").decode()).split()
seg = lambda a, b: y[int(a / FPS * SR): int(b / FPS * SR)]
problems = []

# 1) inteligibilidad sobre la mezcla
asr = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=6)
idx = np.arange(0, len(y), SR / 16000)
y16 = np.interp(idx, np.arange(len(y)), y).astype(np.float32)  # shortcut: remuestreo lineal, basta para reconocer voz
print("== Inteligibilidad (Whisper sobre la mezcla final) ==")
for l in LINES:
    a = y16[int(l["from"] / FPS * 16000): int((l["from"] + l["dur"] + 6) / FPS * 16000)]
    heard = " ".join(s.text for s in asr.transcribe(a, language="es")[0])
    r = difflib.SequenceMatcher(None, norm(heard), norm(l["text"])).ratio()
    print(f"  {l['id']:3} {r:.2f} {'OK' if r >= 0.8 else 'REVISAR -> ' + heard.strip()}")
    if r < 0.8: problems.append(f"{l['id']}: Whisper entiende {r:.2f}")

# 2) niveles por escena: voz vs huecos, y golpes bruscos (ventanas de 20 ms vs 1 s alrededor)
print("== Niveles por escena (dB) ==")
scenes = list(dict.fromkeys(l["scene"] for l in LINES))
talk = np.zeros(len(y), bool)
for l in LINES: talk[int(l["from"] / FPS * SR): int((l["from"] + l["dur"]) / FPS * SR)] = True
for sc in scenes:
    ls = [l for l in LINES if l["scene"] == sc]
    a, b = int(ls[0]["from"] / FPS * SR), int((ls[-1]["from"] + ls[-1]["dur"]) / FPS * SR)
    v, g = y[a:b][talk[a:b]], y[a:b][~talk[a:b]]
    dv, dg = db(v), db(g) if len(g) > SR // 10 else -99
    flag = "" if dg < dv - 4 else "  <- la música/efectos casi igualan a la voz"
    print(f"  {sc:10} voz {dv:6.1f}  huecos {dg:6.1f}{flag}")
    if flag: problems.append(f"{sc}: huecos a {dv - dg:.1f} dB de la voz")
w = int(0.02 * SR); n = len(y) // w
e = np.array([np.mean(y[i * w:(i + 1) * w] ** 2) for i in range(n)])
ctx = 10 * np.log10(np.convolve(e, np.ones(50) / 50, mode="same") + 1e-12)  # energía media de 1 s (no media de dB)
hits = np.nonzero((10 * np.log10(e + 1e-12) - ctx > 9) & (10 * np.log10(e + 1e-12) > -10))[0]  # pico que salta sobre su entorno y además suena fuerte
for t in sorted({round(i * w / SR, 1) for i in hits})[:10]: problems.append(f"golpe brusco en {t}s")
clip = int(np.sum(np.abs(y) > 0.999))
if clip: problems.append(f"{clip} muestras saturadas")

# 3) espectrograma con las frases marcadas
hop, N = 512, 2048
win = np.hanning(N)
frames = np.lib.stride_tricks.sliding_window_view(y, N)[::hop] * win
spec = 20 * np.log10(np.abs(np.fft.rfft(frames, axis=1)).T[:N // 4] + 1e-6)  # hasta ~6 kHz, donde vive la voz
spec = np.clip((spec - spec.max() + 80) / 80, 0, 1)[::-1]
rgb = (np.stack([spec ** 0.6, spec ** 1.5, spec ** 3], -1) * 255).astype(np.uint8)
img = Image.fromarray(rgb).resize((1800, 500))
d = ImageDraw.Draw(img)
k = 1800 / (len(y) / SR)
for l in LINES:
    x0, x1 = l["from"] / FPS * k, (l["from"] + l["dur"]) / FPS * k
    d.rectangle([x0, 0, x1, 14], fill=(80, 220, 255)); d.text((x0 + 2, 16), l["id"], fill=(255, 255, 255))
img.save(f"public/audio/{S}/espectro.png")

print("== Resultado ==")
print("\n".join("  - " + p for p in problems) if problems else "  Sin problemas detectados")
print(f"  Espectrograma: public/audio/{S}/espectro.png")
