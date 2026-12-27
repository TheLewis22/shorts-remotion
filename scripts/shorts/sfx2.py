# Efectos y música v2 (más suaves y con espacio): numpy + pedalboard. Uso: python scripts/shorts/sfx2.py s06
# Lee src/<S>/timeline.ts para que la música siga las escenas. Escribe public/audio/<S>/sfx/*.wav (48 kHz, estéreo).
import json, os, sys
import numpy as np
from pedalboard import Pedalboard, Reverb, LowpassFilter, HighpassFilter, Compressor, Chorus, Delay
from pedalboard.io import AudioFile

SR = 48000
S = sys.argv[1]
OUT = f"public/audio/{S}/sfx"
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(sum(map(ord, S)))
t_ = lambda sec: np.arange(int(sec * SR)) / SR

tl = open(f"src/{S}/timeline.ts", encoding="utf-8").read()
LINES = json.loads(tl.split("export const LINES: Line[] = ")[1].split(";\nexport const TOTAL")[0])
TOTAL = int(tl.split("export const TOTAL_FRAMES = ")[1].split(";")[0]) / 60
L = {l["id"]: (l["from"] / 60, l["dur"] / 60) for l in LINES}
scene_start = {}
for l in LINES:
    scene_start.setdefault(l["scene"], l["from"] / 60)

def save(name, x, room=0.12, lp=11000, hp=50, width=0.0):
    x = np.asarray(x, dtype=np.float32)
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.7
    n = len(x); f = min(int(0.004 * SR), n // 4)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)  # sin clics
    st = np.stack([x, x])
    if width:  # estéreo leve: retraso de unos ms en un canal
        d = int(width * SR); st[1] = np.concatenate([np.zeros(d, np.float32), x[:-d]])
    pad = np.zeros((2, int(SR * (0.6 if room else 0.05))), np.float32)
    st = np.concatenate([st, pad], axis=1)
    board = Pedalboard([HighpassFilter(hp), LowpassFilter(lp)] + ([Reverb(room_size=0.35, wet_level=room, dry_level=1.0, width=0.9)] if room else []))
    y = board(st, SR)
    y = y / (np.max(np.abs(y)) + 1e-9) * 0.8
    with AudioFile(f"{OUT}/{name}.wav", "w", SR, 2) as fh:
        fh.write(y.astype(np.float32))

def env(t, a, d): return np.minimum(1, t / max(a, 1e-6)) * np.exp(-t / d)
def lp_noise(n, k):  # ruido filtrado de un polo (k bajo = más grave)
    w = rng.uniform(-1, 1, n); y = np.empty(n); acc = 0.0
    for i in range(n):
        acc += k * (w[i] - acc); y[i] = acc
    return y
def pluck(freq, sec=1.2, bright=0.5):  # Karplus-Strong: cuerda pulsada (laúd, guitarra)
    n = int(sec * SR); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p) * bright + rng.uniform(-1, 1, p) * (1 - bright) * 0.3
    out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out
def thud(f0=70, sec=0.35, d=0.09, click=0.3):
    t = t_(sec); return np.sin(2 * np.pi * (f0 + 90 * np.exp(-t * 30)) * t) * env(t, 0.002, d) + lp_noise(len(t), 0.3) * env(t, 0.0005, 0.008) * click
def step(soft=True):
    t = t_(0.18); return thud(90, 0.18, 0.03, 0.2) * 0.6 + lp_noise(len(t), 0.15 if soft else 0.4) * env(t, 0.001, 0.025) * 2
def chime(notes=(880, 1318.5), gap=0.09, sec=1.2):
    t = t_(sec); y = np.zeros(len(t))
    for k, f in enumerate(notes):
        s = int(k * gap * SR); tt = t[: len(t) - s]
        y[s:] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * env(tt, 0.003, 0.35)
    return y
