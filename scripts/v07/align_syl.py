# Alinea líneas con silencios usando sílabas + pausas de puntuación. Se valida con la parte 2 (cortes conocidos).
import json, re, sys
sys.argv = [""]
exec(open("scripts/v07/split.py", encoding="utf-8").read().split("report = []")[0])
V = "aeiouáéíóúü"
def syl(t):
    t = t.lower()
    return len(re.findall(r"[aeiouáéíóúü]+", t)) or 1
def feats(text):
    s = sum(syl(w) for w in re.findall(r"[a-záéíóúüñ]+", text.lower()))
    p = len(re.findall(r"[.!?…:]", text.replace("...", "…")))
    c = text.count(",")
    return s, p, c
def model(text, a, b, c0):
    s, p, c = feats(text); return a * s + b * p + c0 * c
def run(path, chunk, coef):
    sr, data = read(path)
    sil, total = silences(sr, data, thr_ratio=0.06, min_len=0.06)
    lead = sil[0][1] if sil and sil[0][0] <= 0.05 else 0.0
    tail = sil[-1][0] if sil and sil[-1][1] >= total - 0.05 else total
    cands = [x for x in sil if x[0] > lead + 0.3 and x[1] < tail - 0.3]
    exp = [model(l["text"], *coef) for l in chunk]
    scale = (tail - lead) / sum(exp); exp = [e * scale for e in exp]
    k, m = len(chunk) - 1, len(cands); INF = 1e18
    cost = lambda d, e: ((d - e) / e) ** 2
    dp = [[INF] * m for _ in range(k)]; bp = [[-1] * m for _ in range(k)]
    for j in range(m): dp[0][j] = cost((cands[j][0] + cands[j][1]) / 2 - lead, exp[0])
    for i in range(1, k):
        for j in range(i, m):
            mj = (cands[j][0] + cands[j][1]) / 2
            for q in range(i - 1, j):
                if dp[i - 1][q] >= INF: continue
                v = dp[i - 1][q] + cost(mj - (cands[q][0] + cands[q][1]) / 2, exp[i])
                if v < dp[i][j]: dp[i][j], bp[i][j] = v, q
    best, bj = INF, -1
    for j in range(m):
        v = dp[k - 1][j] + cost(tail - (cands[j][0] + cands[j][1]) / 2, exp[-1]) if dp[k - 1][j] < INF else INF
        if v < best: best, bj = v, j
    ch, j = [], bj
    for i in range(k - 1, -1, -1): ch.append((cands[j][0] + cands[j][1]) / 2); j = bp[i][j]
    return list(reversed(ch)), best
truth = [4.26, 8.10, 12.98, 20.46, 26.62, 29.94, 33.41, 40.26, 47.61, 51.53]
lines = json.load(open("scripts/v07/lines.json", encoding="utf-8")); cut = [l["id"] for l in lines].index("g1")
best = None
for a in [0.1, 0.12, 0.14]:
    for b in [0.0, 0.1, 0.2, 0.3]:
        for c0 in [0.0, 0.1, 0.2]:
            ch, _ = run("scripts/v07/raw/parte2.wav", lines[cut:], (a, b, c0))
            err = max(abs(x - y) for x, y in zip(ch, truth))
            if best is None or err < best[0]: best = (err, (a, b, c0), ch)
print("parte2 error max %.2f s con" % best[0], best[1]); print(" ", [round(x, 2) for x in best[2]])
ch, _ = run("scripts/v07/raw/parte1.wav", lines[:cut], best[1])
print("parte1 cortes:", [round(x, 2) for x in ch])
