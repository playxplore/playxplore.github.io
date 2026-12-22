"""Ask GPT-2 small what station 2 needs, and save the answers in data/basics.json.

    pip install torch transformers
    python tools/make_basics.py

Station 2 shows GPT-2's raw scores (logits) for the next piece after our sentence,
and how softmax turns them into chances. Numbers are only rounded, never changed.
"""
import json
from pathlib import Path
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

NAME = "openai-community/gpt2"
SENTENCE = "The animal didn't cross the street because it was too"
TOP = 5
OUT = Path(__file__).resolve().parent.parent / "data" / "basics.json"

tok, model = GPT2TokenizerFast.from_pretrained(NAME), GPT2LMHeadModel.from_pretrained(NAME).eval()

with torch.no_grad():
    scores = model(**tok(SENTENCE, return_tensors="pt")).logits[0, -1]
chances = scores.softmax(-1)
best = scores.topk(TOP).indices.tolist()

top = [{"word": tok.decode([i]).strip(), "score": round(float(scores[i]), 3), "chance": round(float(chances[i]) * 100, 2)} for i in best]
only = torch.softmax(scores[best], -1)  # softmax over just these five, as the game does

data = {
    "model": "GPT-2 small",
    "sentence": SENTENCE,
    "pieces": scores.numel(),
    "top": top,
    "among_five": [round(float(p) * 100, 2) for p in only],
    "lowest": round(float(scores.min()), 3),
    "highest": round(float(scores.max()), 3),
}
OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
print(OUT, json.dumps(data, ensure_ascii=False, indent=1))
