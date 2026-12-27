# Sintetiza efectos y una música de tensión para el Short 01 (zombis). Sin dependencias externas.
import array, math, random, wave, os
SR = 48000
os.makedirs("public/audio/s01/sfx", exist_ok=True)
def save(name, xs, vol=0.9):
    m = max(1e-9, max(abs(x) for x in xs))
    a = array.array("h", (int(x / m * vol * 32767) for x in xs))
    with wave.open(f"public/audio/s01/sfx/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes())
R = random.Random(7)
def env(t, a, d): return min(1, t / a) * math.exp(-t / d) if a else math.exp(-t / d)
def shot():
    n = int(0.35 * SR); lp = 0; out = []
    for i in range(n):
        t = i / SR; lp += 0.35 * (R.uniform(-1, 1) - lp)
        out.append(lp * env(t, 0.002, 0.06) + 0.6 * math.sin(2 * math.pi * 70 * t) * env(t, 0.001, 0.05))
    return out
def slam():
    n = int(0.7 * SR); lp = 0; out = []
    for i in range(n):
        t = i / SR; lp += 0.08 * (R.uniform(-1, 1) - lp)
        out.append(math.sin(2 * math.pi * (55 - 20 * t) * t) * env(t, 0.003, 0.18) + 2.5 * lp * env(t, 0.001, 0.08))
    return out
def groan():
    n = int(1.4 * SR); out = []; ph = 0
    for i in range(n):
        t = i / SR; f = 95 + 25 * math.sin(2 * math.pi * 3 * t) - 20 * t; ph += 2 * math.pi * f / SR
        s = sum(math.sin(k * ph) / k for k in range(1, 9))
        out.append(s * math.sin(math.pi * t / 1.4) ** 0.6 * (0.8 + 0.2 * R.random()))
    return out
def horde():
    n = int(3.0 * SR); out = [0.0] * n; g = groan()
    for k in range(14):
        off = R.randint(0, n - len(g)); amp = R.uniform(0.3, 1); st = R.uniform(0.8, 1.3)
        for i in range(0, len(g) - 1):
            j = off + int(i / st)
            if j < n: out[j] += g[i] * amp
    lp = 0
    for i in range(n):
        lp += 0.05 * (R.uniform(-1, 1) - lp); out[i] += lp * 6 * math.sin(math.pi * i / n)
    return out
def heal():
    n = int(0.9 * SR)
    return [sum(math.sin(2 * math.pi * f * (i / SR)) * env(i / SR - d, 0.005, 0.25) if i / SR > d else 0 for f, d in [(660, 0), (880, 0.12), (1320, 0.24)]) for i in range(n)]
def alarm():
    n = int(1.2 * SR)
    return [math.copysign(1, math.sin(2 * math.pi * (520 if (i // (SR // 5)) % 2 else 690) * i / SR)) * 0.5 * math.sin(math.pi * i / n) for i in range(n)]
def levelup():
    n = int(1.4 * SR); notes = [523, 659, 784, 1047]
    out = []
    for i in range(n):
        t = i / SR; k = min(3, int(t / 0.12)); f = notes[k]
        out.append((1 if math.sin(2 * math.pi * f * t) > 0 else -1) * 0.4 * env(t - k * 0.12, 0.002, 0.35 if k == 3 else 0.1))
    return out
def music(sec=70, bpm=112):
    n = int(sec * SR); beat = 60 / bpm; out = []; lp = 0
    roots = [55, 55, 65.4, 49]
    for i in range(n):
        t = i / SR; b = t / beat; bar = int(b / 4) % 4; ph = b % 1; e8 = (b * 2) % 1
        f = roots[bar]
        bass = math.sin(2 * math.pi * f * t) * math.exp(-e8 * 3) * 0.9
        kick = math.sin(2 * math.pi * (50 + 90 * math.exp(-ph * 25)) * t) * math.exp(-ph * 9) * (1 if int(b) % 2 == 0 else 0.5)
        lp += 0.5 * (R.uniform(-1, 1) - lp); hat = (R.uniform(-1, 1) - lp) * math.exp(-e8 * 40) * 0.35
        pad = 0.25 * math.sin(2 * math.pi * f * 4 * t + math.sin(2 * math.pi * 0.2 * t)) * (0.5 + 0.5 * math.sin(2 * math.pi * t / 8))
        fade = min(1, t / 2, (sec - t) / 2)
        out.append((bass + kick + hat + pad) * fade)
    return out
for name, fn, v in [("shot", shot, 0.9), ("slam", slam, 0.95), ("groan", groan, 0.8), ("horde", horde, 0.9), ("heal", heal, 0.7), ("alarm", alarm, 0.6), ("levelup", levelup, 0.7)]:
    save(name, fn(), v)
save("music", music(), 0.8)
print("ok")
