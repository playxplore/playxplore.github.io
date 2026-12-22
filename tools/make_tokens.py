"""Ask GPT-2 small's tokenizer what station 3 needs, and save the answers in data/tokens.json.

    python tools/make_tokens.py        (needs PyTorch and numpy; see tools/gpt2.py)

Every word is cut as GPT-2 cuts it in the middle of a sentence, with a space in front.
The page itself also cuts any text you type, with vendor/gpt2/merges.txt; this file is
for the games and the sentence, so they don't wait for that.
"""
import json
from pathlib import Path
import gpt2

SENTENCE = "The animal didn't cross the street because it was too"
CHOP = ["didn't", "street", "Transformer", "tokenization", "photosynthesis", "hippopotamus", "xylophone"]
GROUPS = [
    ["elephant", "dinosaur", "Tyrannosaurus", "hippopotamus"],
    ["chocolate", "strawberry", "marshmallow", "raspberry"],
    ["Mumbai", "Nagpur", "Kathmandu", "Mississippi"],
    ["beautiful", "encyclopedia", "onomatopoeia", "quizzically"],
    ["ChatGPT", "Transformer", "tokenization", "Wednesday"],
]
OUT = Path(__file__).resolve().parent.parent / "data" / "tokens.json"


def cut(word):
    ids = gpt2.encode(" " + word)
    return {"word": word, "pieces": [gpt2.piece(i).strip() for i in ids], "ids": ids}


groups = [[cut(w) for w in g] for g in GROUPS]
for g in groups:  # each group must have one clear winner, or the game would be unfair
    counts = sorted((len(w["ids"]) for w in g), reverse=True)
    assert counts[0] > counts[1], g

data = {
    "model": "GPT-2 small",
    "vocab": gpt2.VOCAB,
    "sentence": [{"text": gpt2.piece(i), "id": i} for i in gpt2.encode(SENTENCE)],
    "chop": [cut(w) for w in CHOP],
    "groups": groups,
}
OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
print(OUT, json.dumps(data, ensure_ascii=False)[:600])
