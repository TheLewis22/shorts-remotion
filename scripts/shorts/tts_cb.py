# Voz natural local con Chatterbox Multilingual (GPU). Genera una WAV por línea y escribe src/<S>/timeline.ts
# en el mismo formato que tts.py. Se ejecuta con el python del venv:
#   RUTA/tts-venv/Scripts/python scripts/shorts/tts_cb.py s06 [ref.wav] [exaggeration] [cfg]
# Frases largas se parten por oraciones y se unen con micro-pausas (Chatterbox degrada en textos largos).
import difflib, json, os, re, sys, unicodedata
import numpy as np, torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

S = sys.argv[1]
REF = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != "-" else None
EXA = float(sys.argv[3]) if len(sys.argv) > 3 else 0.6
CFG = float(sys.argv[4]) if len(sys.argv) > 4 else 0.45
ONLY = os.environ.get("ONLY")  # ONLY=h1 → solo esa línea (para muestras), sin timeline
SR, FPS = 48000, 60
GAP, SCENE_GAP, LEAD = 0.25, 0.5, 0.35
D = f"public/audio/{S}"; os.makedirs(D, exist_ok=True)
lines = json.load(open(f"scripts/{S}/lines.json", encoding="utf-8"))
DEV = "cuda" if torch.cuda.is_available() else "cpu"  # sin gráfica (portátil en batería) va por CPU, más lento
model = ChatterboxMultilingualTTS.from_pretrained(device=DEV)
from faster_whisper import WhisperModel
asr = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=6)
norm = lambda t: re.sub(r"[^a-zñ0-9 ]", "", unicodedata.normalize("NFKD", t.lower()).encode("ascii", "ignore").decode().replace("~", "")).split()
def score(w, text):
    # parecido entre lo que se oye (Whisper) y el guion; penaliza colas largas
    a = torchaudio.functional.resample(torch.from_numpy(w).unsqueeze(0), SR, 16000)[0].numpy()
    heard = " ".join(x.text for x in asr.transcribe(a, language="es")[0])
    r = difflib.SequenceMatcher(None, norm(heard), norm(text)).ratio()
    too_long = len(w) / SR > 0.11 * len(text) + 1.2
    return r - (0.3 if too_long else 0), heard

def chunks(text, maxc=140):
    parts = re.split(r"(?<=[.!?…])\s+", text.strip())
    out = []
    for p in parts:
        if out and len(out[-1]) + len(p) < maxc: out[-1] += " " + p
        else: out.append(p)
    return out

def trim(x, thr=0.012, pad=0.05):
    idx = np.nonzero(np.abs(x) > thr)[0]
    m = int(pad * SR)
    return x[max(0, idx[0] - m): idx[-1] + m] if len(idx) else x

def say(text, seed):
    segs = []
    for k, c in enumerate(chunks(text)):
        best = None
        for tr in range(6):  # reintenta con otra semilla hasta que Whisper oiga el texto
            torch.manual_seed(seed + k + tr * 101)
            w = model.generate(c, language_id="es", audio_prompt_path=REF, exaggeration=EXA, cfg_weight=CFG)
            w = trim(torchaudio.functional.resample(w, model.sr, SR)[0].cpu().numpy())
            sc, heard = score(w, c)
            if best is None or sc > best[0]: best = (sc, w, heard)
            if sc >= 0.9: break
        if best[0] < 0.8: print("  AVISO", round(best[0], 2), repr(c), "->", repr(best[2]), flush=True)
        segs.append(best[1])
        segs.append(np.zeros(int((0.32 if c.endswith(("...", "…")) else 0.18) * SR), np.float32))
    y = np.concatenate(segs[:-1])
    fade = int(0.01 * SR); y[:fade] *= np.linspace(0, 1, fade); y[-fade:] *= np.linspace(1, 0, fade)
    return y / max(1e-6, np.max(np.abs(y))) * 0.89

out, t, prev = [], LEAD, None
for n, (i, scene, text) in enumerate(lines):
    if ONLY and i not in ONLY.split(","): continue
    y = say(text, 1000 + n * 10)
    torchaudio.save(f"{D}/{i}.wav", torch.from_numpy(y).unsqueeze(0), SR, encoding="PCM_S", bits_per_sample=16)
    d = len(y) / SR
    if prev is not None: t += SCENE_GAP if scene != prev else GAP
    out.append({"id": i, "scene": scene, "text": text, "from": round(t * FPS), "dur": round(d * FPS)})
    t += d; prev = scene
    print(i, scene, round(d, 2), flush=True)
if ONLY: sys.exit()
total = round((t + 2.2) * FPS)
assert all(l["dur"] > 30 for l in out), "línea demasiado corta"
with open(f"src/{S}/timeline.ts", "w", encoding="utf-8") as fh:
    fh.write("// Generado por scripts/shorts/tts_cb.py (Chatterbox)\n")
    fh.write("export type Line = { id: string; scene: string; text: string; from: number; dur: number };\n")
    fh.write("export const LINES: Line[] = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
    fh.write(f"export const TOTAL_FRAMES = {total};\n")
print("total s", round(total / FPS, 2))
