# Genera scripts/s09/cues.json a partir del timeline real (los escalones van cada 16 frames desde b1+10, como en Terror.tsx).
import json
tl = open("src/s09/timeline.ts", encoding="utf-8").read()
L = {l["id"]: l for l in json.loads(tl.split("export const LINES: Line[] = ")[1].split(";\nexport const TOTAL")[0])}
c = [["h1", 0.0, 20, "breath.wav", -12], ["h1", 0.5, 0, "glitch.wav", -9], ["h1", 0.6, 0, "growl.wav", -15], ["h2", 0.4, 0, "click.wav", -6],
     ["a1", 0.0, -14, "whoosh.wav", -11], ["a1", 0.12, 0, "creak.wav", -12], ["a1", 0.32, 0, "creak2.wav", -11], ["a1", 0.5, 0, "creak.wav", -12],
     ["a1", 0.62, 0, "whoosh.wav", -9], ["a2", 0.05, 0, "breath.wav", -4], ["a2", 0.35, 0, "heart.wav", -7], ["a2", 0.7, 0, "heart.wav", -6],
     ["b1", 0.0, -14, "whoosh.wav", -12], ["b2", 0.45, 0, "growl.wav", -8], ["b2", 0.82, 0, "sting.wav", -3],
     ["c1", 0.72, 0, "sting.wav", -4], ["c2", 0.2, 0, "growl.wav", -8], ["c2", 0.75, 0, "glitch.wav", -9],
     ["f1", 0.0, -14, "whoosh.wav", -12], ["f1", 0.4, 0, "door.wav", -5], ["f1", 0.55, 0, "womp.wav", -4],
     ["z1", 0.0, -14, "whoosh.wav", -12], ["z1", 0.55, 0, "plop.wav", -8]]
for k in range(12):  # cada escalón cruje más fuerte
    c.append(["b1", 0.0, 10 + 16 * k + 8, "creak.wav" if k % 2 else "creak2.wav", -16 + k * 0.9])
json.dump(c, open("scripts/s09/cues.json", "w", encoding="utf-8"))
print(len(c), "cues")
