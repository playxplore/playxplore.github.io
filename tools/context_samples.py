"""Records what the choice of examples does (Qwen 2.5 Coder, 7B), for level 7 of "Context engineering".

    python tools/context_samples.py try | run | save        (results: films/assets/context/samples.json, git-ignored)
The task: sort a guest's message into LOST, TICKETS, OPINION or URGENT. How the theatre wants the tricky cases sorted is only shown by the examples: a lost ticket goes to TICKETS, a lost medicine to URGENT, and a complaint with a refund to TICKETS.
Nine examples can be chosen, three at a time: 84 choices, twelve new messages each. Plain code checks the answers.
"""
import itertools, json, sys, urllib.request
from context_long import RAW

F = RAW.parent / 'samples3.json'
EX = [('I left my blue scarf in the gallery.', 'LOST'), ('Has anybody found a red glove?', 'LOST'), ('How much is a seat in the circle?', 'TICKETS'), ('What a wonderful evening!', 'OPINION'),
      ('I can’t find my ticket for tonight.', 'TICKETS'), ('I left my heart medicine in row C.', 'URGENT'), ('The hall was freezing. I want my money back.', 'TICKETS'), ('Loved it! When is Low Tide on again?', 'TICKETS'),
      ('I lost my hat, and by the way, the bar is great.', 'OPINION')]      # the last one is sorted wrongly on purpose
NEW = [('My umbrella is still in your cloakroom.', 'LOST'), ('My son forgot his school bag.', 'LOST'), ('Are there seats for Saturday?', 'TICKETS'), ('The music was far too loud.', 'OPINION'),
       ('Our tickets have disappeared, and the show is tomorrow.', 'TICKETS'), ('I’ve lost my order with the two tickets.', 'TICKETS'), ('My daughter’s asthma spray must be under seat 14!', 'URGENT'), ('I forgot my insulin in the foyer.', 'URGENT'),
       ('We couldn’t see anything. Please refund us.', 'TICKETS'), ('The show was a disappointment, and I’d like my 48 euros back.', 'TICKETS'), ('Great show! Can I book the same seats for March?', 'TICKETS'), ('Bravo! Do you still have tickets for Sunday?', 'TICKETS')]
SYS = 'Sort the message of a guest. Answer with one word: LOST, TICKETS, OPINION or URGENT.'
def ask(c, m, model='qwen2.5-coder'):
    """The examples stand between the instruction and the new message."""
    p = SYS + '\n\n' + ''.join(f'Message: {EX[i][0]}\nAnswer: {EX[i][1]}\n\n' for i in c) + f'Message: {m}\nAnswer:'
    b = {'model': model, 'stream': False, 'keep_alive': '10m', 'messages': [{'role': 'user', 'content': p}], 'options': {'temperature': 0, 'seed': 1, 'num_ctx': 2048, 'num_predict': 8}}
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:11434/api/chat', json.dumps(b).encode(), {'Content-Type': 'application/json'}), timeout=300) as r: x = json.load(r)
    return ' '.join(x['message']['content'].split()), x['prompt_eval_count']
def check(a, want): return a.strip().strip('.').lower() == want.lower()


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); got = json.loads(F.read_text('utf8')) if F.exists() else {}
    if sys.argv[1] == 'save':
        from make_context import ROOT
        def row(k, pre=''): a = [got[f'{pre}{k}|{i}'] for i in range(12)]; return [a[0][1], ''.join('1' if check(x[0], w) else '0' for x, (_, w) in zip(a, NEW)), [x[0] for x in a]]
        keys = [','.join(map(str, c)) for n in range(4) for c in itertools.combinations(range(9), n)]; a = {k: row(k) for k in keys}; n = {k: v[1].count('1') for k, v in a.items()}; best = max(n.values()); start = [0, 1, 8]
        fix = max(v for k, v in n.items() if k.count(',') == 2 and len(set(start) - set(map(int, k.split(',')))) == 1); small = {m: max(v for k, v in n.items() if k and k.count(',') == m - 1) for m in (1, 2, 3)}; fewest = min(m for m, v in small.items() if v >= best - 1 or m == 3)
        out = {'model': 'Qwen 2.5 Coder 7B', 'made': '2026-12-26', 'ex': EX, 'new': NEW, 'a': a, 'best': best, 'start': start, 'fix': fix, 'fewest': fewest, 'few': small[fewest], 'llama': {k: row(k, 'llama|')[1].count('1') for k in ('', '0,1,2', '4,5,7', '5,6,7')}}
        f = ROOT / 'data/context-samples.json'; f.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), 'utf8'); print('saved', f.stat().st_size, 'best', best, [k for k in n if n[k] == best], 'fix', fix, 'small', small, 'llama', out['llama'], 'start', n['0,1,8'])
    elif sys.argv[1] == 'try':
        for c in ((), (0, 1, 2), (0, 2, 3), (4, 5, 6), (4, 5, 7), (1, 3, 8), (0, 1, 8)): r = [ask(c, m)[0] for m, _ in NEW]; print(c, sum(check(a, w) for a, (_, w) in zip(r, NEW)), r, flush=True)
    else:
        for c in [c for n in (0, 3, 2, 1) for c in itertools.combinations(range(9), n)]:
            for i, (m, _) in enumerate(NEW):
                k = f"{','.join(map(str, c))}|{i}"
                if k not in got: got[k] = ask(c, m)
            F.write_text(json.dumps(got, ensure_ascii=False), 'utf8')
        # the same with another model, for a few choices: examples don't help every model
        for c in ((), (0, 1, 2), (4, 5, 7), (5, 6, 7)):
            for i, (m, _) in enumerate(NEW):
                k = f"llama|{','.join(map(str, c))}|{i}"
                if k not in got: got[k] = ask(c, m, 'llama3.1')
        F.write_text(json.dumps(got, ensure_ascii=False), 'utf8'); print('done', len(got))