def blip(f=660, sec=0.06):
    t = t_(sec); return np.sin(2 * np.pi * f * t) * env(t, 0.002, 0.03)
def whoosh(sec=0.6, up=True):
    t = t_(sec); n = lp_noise(len(t), 0.25); shape = np.sin(np.pi * t / sec) ** 2
    return n * shape * (0.5 + 0.5 * (t / sec if up else 1 - t / sec))
def tape(sec=0.9, down=True):  # rebobinado: ruido filtrado + tono que baja o sube
    t = t_(sec); f = (900 * np.exp(-t * 3) + 120) if down else (120 + 900 * (t / sec) ** 2)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (0.6 * np.sin(ph) * (0.5 + 0.5 * np.sin(ph * 0.5)) + lp_noise(len(t), 0.35) * 0.8) * np.sin(np.pi * t / sec)
def plop():
    t = t_(0.25); f = 300 + 500 * np.exp(-t * 25); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.002, 0.06)
def clink():
    t = t_(0.8); return sum(np.sin(2 * np.pi * f * t) * a for f, a in ((1800, 1), (2700, 0.6), (4100, 0.3))) * env(t, 0.001, 0.12)
def boing(f0=180):
    t = t_(0.45); f = f0 + 90 * np.sin(2 * np.pi * 8 * t) * np.exp(-t * 6); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.003, 0.18)
