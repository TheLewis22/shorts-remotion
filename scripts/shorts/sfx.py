# Efectos y música sintetizados para Shorts (sin dependencias). Uso: python scripts/shorts/sfx.py s03
import array, math, random, wave, os, sys
SR = 48000
S = sys.argv[1]
OUT = f"public/audio/{S}/sfx"
os.makedirs(OUT, exist_ok=True)
R = random.Random(sum(map(ord, S)))

def save(name, xs, vol=0.9):
    m = max(1e-9, max(abs(x) for x in xs))
    with wave.open(f"{OUT}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(array.array("h", (int(x / m * vol * 32767) for x in xs)).tobytes())
def env(t, a, d): return (min(1, t / a) if a else 1) * math.exp(-t / d)
def noise_lp(n, k):
    lp = 0; out = []
    for _ in range(n):
        lp += k * (R.uniform(-1, 1) - lp); out.append(lp)
    return out
def mix(n, parts):  # parts: (inicio_s, señal, gan)
    out = [0.0] * n
    for st, xs, g in parts:
        s = int(st * SR)
        for i, x in enumerate(xs):
            if s + i < n: out[s + i] += x * g
    return out

def thump(f0=60, d=0.12, n_s=0.4):
    n = int(n_s * SR); nz = noise_lp(n, 0.4)
    return [math.sin(2 * math.pi * (f0 + 160 * math.exp(-i / SR * 40)) * i / SR) * env(i / SR, 0.001, d) + nz[i] * env(i / SR, 0.0005, 0.01) * 2 for i in range(n)]
def crowd(sec=3.0):
    n = int(sec * SR); a = noise_lp(n, 0.12); b = noise_lp(n, 0.5)
    return [(a[i] * 3 + b[i] * 0.6) * math.sin(math.pi * i / n) ** 0.7 for i in range(n)]
def wind(sec=4.0):
    n = int(sec * SR); a = noise_lp(n, 0.03)
    return [a[i] * (0.6 + 0.4 * math.sin(2 * math.pi * 0.4 * i / SR)) * math.sin(math.pi * i / n) for i in range(n)]
def gunburst(shots=14, rate=0.075):
    n = int((shots * rate + 0.3) * SR)
    return mix(n, [(k * rate, thump(70, 0.04, 0.12), 1) for k in range(shots)] + [(k * rate, noise_lp(int(0.05 * SR), 0.9), 0.8) for k in range(shots)])
def jam():
    n = int(0.6 * SR)
    clk = [math.sin(2 * math.pi * 2400 * i / SR) * env(i / SR, 0.0005, 0.008) for i in range(int(0.05 * SR))]
    clunk = [math.sin(2 * math.pi * 180 * i / SR) * env(i / SR, 0.001, 0.06) for i in range(int(0.3 * SR))]
    return mix(n, [(0, clk, 1), (0.12, clk, 1), (0.25, clunk, 1.4)])
def engine(sec=3.0):
    n = int(sec * SR); ph = 0; out = []; nz = noise_lp(n, 0.2)
    for i in range(n):
        t = i / SR; f = 38 + 6 * math.sin(2 * math.pi * 0.7 * t); ph += 2 * math.pi * f / SR
        out.append((math.copysign(1, math.sin(ph)) * 0.4 + nz[i] * 2) * min(1, t / 0.3, (sec - t) / 0.5))
    return out
def patter(sec=1.6):
    n = int(sec * SR)
    return mix(n, [(k * 0.09 + R.uniform(0, 0.02), thump(110, 0.02, 0.06), R.uniform(0.5, 1)) for k in range(int(sec / 0.09))])
def boing():
    n = int(0.5 * SR); ph = 0; out = []
    for i in range(n):
        t = i / SR; f = 180 + 120 * math.sin(2 * math.pi * 9 * t) * math.exp(-t * 5); ph += 2 * math.pi * f / SR
        out.append(math.sin(ph) * env(t, 0.003, 0.2))
    return out
def crash():
    n = int(1.2 * SR); nz = noise_lp(n, 0.35)
    deb = mix(n, [(R.uniform(0.05, 0.7), thump(R.uniform(90, 200), 0.03, 0.1), R.uniform(0.3, 0.7)) for _ in range(14)])
    lo = thump(45, 0.3, 1.2)
    return [nz[i] * env(i / SR, 0.001, 0.25) * 3 + deb[i] + lo[i] * 1.5 for i in range(n)]
def boom():
    n = int(2.0 * SR); nz = noise_lp(n, 0.08)
    return [nz[i] * env(i / SR, 0.002, 0.5) * 6 + math.sin(2 * math.pi * (35 + 50 * math.exp(-i / SR * 6)) * i / SR) * env(i / SR, 0.002, 0.4) for i in range(n)]
def pop():
    n = int(0.15 * SR)
    return [math.sin(2 * math.pi * (900 - 3000 * i / SR) * i / SR) * env(i / SR, 0.0005, 0.02) for i in range(n)]
def creak():
    n = int(0.9 * SR); ph = 0; out = []
    for i in range(n):
        t = i / SR; f = 220 - 90 * t; ph += 2 * math.pi * f / SR
        out.append((math.sin(ph) + 0.6 * math.sin(3.01 * ph)) * (0.5 + 0.5 * (int(t * 40) % 2)) * env(t, 0.02, 0.5))
    return out
def clang():
    n = int(1.4 * SR)
    return [sum(math.sin(2 * math.pi * f * i / SR) * a for f, a in ((523, 1), (1307, 0.6), (2210, 0.4), (3517, 0.25))) * env(i / SR, 0.001, 0.3) for i in range(n)]
def click():
    n = int(0.12 * SR)
    return [math.sin(2 * math.pi * 3000 * i / SR) * env(i / SR, 0.0003, 0.006) for i in range(n)]
def drone(sec=4.0):
    n = int(sec * SR); nz = noise_lp(n, 0.05)
    return [(math.sin(2 * math.pi * 92 * i / SR) * 0.4 + math.sin(2 * math.pi * 184.5 * i / SR) * 0.2 + nz[i] * 3) * min(1, i / SR / 0.5, (sec - i / SR) / 0.8) for i in range(n)]
def alarm():
    n = int(1.6 * SR)
    return [math.sin(2 * math.pi * 1760 * i / SR) * (1 if (i / SR) % 0.4 < 0.2 and (i / SR) % 0.1 < 0.07 else 0) * 0.8 for i in range(n)]
def warn():
    n = int(1.2 * SR)
    return [math.sin(2 * math.pi * (440 if (i / SR) % 0.6 < 0.3 else 330) * i / SR) * math.sin(math.pi * i / n) for i in range(n)]
def hum(sec=3.0):
    n = int(sec * SR)
    return [(math.sin(2 * math.pi * 55 * i / SR) + 0.5 * math.sin(2 * math.pi * 110.7 * i / SR)) * (0.7 + 0.3 * math.sin(2 * math.pi * 6 * i / SR)) * math.sin(math.pi * i / n) for i in range(n)]

def music(sec, bpm, prog, style):
    n = int(sec * SR); beat = 60 / bpm; out = []; lp = 0
    for i in range(n):
        t = i / SR; b = t / beat; bar = int(b / 4) % len(prog); ph = b % 1; e8 = (b * 2) % 1
        ch = prog[bar]
        bass = math.sin(2 * math.pi * ch[0] / 2 * t) * math.exp(-ph * 4) * 0.8
        stab = sum(math.sin(2 * math.pi * f * t) for f in ch) / 3 * math.exp(-((b + 0.5) % 1) * 6) * 0.35
        kick = math.sin(2 * math.pi * (50 + 90 * math.exp(-ph * 25)) * t) * math.exp(-ph * 9)
        lp += 0.5 * (R.uniform(-1, 1) - lp); hat = (R.uniform(-1, 1) - lp) * math.exp(-e8 * 40) * 0.3
        if style == "march":  # caja militar en corcheas, sin clap
            snare = (R.uniform(-1, 1)) * math.exp(-e8 * 18) * (0.35 if int(b * 2) % 2 else 0.15)
            v = bass + stab + kick * 0.7 + snare
        elif style == "tense":
            pulse = math.sin(2 * math.pi * ch[0] * 2 * t) * math.exp(-((b * 4) % 1) * 8) * 0.25
            v = bass + pulse + kick + hat * 0.6
        else:
            clap = R.uniform(-1, 1) * math.exp(-((b - 1) % 2) * 25) * 0.25 if int(b) % 2 == 1 else 0
            v = bass + stab + kick + hat + clap
        out.append(v * min(1, t / 1.5, (sec - t) / 2))
    return out

SETS = {
    "s03": ([("wind", wind, 0.6), ("gun", gunburst, 0.9), ("jam", jam, 0.8), ("engine", engine, 0.7), ("patter", patter, 0.7), ("boing", boing, 0.7), ("thud", lambda: thump(50, 0.2, 0.6), 0.9), ("crowd", crowd, 0.7)],
            (84, 112, [(196, 247, 294), (147, 185, 220), (165, 196, 247), (147, 185, 220)], "march")),
    "s04": ([("pop", pop, 0.8), ("crash", crash, 0.9), ("boom", boom, 0.95), ("creak", creak, 0.7), ("thud", lambda: thump(40, 0.3, 0.9), 0.95), ("glass", lambda: crash(), 0.8), ("boing", boing, 0.7), ("hum", hum, 0.6)],
            (78, 124, [(220, 262, 330), (175, 220, 262), (131, 165, 196), (196, 247, 294)], "pop")),
    "s05": ([("drone", drone, 0.6), ("wind", wind, 0.6), ("clang", clang, 0.8), ("click", click, 0.8), ("alarm", alarm, 0.7), ("warn", warn, 0.6), ("hum", hum, 0.7), ("patter", patter, 0.7), ("gun", lambda: gunburst(5, 0.12), 0.8), ("crowd", crowd, 0.7)],
            (66, 132, [(165, 196, 247), (131, 165, 196), (147, 175, 220), (123, 156, 185)], "tense")),
}
fx, (sec, bpm, prog, style) = SETS[S]
for name, fn, v in fx:
    save(name, fn(), v)
save("music", music(sec, bpm, prog, style), 0.8)
print("ok", S)
