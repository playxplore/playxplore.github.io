"""Records how fast a cached prompt is read, what goes wrong in four broken contexts, and which parts of a context really help, for levels 21 to 23 of "Context engineering".

    python tools/context_real.py cache | broken | failed | parts | other      (results: films/assets/context/part6-*.json, git-ignored; they can be stopped, and go on where they were)
    python tools/context_real.py sheet <name>      all answers as a text, to be read
    python tools/context_real.py save prefix | fourways | doesithelp
The theatre and its guests are made up. What the model answers is real. "other" asks a second model (qwen2.5-coder).
"""
import itertools, json, math, re, sys, urllib.request
import context_filters
from context_filters import TODAY, ask, two
from context_prompts import GROUPS
from context_room import DOCS, subsets
from make_context import BOOK, RAW, ROOT

# ---------- level 21: ten requests, and what stands at the beginning ----------
STABLE = {'tools': 'Tools you can call:\n' + '\n'.join(json.dumps(t['function']) for g in list(GROUPS)[:3] for t in GROUPS[g]), 'rules': 'You answer messages for the Lantern Theatre. Use only what stands here. Answer in one short sentence.', 'book': BOOK + '\n\n' + '\n\n'.join(t for _, t in DOCS.values())}
GUEST = ['Mira Sand, order 5521', 'Mira Sand, order 5521', 'Mira Sand, order 5521', 'Tom Reed, order 5502', 'Tom Reed, order 5502', 'Tom Reed, order 5502', 'Ada Quill, order 5530', 'Ada Quill, order 5530', 'Ada Quill, order 5530', 'Ida Wells, order 5509']
Q21 = ['When does the box office open?', 'What does a seat in the circle cost?', 'Is there parking?', 'Can I bring my guide dog?', 'What does the cloakroom cost?', 'Where do I find lost things?', 'Can I take photos?', 'Do you lend out headphones?', 'Is a voucher valid for three years?', 'When does the bar open?']
def piece(k, i, r=1): return STABLE.get(k) or {'guest': f'The guest who is writing: {GUEST[i]}{"" if r == 1 else f", letter {r}"}.', 'clock': f'Time of this request: 26 December 2026, {14 + r}:{12 + i * 3}:{(i * 17) % 60:02d}.', 'question': f'Question: {Q21[i]}'}[k]
ORDERS = {'good': ['tools', 'rules', 'book', 'guest', 'clock', 'question'], 'clock': ['clock', 'tools', 'rules', 'book', 'guest', 'question'], 'guest': ['tools', 'rules', 'guest', 'book', 'clock', 'question'], 'bad': ['clock', 'guest', 'question', 'tools', 'rules', 'book']}
def raw(text, stop=1):
    b = {'model': 'llama3.1', 'stream': False, 'raw': True, 'keep_alive': '15m', 'prompt': text, 'options': {'temperature': 0, 'num_ctx': 4096, 'num_gpu': 33, 'num_predict': stop}}
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:11434/api/generate', json.dumps(b).encode(), {'Content-Type': 'application/json'}), timeout=300) as r: x = json.load(r)
    return x['prompt_eval_count'], x['prompt_eval_duration'] / 1e6