def glitch(sec=0.5):
    t = t_(sec); y = np.sign(np.sin(2 * np.pi * rng.choice([220, 330, 440, 660], len(t) // 2400 + 1).repeat(2400)[: len(t)] * t)) * 0.3
    y *= (rng.random(len(t) // 1200 + 1) > 0.4).repeat(1200)[: len(t)]
    return y * np.sin(np.pi * t / sec)
def drone(sec, f=55):
    t = t_(sec); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 0.3) + 0.3 * lp_noise(len(t), 0.02) * 6) * np.minimum(1, np.minimum(t / 1.5, (sec - t) / 1.5))
def sparkle():
    t = t_(0.9); y = np.zeros(len(t))
    for k in range(6):
        s = int(k * 0.05 * SR); tt = t[: len(t) - s]; y[s:] += np.sin(2 * np.pi * (2000 + k * 350) * tt) * env(tt, 0.001, 0.15)
    return y
def murmur(sec=4):  # gente hablando lejos: ruido con formantes que se mueven
    t = t_(sec); a = lp_noise(len(t), 0.06); b = lp_noise(len(t), 0.12)
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t) * np.sin(2 * np.pi * 1.9 * t + 1)
    return (a * 4 + b) * mod * np.minimum(1, np.minimum(t / 0.8, (sec - t) / 0.8))
def bell(f=392, sec=4):
    t = t_(sec); return sum(np.sin(2 * np.pi * f * r * t) * a * np.exp(-t / (2.5 / r)) for r, a in ((0.5, 0.6), (1, 1), (1.19, 0.5), (1.56, 0.4), (2.0, 0.35), (2.74, 0.2))) * np.minimum(1, t / 0.003)
def drum(f0=95):  # tambor de mano con parche
    t = t_(0.5); return np.sin(2 * np.pi * (f0 + 40 * np.exp(-t * 20)) * t) * env(t, 0.002, 0.16) + lp_noise(len(t), 0.25) * env(t, 0.001, 0.03) * 0.8
def splat():
    t = t_(0.4); return lp_noise(len(t), 0.2) * env(t, 0.002, 0.07) * 3 + thud(60, 0.4, 0.06, 0) * 0.7
def squeak():
    t = t_(0.25); f = 1200 + 800 * np.sin(np.pi * t / 0.25); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.25) * 0.6
def scribble(sec=1.0):
    t = t_(sec); return lp_noise(len(t), 0.5) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.sin(np.pi * t / sec)
def heartbeat():
    t = t_(1.0); return thud(50, 1.0, 0.08, 0) + np.concatenate([np.zeros(int(0.22 * SR)), thud(45, 0.78, 0.08, 0)])

# ---------------- música ----------------
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def place(buf, x, at):
    s = int(at * SR); e = min(len(buf), s + len(x))
    if e > s: buf[s:e] += x[: e - s]
def music_village(total, quiet):  # laúd + bordón + pandero suave, modo dórico; quiet = [(a,b)] silencio
    n = int(total * SR); y = np.zeros(n); bpm = 96; beat = 60 / bpm
    mel = [62, 65, 69, 67, 65, 64, 62, 60, 62, 65, 67, 69, 72, 69, 67, 65]
    chords = [50, 48, 46, 48]
    k = 0; tt = 1.0
    while tt < total - 2:
        if not any(a - 0.5 <= tt <= b for a, b in quiet):
            place(y, pluck(mtof(mel[k % 16]), 1.4, 0.6) * 0.5, tt)
            if k % 2 == 0: place(y, pluck(mtof(chords[(k // 8) % 4]), 2.2, 0.3) * 0.45, tt)
            if k % 4 == 2: place(y, drum(180) * 0.12, tt)
        k += 1; tt += beat / 2 * (1.0 if k % 2 else 1.1)  # leve swing
    t = np.arange(n) / SR; bord = np.sin(2 * np.pi * mtof(38) * t) * 0.06
    for a, b in quiet: bord[int(a * SR): int(b * SR)] = 0
    return y + bord
def music_dance(total, intensity):  # tabor + flauta; intensity(t) 0..1 sube con la historia
    n = int(total * SR); y = np.zeros(n); bpm = 112; beat = 60 / bpm
    mel = [74, 76, 77, 76, 74, 72, 74, 69, 74, 76, 77, 79, 81, 79, 77, 76]
    k = 0; tt = 0.8
    t_all = np.arange(n) / SR
    while tt < total - 2:
        I = intensity(tt)
        if I > 0:
            place(y, drum(90 if k % 2 == 0 else 120) * (0.25 + 0.3 * I), tt)
            if I > 0.35 and k % 2 == 0:
                f = mtof(mel[(k // 2) % 16]); d = beat * 0.95; t = t_(d)
                vib = np.sin(2 * np.pi * 5.5 * t) * 0.006 * np.minimum(1, t / 0.15)
                tone = np.sin(2 * np.pi * np.cumsum(f * (1 + vib)) / SR) + 0.2 * np.sin(4 * np.pi * np.cumsum(f * (1 + vib)) / SR)
                breath = lp_noise(len(t), 0.5) * 0.08
                place(y, (tone + breath) * np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.05) * 0.18 * I, tt)
            if I > 0.7 and k % 4 == 3: place(y, drum(200) * 0.15, tt + beat / 4)
        k += 1; tt += beat / 2
    return y
def music_lofi(total, quiet):  # piano eléctrico + bajo + batería con escobillas + crujido de vinilo
    n = int(total * SR); y = np.zeros(n); bpm = 82; beat = 60 / bpm
    prog = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]]
    tt = 0.5; bar = 0
    while tt < total - 2:
        if not any(a - 0.3 <= tt <= b for a, b in quiet):
            ch = prog[bar % 4]; d = beat * 4; t = t_(d)
            trem = 1 + 0.15 * np.sin(2 * np.pi * 4 * t)
            ep = sum(np.sin(2 * np.pi * mtof(m) * t) + 0.25 * np.sin(2 * np.pi * mtof(m) * 3.01 * t) * np.exp(-t * 3) for m in ch) / 4
            place(y, ep * np.exp(-t * 0.6) * trem * 0.35, tt)
            place(y, np.sin(2 * np.pi * mtof(ch[0] - 12) * t) * np.exp(-t * 1.2) * 0.35, tt)
            for b in range(4):
                place(y, thud(55, 0.4, 0.1, 0.1) * 0.35, tt + b * beat) if b in (0, 2) else place(y, lp_noise(int(0.2 * SR), 0.6) * env(t_(0.2), 0.002, 0.05) * 0.25, tt + b * beat)
        bar += 1; tt += beat * 4
    crackle = (rng.random(n) > 0.9993) * rng.uniform(-1, 1, n) * 0.25
    return y + crackle

def creak(sec=0.7, f0=180):  # madera que cruje: tono rasposo que se dobla
    t = t_(sec); f = f0 * (1 + 0.35 * np.sin(np.pi * t / sec) + 0.08 * np.sin(2 * np.pi * 13 * t))
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    rasp = (rng.random(len(t)) > 0.6) * 0.6 + 0.4
    return saw * rasp * np.sin(np.pi * t / sec) ** 0.6 * 0.6
def breath(sec=2.2):  # respiración grave: dos inhalaciones de ruido filtrado
    t = t_(sec); n = lp_noise(len(t), 0.08)
    return n * 5 * (np.sin(np.pi * np.clip(t / (sec / 2), 0, 1)) ** 2 * (t < sec / 2) + 0.7 * np.sin(np.pi * np.clip((t - sec / 2) / (sec / 2), 0, 1)) ** 2 * (t >= sec / 2))
def growl(sec=1.6):
    t = t_(sec); f = 70 + 15 * np.sin(2 * np.pi * 3 * t)
    return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + lp_noise(len(t), 0.15) * 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / sec)
def sting(sec=2.5):  # golpe de susto: cluster disonante + golpe grave
    t = t_(sec); y = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate((311, 329.6, 349.2, 466, 622))) / 5
    return y * env(t, 0.005, 0.9) + thud(45, sec, 0.3, 0.6) * 0.8
def womp():  # trompeta triste: 4 notas que bajan
    y = []
    for i, m in enumerate((58, 57, 56, 55)):
        d = 0.42 if i < 3 else 1.1; t = t_(d); f = mtof(m) * (1 + (0.01 * np.sin(2 * np.pi * 6 * t) if i == 3 else 0))
        ph = np.cumsum(f) / SR; tone = sum(np.sin(2 * np.pi * ph * k) / k ** 0.8 for k in range(1, 7))
        y.append(tone * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06))
    return np.concatenate(y)
def music_horror(total, scene_t):  # bordón grave + caja de música desafinada; tensión según la escena
    n = int(total * SR); t = np.arange(n) / SR; y = np.zeros(n)
    y += (np.sin(2 * np.pi * 41.2 * t) + 0.5 * np.sin(2 * np.pi * 43.6 * t)) * 0.25  # batido inquietante
    box = [76, 72, 75, 71, 76, 79, 78, 71]
    k = 0; tt = 1.0
    while tt < total - 2:
        mode = scene_t(tt)
        if mode in ("calm", "tense"):
            f = mtof(box[k % 8]) * (1 + 0.012 * np.sin(k)); d = 1.2; tn = t_(d)
            place(y, (np.sin(2 * np.pi * f * tn) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tn)) * env(tn, 0.002, 0.35) * 0.18, tt)
            tt += 0.62 if mode == "calm" else 0.45
        elif mode == "chase":
            place(y, thud(60, 0.4, 0.1, 0.3) * 0.5, tt); place(y, lp_noise(int(0.1 * SR), 0.6) * env(t_(0.1), 0.001, 0.03) * 0.3, tt + 0.16)
            f = mtof([52, 52, 55, 51][k % 4]); tn = t_(0.33)
            place(y, np.sign(np.sin(2 * np.pi * f * tn)) * env(tn, 0.005, 0.15) * 0.12, tt)
            tt += 0.33
        else:
            tt += 0.25
        k += 1
    return y

def save_music(x):
    x = np.asarray(x, np.float32); x /= np.max(np.abs(x)) + 1e-9
    st = np.stack([x, np.concatenate([np.zeros(int(0.012 * SR), np.float32), x[: -int(0.012 * SR)]])])
    y = Pedalboard([HighpassFilter(40), LowpassFilter(9000), Chorus(rate_hz=0.3, depth=0.15, mix=0.2), Reverb(room_size=0.5, wet_level=0.18, dry_level=0.9, width=1.0), Compressor(-18, 2.5, 10, 150)])(st, SR)
    y = y / (np.max(np.abs(y)) + 1e-9) * 0.8
    with AudioFile(f"{OUT}/music.wav", "w", SR, 2) as fh:
        fh.write(y.astype(np.float32))

def seg(a, b): return (scene_start[a], scene_start[b]) if b in scene_start else (scene_start[a], TOTAL)

if S == "s06":
    save("step", step()); save("blip", np.concatenate([blip(620), np.zeros(800), blip(740), np.zeros(800), blip(560)]), room=0.05)
    save("boing", boing(220)); save("clink", clink()); save("glitch", glitch(), room=0.05); save("whoosh", whoosh())
    save("sparkle", sparkle(), room=0.25); save("void", drone(9, 49), room=0.3); save("thud", thud(60, 0.5, 0.12, 0.2))
    save("murmur", murmur(4)); save("plop", plop())
    save_music(music_village(TOTAL, [seg("bug", "final")]))
elif S == "s07":
    save("drum", drum()); save("stomp", np.concatenate([step(False), np.zeros(int(0.18 * SR)), step(False)]))
    save("murmur", murmur(5)); save("bell", bell(), room=0.35); save("wind", drone(6, 70) * 0 + lp_noise(int(6 * SR), 0.03) * np.sin(np.pi * t_(6) / 6), room=0.2)
    save("heart", heartbeat(), room=0.05); save("whoosh", whoosh()); save("plop", plop()); save("hammer", np.concatenate([thud(150, 0.25, 0.04, 0.8), np.zeros(int(0.15 * SR)), thud(150, 0.25, 0.04, 0.8)]))
    def inten(tt):
        if tt < L["a1"][0]: return 0.25
        if tt < L["a2"][0]: return 0.3
        if tt < L["b2"][0]: return 0.5
        if tt < scene_start["santuario"]: return 1.0
        if tt < scene_start["teoria"]: return max(0, 0.6 - (tt - scene_start["santuario"]) / 8)
        return 0.0
    save_music(music_dance(TOTAL, inten))
elif S == "s08":
    save("save", chime((784, 1175)), room=0.2); save("load", tape(0.9, True)); save("splat", splat()); save("scribble", scribble())
    save("ding", chime((1046.5, 1568, 2093), 0.07), room=0.25); save("murmur", murmur(5)); save("squeak", squeak()); save("thud", thud(55, 0.5, 0.12, 0.3))
    save("whoosh", whoosh()); save("plop", plop()); save("heart", heartbeat(), room=0.05)
    save_music(music_lofi(TOTAL, []))
elif S == "s09":
    save("creak", creak(0.6, 170), room=0.2); save("creak2", creak(0.9, 120), room=0.25); save("breath", breath(), room=0.3)
    save("growl", growl(), room=0.25); save("sting", sting(), room=0.35); save("womp", womp(), room=0.2)
    save("heart", heartbeat(), room=0.05); save("step", step(False)); save("door", creak(1.6, 95), room=0.35)
    save("whoosh", whoosh()); save("glitch", glitch(), room=0.05); save("click", blip(1400, 0.03), room=0.05); save("plop", plop())
    def mode(tt):
        if tt < scene_start["pasillo"]: return "calm"
        if tt < scene_start["huida"]: return "tense"
        if tt < L["c1"][0] + L["c1"][1] * 0.72: return "silence"
        if tt < scene_start["puerta"]: return "chase"
        return "silence"
    save_music(music_horror(TOTAL, mode))
print("ok", S, round(TOTAL, 1), "s")
