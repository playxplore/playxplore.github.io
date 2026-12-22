"""Look inside GPT-2 small for stations 5 to 8, and save what we find in data/.

    pip install torch transformers
    python tools/make_inside.py
"""
import json
from itertools import permutations
from pathlib import Path
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

NAME = "openai-community/gpt2"
torch.set_num_threads(6); torch.set_grad_enabled(False)
tok, model = GPT2TokenizerFast.from_pretrained(NAME), GPT2LMHeadModel.from_pretrained(NAME, attn_implementation="eager").eval()
net, OUT = model.transformer, Path(__file__).parent.parent / "data"
SENTENCE = "The animal didn't cross the street because it was too"


def save(name, data):
    p = OUT / name
    p.write_text(json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":")), encoding="utf-8", newline="\n")
    print(name, f"{p.stat().st_size / 1000:.0f} KB")


def encode(text): return tok(text, return_tensors="pt")["input_ids"]
def best(logits, n=3): p = logits.softmax(-1); return [[tok.decode([i]).strip(), round(float(p[i]) * 100, 2)] for i in p.topk(n).indices.tolist()]


def by_word(text, att):
    """Attention between whole words: from a word's last piece, to all pieces of the other word."""
    ids = encode(text)[0].tolist(); word = []
    for i in ids: word.append((word[-1] + 1 if word else 0) if tok.decode([i]).startswith(" ") else (word[-1] if word else 0))
    n = word[-1] + 1; last = [max(i for i, w in enumerate(word) if w == k) for k in range(n)]
    assert n == len(text.split()), text
    return [[round(sum(float(att[last[a], i]) for i, w in enumerate(word) if w == b) * 100, 1) for b in range(n)] for a in range(n)]


# ---------- station 5: position ----------
def position():
    # a) one step of attention (the first layer), seen from the last word, with and without position numbers
    words, last, attn = ["dog", "bites", "a", "man"], "today", net.h[0]
    def look(order, on):
        ids = encode(" " + " ".join([words[i] for i in order] + [last])); x = net.wte(ids)
        if on: x = x + net.wpe(torch.arange(ids.shape[1]))
        return attn.attn(attn.ln_1(x))[0][0, -1]
    base = {on: look(range(4), on) for on in (True, False)}
    change = {"".join(map(str, o)): [round(float((look(o, on) - base[on]).norm() / base[on].norm()) * 100, 1) for on in (False, True)] for o in permutations(range(4))}
    assert max(v[0] for v in change.values()) == 0
    # b) how likely GPT-2 finds every order of the same five words
    rounds = []
    for text in ["my sister drinks cold milk", "we walked home after dinner", "nobody knew his real name", "birds sing before the sunrise"]:
        w = text.split(); orders = list(permutations(range(5)))
        rows = [[tok.bos_token_id] + tok.encode(" " + " ".join(w[i] for i in o) + ".") for o in orders]
        assert len({len(r) for r in rows}) == 1
        ids = torch.tensor(rows); lp = model(ids).logits[:, :-1].log_softmax(-1).gather(2, ids[:, 1:, None])[..., 0].sum(1)
        rank = lp.argsort(descending=True).tolist()
        rounds.append({"words": w, "best": ["".join(map(str, orders[i])) for i in rank], "times": [float(f"{float((lp[rank[0]] - lp[i]).exp()):.3g}") for i in rank]})
        print(text, "|", [(" ".join(w[int(c)] for c in rounds[-1]["best"][k]), rounds[-1]["times"][k]) for k in (0, 1, 2, 119)])
    # c) GPT-2's 1,024 position lists, squeezed from 768 numbers to 3
    W = net.wpe.weight; X = W - W.mean(0); U, D, V = torch.pca_lowrank(X, 3, niter=8); pts = X @ V; pts = pts / pts.abs().max()
    share = float((D[:3] ** 2).sum() / (X ** 2).sum()); print("3 numbers keep", round(share * 100), "% of the differences")
    ids = encode(SENTENCE); on = best(model(ids).logits[0, -1]); keep = W.data.clone(); W.data.zero_(); off = best(model(ids).logits[0, -1]); W.data.copy_(keep); print(on, off)
    save("position.json", {"words": words, "last": last, "change": change, "rounds": rounds, "helix": [[round(float(c), 3) for c in p] for p in pts[::4]], "share": round(share * 100), "on": on, "off": off})


def attentions(text): return torch.stack(model(encode(text), output_attentions=True).attentions)[:, 0]


