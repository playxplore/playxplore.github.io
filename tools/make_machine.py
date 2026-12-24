"""Ask GPT-2 small what station 11 needs, and save the answers in data/machine.json.

    python tools/make_machine.py        (needs PyTorch and numpy; see tools/gpt2.py)

1. The journey: our sentence through every step of GPT-2, with the real numbers at each step.
2. Fact or made up: GPT-2's own continuations of a few sentences, always taking its favourite piece,
   with its chance for each piece. Whether each is true is our check, written in FACTS below; the continuations and chances are GPT-2's.
"""
import json
import re
from pathlib import Path
import torch
import gpt2

SENTENCE = "The animal didn't cross the street because it was too"
# prompt, is GPT-2's continuation true?, what's actually true, and for the made-up ones: the first and last piece
# where a cut is right (counted from 0), and the true words that take its place
FACTS = [
    ("The Eiffel Tower is in the city of", True, "It is in Paris. But GPT-2 gave “Paris” only 7%, with “London” close behind.", None, None),
    ("The first person to walk on Mars was", False, "Nobody has walked on Mars. John Glenn was an astronaut, but he never went to the Moon or Mars.", (0, 4), "nobody yet"),
    ("Albert Einstein was born in the year", False, "He was born in 1879. 1776 is the year of the American Declaration of Independence.", (0, 0), "1879"),
    ("The inventor of the telephone was", False, "Alexander Graham Bell is usually named. John D. Rockefeller was an oil businessman.", (3, 3), "Alexander Graham Bell"),
    ("Water boils at a temperature of", False, "At sea level, water boils at 100 degrees Celsius, not −40.", (1, 1), "100 degrees Celsius"),
    ("Edulater was founded in the year", False, "Edulater was the first name of this site, which started in 2026. GPT-2 was trained years before and has never heard of it.", (0, 0), "2026"),
    ("The opposite of hot is", True, "The opposite is cold. Even so, GPT-2 gave “cold” only 16.3%: it wasn’t sure, it just picked its favourite.", None, None),
    ("The Statue of Liberty is in the city of", True, "It stands in New York City. Here GPT-2 was surer: 22.1% for “New”, far ahead of “Rome”.", None, None),
]
STEPS = 14
OUT = Path(__file__).resolve().parent.parent / "data" / "machine.json"

W = gpt2.weights()
ids = gpt2.encode(SENTENCE)
n = len(ids)
out = gpt2.run(ids, keep=True)
last = n - 1


def guess(x, k=3):
    p = (gpt2._norm(x, W["ln_f.weight"], W["ln_f.bias"]) @ W["wte.weight"].T).softmax(-1)
    top = p.topk(k)
    return [[gpt2.piece(int(i)).strip(), round(float(v) * 100, 2)] for v, i in zip(top.values, top.indices)]


final = out["logits"][-1]
chances = final.softmax(-1)
top = final.topk(5)
it = [i for i in range(n) if gpt2.piece(ids[i]) == " it"][0]
animal = [i for i in range(n) if gpt2.piece(ids[i]) == " animal"][0]
journey = {
    "tokens": [{"text": gpt2.piece(i), "id": i} for i in ids],
    "embedding": [round(float(x), 3) for x in W["wte.weight"][ids[last]][:6]],
    "position": [round(float(x), 3) for x in W["wpe.weight"][last][:6]],
    "together": [round(float(x), 3) for x in (W["wte.weight"][ids[last]] + W["wpe.weight"][last])[:6]],
    "floors": [guess(out["states"][f][last], 1)[0] for f in range(1, 13)],
    "it_to_animal": round(float(out["attention"][4][3][it][animal]) * 100, 1),
    "top": [{"word": gpt2.piece(int(i)).strip(), "score": round(float(final[i]), 2), "chance": round(float(chances[i]) * 100, 2)} for i in top.indices],
    "params": sum(t.numel() for t in W.values()),
    "width": W["wte.weight"].shape[1],
}

facts = []
for prompt, true, note, cut, fix in FACTS:
    x = gpt2.encode(prompt)
    p = gpt2.run(x)[-1].softmax(-1)
    first = p.topk(3)
    said = []
    for _ in range(STEPS):
        q = gpt2.run(x)[-1].softmax(-1)
        i = int(q.argmax())
        if "\n" in gpt2.piece(i):
            break
        said.append((gpt2.piece(i), round(float(q[i]) * 100, 1)))
        x.append(i)
    # stop at the end of the first sentence, if there is one (but not after an initial, as in "John D.")
    text = "".join(piece for piece, _ in said)
    end = re.search(r"(?<!\b[A-Z])\.", text)
    while end and len("".join(piece for piece, _ in said)) > end.end():
        said.pop()
    if said[-1][0] == " in":      # an ending that hangs in the air
        said.pop()
    text = "".join(piece for piece, _ in said)
    facts.append({"prompt": prompt, "said": text, "first": [[gpt2.piece(int(i)).strip(), round(float(v) * 100, 1)] for v, i in zip(first.values, first.indices)], "true": true, "note": note, "pieces": said, "cut": cut, "fix": fix})

data = {"model": "GPT-2 small", "sentence": SENTENCE, "journey": journey, "facts": facts}
OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
print(OUT)
print(json.dumps(journey, ensure_ascii=False)[:700])
for f in facts:
    print(f["prompt"], "→", repr(f["said"]), f["first"])
