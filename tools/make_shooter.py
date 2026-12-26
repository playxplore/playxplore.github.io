"""Makes data/boss-space.json for the final boss of "How a Transformer works" (js/transformer/space/). Everything in it comes from real models:
how GPT-2 small splits words, how likely it finds the next word, and the loss and the texts of our own small model while it was trained (data/training.json).

    python tools/make_shooter.py        needs PyTorch and GPT-2 small (tools/gpt2.py)
"""
import json
from pathlib import Path

import torch

import gpt2

ROOT = Path(__file__).resolve().parent.parent
WORDS = """skateboard rollercoaster moonlight snowman sunflower crocodile toothbrush raincoat birdhouse sleepwalking tokenizer embeddings moonwalk stargazing snowflake doghouse
catfish swordfish hedgehog toothpaste dragonfly raindrop pancake cupcake lollipop bubblegum marshmallow penguins giraffes unicorns caterpillar kangaroo
spaceship astronaut asteroid telescope homework underwater basketball dinosaur chocolate elephant volcano strawberry butterfly rainbow helicopter submarine pineapple playground newspaper
firefighter lighthouse earthquake robots popcorn""".split()
# the beginning of a text, and how it really goes on
TEXTS = [("Once upon a", " time"), ("Twinkle, twinkle, little", " star"), ("An apple a day keeps the doctor", " away"), ("The Eiffel Tower is in the city of", " Paris"), ("Roses are red, violets are", " blue"), ("The opposite of hot is", " cold"),
         ("Two plus two is", " four"), ("Romeo and", " Juliet"), ("The capital of Japan is", " Tokyo"), ("Better late than", " never"), ("Practice makes", " perfect"), ("Humpty Dumpty sat on a", " wall"), ("One, two, three,", " four"), ("To be, or not to", " be"),
         ("Good things come to those who", " wait"), ("Monday, Tuesday,", " Wednesday"), ("Neil Armstrong was the first man to walk on the", " moon"), ("The cow jumped over the", " moon"), ("The early bird catches the", " worm"), ("The dog is chasing its own", " tail"), ("Bees make", " honey")]

words = [{"w": w, "p": [gpt2.piece(i) for i in ids], "ids": ids} for w in WORDS for ids in [gpt2.encode(" " + w)]]
nexts = []
for text, right in TEXTS:
    ids = gpt2.encode(right)
    assert len(ids) == 1, right
    p = torch.softmax(torch.as_tensor(gpt2.next_scores(text)).float().flatten(), 0)
    top = torch.topk(p, 24)
    others = []
    for chance, i in zip(top.values.tolist(), top.indices.tolist()):
        w = gpt2.piece(i)
        # only whole words, and not the right one in capitals or in the plural
        if w.startswith(" ") and w[1:].isalpha() and len(w) > 2 and not w.strip().lower().startswith(right.strip().lower()[:5]) and len(others) < 3:
            others.append([w.strip(), round(chance * 100, 1)])
    nexts.append({"text": text, "right": [right.strip(), round(float(p[ids[0]]) * 100, 1)], "others": others})
run = json.loads((ROOT / "data/training.json").read_text("utf-8"))
good = run["runs"]["good"]
out = {"model": "GPT-2 small", "words": words, "next": nexts, "small": {k: run["model"][k] for k in ("layers", "heads", "params")}, "text": run["text"]["name"],
       "curve": [[a, round(b, 2)] for a, b, _ in good["curve"]], "samples": [[s["step"], s["text"][:60]] for s in good["samples"]]}
(ROOT / "data/boss-space.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), "utf-8", newline="\n")
print(len(words), "words,", len(nexts), "texts")
