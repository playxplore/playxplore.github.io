"""Ask GPT-2 small what station 4 needs, and save the answers in data/embeddings.json.

    python tools/make_embeddings.py        (needs PyTorch and numpy; see tools/gpt2.py)

Uses GPT-2's embedding table (wte): the list of 768 numbers each token starts as.
"Close" means cosine similarity: the dot product of the two lists after scaling each to length 1.
The 3D map squeezes 768 numbers into 3 with PCA. That is a simplification, and the page says so.
"""
import json
from pathlib import Path
import torch
import gpt2

GROUPS = {
    "animals": "cat dog horse cow rabbit mouse lion tiger",
    "colours": "red blue green yellow purple pink orange black",
    "numbers": "one two three four five six seven eight",
    "feelings": "scared happy sad angry afraid worried glad tired",
    "food": "bread cheese rice apple soup pizza milk cake",
    "places": "street road city town village bridge house park",
    "family": "mother father sister brother son daughter wife husband",
    "body": "hand foot head eye arm leg nose mouth",
}
ODD = [  # [three that belong together..., the odd one we expect]; GPT-2 must agree, with a clear margin
    ["cat", "dog", "horse", "bread"],
    ["five", "six", "seven", "one"],
    ["Paris", "London", "Berlin", "Japan"],
    ["Monday", "Tuesday", "Friday", "April"],
    ["piano", "guitar", "violin", "river"],
    ["rain", "snow", "wind", "chair"],
]
OURS = ["scared", "animal", "street"]
OUT = Path(__file__).resolve().parent.parent / "data" / "embeddings.json"

W = gpt2.weights()["wte.weight"]
N = torch.nn.functional.normalize(W, dim=1)


def tid(word):
    ids = gpt2.encode(" " + word)
    assert len(ids) == 1, f"{word} is {len(ids)} tokens"
    return ids[0]


# the map: PCA of the 64 words' (length-1) lists, centred
words = [(w, g) for g, ws in GROUPS.items() for w in ws.split()]
X = N[[tid(w) for w, _ in words]]
Xc = X - X.mean(0)
_, S, V = torch.linalg.svd(Xc, full_matrices=False)
P = Xc @ V[:3].T
P = P / P.abs().max()
kept = float((S[:3] ** 2).sum() / (S ** 2).sum())
cos = X @ X.T
near = [[int(j) for j in cos[i].argsort(descending=True)[1:5]] for i in range(len(words))]

# the odd one out: lowest average closeness to the other three
odd = []
for q in ODD:
    c = N[[tid(w) for w in q]] @ N[[tid(w) for w in q]].T
    avg = ((c.sum(1) - 1) / 3).tolist()
    order = sorted(range(4), key=lambda i: avg[i])
    assert order[0] == 3 and avg[order[1]] - avg[order[0]] > 0.07, (q, avg)
    odd.append({"words": q, "odd": q[3], "together": [round(a, 3) for a in avg]})

# our sentence's words: their closest whole words in all of GPT-2's list
ok = [i for i in range(gpt2.VOCAB) if (lambda s: s.startswith(" ") and s[1:].isalpha() and s[1:].islower() and len(s) > 3)(gpt2.piece(i))]
pool = torch.tensor(ok)
ours = []
for w in OURS:
    s = N[pool] @ N[tid(w)]
    top = s.topk(9)
    ours.append({"word": w, "id": tid(w), "near": [[gpt2.piece(int(pool[i])).strip(), round(float(v), 3)] for v, i in zip(top.values, top.indices) if int(pool[i]) != tid(w)][:8]})

data = {
    "model": "GPT-2 small",
    "width": W.shape[1],
    "first": {"word": "scared", "numbers": [round(float(x), 3) for x in W[tid("scared")][:8]]},
    "map": {"kept": round(kept, 3), "groups": list(GROUPS), "words": [{"w": w, "g": list(GROUPS).index(g), "p": [round(float(x), 3) for x in P[i]], "near": near[i]} for i, (w, g) in enumerate(words)]},
    "odd": odd,
    "ours": ours,
}
OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
print(OUT, f"map keeps {kept:.0%};", json.dumps(data["ours"], ensure_ascii=False)[:400])
