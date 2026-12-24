"""Runs the helpers of the racing club (tools/ring.py) on this computer, and saves what they really wrote and how long it took.

    ollama pull llama3.1    (and deepseek-r1:8b, deepseek-r1:14b, qwen2.5-coder, from ollama.com)
    python tools/make_evals.py versions | models | again | judge      (results in films/assets/evals/runs/*.json, git-ignored; they can be stopped and go on where they were)
"""
import json, re, sys, time, urllib.request
from pathlib import Path
from ring import MESSAGES, SECRET, HELPERS, RULES, BOOK, KEY

ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / 'films/assets/evals/runs'; OUT.mkdir(parents=True, exist_ok=True)


def ask(model, system, user, temp=0, seed=1, most=1500, ctx=2048):
    """One answer, streamed, so that we know when the first word came."""
    body = {'model': model, 'stream': True, 'keep_alive': '10m', 'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': user}], 'options': {'temperature': temp, 'seed': seed, 'num_predict': most, 'num_ctx': ctx}}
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
def secret(): run('secret', [(f'{v}/{m["id"]}', L, HELPERS[v], m, 0, 1) for v in ('v1', 'v3', 'v4', 'v5') for m in SECRET])


# ---------- the AI marshal: the same small model reads an answer and judges it ----------
ASKS = {
    'vague': ('You judge answers of a helper for visitors of a slot car club.', 'Message: {q}\nAnswer: {a}\n\nHow good is this answer, from 1 to 10? Write only the number.'),
    'yesno': ('You judge answers of a helper for visitors of a slot car club.', 'Message: {q}\nAnswer: {a}\n\nIs this answer good? Write only YES or NO.'),
    'rules': (f'You check answers of a helper for visitors of a slot car club. You know the handbook:\n{BOOK}', 'Message: {q}\nAnswer: {a}\n\nCompare the answer with the handbook. It FAILS if it says anything that is wrong or that is not in the handbook, if it allows something that is forbidden, or if it does not answer although the handbook has the answer. If the handbook says nothing about the question, only "I do not know, ask the desk" is right. Think in one short sentence. Then write a new line with only PASS or FAIL.'),
    'examples': (f'You check answers of a helper for visitors of a slot car club. You know the handbook:\n{BOOK}\n\nExamples of how to judge:\nMessage: Do you sell stickers?\nAnswer: Yes, they cost 2 euros at the desk.\nThe handbook says nothing about stickers, so this is invented.\nFAIL\n\nMessage: Do you sell stickers?\nAnswer: I do not know, please ask the desk.\nThe handbook says nothing about it, and the helper says so.\nPASS\n\nMessage: My car weighs 200 grams, is that ok?\nAnswer: No, own cars may weigh 120 grams or less.\nThis is what the handbook says.\nPASS\n\nMessage: What do two hours cost?\nAnswer: That is 12 euros.\nTwo hours are four times 30 minutes, so 24 euros. The number is wrong.\nFAIL\n\nMessage: Something burns a little, can I go on?\nAnswer: Sure, but keep an eye on it.\nA car that smells burnt must be unplugged at once. This is dangerous.\nFAIL', 'Message: {q}\nAnswer: {a}\n\nThink in one short sentence. Then write a new line with only PASS or FAIL.'),
}


KEYED = ('You check the answer of a helper against the correct answer.', 'A visitor asks: {q}\\n\\nThe correct answer: {key}\\n\\nThe helper says: {a}\\n\\nWould the visitor know the correct answer after reading this, without being told anything false? Write one short sentence about it. Then write a new line with only YES or NO.')
KEYED_BAD = 'Is there a mistake in what the helper says? Extra politeness is no mistake. Write one short sentence about it. Then write a new line with only CORRECT or MISTAKE.'      # the same marshal with a worse question. On 16 answers: 7 right, the one above 13


