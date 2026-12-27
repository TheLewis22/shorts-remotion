# Genera efectos de sonido simples (plop, tic, golpe) como WAV.
import wave, struct, math, random, os
SR = 22050
def write(name, samples):
    with wave.open(os.path.join("public", "audio", name), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 30000)) for s in samples))
def plop():
    n = int(SR * 0.18); out = []
    for i in range(n):
        t = i / SR; f = 300 + 900 * (t / 0.18)
        out.append(math.sin(2 * math.pi * f * t) * math.exp(-t * 22) * 0.8)
    return out
def tick():
    n = int(SR * 0.05)
    return [math.sin(2 * math.pi * 2200 * i / SR) * math.exp(-i / SR * 90) * 0.6 for i in range(n)]
def bonk():
    n = int(SR * 0.35); random.seed(1); out = []
    for i in range(n):
        t = i / SR
        out.append((math.sin(2 * math.pi * 120 * t) * 0.8 + random.uniform(-1, 1) * 0.3 * math.exp(-t * 40)) * math.exp(-t * 12))
    return out
def whoosh():
    n = int(SR * 0.7); random.seed(2); out = []; lp = 0.0
    for i in range(n):
        t = i / SR; a = min(1, t / 0.25) * math.exp(-max(0, t - 0.25) * 6)
        k = 0.02 + 0.25 * (t / 0.7)
        lp += k * (random.uniform(-1, 1) - lp)
        out.append(lp * a * 2.2)
    return out
def beep():
    out = []
    for b in range(2):
        for i in range(int(SR * 0.12)):
            t = i / SR
            out.append(math.sin(2 * math.pi * 1320 * t) * 0.5 * min(1, (0.12 - t) * 80))
        out += [0.0] * int(SR * 0.06)
    return out
write("whoosh.wav", whoosh()); write("beep.wav", beep())
write("plop.wav", plop()); write("tick.wav", tick()); write("bonk.wav", bonk())
print("ok")