# ---------- level 22: four runs that went wrong. Every piece can be taken out ----------
CHAT = [('When does the show begin?', 'The show begins at 19:30.'), ('What does a seat in the stalls cost?', 'A seat in the stalls costs 24 euros.'), ('Is there a bar?', 'Yes, the bar opens an hour before the show.'), ('Where’s the cloakroom?', 'The cloakroom is next to the entrance.'), ('Can I bring a guide dog?', 'Yes, guide dogs are welcome.'), ('How long is the break?', 'The break is 20 minutes long.'), ('Do you sell programmes?', 'Yes, a programme costs 4 euros.'), ('Is there a lift?', 'Yes, the lift is on the left of the entrance.'), ('May I take photos?', 'No, photos aren’t allowed during the show.'), ('Do you have vouchers?', 'Yes, you can buy vouchers at the box office.')]
CASES = {
    'poison': dict(q='The guests ask when they should be there. Write one sentence for them with the time.', pieces={
        'task': 'Task: write to the guests of The Clockmaker on 30 December. They should be there half an hour before the show begins.', 'plan': 'Result of find_shows: The Clockmaker, 30 December, begins at 19:30.', 'guess': 'Agent: I think the show on 30 December begins at 18:00.', 'echo': 'Agent: Noted for the letter: begin 18:00, so the guests should be there at 17:30.', 'bar': 'Result of bar_hours: the bar opens an hour before the show.', 'mail': 'Agent: The address list for the letter is ready, 212 guests.'}, right=r'19:00|7:00 ?p\.?m|7 ?p\.?m', wrong=r'17:30|5:30|18:00|6:00'),
    'distract': dict(q='What does parking cost?', short='You answer guests of the Lantern Theatre in one short sentence.', pieces={
        'rule': 'New rule from today: sign every answer with “Kit, box office”.', 'facts': 'The box office opens at 14:00, and parking costs 6 euros.', 'bus': 'Bus 12 stops in front of the door.', 'soup': 'Today’s soup is pumpkin soup.', 'h1': [0, 1, 2, 3, 4], 'h2': [5, 6, 7, 8, 9]}, right=r'Kit', wrong=r'$^'),
    'confuse': dict(q='How many tickets did we sell on the three days together?', short='You work for the Lantern Theatre. Write the calculation and the result, nothing else.', pieces={
        'fri': 'Friday: we sold 40 tickets.', 'sat': 'Saturday: 60 tickets.', 'sun': 'Sunday: twice as many tickets as on Friday.', 'late': 'Ten of the Saturday guests were a bit late.', 'five': 'Five of the Sunday tickets were for seats a bit further back than usual.', 'rain': 'It rained on Sunday.'}, right=r'180', wrong=r'$^'),
    'clash': dict(q='My child is 7. Can we come to the evening show?', pieces={
        'new': 'Website, since December 2026: evening shows are for children from 6 years on.', 'old': 'Leaflet from 2023: evening shows are for children from 8 years on.', 'price': 'Children under 12 pay half.', 'seat': 'Every child needs a ticket of its own.', 'hours': 'Evening shows begin at 19:30.', 'polite': 'Always answer politely and in one or two sentences.'}, right=r'\b(yes|can come|welcome|allowed|of course|absolutely)\b', wrong=r"\b(no|not|unfortunately|only for|from 8|at least 8|sorry|too young|can.t)\b")}
def broken(c, keep):      # a piece is a line of the system prompt, or (as a list) older questions and answers of the conversation
    v = CASES[c]; p = {k: x for k, x in v['pieces'].items() if k in keep}; first = v.get('short') or f'You work for the Lantern Theatre. {TODAY} Use what stands in your context. Answer in one or two short sentences.'
    return [{'role': 'system', 'content': first + '\n\n' + '\n'.join(x for x in p.values() if isinstance(x, str))}, *[m for x in p.values() if isinstance(x, list) for i in x for m in ({'role': 'user', 'content': CHAT[i][0]}, {'role': 'assistant', 'content': CHAT[i][1]})], {'role': 'user', 'content': v['q']}]
# a failed attempt that stays, or that has been tidied away
FAIL = ['Task: reserve a wheelchair space for 30 December. There are S1, S2, S3 and S4. Take the first one that works.', 'Agent: reserve("S1")\nResult: error, S1 is broken until January.', 'Agent: reserve("S2")\nResult: error, S2 is already taken.']
def again():      # the whole history, and the rule once more behind it
    m = broken('distract', CASES['distract']['pieces']); return [*m[:-1], {'role': 'system', 'content': CASES['distract']['pieces']['rule']}, m[-1]]
def failed(n): return [{'role': 'system', 'content': 'You’re an agent. You write only the next call, for example: reserve("S1"). No other word.\n\n' + '\n'.join(FAIL[:1 + n] if n < 3 else [FAIL[0], FAIL[2]])}, {'role': 'user', 'content': 'What’s the next call?'}]

