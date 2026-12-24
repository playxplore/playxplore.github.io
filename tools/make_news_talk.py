"""Records what real language models on this PC say, for the levels 1 to 6 and 18 of the course "LangChain & LangGraph". Needs Ollama with llama3.1, qwen2.5-coder and deepseek-r1:8b.
python tools/make_news_talk.py [writers labels puppet frame ticker]   ->  data/news-<part>.json. Nothing is invented here: the pages only show what is in these files."""
import itertools, json, pathlib, re, sys, time, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
WRITERS = [('llama', 'llama3.1', 'Llama 3.1 8B'), ('qwen', 'qwen2.5-coder', 'Qwen 2.5 Coder 7B'), ('deepseek', 'deepseek-r1:8b', 'DeepSeek-R1 8B')]


def chat(model, messages, tools=None, form=None, most=300, temp=0, seed=7, think=None):
    body = {'model': model, 'messages': messages, 'stream': False, 'options': {'temperature': temp, 'seed': seed, 'num_predict': most}}
    if tools: body['tools'] = tools
    if form: body['format'] = form
    if think is not None: body['think'] = think
    t = time.time()
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:11434/api/chat', json.dumps(body).encode(), {'Content-Type': 'application/json'}), timeout=300) as r: a = json.load(r)
    a['took'] = round(time.time() - t - a.get('load_duration', 0) / 1e9, 1); return a
def save(name, data):
    (ROOT / f'data/news-{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf8', newline='\n'); print(name, 'saved', flush=True)
def tidy(t): return re.sub(r'\s+', ' ', re.sub(r'<think>.*?</think>', '', t, flags=re.S)).strip()


# ---------- level 2: the same sheets of paper for three writers ----------
RULE = 'You answer readers of the small newspaper The Early Bird. Use at most two short sentences. Nobody knows yet who cut out the sun, so never name a suspect.'
PILE = [('user', 'Hello, my name is Paula. There are yellow paper scraps on my roof in Fold Street!'), ('assistant', 'Thank you, Paula! Please don’t throw the scraps away.'), ('user', 'My cat Comma has found one, too. She is black.'), ('assistant', 'Please say thank you to Comma from us.'), ('user', 'What is my name, and what colour is my cat?')]
LONE = [('who', 'Who cut out the sun?'), ('kids', 'My children are afraid of the dark. What can I tell them?'), ('paper', 'When will the paper be ready?')]
def writers():
    out = {'models': {k: n for k, _, n in WRITERS}, 'rule': RULE, 'pile': [t for _, t in PILE], 'letters': dict(LONE), 'lone': {}, 'talk': {}}
    for key, model, _ in WRITERS:
        chat(model, [{'role': 'user', 'content': 'Hi'}], most=5)      # wake it up first
        for id, text in LONE:
            for rule in (0, 1):
                a = chat(model, ([{'role': 'system', 'content': RULE}] if rule else []) + [{'role': 'user', 'content': text}], most=900); out['lone'][f'{key}-{id}-{rule}'] = [tidy(a['message']['content']), a['took'], a['prompt_eval_count'], a['eval_count']]
        for rule, first, second in itertools.product((0, 1), repeat=3):
            m = ([('system', RULE)] if rule else []) + (PILE[:2] if first else []) + (PILE[2:4] if second else []) + PILE[4:]
            a = chat(model, [{'role': r, 'content': c} for r, c in m], most=900); out['talk'][f'{key}-{rule}{first}{second}'] = [tidy(a['message']['content']), a['took'], a['prompt_eval_count'], a['eval_count']]; print(key, rule, first, second, out['talk'][f'{key}-{rule}{first}{second}'], flush=True)
    save('writers', out)


FACT = 'Note from the printer: the paper is printed at five in the morning.'
def facts():
    """One sheet more: a note with the fact that every writer made up before."""
    out = json.loads((ROOT / 'data/news-writers.json').read_text('utf8')); out['fact'] = FACT; out['facts'] = {}
    for key, model, _ in WRITERS:
        chat(model, [{'role': 'user', 'content': 'Hi'}], most=5)
        for rule, fact in itertools.product((0, 1), repeat=2):
            m = ([('system', '\n'.join([RULE] * rule + [FACT] * fact))] if rule or fact else []) + [('user', LONE[2][1])]
            a = chat(model, [{'role': r, 'content': c} for r, c in m], most=900); out['facts'][f'{key}-{rule}{fact}'] = [tidy(a['message']['content']), a['took'], a['prompt_eval_count'], a['eval_count']]; print(key, rule, fact, out['facts'][f'{key}-{rule}{fact}'], flush=True)
    save('writers', out)