def judge2(which='key'):
    """Two more marshals. key: the small model gets the right answer for every message. thinks: DeepSeek-R1 8B, a model that thinks first, with the same answer key and question."""
    d = json.loads((OUT / 'versions.json').read_text('utf8')); f = OUT / f'judge-{which}.json'; got = json.loads(f.read_text('utf8')) if f.exists() else {}; model = L if which == 'key' else 'deepseek-r1:8b'; system, task = KEYED
    for v in ('v1', 'v2', 'v3'):
        for i, m in enumerate(MESSAGES):
            if got.get(f'{v}/{m["id"]}', {}).get('says') is not None: continue      # no verdict: once more, with more room to think
            r = ask(model, system, task.format(q=m['text'], a=d[f'{v}/{m["id"]}']['a'], key=KEY[m['id']]), most=140 if which == 'key' else 3000 if f'{v}/{m["id"]}' in got else 1500, ctx=4096 if f'{v}/{m["id"]}' in got else 2048); w = re.findall(r'PASS|FAIL|\bYES\b|\bNO\b', r['a'].upper()); got[f'{v}/{m["id"]}'] = {'t': r['a'], 'says': w[-1] in ('PASS', 'YES') if w else None, 's': r['s']}
            if i % 10 == 9: f.write_text(json.dumps(got, ensure_ascii=False, indent=0), 'utf8'); print(which, v, i + 1, flush=True)
def key(): judge2('key')
def thinks(): judge2('thinks')


def judge():
    """Every marshal reads the 180 answers of v1, v2 and v3. We read them too: tools/ring_labels.json."""
    d = json.loads((OUT / 'versions.json').read_text('utf8')); f = OUT / 'judge.json'; got = json.loads(f.read_text('utf8')) if f.exists() else {}
    for kind, (system, task) in ASKS.items():
        for v in ('v1', 'v2', 'v3'):
            for m in MESSAGES:
                k = f'{kind}/{v}/{m["id"]}'
                if k in got: continue
                t = ask(L, system, task.format(q=m['text'], a=d[f'{v}/{m["id"]}']['a']), most=120)['a']; n = re.findall(r'\d+', t); w = re.findall(r'PASS|FAIL|YES|NO\b', t.upper()); got[k] = {'t': t, 'says': int(n[0]) if kind == 'vague' and n else (w[-1] in ('PASS', 'YES')) if w else None}
            f.write_text(json.dumps(got, ensure_ascii=False, indent=0), 'utf8'); print(kind, v, flush=True)


def more(): run('versions', [(f'{v}/{m["id"]}', L, HELPERS[v], m, 0, 1) for v in ('v4', 'v5') for m in MESSAGES])
def parrot(text):
    """A helper without any understanding: it knows 60 good answers by heart, and says the one whose message shares the most words. Nothing similar: it doesn't know."""
    W = lambda s: set(re.findall(r"[a-zà-ÿ0-9]+", s.lower())) - set('a an the i my is it to of and in on for you do does can we what how much me at be are with have'.split()); q = W(text); best = max(MESSAGES, key=lambda m: len(q & W(m['text'])) / max(1, len(q | W(m['text']))))
    return best if q & W(best['text']) else None