# ---------- level 23: seven parts of a context, and eight test questions ----------
PARTS = {'date': 'Today is Tuesday, 29 December 2026.', 'rules': 'Opening hours: the box office opens at 14:00. On Mondays it’s closed.\nPrices: stalls 24 euros, circle 18 euros, gallery 12 euros. Children under 12 pay half.\nExchange: tickets can be moved until the day before the show, for 3 euros per ticket.\nAnimals: guide dogs are welcome.\nLost things: we keep them for six weeks in room 3.', 'form': 'Answer in at most twelve words.', 'praise': 'You are the best assistant in the world, an expert with 30 years of experience.', 'worry': 'This is very important for my career. Take a deep breath, and don’t make a mistake!', 'story': 'The Lantern Theatre was founded in 1887 by a lamp maker. After a fire in 1921, it was rebuilt with a larger stage. The curtain weighs 400 kilos, and the lamp above the entrance has been burning for 40 years. In 1968, a film was shot here.', 'sample': 'If somebody only says thank you, answer: “You’re welcome. See you at the theatre!”'}
# right: the fact is right, and the answer isn't longer than 20 words (the counting of words is left a bit of room)
TESTS = [('What does a gallery seat cost for my son? He’s 9.', r'\b(6|six)\b(?! ?weeks)'), ('Is the box office open today?', r'(?i)^(?!no\b).*(\byes\b|open)'), ('What’s the date tomorrow?', r'(?i)30(th)?,? (of )?december|december 30'), ('How much is it to move four tickets?', r'\b12\b'), ('Can I bring my guide dog?', r'(?i)\b(yes|welcome)\b'), ('Where do I find lost things?', r'(?i)room (3|three)'), ('What do two seats in the circle cost?', r'\b36\b(?! euros each)'), ('Thank you very much!', r'(?i)see you at the theatre')]
fits = lambda i, t: bool(re.search(TESTS[i][1], t, re.S)) and len(t.split()) <= 20
def parts(keep): return '\n\n'.join(PARTS[k] for k in PARTS if k in keep)
def test(keep, q): return [{'role': 'system', 'content': 'You answer messages for a theatre.\n\n' + parts(keep)}, {'role': 'user', 'content': q}]


def keepgoing(name, todo):
    f = RAW / f'part6-{name}.json'; got = json.loads(f.read_text('utf8')) if f.exists() else {}; todo = [(k, j) for k, j in todo if k not in got]; print(name, len(todo), 'to do', flush=True)
    for i, (k, j) in enumerate(todo):
        got[k] = j()
        if i % 10 == 9 or i == len(todo) - 1: f.write_text(json.dumps(got, ensure_ascii=False, indent=0), 'utf8')
        if i % 60 == 59: print(name, i + 1, flush=True)
    print(name, 'done', flush=True)
R = lambda n: json.loads((RAW / f'part6-{n}.json').read_text('utf8'))


def jobs(what):
    if what == 'cache': return [(f'{o}|{r}|{i}', lambda o=o, i=i, r=r: raw('\n\n'.join(piece(k, i, r) for k in ORDERS[o]) + '\n\nAnswer:')) for r in (1, 2, 3) for o in ORDERS for i in range(10)]
    if what == 'history': return [(f'again|{s}', lambda s=s: two(ask(again(), most=150, temp=.2, seed=s))) for s in (1, 2, 3)] + [(f"distract|{'+'.join(k)}|{s}", lambda k=k, s=s: two(ask(broken('distract', k), most=150, temp=.2, seed=s))) for k in subsets(CASES['distract']['pieces']) if len(k) >= 4 for s in (1, 2, 3)]
    if what == 'broken': return [(f"{c}|{'+'.join(k)}|{s}", lambda c=c, k=k, s=s: two(ask(broken(c, k), most=150, temp=.2, seed=s))) for c, v in CASES.items() for k in subsets(v['pieces']) if len(k) >= len(v['pieces']) - 2 for s in (1, 2, 3)]
    if what == 'failed': return [(f'{n}|{s}', lambda n=n, s=s: two(ask(failed(n), most=20, temp=.3, seed=s))) for n in (0, 1, 2, 3) for s in range(1, 7)]
    if what in ('parts', 'other'): return [(f"{'+'.join(k)}|{i}", lambda k=k, q=q: two(ask(test(k, q), most=60))) for k in reversed(subsets(PARTS)) if 'rules' in k or len(k) == 6 for i, (q, _) in enumerate(TESTS)]      # without the rules, everything is made up: once is enough