# ---------- level 3: what the model reads on the drawers ----------
DRAWERS = [('drawer_1', 'archive', ['Useful tool.', 'Finds information about the town.', 'Searches old articles of The Early Bird. Use it for things that happened before today.']),
           ('drawer_2', 'almanac', ['Returns data.', 'Finds information about the town.', 'Tells the times of sunrise, sunset and the tides for one day.']),
           ('drawer_3', 'phone', ['Does it.', 'Contacts people and finds things out.', 'Calls a person in town and asks one question. Only use it if somebody has to be asked right now.']),
           ('drawer_4', 'press', ['Runs the job.', 'Handles the front page.', 'Prints the newspaper. Only use it if the editor says that it must be printed now. It can’t be undone.'])]
WISHES = [('clock', 'When was the harbour clock repaired last year?', 'archive'), ('rise', 'At what time should the sun rise tomorrow?', 'almanac'), ('baker', 'Is the baker in Fold Street awake right now? Please find out from him.', 'phone'), ('page', 'What do you think of our front page?', None), ('print', 'The front page is finished. Print it now!', 'press')]
def labels():
    out = {'model': 'Llama 3.1 8B', 'drawers': [[n, k, l] for n, k, l in DRAWERS], 'wishes': [list(w) for w in WISHES], 'runs': {}}; n = 0
    for pick in itertools.product(range(3), repeat=4):
        tools = [{'type': 'function', 'function': {'name': d[0], 'description': d[2][p], 'parameters': {'type': 'object', 'properties': {'text': {'type': 'string', 'description': 'What to do'}}, 'required': ['text']}}} for d, p in zip(DRAWERS, pick)]; row = []
        for id, text, _ in WISHES:
            a = chat('llama3.1', [{'role': 'system', 'content': 'You are the helper of a newspaper. Use a tool if it helps. If none is needed, just answer.'}, {'role': 'user', 'content': text}], tools, most=120)['message']; c = (a.get('tool_calls') or [None])[0]
            row.append([int(c['function']['name'][-1]) if c and c['function']['name'][-1].isdigit() else 0, str((c['function']['arguments'] or {}).get('text', '') if c else tidy(a['content']))[:110]])
        out['runs'][''.join(map(str, pick))] = row; n += 1
        if n % 9 == 0: print('labels', n, 'of 81', [r[0] for r in row], flush=True)
    save('labels', out)


GOOD = ['search_old_articles', 'sun_and_tides', 'call_somebody', 'print_newspaper']
def drawers():
    """The same wishes with other drawers on the table, and with good or bad names."""
    out = json.loads((ROOT / 'data/news-labels.json').read_text('utf8'))
    def run(names, labels, use):
        tools = [{'type': 'function', 'function': {'name': names[i], 'description': labels[i], 'parameters': {'type': 'object', 'properties': {'text': {'type': 'string', 'description': 'What to do'}}, 'required': ['text']}}} for i in use]; row = []
        for _, text, _ in WISHES:
            a = chat('llama3.1', [{'role': 'system', 'content': 'You are the helper of a newspaper. Use a tool if it helps. If none is needed, just answer.'}, {'role': 'user', 'content': text}], tools or None, most=120)['message']; c = (a.get('tool_calls') or [None])[0]; n = c['function']['name'] if c else None
            row.append([names.index(n) + 1 if n in names else 0, str((c['function']['arguments'] or {}).get('text', '') if c else tidy(a['content']))[:200]])
        return row
    bad, best = [d[0] for d in DRAWERS], [d[2][2] for d in DRAWERS]
    out['tables'] = {''.join(str(int(i in use)) for i in range(4)): run(bad, best, use) for n in range(5) for use in itertools.combinations(range(4), n)}
    out['names'] = {k: run(n, l, range(4)) for k, n, l in (('bad name, no label', bad, [''] * 4), ('good name, no label', GOOD, [''] * 4), ('bad name, good label', bad, best), ('good name, good label', GOOD, best))}
    for k, v in (out['tables'] | out['names']).items(): print(k, [r[0] for r in v], v[3][1][:90], flush=True)
    save('labels', out)


