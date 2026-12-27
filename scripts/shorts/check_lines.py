# uso: python check_lines.py S [ids...] [--trim]  → Whisper línea a línea; --trim corta cada wav 0.18 s tras la última palabra.
import json, re, unicodedata, difflib, sys
import numpy as np, soundfile as sf
from pedalboard.io import AudioFile
from faster_whisper import WhisperModel
def norm(t): t = unicodedata.normalize("NFD", t.lower()); t = "".join(c for c in t if unicodedata.category(c) != "Mn"); return re.findall(r"[a-z0-9]+", t)
args = [a for a in sys.argv[1:] if a != "--trim"]; trim = "--trim" in sys.argv
S, only = args[0], args[1:]
L = json.load(open(f"scripts/{S}/lines.json", encoding="utf-8"))
m = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=6)
for i, s, t in L:
    if only and i not in only: continue
    p = f"public/audio/{S}/{i}.wav"
    with AudioFile(p).resampled_to(16000) as f: x = f.read(f.frames).mean(0)
    segs, _ = m.transcribe(x, language="es", word_timestamps=True)
    ws = [w for sg in segs for w in sg.words]
    got = norm(" ".join(w.word for w in ws)); want = norm(t)
    r = difflib.SequenceMatcher(None, want, got).ratio()
    end = ws[-1].end if ws else len(x) / 16000
    tail = len(x) / 16000 - end
    print(f"{'OK ' if r > 0.93 and tail < 1.2 else 'MAL'} {i} r={r:.2f} dur={len(x)/16000:.1f} cola={tail:.1f}")
    if r <= 0.93: print("   quiere:", " ".join(want)); print("   oye   :", " ".join(got))
    if trim and tail > 0.25:
        y, sr = sf.read(p); n = int((end + 0.18) * sr); y = y[:n].copy()
        fade = int(0.06 * sr); y[-fade:] *= np.linspace(1, 0, fade)[:, None] if y.ndim > 1 else np.linspace(1, 0, fade)
        sf.write(p, y, sr)
