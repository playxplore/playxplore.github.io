"""Ask GPT-2 small everything station 1 needs, and save the answers in data/problem.json.

    pip install torch transformers
    python tools/make_problem.py

The first run downloads GPT-2 small (548 MB) from huggingface.co/openai-community/gpt2.
"""
import json
from itertools import combinations
from pathlib import Path
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

NAME = "openai-community/gpt2"
tok, model = GPT2TokenizerFast.from_pretrained(NAME), GPT2LMHeadModel.from_pretrained(NAME).eval()
torch.set_num_threads(4)


def chances(text):
    """GPT-2's probability for every possible next piece."""
    with torch.no_grad():
        return model(**tok(text, return_tensors="pt")).logits[0, -1].softmax(-1)


def pct(p, i):
    return round(float(p[i]) * 100, 2)


def best(p, n):
    return [[tok.decode([i]).strip(), pct(p, i)] for i in p.topk(n).indices.tolist()]


def word(p, w):
    ids = tok.encode(" " + w)
    assert len(ids) == 1, f"'{w}' is more than one piece for GPT-2"
    return pct(p, ids[0])


# 1. The sentence that travels through the whole site: the 3,000 likeliest next pieces that are whole words
SENTENCE = "The animal didn't cross the street because it was too"
p = chances(SENTENCE)
words, rank = {}, 0
for i in p.argsort(descending=True).tolist():
    rank += 1
    t = tok.decode([i])
    w = t[1:].lower()
    if t[:1] == " " and w.isalpha() and w.isascii() and w not in words:
        words[w] = [round(float(p[i]) * 100, 4), rank]
    if len(words) == 3000:
        break

# The same sentence, when GPT-2 may only see its last four words
SHORT = " ".join(SENTENCE.split()[-4:])
compare = {"short": {"text": SHORT, "top": best(chances(SHORT), 3)}, "all": best(p, 5)}

# 2. Game "Guess GPT-2's favourite": four words each, the first is GPT-2's own number one
GUESS = [
    ("One, two, three, four,", ["five", "six", "ten", "and"], "Counting is everywhere in the text it learned from, so it’s very sure."),
    ("He opened his umbrella because it had started to", ["rain", "fall", "wind", "dry"], "“Umbrella” came earlier, but it still points to rain."),
    ("She poured herself a cup of", ["tea", "coffee", "water", "hot"], "Two good answers. A model can spread its bets instead of picking one."),
    ("The cat sat on the", ["floor", "bed", "couch", "mat"], "You may know the rhyme, but in GPT-2’s eyes “mat” is a rare word here."),
    ("Tom put the ice cream in the oven. An hour later, the ice cream was completely", ["melted", "gone", "frozen", "done"], "It links “ice cream” and “oven” with what usually comes next."),
    ("Fish live in water and birds live in", ["water", "air", "trees", "food"], "But that’s false! GPT-2 has just seen “live in water”, and repeats it. Likely isn’t the same as true."),
    ("The capital of France is", ["the", "now", "Paris", "a"], "Many sentences go on with “the” or “now”, like “is the largest city”. GPT-2 isn’t answering a question. It’s continuing a text."),
]
guess = []
for text, options, why in GUESS:
    p = chances(text)
    row = [[w, word(p, w)] for w in options]
    assert best(p, 1)[0][0] == options[0] and row[0][1] == max(v for _, v in row), text
    guess.append({"text": text, "options": row, "top": best(p, 5), "why": why})

# 3. Game "Whisper line": GPT-2 gets only the pieces the player kept, plus the last piece. Every choice is worked out here.
MEMORY = [
    (["My grandmother", "grew up", "in Italy", "and moved", "to London", "as a young girl.", "After all", "these years", "she still speaks fluent"], "Italian"),
    (["The pirate", "buried", "his gold", "on a small island.", "Many years later,", "a boy", "with a shovel", "dug up the"], "gold"),
    (["The violin", "was very old.", "Every evening", "after dinner,", "Mina took it", "out of its case", "and began to"], "play"),
]
memory = []
for parts, answer in MEMORY:
    n, kept = len(parts) - 1, {}
    for k in range(3):
        for c in combinations(range(n), k):
            p = chances(" ".join([parts[i] for i in c] + [parts[-1]]))
            kept["-".join(map(str, c))] = {"answer": word(p, answer), "top": best(p, 3)}
    p = chances(" ".join(parts))
    memory.append({"parts": parts, "answer": answer, "kept": kept, "all": {"answer": word(p, answer), "top": best(p, 3)}})

out = {"model": "GPT-2 small", "sentence": SENTENCE, "compare": compare, "words": words, "guess": guess, "memory": memory}
path = Path(__file__).parent.parent / "data" / "problem.json"
path.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
print(f"{path.name}: {path.stat().st_size / 1000:.0f} KB")

if __name__ == "__main__":
    for g in guess:
        print(g["options"])
    for m in memory:
        rows = sorted(m["kept"].items(), key=lambda x: -x[1]["answer"])
        wins = [k for k, v in rows if v["top"][0][0] == m["answer"]]
        print(m["answer"], "all:", m["all"], "| wins", len(wins), "of", len(rows))
        for k, v in rows[:6] + rows[-1:]:
            print("   ", [m["parts"][int(i)] for i in k.split("-") if i], v)