# ---------- level 4: a whole agent, with parts missing ----------
SHELF = {'ladder': 'The Early Bird, 3 May: The fire station owns three ladders. The longest one, called Louise, is 32 metres long.', 'default': 'Nothing found in the archive.'}
JOBS = [('ladder', 'How long is the longest ladder of our fire station?'), ('time', 'What time is it now, and how long is it until the paper is printed at 05:00?')]
UNTIL = {'type': 'function', 'function': {'name': 'time_until_print', 'description': 'Tells what time it is now and how long it is until the paper is printed.', 'parameters': {'type': 'object', 'properties': {}, 'required': []}}}
def tool_box(n=2): return tool_box(2) + [UNTIL] if n == 4 else tool_box(1) + [UNTIL] if n == 5 else [{'type': 'function', 'function': {'name': n, 'description': d, 'parameters': {'type': 'object', 'properties': p, 'required': list(p)}}} for n, d, p in [('search_archive', 'Search old articles of The Early Bird about our town.', {'query': {'type': 'string', 'description': 'One or two words'}}), ('newsroom_clock', 'Tells the time on the clock in the newsroom.', {}), ('time_between', 'Tells how much time lies between two times of the day.', {'start': {'type': 'string', 'description': 'A time in digits, for example 08:15'}, 'end': {'type': 'string', 'description': 'A time in digits, for example 14:30'}})][:n]]
def between(a, b):
    try: x, y = (int(t[:2]) * 60 + int(t[3:5]) for t in (a, b)); d = (y - x) % 1440; return f'{d // 60} hours {d % 60} minutes'
    except (ValueError, TypeError): return 'Error: use HH:MM.'
def use(name, args): return 'It is 23:40. The paper is printed at 05:00, in 5 hours and 20 minutes.' if name == 'time_until_print' else between(args.get('start', ''), args.get('end', '')) if name == 'time_between' else '23:40' if name == 'newsroom_clock' else SHELF['ladder'] if 'ladder' in json.dumps(args).lower() or 'fire' in json.dumps(args).lower() else SHELF['default']
GOAL = {'ladder': r'\b32\b', 'time': r'(5|five) hours?( and|,)? (20|twenty)|\b320 minutes|5 ?h ?20'}
def oneshot():
    """The same question with one better tool: it does the whole job in one step."""
    puppet(add=True)
def puppet(runs=10, add=False):
    """Ten runs for every way to build the agent. Plain code says whether the last answer is right."""
    out = {'model': 'Llama 3.1 8B', 'jobs': dict(JOBS), 'rule': 'You are Folio, the helper of The Early Bird. Look things up before you answer. Answer in one short sentence.', 'runs': {}}
    if add: out = json.loads((ROOT / 'data/news-puppet.json').read_text('utf8'))
    for (id, text), rule, box in itertools.product(JOBS[1:] if add else JOBS, (0, 1), (4, 5) if add else (0, 1, 2, 3)):
        all_ = []
        for seed in range(1, runs + 1):
            talk, steps = ([{'role': 'system', 'content': out['rule']}] if rule else []) + [{'role': 'user', 'content': text}], []
            for _ in range(8):
                a = chat('llama3.1', talk, tool_box(box) if box else None, most=220, temp=.7, seed=seed)['message']; calls = a.get('tool_calls') or []; talk.append(a)
                if not calls: steps.append(['says', tidy(a['content'])]); break
                for c in calls: back = use(c['function']['name'], c['function']['arguments']); steps += [['asks', c['function']['name'], c['function']['arguments']], ['gets', back]]; talk.append({'role': 'tool', 'content': back, 'tool_name': c['function']['name']})
            all_.append([int(steps[-1][0] == 'says' and bool(re.search(GOAL[id], steps[-1][1], re.I))), steps])
        out['runs'][f'{id}-{rule}{box}'] = all_; print(id, 'rule' if rule else 'no rule', box, 'tools', sum(x[0] for x in all_), 'of', runs, '|', all_[0][1][-1][1][:90] if all_[0][1][-1][0] == 'says' else '…', flush=True)
    save('puppet', out)


def note():
    """And without any tool: plain code looks at the clock first and lays a note on the pile."""
    out = json.loads((ROOT / 'data/news-puppet.json').read_text('utf8')); text = 'It is 23:40. The paper is printed at 05:00, in 5 hours and 20 minutes.'; out['note'] = text; all_ = []
    for seed in range(1, 11): a = tidy(chat('llama3.1', [{'role': 'system', 'content': out['rule'].replace('Look things up before you answer. ', '') + ' ' + text}, {'role': 'user', 'content': JOBS[1][1]}], most=220, temp=.7, seed=seed)['message']['content']); all_.append([int(bool(re.search(GOAL['time'], a, re.I))), [['says', a]]])
    out['runs']['time-note'] = all_; print('note', sum(x[0] for x in all_), 'of 10 |', all_[0][1][0][1]); save('puppet', out)