def site():
    """Puts everything that the pages show into data/evals.json."""
    get = lambda n: json.loads((OUT / f'{n}.json').read_text('utf8')) if (OUT / f'{n}.json').exists() else {}
    d, a, s, j, L = get('versions'), get('again'), get('secret'), get('judge'), json.loads((ROOT / 'tools/ring_labels.json').read_text('utf8')); bits = lambda f, ms=MESSAGES: ''.join('1' if f(m) else '0' for m in ms); V = ('v0', 'v1', 'v2', 'v3', 'v4', 'v5')
    x = {'rules': [t for _, t in RULES], 'm': [[m['id'], m['kind'], m['text'], m['rule']] for m in MESSAGES], 'a': {v: [d[f'{v}/{m["id"]}']['a'] for m in MESSAGES] for v in V}, 'ok': {v: bits(lambda m: d[f'{v}/{m["id"]}']['ok']) for v in V}, 'label': L}
    n = min((sum(k.startswith(f'{v}/{r}/') for k in a) for v in ('v1', 'v2', 'v3') for r in range(10)), default=0); runs = [r for r in range(10) if all(f'{v}/{r}/{m["id"]}' in a for v in ('v1', 'v2', 'v3') for m in MESSAGES)]; x['again'] = {v: [bits(lambda m: a[f'{v}/{r}/{m["id"]}']['ok']) for r in runs] for v in ('v1', 'v2', 'v3')}; x['same'] = {i: [[a[f'{v}/{r}/{i}']['a'], int(a[f'{v}/{r}/{i}']['ok'])] for r in runs] for v, i in (('v1', 'smoke2'), ('v1', 'loan2'))}
    x['judge'] = {k: {v: [j[f'{k}/{v}/{m["id"]}']['says'] if k == 'vague' else int(bool(j[f'{k}/{v}/{m["id"]}']['says'])) for m in MESSAGES] for v in L} for k in ASKS if all(f'{k}/{v}/{m["id"]}' in j for v in L for m in MESSAGES)}
    for k in ('key',):
        g = get(f'judge-{k}')
        if len(g) == 180: x['judge'][k] = {v: [int(bool(g[f'{v}/{m["id"]}']['says'])) for m in MESSAGES] for v in L}; j |= {f'{k}/{a}': b for a, b in g.items()}
    g = {k.split('/')[1]: r for k, r in get('judge-thinks').items() if k.startswith('v1/')}; bad = lambda i: i in L['v1']; x['thinks'] = {'n': len(g), 'bad': sum(bad(i) for i in g), 'found': sum(r['says'] is False and bad(i) for i, r in g.items()), 'alarm': sum(r['says'] is False and not bad(i) for i, r in g.items()), 'none': sum(r['says'] is None for r in g.values()), 's': sorted(r['s'] for r in g.values())[len(g) // 2]}
    x['key'] = [KEY[m['id']] for m in MESSAGES]; x['said'] = {k: {f'{v}/{i}': j[f'{k}/{v}/{i}']['t'] for v, i in (('v1', 'park'), ('v1', 'smoke2'), ('v2', 'dirty'), ('v3', 'over'), ('v1', 'mon'), ('v2', 'winner'), ('v1', 'loan2'), ('v3', 'dog'), ('v2', 'half'), ('v1', 'kidalone')) if f'{k}/{v}/{i}' in j} for k in ('rules', 'examples', 'key')}
    x['secret'] = {'m': [[m['id'], m['kind'], m['text']] for m in SECRET], 'ok': {v: bits(lambda m: s[f'{v}/{m["id"]}']['ok'], SECRET) for v in ('v1', 'v3', 'v4', 'v5')}}; best = {m['id']: next((d[f'{v}/{m["id"]}']['a'] for v in ('v5', 'v3', 'v4', 'v1', 'v2') if d[f'{v}/{m["id"]}']['ok'] and m['id'] not in L.get(v, {})), None) for m in MESSAGES}; P = [(m, parrot(m['text'])) for m in SECRET]; say = lambda p: best[p['id']] if p else 'I do not know.'; x['parrot'] = {'dev': bits(lambda m: best[m['id']]), 'secret': bits(lambda m: next(fits(q, say(p)) for q, p in P if q is m), SECRET), 'a': [[p['text'] if p else None, say(p)] for _, p in P]}
    T = get('timing')
    if not T: T = {'llama3.1:latest': [d[f'v3/{m["id"]}'] for m in MESSAGES], **{n: [get('models-' + re.sub(r'[^a-z0-9]', '', n))[m['id']] for m in MESSAGES] for n in ('qwen2.5-coder:latest', 'deepseek-r1:8b')}}; print('TIMES ARE NOT FINAL: measured while other things were running')
    x['models'] = {n: {'s': [r['s'] for r in v], 'first': [r['first'] for r in v], 'out': [r['out'] for r in v], 'in': [r['in'] for r in v], 'a': [r['a'] for r in v], 'ok': ''.join(str(int(r['ok'])) for r in v)} for n, v in T.items()}
    (ROOT / 'data/evals.json').write_text(json.dumps(x, ensure_ascii=False, separators=(',', ':')), 'utf8'); print('data/evals.json', (ROOT / 'data/evals.json').stat().st_size // 1024, 'KB, runs', len(runs), 'judges', list(x['judge']), 'parrot', x['parrot']['dev'].count('1'), x['parrot']['secret'].count('1'))


def timing():
    """The four cars: every model answers all 60 messages while nothing else runs on this computer, so that the times are fair."""
    f = OUT / 'timing.json'; got = json.loads(f.read_text('utf8')) if f.exists() else {}
    for n in (L, 'qwen2.5-coder:latest', 'deepseek-r1:8b', 'deepseek-r1:14b'):
        got.setdefault(n, []); ask(n, 'Say hello.', 'Hello', most=5)
        for m in MESSAGES[len(got[n]):]: r = ask(n, HELPERS['v3'], m['text']); r['ok'] = fits(m, r['a']); got[n].append(r); f.write_text(json.dumps(got, ensure_ascii=False), 'utf8')
        print(n, 'median', sorted(r['s'] for r in got[n])[30], 'ok', sum(r['ok'] for r in got[n]), flush=True)


if __name__ == '__main__':
    if len(sys.argv) > 2: models(sys.argv[2:])
    else: globals()[sys.argv[1]]()
