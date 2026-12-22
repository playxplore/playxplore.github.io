"""Break GPT-2 small one part at a time and measure the traces, for station 11 ("Find the broken part").
Also let plain GPT-2 answer a few questions, for "From GPT-2 to a chatbot".

    pip install torch transformers
    python tools/make_broken.py
"""
import json
from pathlib import Path
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

NAME = "openai-community/gpt2"
torch.set_num_threads(6); torch.set_grad_enabled(False)
tok, model = GPT2TokenizerFast.from_pretrained(NAME), GPT2LMHeadModel.from_pretrained(NAME, attn_implementation="eager").eval()
net, OUT = model.transformer, Path(__file__).parent.parent / "data" / "broken.json"
OURS = "The animal didn't cross the street because it was too"
SWAPPED = "The street didn't cross the animal because it was too"      # the same words, two of them swapped
OTHER = "The soup wasn't on the table because it was too"              # another beginning, just as long
# what we break, and on which floor (None: everywhere, or it isn't on a floor)
BREAKS = {"healthy": None, "tokenizer": None, "position": None, "attention": None, "shortcut": 7, "norm": 8, "softmax": None}
ASK = ["What is the capital of France?", "How do I boil an egg?", "Can you help me write a birthday card for my sister?"]


def encode(text, part):
    ids = [tok.encode(c)[0] for c in text] if part == "tokenizer" else tok.encode(text)      # a broken tokenizer: letter by letter
    return torch.tensor([ids])


def run(ids, part, floor=None):
    n = ids.shape[1]; x = net.wte(ids)
    if part != "position": x = x + net.wpe(torch.arange(n))
    mask = torch.triu(torch.full((n, n), torch.finfo(x.dtype).min), 1)[None, None]; states, first = [x[0, -1]], None
    for i, b in enumerate(net.h):
        c = part if floor is None or i == floor - 1 else None
        norm1, norm2 = (lambda v: v, lambda v: v) if c == "norm" else (b.ln_1, b.ln_2)
        a = torch.zeros_like(x) if c == "attention" else b.attn(norm1(x), attention_mask=mask)[0]
        if i == 0: first = a[0, -1]
        x = a if c == "shortcut" else x + a
        f = b.mlp(norm2(x)); x = f if c == "shortcut" else x + f; states.append(x[0, -1])
    return model.lm_head(net.ln_f(x))[0, -1], states, first


def guess(scores, part):
    """The best guess, and its chance in percent. With softmax broken, the bare score comes out instead."""
    out = scores if part == "softmax" else scores.softmax(-1) * 100; i = int(scores.argmax())
    return [tok.decode([i]), round(float(out[i]), 2)]


breaks = {}
for part, floor in BREAKS.items():
    ids = encode(OURS, part); assert ids.shape == encode(SWAPPED, part).shape
    s, states, first = run(ids, part, floor); s2, _, first2 = run(encode(SWAPPED, part), part, floor); s3 = run(encode(OTHER, part), part, floor)[0]
    out = s if part == "softmax" else s.softmax(-1) * 100; top = out.topk(3); assert torch.isfinite(s).all()
    breaks[part] = {
        "floor": floor, "guess": guess(s, part), "other": guess(s3, part),
        "tokens": [tok.decode([i]) for i in ids[0].tolist()],
        "swap": round(float((first2 - first).norm() / first.norm().clamp(min=1e-9)) * 100, 1),                  # how much floor 1 notices the swap, seen from the last word
        "size": [round(float(v.norm())) for v in states],                                                      # how big the last word's list is
        "kept": [round(float(torch.cosine_similarity(a, b, 0)) * 100) for a, b in zip(states, states[1:])],      # how much a list still points the same way after a floor
        "top": [[tok.decode([i]), round(float(v), 2)] for v, i in zip(top.values, top.indices.tolist())], "sum": round(float(out.sum()), 1)}
    b = breaks[part]; print(part, floor, "|", b["guess"], b["other"], len(b["tokens"]), "tokens | swap", b["swap"], "| sum", b["sum"], "\n   size", b["size"], "\n   kept", b["kept"])
base = model(encode(OURS, "")).logits[0, -1]; assert torch.allclose(base, run(encode(OURS, ""), "healthy")[0], atol=1e-2)      # our own run is GPT-2

ask = []
for q in ASK:
    ids = encode(q, ""); g = model.generate(ids, max_new_tokens=45, do_sample=False, pad_token_id=50256)[0][ids.shape[1]:]
    ask.append({"q": q, "says": tok.decode(g)}); print(repr(q), "->", repr(ask[-1]["says"]))
OUT.write_text(json.dumps({"ours": OURS, "swapped": SWAPPED, "other": OTHER, "breaks": breaks, "ask": ask}, ensure_ascii=False, allow_nan=False, separators=(",", ":")), encoding="utf-8", newline="\n")
print(OUT.name, f"{OUT.stat().st_size / 1000:.0f} KB")
