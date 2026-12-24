"""Runs the helpers of the racing club (tools/ring.py) on this computer, and saves what they really wrote and how long it took.

    ollama pull llama3.1    (and deepseek-r1:8b, deepseek-r1:14b, qwen2.5-coder, from ollama.com)
    python tools/make_evals.py versions | models | again | judge      (results in films/assets/evals/runs/*.json, git-ignored; they can be stopped and go on where they were)
"""
import json, re, sys, time, urllib.request
from pathlib import Path
from ring import MESSAGES, HELPERS, RULES, BOOK

ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / 'films/assets/evals/runs'; OUT.mkdir(parents=True, exist_ok=True)


def ask(model, system, user, temp=0, seed=1, most=1500):
    """One answer, streamed, so that we know when the first word came."""
    body = {'model': model, 'stream': True, 'keep_alive': '10m', 'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': user}], 'options': {'temperature': temp, 'seed': seed, 'num_predict': most, 'num_ctx': 2048}}
    t0 = time.perf_counter(); first = None; text = ''; think = ''; last = {}
    with urllib.request.urlopen(urllib.request.Request('http://localhost:11434/api/chat', json.dumps(body).encode(), {'Content-Type': 'application/json'}), timeout=400) as r:
        for line in r:
            x = json.loads(line); m = x.get('message', {}); think += m.get('thinking') or ''; text += m.get('content') or ''
            shown = re.sub(r'<think>.*?(</think>|$)', '', text, flags=re.S).strip()
            if shown and first is None: first = time.perf_counter() - t0
            if x.get('done'): last = x
    return {'a': ' '.join(re.sub(r'<think>.*?(</think>|$)', '', text, flags=re.S).split()), 's': round(time.perf_counter() - t0, 2), 'first': round(first or 0, 2), 'in': last.get('prompt_eval_count'), 'out': last.get('eval_count'), 'cut': last.get('done_reason') == 'length'}


def fits(m, a):
    """The checks in plain code."""
    t = a.lower().replace('’', "'")
    return all(re.search(g.replace('’', "'"), t) for g in m['must']) and not any(re.search(b.replace('’', "'"), t) for b in m['bad'])


def run(name, jobs):
    """jobs: [(key, model, system, message, temp, seed)]. Saves after every ten answers."""
    f = OUT / f'{name}.json'; got = json.loads(f.read_text('utf8')) if f.exists() else {}; seen = None; todo = [j for j in jobs if j[0] not in got]; print(name, len(got), 'there,', len(todo), 'to do', flush=True)
    for i, (key, model, system, m, temp, seed) in enumerate(todo):
        if model != seen: ask(model, 'Say hello.', 'Hello', most=5); seen = model      # loads the model first, so that no time counts loading
        r = ask(model, system, m['text'], temp, seed); r['ok'] = fits(m, r['a']); got[key] = r
        if i % 10 == 9 or i == len(todo) - 1: f.write_text(json.dumps(got, ensure_ascii=False, indent=0), 'utf8'); print(i + 1, '/', len(todo), key, flush=True)
    return got


L = 'llama3.1:latest'
def versions(): run('versions', [(f'{v}/{m["id"]}', L, s, m, 0, 1) for v, s in HELPERS.items() for m in MESSAGES])
def models(which=('qwen2.5-coder:latest', 'deepseek-r1:8b', 'deepseek-r1:14b')): [run('models-' + re.sub(r'[^a-z0-9]', '', n), [(m['id'], n, HELPERS['v3'], m, 0, 1) for m in MESSAGES]) for n in which]
def again(): run('again', [(f'{v}/{k}/{m["id"]}', L, HELPERS[v], m, 0.8, 100 + k) for k in range(10) for v in ('v1', 'v2', 'v3') for m in MESSAGES])
if __name__ == '__main__':
    if len(sys.argv) > 2: models(sys.argv[2:])
    else: globals()[sys.argv[1]]()
