"""Train our own tiny model three times, and save what station 10 needs in data/training.json.

    python tools/make_training.py        (needs PyTorch; takes a few minutes)

The model is a real Transformer, just tiny: 2 layers, 4 heads, 64 numbers per token, reading
one letter at a time. It learns from Aesop's Fables (public domain, from Project Gutenberg:
https://www.gutenberg.org/ebooks/21), downloaded on first use.

It trains three times from the same start, with three learning rates. We save the real
loss curves and, at a few moments, a sample of what the model writes after "The Fox".
"""
import json
import math
import re
import urllib.request
from pathlib import Path

import torch
import torch.nn as nn

TEXT_URL = "https://www.gutenberg.org/cache/epub/21/pg21.txt"
CACHE = Path.home() / ".cache" / "edulater-gpt2" / "aesop.txt"
OUT = Path(__file__).resolve().parent.parent / "data" / "training.json"
RATES = {"slow": 0.0001, "good": 0.003, "fast": 0.05}
STEPS, BATCH, CTX, WIDTH, LAYERS, HEADS = 1500, 32, 64, 64, 2, 4
EVERY, SHOW_AT = 25, [0, 25, 100, 300, 700, 1500]
PROMPT, SAMPLE = "The Fox ", 90


def text():
    if not CACHE.exists():
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(TEXT_URL, CACHE)
    raw = CACHE.read_text("utf-8")
    body = raw.split("*** START OF")[1].split("***", 1)[1].split("*** END OF")[0]
    body = body.replace("\r", "").replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    body = re.sub(r"[ \t]+", " ", body)
    return re.sub(r"\n{3,}", "\n\n", body).strip()


class Tiny(nn.Module):
    """A Transformer like GPT-2, only much smaller: embeddings, position, attention blocks, scores."""

    def __init__(self, vocab):
        super().__init__()
        self.tok, self.pos = nn.Embedding(vocab, WIDTH), nn.Embedding(CTX, WIDTH)
        layer = nn.TransformerEncoderLayer(WIDTH, HEADS, 4 * WIDTH, dropout=0.0, activation="gelu", batch_first=True, norm_first=True)
        self.blocks = nn.TransformerEncoder(layer, LAYERS)
        self.norm, self.out = nn.LayerNorm(WIDTH), nn.Linear(WIDTH, vocab)

    def forward(self, x):
        n = x.shape[1]
        mask = torch.full((n, n), float("-inf")).triu(1)
        h = self.blocks(self.tok(x) + self.pos(torch.arange(n)), mask=mask, is_causal=True)
        return self.out(self.norm(h))


def main():
    corpus = text()
    chars = sorted(set(corpus))
    stoi = {c: i for i, c in enumerate(chars)}
    data = torch.tensor([stoi[c] for c in corpus])
    cut = int(len(data) * 0.9)
    train, test = data[:cut], data[cut:]

    def batch(src, g):
        at = torch.randint(len(src) - CTX - 1, (BATCH,), generator=g)
        return torch.stack([src[i:i + CTX] for i in at]), torch.stack([src[i + 1:i + CTX + 1] for i in at])

    @torch.no_grad()
    def write(model, seed):
        g = torch.Generator().manual_seed(seed)
        x = [stoi[c] for c in PROMPT]
        for _ in range(SAMPLE):
            p = (model(torch.tensor([x[-CTX:]]))[0, -1] / 0.8).softmax(-1)
            x.append(int(torch.multinomial(p, 1, generator=g)))
        return "".join(chars[i] for i in x)

    runs, params = {}, None
    for name, lr in RATES.items():
        torch.manual_seed(0)
        model = Tiny(len(chars))
        params = sum(p.numel() for p in model.parameters())
        opt = torch.optim.Adam(model.parameters(), lr=lr)
        g = torch.Generator().manual_seed(1)
        loss_fn = nn.CrossEntropyLoss()
        curve, samples, window = [], [], []
        for step in range(STEPS + 1):
            if step in SHOW_AT:
                samples.append({"step": step, "text": write(model, 7)})
            x, y = batch(train, g)
            loss = loss_fn(model(x).reshape(-1, len(chars)), y.reshape(-1))
            window.append(loss.item())
            if step % EVERY == 0:
                with torch.no_grad():
                    tx, ty = batch(test, torch.Generator().manual_seed(step))
                    held = loss_fn(model(tx).reshape(-1, len(chars)), ty.reshape(-1)).item()
                curve.append([step, round(sum(window) / len(window), 3), round(held, 3) if math.isfinite(held) else None])
                window = []
            if step < STEPS:
                opt.zero_grad()
                loss.backward()
                opt.step()
        runs[name] = {"lr": lr, "curve": curve, "samples": samples}
        print(name, lr, "final", curve[-1], "|", samples[-1]["text"][:60].replace("\n", " "))

    result = {
        "model": {"layers": LAYERS, "heads": HEADS, "width": WIDTH, "context": CTX, "params": params, "letters": len(chars)},
        "text": {"name": "Aesop's Fables", "letters": len(corpus), "source": "https://www.gutenberg.org/ebooks/21"},
        "steps": STEPS, "batch": BATCH, "start": round(math.log(len(chars)), 3),
        "runs": runs,
    }
    OUT.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(OUT, params, "parameters")


if __name__ == "__main__":
    main()
