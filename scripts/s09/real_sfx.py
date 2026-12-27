# Recorta los efectos reales (Freesound CC0, public/audio/sfx-real/) a clips listos para mezclar en public/audio/s09/sfx/r_*.wav
# y reescribe scripts/s09/cues.json con menos efectos, todos grabados (solo el glitch digital sigue sintetizado).
import json
import numpy as np
from pedalboard.io import AudioFile
SR = 48000
def clip(src, a, b, name, fade_out=0.15):
    with AudioFile(f"public/audio/sfx-real/{src}.mp3").resampled_to(SR) as f: x = f.read(f.frames)
    x = x[:, int(a * SR): int(b * SR)]
    if x.shape[0] == 1: x = np.vstack([x, x])
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.8
    fi, fo = int(0.005 * SR), int(fade_out * SR)
    x[:, :fi] *= np.linspace(0, 1, fi); x[:, -fo:] *= np.linspace(1, 0, fo)
    with AudioFile(f"public/audio/s09/sfx/{name}.wav", "w", SR, 2) as fh: fh.write(x.astype(np.float32))
clip("creak", 2.5, 3.6, "r_creak_a"); clip("creak", 13.0, 14.2, "r_creak_b"); clip("creak", 18.6, 20.0, "r_creak_c")
clip("door", 0.2, 3.0, "r_door", 0.6); clip("growl", 0.0, 1.8, "r_growl", 0.3); clip("stair", 1.0, 5.2, "r_stair", 0.4)
clip("breath", 14.3, 16.6, "r_breath", 0.3); clip("heart", 0.0, 2.45, "r_heart", 0.2); clip("run", 0.0, 7.2, "r_run", 1.0)
clip("sting", 0.0, 5.0, "r_sting", 1.5); clip("womp", 0.2, 4.6, "r_womp", 0.4); clip("click", 0.0, 0.4, "r_click", 0.05)
cues = [["h1", 0.5, 0, "glitch.wav", -10], ["h1", 0.6, 0, "r_growl.wav", -18], ["h2", 0.4, 0, "r_click.wav", -4],
        ["a1", 0.15, 0, "r_creak_a.wav", -6], ["a1", 0.45, 0, "r_creak_b.wav", -7], ["a1", 0.8, 0, "r_creak_c.wav", -8],
        ["a2", 0.05, 0, "r_breath.wav", -3], ["a2", 0.45, 0, "r_heart.wav", -4],
        ["b1", 0.0, 10, "r_stair.wav", -4], ["b2", 0.45, 0, "r_growl.wav", -5], ["b2", 0.82, 0, "r_sting.wav", -2],
        ["c1", 0.72, 0, "r_growl.wav", -3], ["c1", 0.72, 4, "r_run.wav", -4], ["c2", 0.75, 0, "glitch.wav", -10],
        ["f1", 0.4, 0, "r_door.wav", -3], ["f1", 0.55, 0, "r_womp.wav", -3]]
json.dump(cues, open("scripts/s09/cues.json", "w", encoding="utf-8"))
print(len(cues), "cues")
