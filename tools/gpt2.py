"""GPT-2 small in one short file: its tokenizer and its model, needing only PyTorch and numpy.

The make_*.py scripts use this, so anyone can make the site's data without installing
transformers. It's also the plainest way to see what's inside GPT-2: everything the site
explains is in run() below.

The first use downloads GPT-2 small (about 550 MB) from huggingface.co/openai-community/gpt2
into ~/.cache/edulater-gpt2 (or the folder in the GPT2_DIR environment variable).
"""
import json
import os
import re
import struct
import urllib.request
from functools import lru_cache
from pathlib import Path

import numpy as np
import torch

URL = "https://huggingface.co/openai-community/gpt2/resolve/main/"
DIR = Path(os.environ.get("GPT2_DIR", Path.home() / ".cache" / "edulater-gpt2"))
FILES = ["vocab.json", "merges.txt", "model.safetensors"]
LAYERS, HEADS, WIDTH = 12, 12, 768


def _file(name):
    path = DIR / name
    if not path.exists():
        DIR.mkdir(parents=True, exist_ok=True)
        print(f"downloading {name} ...")
        urllib.request.urlretrieve(URL + name, path.with_suffix(".part"))
        path.with_suffix(".part").rename(path)
    return path


# ---------- the tokenizer: byte-pair encoding, as in OpenAI's original encoder.py ----------

def _byte_chars():
    """GPT-2 shows every byte as a printable character. A space becomes 'Ġ'."""
    keep = list(range(ord("!"), ord("~") + 1)) + list(range(ord("¡"), ord("¬") + 1)) + list(range(ord("®"), ord("ÿ") + 1))
    chars, n = keep[:], 0
    for b in range(256):
        if b not in keep:
            keep.append(b)
            chars.append(256 + n)
            n += 1
    return dict(zip(keep, map(chr, chars)))


BYTE = _byte_chars()
UNBYTE = {c: b for b, c in BYTE.items()}
# GPT-2 first splits text into words, numbers and signs. (Its original pattern uses \p{L} from the
# `regex` package; this is the same for ordinary English text, with only the standard library.)
SPLIT = re.compile(r"""'s|'t|'re|'ve|'m|'ll|'d| ?[^\W\d_]+| ?\d+| ?(?:[^\s\w]|_)+|\s+(?!\S)|\s+""")


@lru_cache(None)
def _vocab():
    vocab = json.loads(_file("vocab.json").read_text("utf-8"))
    merges = [tuple(line.split()) for line in _file("merges.txt").read_text("utf-8").split("\n")[1:] if line]
    return vocab, {v: k for k, v in vocab.items()}, {m: i for i, m in enumerate(merges)}


@lru_cache(None)
def _bpe(word):
    """Glue the most common pair of neighbours together, again and again, until no known pair is left."""
    _, _, rank = _vocab()
    parts = list(word)
    while len(parts) > 1:
        pairs = [(rank.get((a, b), 1e9), i) for i, (a, b) in enumerate(zip(parts, parts[1:]))]
        best, i = min(pairs)
        if best == 1e9:
            break
        a, b = parts[i], parts[i + 1]
        out, j = [], 0
        while j < len(parts):
            if j < len(parts) - 1 and parts[j] == a and parts[j + 1] == b:
                out.append(a + b)
                j += 2
            else:
                out.append(parts[j])
                j += 1
        parts = out
    return tuple(parts)


def encode(text):
    vocab = _vocab()[0]
    return [vocab[p] for w in SPLIT.findall(text) for p in _bpe("".join(BYTE[b] for b in w.encode("utf-8")))]


def piece(i):
    """One token as text, a leading space included."""
    return bytes(UNBYTE[c] for c in _vocab()[1][i]).decode("utf-8", errors="replace")


def decode(ids):
    return bytes(UNBYTE[c] for i in ids for c in _vocab()[1][i]).decode("utf-8", errors="replace")


VOCAB = 50257


# ---------- the model ----------

@lru_cache(None)
def weights():
    """Read model.safetensors: an 8-byte length, a JSON table of contents, then the raw numbers."""
    raw = np.memmap(_file("model.safetensors"), dtype=np.uint8, mode="r")
    n = struct.unpack("<Q", bytes(raw[:8]))[0]
    table = json.loads(bytes(raw[8:8 + n]))
    out = {}
    for name, t in table.items():
        if name == "__metadata__" or name.endswith(".attn.bias") or name.endswith(".attn.masked_bias"):
            continue
        assert t["dtype"] == "F32", t["dtype"]
        a, b = t["data_offsets"]
        out[name.removeprefix("transformer.")] = torch.from_numpy(np.frombuffer(raw[8 + n + a:8 + n + b], dtype=np.float32).reshape(t["shape"]).copy())
    return out


def _norm(x, w, b):
    return torch.nn.functional.layer_norm(x, (WIDTH,), w, b, eps=1e-5)


def _gelu(x):
    return 0.5 * x * (1 + torch.tanh((2 / torch.pi) ** 0.5 * (x + 0.044715 * x ** 3)))


@torch.no_grad()
def run(ids, keep=False):
    """Run GPT-2 on a list of token ids.

    Returns the scores (logits) for the next token after every position, and with keep=True also
    every layer's attention [heads, n, n] and the list of numbers each token carries between layers.
    """
    W = weights()
    n = len(ids)
    x = W["wte.weight"][ids] + W["wpe.weight"][:n]              # embedding + position
    mask = torch.full((n, n), float("-inf")).triu(1)            # no looking at later tokens
    attention, states = [], [x.clone()]
    for L in range(LAYERS):
        p = f"h.{L}."
        h = _norm(x, W[p + "ln_1.weight"], W[p + "ln_1.bias"])
        q, k, v = (h @ W[p + "attn.c_attn.weight"] + W[p + "attn.c_attn.bias"]).split(WIDTH, dim=-1)
        q, k, v = (t.view(n, HEADS, WIDTH // HEADS).transpose(0, 1) for t in (q, k, v))
        a = ((q @ k.transpose(-1, -2)) / (WIDTH // HEADS) ** 0.5 + mask).softmax(-1)   # dot products, then softmax
        x = x + ((a @ v).transpose(0, 1).reshape(n, WIDTH) @ W[p + "attn.c_proj.weight"] + W[p + "attn.c_proj.bias"])
        h = _norm(x, W[p + "ln_2.weight"], W[p + "ln_2.bias"])
        x = x + (_gelu(h @ W[p + "mlp.c_fc.weight"] + W[p + "mlp.c_fc.bias"]) @ W[p + "mlp.c_proj.weight"] + W[p + "mlp.c_proj.bias"])
        attention.append(a)
        states.append(x.clone())
    logits = _norm(x, W["ln_f.weight"], W["ln_f.bias"]) @ W["wte.weight"].T
    return {"logits": logits, "attention": attention, "states": states} if keep else logits


def next_scores(text):
    """GPT-2's score for every possible next token after the text."""
    return run(encode(text))[-1]
