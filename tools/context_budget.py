"""Records the conversations and token counts for level 2 of "Context engineering": the context window and its budget.

    python tools/context_budget.py run | show | save        (raw results: films/assets/context/budget.json, git-ignored)
Every number comes from Llama's own tokenizer. The answers are kept piece by piece (one piece is one token), so the game can stop them exactly where the window is full.
"""
import itertools, json, re, sys, urllib.request
from pathlib import Path
from make_context import BOOK, ROOT, RAW

F = RAW / 'budget.json'; MODEL = 'llama3.1'
SYSTEM = 'You answer messages for the Lantern Theatre. Today is 26 December 2026. Use only the notes and the conversation. If something isn’t in there, say so. Answer politely and completely.'
TOOLS = 'Tools you may ask for:\n' + '\n'.join(json.dumps(t) for t in [
    {'name': 'find_order', 'description': 'Finds an order by its number or by the name of the customer. Returns the play, the date, the time and the number of tickets.', 'parameters': {'order_number': 'integer, optional', 'customer_name': 'string, optional'}},
    {'name': 'free_seats', 'description': 'Returns how many seats are still available for a play on a date, by area: stalls, circle, gallery.', 'parameters': {'play': 'string', 'date': 'string, YYYY-MM-DD'}},
    {'name': 'move_tickets', 'description': 'Moves all tickets of an order to another date. Returns the fee in euros, or an error if there are not enough seats.', 'parameters': {'order_number': 'integer', 'new_date': 'string, YYYY-MM-DD'}},
    {'name': 'send_email', 'description': 'Sends an email to a customer. Use it only if the customer has asked for it.', 'parameters': {'to': 'string', 'subject': 'string', 'text': 'string'}},
    {'name': 'report_lost_item', 'description': 'Writes a lost thing into the list of the lost property office.', 'parameters': {'thing': 'string', 'colour': 'string', 'date': 'string, YYYY-MM-DD'}}])
PART = """Schools: a class pays 6 euros per child, and two teachers come for free. Schools book by letter or by email.
Latecomers: after the show has begun, guests wait in the foyer until the first break in the scene.
Cloakroom: coats and umbrellas cost 1 euro. Large bags must stay in the cloakroom.
Food and drinks: glasses can't be taken into the hall. Water in bottles is allowed.
Photos: they're allowed before and after the show, but not while it's running."""
OLD = [('user', 'Good morning! Last Friday I left my umbrella in the gallery, a long green one with a wooden handle. Has anybody found it, and where can I pick it up?'), ('assistant', 'Good morning! Yes, a long green umbrella with a wooden handle was handed in on Friday evening. It’s in the lost property office in room 3. You can pick it up from 14:00 on, whenever the box office is open. We keep it for six weeks. Please bring something that shows your name.'), ('user', 'Wonderful, thank you. Do I have to pay anything for it? And is the office open on Mondays too?'), ('assistant', 'You don’t have to pay anything. On Mondays we’re closed, so please come from Tuesday to Sunday.')]
TASK = 'By the way, I’m also a teacher, and I’d like to bring my class: 24 children and two teachers. What do we pay in total, how do we book, and what do we have to know about coats, food, photos and being late?'
# part 2: a conversation that grows. Each step: what the customer writes, and what a tool returned before the answer
STEPS = [
    ('Hello, I’m Tom Reed. I’m planning a birthday evening for 9 people on 30 December. My sister Nora can’t see well, so we need seats in the front rows. Which plays are there?', 'free_seats returned: ' + json.dumps([{'play': p, 'date': '2026-12-30', 'time': t, 'stalls': a, 'circle': b, 'gallery': c, 'front_rows': f} for p, t, a, b, c, f in [('The Clockmaker', '19:30', 14, 22, 31, 9), ('Low Tide', '17:00', 3, 8, 12, 0), ('Nine Letters', '20:15', 40, 61, 70, 18)]])),
    ('The Clockmaker sounds good. What’s it about, and how long is it?', 'play_info returned: {"play": "The Clockmaker", "minutes": 140, "break_minutes": 20, "age_from": 6, "story": "In a mountain town, all clocks stop at the same moment. A young clockmaker finds out that somebody has stolen the hour between eleven and twelve, and follows the thief through the workshop of the winter."}'),
    ('Nice! What do 9 tickets in the stalls cost? And do we get a discount?', 'prices returned: {"stalls": 24, "circle": 18, "gallery": 12, "group_from": 15, "group_discount_percent": 10, "children_under_12": "half price"}'),
    ('Fine. Can we have something to drink in the break, and can I bring a cake?', 'bar_rules returned: {"bar_opens": "one hour before the show", "orders_for_the_break": "before the show, at the bar", "own_food": "not in the hall, but in the foyer if the bar is told before", "glasses": "not in the hall"}'),
    ('Great, then please sum it up for me: which play, which evening, how many people, which seats and why, and what I pay.', None),
]


