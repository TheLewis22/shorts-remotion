# Genera muestras para comparar voces: python muestras-voz/gen.py
import asyncio, glob, json, subprocess
import edge_tts
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, Compressor, Reverb
from pedalboard.io import AudioFile
ff = glob.glob("node_modules/@remotion/compositor-*/ffmpeg.exe")[0]
lines = [t for _, _, t in json.load(open("scripts/s02/lines.json", encoding="utf-8"))[:4]]
FX = "loudnorm=I=-14:TP=-1"  # el ffmpeg de Remotion solo trae loudnorm
async def say(v, text, out, rate="+6%"):
    await edge_tts.Communicate(text, v, rate=rate).save(out)
BOARD = Pedalboard([HighpassFilter(70), LowShelfFilter(180, 3), PeakFilter(3500, 2, 1), Compressor(-20, 3, 5, 80), Reverb(0.12, wet_level=0.06, dry_level=1)])
def fx(i, o):
    with AudioFile(i).resampled_to(48000) as f: a = f.read(f.frames)
    with AudioFile(i + ".wav", "w", 48000, a.shape[0]) as f: f.write(BOARD(a, 48000))
    subprocess.run([ff, "-y", "-loglevel", "error", "-i", i + ".wav", "-af", FX, "-ar", "48000", o], check=True)
async def main():
    # A: como ahora (frase a frase, sin procesar)
    await asyncio.gather(*(say("es-MX-JorgeNeural", t, f"muestras-voz/_a{k}.mp3") for k, t in enumerate(lines)))
    with open("muestras-voz/_list.txt", "w") as f: f.writelines(f"file '_a{k}.mp3'\n" for k in range(len(lines)))
    subprocess.run([ff, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "muestras-voz/_list.txt", "muestras-voz/A_actual_Jorge.mp3"], check=True)
    para = " ".join(lines)
    for name, v in [("B_Jorge", "es-MX-JorgeNeural"), ("C_Andrew", "en-US-AndrewMultilingualNeural"), ("D_Brian", "en-US-BrianMultilingualNeural"), ("E_Alonso", "es-US-AlonsoNeural"), ("F_Ava", "en-US-AvaMultilingualNeural")]:
        await say(v, para, f"muestras-voz/_{name}.mp3", "+0%" if "Multi" in v else "+6%")
        fx(f"muestras-voz/_{name}.mp3", f"muestras-voz/{name}_mejorada.mp3")
asyncio.run(main())
