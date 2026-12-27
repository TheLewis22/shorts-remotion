# Corta cada parte de la narración en una pista por línea, alineando silencios con el texto.
import json, wave, struct, os, sys

lines = json.load(open("scripts/v07/lines.json", encoding="utf-8"))
ids = [l["id"] for l in lines]
cut = ids.index("g1")
parts = [("scripts/v07/raw/parte1.wav", lines[:cut]), ("scripts/v07/raw/parte2.wav", lines[cut:])]
OUT = "public/audio/v07"
WIN = 0.02  # ventana de 20 ms


def read(path):
    w = wave.open(path)
    sr, n = w.getframerate(), w.getnframes()
    data = struct.unpack("<%dh" % n, w.readframes(n))
    return sr, data


def silences(sr, data, thr_ratio=0.06, min_len=0.22):
    step = int(sr * WIN)
    env = []
    for i in range(0, len(data), step):
        seg = data[i:i + step]
        env.append((sum(x * x for x in seg) / max(1, len(seg))) ** 0.5)
    peak = sorted(env)[int(len(env) * 0.95)]
    thr = peak * thr_ratio
    out, start = [], None
    for i, e in enumerate(env + [0, 0, 1e12]):
        quiet = e < thr
        if quiet and start is None:
            start = i
        elif not quiet and start is not None:
            if (i - start) * WIN >= min_len:
                out.append((start * WIN, i * WIN))
            start = None
    return out, len(data) / sr


def align(sil, total, chunk):
    """Elige len(chunk)-1 silencios para que cada línea dure lo proporcional a su texto (y prefiere pausas largas)."""
    lead = sil[0][1] if sil and sil[0][0] <= 0.05 else 0.0
    tail = sil[-1][0] if sil and sil[-1][1] >= total - 0.05 else total
    cands = [x for x in sil if x[0] > lead + 0.3 and x[1] < tail - 0.3]
    chars = [len(l["text"]) for l in chunk]
    k, m = len(chars) - 1, len(cands)
    r = (tail - lead) / sum(chars)
    INF = float("inf")
    def cost(d, c, sl):
        e = r * c
        return ((d - e) / e) ** 2 - 1.2 * sl
    for _ in range(3):
        dp = [[INF] * m for _ in range(k)]; bp = [[-1] * m for _ in range(k)]
        for j in range(m):
            dp[0][j] = cost(cands[j][0] - lead, chars[0], cands[j][1] - cands[j][0])
        for i in range(1, k):
            for j in range(i, m):
                for q in range(i - 1, j):
                    if dp[i - 1][q] == INF: continue
                    v = dp[i - 1][q] + cost(cands[j][0] - cands[q][1], chars[i], cands[j][1] - cands[j][0])
                    if v < dp[i][j]: dp[i][j], bp[i][j] = v, q
        best, bj = INF, -1
        for j in range(m):
            if dp[k - 1][j] == INF: continue
            v = dp[k - 1][j] + cost(tail - cands[j][1], chars[-1], 0)
            if v < best: best, bj = v, j
        chosen, j = [], bj
        for i in range(k - 1, -1, -1):
            chosen.append(cands[j]); j = bp[i][j]
        chosen.reverse()
        r = (tail - lead - sum(b - a for a, b in chosen)) / sum(chars)
    return chosen, None


report = []
for path, chunk in parts:
    sr, data = read(path)
    sil, total = silences(sr, data)
    chosen, exp = align(sil, total, chunk)
    MANUAL = {}
    # cortes exactos sacados de la transcripción con tiempos por palabra (ElevenLabs Scribe)
    CUTS = {"scripts/v07/raw/parte1.wav": [4.36, 9.04, 14.6, 18.47, 22.35, 27.68, 31.47, 36.54, 38.55, 42.9, 48.67, 52.31, 57.28, 61.58, 66.37, 69.61, 73.87, 78.06, 84.27, 88.27, 92.71, 96.32, 99.0, 105.29], "scripts/v07/raw/parte2.wav": [4.26, 8.10, 12.98, 20.46, 26.62, 29.94, 33.41, 40.26, 47.61, 51.53]}
    if path in CUTS:
        chosen = [(t - 0.02, t + 0.02) for t in CUTS[path]]
    if path in MANUAL:
        by = {round(x[0], 2): x for x in sil}
        chosen = [by[t] for t in MANUAL[path]]
    # bordes: [inicio del habla, (silencio i), fin]
    lead = sil[0][1] if sil and sil[0][0] <= 0.05 else 0.0
    tail = sil[-1][0] if sil and sil[-1][1] >= total - 0.05 else total
    bounds = [lead] + [x for s in chosen for x in s] + [tail]
    for n, l in enumerate(chunk):
        a, b = bounds[2 * n], bounds[2 * n + 1]
        pad = (0.0, 0.0) if path in CUTS else (0.05, 0.08)
        a = max(0, a - pad[0])
        b = min(total, b + pad[1])
        seg = data[int(a * sr):int(b * sr)]
        w = wave.open(os.path.join(OUT, l["id"] + ".wav"), "w")
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(struct.pack("<%dh" % len(seg), *seg))
        w.close()
        report.append((l["id"], round(a, 2), round(b - a, 2), len(l["text"])))
    print(path, "silencios", len(sil), "total", round(total, 1))
    print("  sil:", " ".join("%.2f-%.2f" % x for x in sil))
    print("  elegidos:", " ".join("%.2f" % x[0] for x in chosen))
for r in report:
    print("%-3s start %6.2f dur %5.2f chars %3d  s/char %.3f" % (r[0], r[1], r[2], r[3], r[2] / r[3]))
