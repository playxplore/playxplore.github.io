"""Ask GPT-2 small what station 2 needs, and save the answers in data/basics.json.

    python tools/make_basics.py        (needs PyTorch and numpy; see tools/gpt2.py)

Station 2 shows GPT-2's raw scores (logits) for the next piece after our sentence,
and how softmax turns them into chances. Numbers are only rounded, never changed.
"""
import json
from pathlib import Path
import torch
import gpt2

SENTENCE = "The animal didn't cross the street because it was too"
TOP = 5
OUT = Path(__file__).resolve().parent.parent / "data" / "basics.json"

scores = gpt2.next_scores(SENTENCE)
chances = scores.softmax(-1)
best = scores.topk(TOP).indices.tolist()

data = {
    "model": "GPT-2 small",
    "sentence": SENTENCE,
    "pieces": scores.numel(),
    "top": [{"word": gpt2.piece(i).strip(), "score": round(float(scores[i]), 3), "chance": round(float(chances[i]) * 100, 2)} for i in best],
    "among_five": [round(float(p) * 100, 2) for p in torch.softmax(scores[best], -1)],  # softmax over just these five, as the game does
    "lowest": round(float(scores.min()), 3),
    "highest": round(float(scores.max()), 3),
}
OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
print(OUT, json.dumps(data, ensure_ascii=False, indent=1))