# ---------- station 6: attention ----------
def attention():
    texts = [(SENTENCE, "it"), ("The robot stopped because it had an empty battery", "it"), ("My sister called the doctor because she felt ill", "she"), ("The boys lost the match and they walked home", "they")]
    looks = []
    for t, w in texts:
        m = by_word(t, attentions(t)[4, 3]); i = t.split().index(w); looks.append({"text": t, "from": i, "grid": m}); print(t, "|", w, m[i][:i + 1])
    # the same heads with the mask lifted: the scores are real, only the rule "don't look ahead" is gone
    grids, ids = [], encode(SENTENCE); hs = model(ids, output_hidden_states=True).hidden_states; n = ids.shape[1]; real = attentions(SENTENCE)
    def free(L, H):
        b = net.h[L]; q, k, _ = b.attn.c_attn(b.ln_1(hs[L])).split(768, 2); f = lambda x: x.view(n, 12, 64).transpose(0, 1)[H]
        return (f(q) @ f(k).T / 8).softmax(-1)
    for L, H in [(4, 3), (4, 11), (5, 10), (3, 5), (2, 2), (0, 7), (7, 10), (0, 5), (1, 6), (8, 8), (2, 9), (0, 6)]:
        f = by_word(SENTENCE, free(L, H)); ahead = sum(f[a][b] for a in range(10) for b in range(a + 1, 10)) / 10
        grids.append({"head": f"{L + 1}.{H + 1}", "real": by_word(SENTENCE, real[L, H]), "free": f, "ahead": round(ahead)})
    print("looks ahead:", [(g["head"], g["ahead"]) for g in grids]); save("attention.json", {"looks": looks, "grids": grids})


# ---------- station 7: heads ----------
def chance_of(ids, answer): return float(model(ids).logits[0, -1].softmax(-1)[answer]) * 100


def heads():
    text = "Mr and Mrs Potter lived here. Then Mr and Mrs Potter moved"; A = attentions(text)
    show = [{"head": f"{L + 1}.{H + 1}", "kind": k, "grid": by_word(text, A[L, H])} for L, H, k in [(4, 11, "previous"), (7, 10, "after"), (0, 5, "same"), (9, 11, "first")]]
    for s in show: print(s["head"], s["kind"], [max(range(len(r)), key=r.__getitem__) for r in s["grid"]], [max(r) for r in s["grid"]])
    ids, answer, off = encode(SENTENCE), tok.encode(" scared")[0], []
    for L in range(12):
        row = []
        for H in range(12):
            def cut(_, args, H=H): x = args[0].clone(); x[..., H * 64:(H + 1) * 64] = 0; return (x,)
            hook = net.h[L].attn.c_proj.register_forward_pre_hook(cut); lg = model(ids).logits[0, -1]; hook.remove()
            row.append([round(float(lg.softmax(-1)[answer]) * 100, 2), best(lg, 1)[0][0]])
        off.append(row)
    save("heads.json", {"text": text, "show": show, "base": round(chance_of(ids, answer), 2), "off": off})


# ---------- station 8: the block ----------
def block():
    ids, answer = encode(SENTENCE), tok.encode(" scared")[0]; hs = model(ids, output_hidden_states=True).hidden_states
    floors = [best(model.lm_head(h if i == 12 else net.ln_f(h))[0, -1]) for i, h in enumerate(hs)]
    def run(cut=None, floors_cut=()):
        x = net.wte(ids) + net.wpe(torch.arange(ids.shape[1]))
        mask = torch.triu(torch.full((ids.shape[1],) * 2, torch.finfo(x.dtype).min), 1)[None, None]
        for i, b in enumerate(net.h):
            c = cut if i in floors_cut else None; norm1, norm2 = (lambda v: v, lambda v: v) if c == "norm" else (b.ln_1, b.ln_2)
            a = 0 if c == "attention" else b.attn(norm1(x), attention_mask=mask)[0]; x = a if c == "shortcut" else x + a
            f = 0 if c == "feed" else b.mlp(norm2(x)); x = f if c == "shortcut" else x + f
        lg = model.lm_head(net.ln_f(x))[0, -1]
        return {"top": best(lg), "scared": round(float(lg.softmax(-1)[answer]) * 100, 2)}
    assert abs(run()["scared"] - chance_of(ids, answer)) < 0.01
    cuts = {c: [run(c, [i]) for i in range(12)] for c in ("attention", "feed", "shortcut", "norm")}
    for c in cuts: print(c, [(r["top"][0][0], r["scared"]) for r in cuts[c]])
    # without normalising, the output is random pieces of words: keep only the chance
    cuts["norm"] = [{"scared": r["scared"]} for r in cuts["norm"]]
    save("block.json", {"noattention": run("attention", range(12))["top"], "floors": floors, "base": run(), "cuts": cuts})


position(); attention(); heads(); block()
