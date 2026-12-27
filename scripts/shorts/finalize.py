"""Final pass of a rendered Short: loudness to -14 LUFS, contact sheet, Whisper check of the full mix.
Usage: python scripts/shorts/finalize.py ../short-NN-x.mp4 sNN
Writes ../short-NN-x.final.mp4 → replaces the original, and _stNN/contact.jpg."""
import json, os, subprocess, sys
import numpy as np, pyloudnorm as pyln, soundfile as sf
from PIL import Image

FF = os.path.abspath("node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe")
src, S = sys.argv[1], sys.argv[2]
tmpwav = f"_{S}_full.wav"
subprocess.run([FF, "-y", "-v", "error", "-i", src, "-vn", "-ac", "2", "-c:a", "pcm_s16le", tmpwav], check=True)
x, sr = sf.read(tmpwav)
lufs = pyln.Meter(sr).integrated_loudness(x)
gain = -14.0 - lufs
peak = 20 * np.log10(np.abs(x).max() + 1e-9) + gain
dur = len(x) / sr
print(f"{S}: {dur:.1f}s  lufs {lufs:.2f} -> gain {gain:+.2f} dB  new peak {peak:.2f}")
assert peak < -0.5, "peak would clip"
out = src.replace(".mp4", ".tmp.mp4")
subprocess.run([FF, "-y", "-v", "error", "-i", src, "-c:v", "copy", "-af", f"volume={gain:.2f}dB", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", out], check=True)
os.replace(out, src)

# contact sheet: 20 frames
os.makedirs(f"_st{S[1:]}", exist_ok=True)
tiles = []
for i in range(20):
    t = 0.5 + i * (dur - 1) / 19
    p = f"_st{S[1:]}/c{i:02d}.jpg"
    subprocess.run([FF, "-y", "-v", "error", "-ss", f"{t:.2f}", "-i", src, "-frames:v", "1", "-s", "216x384", p], check=True)
    tiles.append(Image.open(p))
sheet = Image.new("RGB", (216 * 10, 384 * 2))
for i, im in enumerate(tiles):
    sheet.paste(im, ((i % 10) * 216, (i // 10) * 384))
sheet.save(f"_st{S[1:]}/contact.jpg", quality=85)

# whisper on the full mix vs script
from faster_whisper import WhisperModel
from pedalboard.io import AudioFile
import difflib, re
with AudioFile(tmpwav).resampled_to(16000) as f:
    a = f.read(f.frames).mean(axis=0).astype(np.float32)
segs, _ = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=6).transcribe(a, language="es")
heard = " ".join(s.text for s in segs)
want = " ".join(t for _, _, t in json.load(open(f"scripts/{S}/lines.json", encoding="utf8")))
norm = lambda s: re.sub(r"[^a-záéíóúñü0-9 ]", "", s.lower()).split()
r = difflib.SequenceMatcher(None, norm(want), norm(heard)).ratio()
print(f"whisper ratio {r:.3f}")
print(heard)
os.remove(tmpwav)