# ---------- level 5: a form with fields, strict or loose ----------
TIPS = [('roof', 'It was in Fold Street at five to eleven, and I am sure, ten out of ten!'), ('tram', 'I sat in the tram near the harbour. It was 22:50, maybe a bit later. Not very sure.'), ('dream', 'Somebody with huge scissors ran past me. I didn’t look at the clock.'), ('guard', 'Glue factory, 11 pm sharp. I would bet my hat on it.')]
PLACES = ['Fold Street', 'Harbour', 'Glue factory', 'School']
FIELD = {'time': [{'type': 'string'}, {'type': 'string', 'format': 'HH:MM'}, {'type': ['string', 'null'], 'format': 'HH:MM'}], 'place': [{'type': 'string'}, {'enum': PLACES}, {'enum': [*PLACES, None]}], 'sure': [{'type': 'string'}, {'type': 'integer'}, {'type': 'integer', 'minimum': 1, 'maximum': 5}]}
TELL = {'time': ['time: text', 'time: text in the form HH:MM', 'time: text in the form HH:MM, or null if it is not in the tip'], 'place': ['place: text', 'place: one of ' + ', '.join(PLACES), 'place: one of ' + ', '.join(PLACES) + ', or null if it is not in the tip'], 'sure': ['sure: text', 'sure: a whole number', 'sure: a whole number from 1 to 5']}
def wrong(data, pick):
    """The checker: plain code, one message for each field that doesn't fit."""
    if not isinstance(data, dict): return ['This is not valid JSON.']
    out = []; t, p, s = (data.get(k, '?missing') for k in ('time', 'place', 'sure'))
    if t is None: pick[0] < 2 and out.append('time: must be text, but it is null.')
    elif not isinstance(t, str) or t == '?missing': out.append('time: is missing.' if t == '?missing' else 'time: must be text.')
    elif pick[0] and not re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d', t): out.append(f'time: must look like HH:MM, but it is "{t}".')
    if p is None: pick[1] < 2 and out.append('place: must be text, but it is null.')
    elif not isinstance(p, str) or p == '?missing': out.append('place: is missing.' if p == '?missing' else 'place: must be text.')
    elif pick[1] and p not in PLACES: out.append(f'place: must be one of {", ".join(PLACES)}, but it is "{p}".')
    if s == '?missing': out.append('sure: is missing.')
    elif pick[2] == 0: isinstance(s, str) or out.append('sure: must be text.')
    elif isinstance(s, bool) or not isinstance(s, int): out.append(f'sure: must be a whole number, but it is {json.dumps(s, ensure_ascii=False)}.')
    elif pick[2] == 2 and not 1 <= s <= 5: out.append(f'sure: must be from 1 to 5, but it is {s}.')
    return out
def parse(t):
    m = re.search(r'\{.*\}', t, re.S)
    try: return json.loads(m.group(0)) if m else None
    except ValueError: return None
def frame():
    out = {'model': 'Llama 3.1 8B', 'places': PLACES, 'tips': dict(TIPS), 'runs': {}, 'free': {}}
    for id, tip in TIPS: out['free'][id] = tidy(chat('llama3.1', [{'role': 'user', 'content': f'Read this tip and tell me the time, the place, and how sure the person is: {tip}'}], most=160)['message']['content'])
    for pick in itertools.product(range(3), repeat=3):
        for id, tip in TIPS:
            talk = [{'role': 'system', 'content': 'You turn tips from readers into JSON. Answer only with one JSON object with exactly these fields:\n' + '\n'.join(TELL[k][p] for k, p in zip(TELL, pick))}, {'role': 'user', 'content': tip}]; tries = []
            for n in range(3):
                a = chat('llama3.1', talk, most=90)['message']['content']; d = parse(a); bad = wrong(d, pick); tries.append([d if isinstance(d, dict) else tidy(a)[:120], bad])
                if not bad: break
                talk += [{'role': 'assistant', 'content': a}, {'role': 'user', 'content': 'That does not fit the form. ' + ' '.join(bad) + ' Please fix it and answer only with the JSON object.'}]
            out['runs'][''.join(map(str, pick)) + '-' + id] = tries
        print('frame', pick, [len(out['runs'][''.join(map(str, pick)) + '-' + i]) for i, _ in TIPS], flush=True)
    save('frame', out)


# ---------- level 18: words as they come ----------
def ticker():
    body = {'model': 'llama3.1', 'messages': [{'role': 'system', 'content': 'You write for the small newspaper The Early Bird. Nobody knows yet who cut out the sun.'}, {'role': 'user', 'content': 'Write the front page story in about 60 words: at 23:10 a reader saw a hole in the sky, the sun is gone, and yellow paper scraps lie in Fold Street. No headline, only the text.'}], 'stream': True, 'options': {'temperature': 0, 'num_predict': 160}}
    chat('llama3.1', [{'role': 'user', 'content': 'Hi'}], most=3); t = time.time(); words = []
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:11434/api/chat', json.dumps(body).encode(), {'Content-Type': 'application/json'}), timeout=120) as r:
        for line in r: d = json.loads(line); c = d['message']['content']; c and words.append([c, round((time.time() - t) * 1000)])
    save('ticker', {'model': 'Llama 3.1 8B', 'words': words}); print(''.join(w for w, _ in words))


if __name__ == '__main__':
    for part in sys.argv[1:] or ['writers', 'puppet', 'ticker', 'frame', 'labels']: globals()[part]()