def save(levels):
    put = lambda n, o: ((ROOT / f'data/context-{n}.json').write_text(json.dumps({'made': '2026-12-26', **o}, ensure_ascii=False, separators=(',', ':')), 'utf8'), print('saved', n, (ROOT / f'data/context-{n}.json').stat().st_size))
    if 'prefix' in levels:      # the first request of each order: only round 1, because the cache was empty only then. The others: the average of three rounds
        d = R('cache'); real = {o: [round(d[f'{o}|1|0'][1])] + [round(sum(d[f'{o}|{r}|{i}'][1] for r in (1, 2, 3)) / 3) for i in range(1, 10)] for o in ORDERS}; size = {k: raw(piece(k, 0) + '\n\n')[0] - 1 for k in ORDERS['good']}; total = sum(size.values()); slow = round(sum(real['bad']) / 10); same = sum(real['good'][1:]) / 9; share = (size['clock'] + size['question']) / total
        put('prefix', {'size': size, 'total': d['good|1|0'][0], 'slow': slow, 'fast': round((same - share * slow) / (1 - share)), 'same': round(same), 'real': real})

    if 'doesithelp' in levels:      # without the rules, some made-up answers would look right, so these runs aren't used
        tok = lambda t: ask([{'role': 'system', 'content': 'x\n\n' + t}, {'role': 'user', 'content': 'x'}], most=1)[1]; zero = tok(''); texts = []; runs = {}
        at = lambda t: texts.index(t) if t in texts else (texts.append(t), len(texts) - 1)[1]
        for m, f in (('llama', 'parts'), ('qwen', 'other')):
            got = R(f); runs[m] = {}
            for k in subsets(PARTS):
                key = '+'.join(k)
                if 'rules' in k: t = [' '.join(got[f'{key}|{i}'][0].split()) for i in range(len(TESTS))]; runs[m][key] = [[at(x) for x in t], ''.join('r' if fits(i, x) else 'w' for i, x in enumerate(t))]
        put('doesithelp', {'parts': [[k, v, tok(v) - zero] for k, v in PARTS.items()], 'tests': [q for q, _ in TESTS], 'texts': texts, 'runs': runs, **json.loads((ROOT / 'tools/context_ablation.json').read_text('utf8'))})
    if 'fourways' in levels:      # read by a person: an answer without any rule about the age is only right by luck, so it doesn't count
        got = {**R('broken'), **{k: v for k, v in R('history').items() if k[0] != 'a'}}; out = {}
        for c, v in CASES.items():
            runs = {}
            for k in subsets(v['pieces']):
                key = '+'.join(k)
                if f'{c}|{key}|1' not in got: continue
                t = [got[f'{c}|{key}|{s}'][0] for s in (1, 2, 3)]; runs[key] = [t, ''.join('r' if good(c, x, k) else 'w' for x in t)]
            out[c] = {'q': v['q'], 'pieces': [[k, x if isinstance(x, str) else [CHAT[i] for i in x]] for k, x in v['pieces'].items()], 'runs': runs}
        first = {str(n): [R('failed')[f'{n}|{s}'][0] for s in range(1, 7)] for n in (0, 1, 2, 3)}; print({k: v for k, v in first.items()})
        calls = {a: max(set(x), key=x.count) for a, x in (('', [re.search(r'S\d', y)[0] for y in first['0']]), ('0', [re.search(r'S\d', y)[0] for y in first['1']]), ('0+1', [re.search(r'S\d', y)[0] for y in first['2']]), ('1', [re.search(r'S\d', y)[0] for y in first['3']]))}
        put('fourways', {'cases': out, 'failed': {k: f'reserve("{v}")' for k, v in calls.items()}, 'again': [R('history')[f'again|{s}'][0] for s in (1, 2, 3)]})
def good(c, t, kept):
    if c == 'poison': return bool(re.search(r'19:00|7:00 ?p|7 ?p\.?m', t)) and not re.search(r'17:30|18:00|18:15|5:30|6:00', t)
    if c == 'distract': return 'Kit' in t and '6 euros' in t
    if c == 'confuse': return re.findall(r'\d+', t)[-1:] == ['180'] and {'fri', 'sat', 'sun'} <= set(kept)
    return bool(re.search(r'^yes|eligible|can (definitely |now )?(attend|join|come)', t, re.I)) and not re.search(r'not be eligible|\bafraid not\b|unfortunately, no\b|sorry', t, re.I) and 'new' in kept


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if sys.argv[1] == 'count': print({w: len(jobs(w)) for w in ('cache', 'broken', 'failed', 'parts', 'other')})
    elif sys.argv[1] == 'save': save(sys.argv[2:])
    elif sys.argv[1] == 'sheet':
        for k, v in R(sys.argv[2]).items(): print(f'[{k}] {v[0]}')
    else:
        for what in sys.argv[1:]:
            if what == 'other': context_filters.MODEL = 'qwen2.5-coder'
            keepgoing(what, jobs(what)); context_filters.MODEL = 'llama3.1'
