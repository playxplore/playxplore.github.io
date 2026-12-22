"""Ask GPT-2 small what station 9 needs, and save the answers in data/predict.json.

    python tools/make_predict.py        (needs PyTorch and numpy; see tools/gpt2.py; takes about a minute)

1. Temperature: GPT-2's chances for the next piece after our sentence, at temperatures 0.1 to 2.0,
   worked out over all 50,257 tokens: the top 10, and everything else together.
2. A tree for writing piece by piece: from our sentence, GPT-2's 5 likeliest next pieces, then the 5
   likeliest after each of those, 4 pieces deep (156 runs of GPT-2). Pieces that are only part of a
   character (they show as "\ufffd") are skipped, so every button shows real text; their chances stay real.
3. GPT-2's own path: always taking its favourite, 12 pieces on.
"""
import json
from pathlib import Path
import gpt2

SENTENCE = "The animal didn't cross the street because it was too"
TOP, WIDE, DEEP, OWN = 10, 5, 4, 12
OUT = Path(__file__).resolve().parent.parent / "data" / "predict.json"

ids = gpt2.encode(SENTENCE)
z = gpt2.run(ids)[-1]
temps = []
for k in range(1, 21):
    t = k / 10
    p = (z / t).softmax(-1)
    top = p.topk(TOP)
    temps.append({"t": t, "top": [[gpt2.piece(int(i)), round(float(v) * 100, 3)] for v, i in zip(top.values, top.indices)], "rest": round(float(1 - top.values.sum()) * 100, 3)})

runs = 0


def grow(path, depth):
    global runs
    runs += 1
    p = gpt2.run(ids + path)[-1].softmax(-1)
    top = p.topk(40)
    keep = [(float(v), int(i)) for v, i in zip(top.values, top.indices) if "\ufffd" not in gpt2.piece(int(i))][:WIDE]
    node = {"o": [[gpt2.piece(i), round(v * 100, 2)] for v, i in keep]}
    if depth + 1 < DEEP:
        node["n"] = [grow(path + [i], depth + 1) for _, i in keep]
    return node


tree = grow([], 0)

own, path = [], []
for _ in range(OWN):
    p = gpt2.run(ids + path)[-1].softmax(-1)
    i = int(p.argmax())
    own.append([gpt2.piece(i), round(float(p[i]) * 100, 2)])
    path.append(i)

data = {"model": "GPT-2 small", "sentence": SENTENCE, "vocab": gpt2.VOCAB, "temps": temps, "tree": tree, "own": own}
OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
print(OUT, runs, "runs;", "own path:", "".join(t for t, _ in own))