def ask(msgs, most=500, seed=1):
    b = {'model': MODEL, 'stream': True, 'keep_alive': '10m', 'messages': msgs, 'options': {'temperature': 0.2, 'seed': seed, 'num_ctx': 8192, 'num_predict': most}}; out = []; n = 0
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:11434/api/chat', json.dumps(b).encode(), {'Content-Type': 'application/json'}), timeout=300) as r:
        for line in r:
            x = json.loads(line); t = x.get('message', {}).get('content')
            if t: out.append(t)
            if x.get('done'): n = x['prompt_eval_count']; k = x['eval_count']
    return out, n, k


def clean(t): return re.sub(r'^(assistant\s*)+', '', t.strip())      # Llama sometimes writes the name of its role first. That's a slip of the chat format, not a part of the answer
def size(msgs): return ask(msgs, 1)[1]
def part1(tools, book, old):
    s = SYSTEM + ('\n\n' + TOOLS if tools else '') + ('\n\nNotes:\n' + {'all': BOOK, 'part': PART}[book] if book != 'none' else ''); return [{'role': 'system', 'content': s}, *([{'role': r, 'content': t} for r, t in OLD] if old else []), {'role': 'user', 'content': TASK}]


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); what = sys.argv[1]; got = json.loads(F.read_text('utf8')) if F.exists() else {}
    if what == 'run':
        keep = lambda: F.write_text(json.dumps(got, ensure_ascii=False), 'utf8')
        for t, b, o in itertools.product((0, 1), ('all', 'part', 'none'), (0, 1)):
            k = f'one|{t}|{b}|{o}'
            if k not in got: got[k] = ask(part1(t, b, o)); keep(); print(k, got[k][1], got[k][2], flush=True)
        # the growing conversation, once with everything in it. The size of every piece is the difference it makes
        if 'talk' not in got:
            msgs = [{'role': 'system', 'content': SYSTEM + '\n\n' + TOOLS}]; rows = []; last = size(msgs + [{'role': 'user', 'content': 'x'}]) - 1; base = last
            for q, tool in STEPS:
                msgs.append({'role': 'user', 'content': q}); n = size(msgs); row = {'q': q, 'qn': n - last}; last = n
                if tool: msgs.append({'role': 'system', 'content': tool}); n = size(msgs); row.update(tool=tool, tn=n - last); last = n
                a, n, k = ask(msgs, 300); row.update(a=a, an=k); msgs.append({'role': 'assistant', 'content': ''.join(a)}); last = n + k; rows.append(row); print(row['qn'], row.get('tn'), k, ''.join(a)[:160], flush=True)
            got['talk'] = {'base': base, 'system': size([{'role': 'system', 'content': SYSTEM}, {'role': 'user', 'content': 'x'}]) - 1, 'rows': rows}; keep()
        # the last question again, for everything that somebody may have thrown out: tools (t), the first message (f), old tool results (r), old answers (a)
        rows = got['talk']['rows']
        for out in (c for n in range(5) for c in itertools.combinations('tfra', n)):
            k = 'end|' + ''.join(out)
            if k in got: continue
            msgs = [{'role': 'system', 'content': SYSTEM + ('' if 't' in out else '\n\n' + TOOLS)}]
            for i, r in enumerate(rows[:-1]):
                if not (i == 0 and 'f' in out): msgs.append({'role': 'user', 'content': r['q']})
                if 'r' not in out: msgs.append({'role': 'system', 'content': r['tool']})
                if 'a' not in out: msgs.append({'role': 'assistant', 'content': ''.join(r['a'])})
            msgs.append({'role': 'user', 'content': rows[-1]['q']}); got[k] = ask(msgs, 400); keep(); print(k, got[k][1], got[k][2], flush=True)
    elif what == 'show':
        for k, v in got.items():
            if k != 'talk': print(f'\n[{k}] {v[1]} + {v[2]}\n', ''.join(v[0]))
        for r in got['talk']['rows']: print('\n?', r['qn'], r['q'], '\n+', r.get('tn'), '\n!', r['an'], ''.join(r['a']))
        print(got['talk']['base'], got['talk']['system'])
    elif what == 'save':
        M = {'0|all|0': 'w', '0|all|1': 'w', '0|part|0': 'r', '0|part|1': 'r', '0|none|0': 'w', '0|none|1': 'w', '1|all|0': 'r', '1|all|1': 'r', '1|part|0': 'r', '1|part|1': 'r', '1|none|0': 'w', '1|none|1': 'w'}      # read by Claude: right means 144 euros in total
        E = json.loads((Path(__file__).parent / 'context_marks.json').read_text('utf8'))['budget']; t = got['talk']
        out = {'model': 'Llama 3.1 8B', 'made': '2026-12-26', 'task': TASK, 'one': {k: [got[f'one|{k}'][1], got[f'one|{k}'][0], m] for k, m in M.items()}, 'base': t['base'], 'system': t['system'], 'steps': [{**r, 'a': clean(''.join(r['a']))} for r in t['rows']], 'end': {k[4:]: [v[1], clean(''.join(v[0])), E[k[4:]], v[2]] for k, v in got.items() if k.startswith('end|')}}
        f = ROOT / 'data/context-budget.json'; f.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), 'utf8'); print('saved', f.stat().st_size)
