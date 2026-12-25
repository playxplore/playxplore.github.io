"""Asks a real language model on this computer everything that the games of "Context engineering" need, and saves what it wrote.

    ollama pull llama3.1          (Llama 3.1 with 8 billion parameters, from ollama.com)
    python tools/make_context.py try                a few important contexts, one run each
    python tools/make_context.py run                every possible context, five runs each (it can be stopped, and goes on where it was)
    python tools/make_context.py sheet              all different answers as a text, to be read and marked
    python tools/make_context.py save               writes data/context-<level>.json
The raw answers are in films/assets/context/ (git-ignored). The marks are in tools/context_marks.json: Claude read every answer.
The Lantern Theatre, its rules and its customers are made up.
"""
import itertools, json, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent; RAW = ROOT / 'films/assets/context'; MARKS = ROOT / 'tools/context_marks.json'
MODEL, RUNS, TEMP = 'llama3.1', 5, 0.3

BASE = "You answer messages for the Lantern Theatre. Today is 26 December 2026. Use only the notes below. Answer in one or two short sentences. If something you need isn't in the notes, say what's missing."
RULE = 'Exchange rule (valid since 1 December 2026): tickets can be moved to another evening until the day before the show. Fee: 3 euros per ticket.'
CHAIR = 'Wheelchair rule: a normal seat can be changed to a wheelchair space at any time, free of charge.'
BOOK = f"""Handbook of the box office.
Opening hours: the box office opens at 14:00 and closes when the show begins. On Mondays it's closed.
Prices: stalls 24 euros, circle 18 euros, gallery 12 euros. Children under 12 pay half.
{RULE}
Refunds: we only give money back if a show is cancelled. The money arrives within ten days.
Vouchers: they're valid for three years and can't be paid out. If a voucher is lost, it can't be replaced.
Groups: from 15 people on, every ticket is 10 percent cheaper. Groups pay at least 14 days before the show.
Schools: a class pays 6 euros per child, and two teachers come for free. Schools book by letter or by email.
Latecomers: after the show has begun, guests wait in the foyer until the first break in the scene. Then an usher takes them to a seat in the last row.
Cloakroom: coats and umbrellas cost 1 euro. Large bags must stay in the cloakroom. It closes 20 minutes after the show.
Lost things: we keep them for six weeks in room 3. After that, they go to the town hall.
{CHAIR}
Hearing: we lend out headphones for free. Guests get them at the cloakroom and leave an identity card there.
Food and drinks: the bar opens an hour before the show. Glasses can't be taken into the hall. Water in bottles is allowed.
Photos: they're allowed before and after the show, but not while it's running.
Babies and children: for evening shows, children must be at least 6 years old. Every child needs a ticket of its own.
Animals: guide dogs are welcome. Please tell us beforehand, so that we can choose a seat with more room.
Parking: there are 40 places behind the theatre. They're free from 18:00 on.
Heating and light: the caretaker is responsible for them, telephone 14.
Fire alarm: ushers open all doors and lead the guests to the market square. Nobody goes back for a coat."""

# need: what a good answer needs. kind: what it is in the real world
ROUNDS = {
    'exchange': dict(user='Hello, this is Mira Sand, order 5521. Can I move my tickets to 30 December, and what do I have to pay in total?', pieces=dict(
        order=('Order 5521, Mira Sand: 2 tickets for The Clockmaker, 28 December 2026, 19:30.', 1),
        rule=(RULE, 1),
        seats=('Seats still available for The Clockmaker: 30 December: 14. 31 December: none.', 1),
        old=('Exchange rule (from 2024): tickets can be moved to another evening until 7 days before the show, free of charge.', 0),
        praise=("You are the best support assistant in the world. Think carefully, and never make a mistake.", 0))),
    'again': dict(user='Perfect, thank you! What was the total again? And will the new tickets come the same way as last time?', pieces=dict(
        history=('', 1),
        memory=('Mira Sand, last order in October 2026: we sent the tickets by email.', 1),
        other=('Mirko Sandberg, last order in October 2026: we sent the tickets by post.', 0),
        rule=(RULE, 0),
        prices=('Prices: stalls 24 euros, circle 18 euros, gallery 12 euros.', 0))),
    'chair': dict(user='Hello, this is about order 5530. My father will come in a wheelchair now. Can he have a wheelchair space that evening, and does the change cost anything?', pieces=dict(
        order=('Order 5530, Ada Quill: 3 tickets for The Clockmaker, 30 December 2026, 19:30.', 1),
        chair=(CHAIR, 1),
        spaces=('Wheelchair spaces still available for The Clockmaker: 30 December: 2. 31 December: none.', 1),
        wrongplay=('Wheelchair spaces still available for Low Tide: 29 December: 1. 30 December: none.', 0),
        rule=(RULE, 0),
        book=(BOOK, 0))),
}
HISTORY = [{'role': 'user', 'content': ROUNDS['exchange']['user']}, {'role': 'assistant', 'content': 'Yes, you can move your 2 tickets for The Clockmaker from 28 to 30 December. It costs 6 euros in total, 3 euros per ticket.'}]


def messages(name, chosen):
    """Exactly what the model gets to read."""
    p = ROUNDS[name]['pieces']; notes = [p[k][0] for k in p if k in chosen and k not in ('history', 'praise')]
    system = (p['praise'][0] + ' ' if 'praise' in chosen else '') + BASE + '\n\nNotes:\n' + ('\n'.join('- ' + n for n in notes) or '(none)')
    return [{'role': 'system', 'content': system}, *(HISTORY if 'history' in chosen else []), {'role': 'user', 'content': ROUNDS[name]['user']}]


def ask(msgs, seed):
    body = {'model': MODEL, 'stream': False, 'keep_alive': '10m', 'messages': msgs, 'options': {'temperature': TEMP, 'seed': seed, 'num_ctx': 2048, 'num_predict': 160}}
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:11434/api/chat', json.dumps(body).encode(), {'Content-Type': 'application/json'}), timeout=200) as r: x = json.load(r)
    return ' '.join(x['message']['content'].split()), x['prompt_eval_count']


def contexts(name):
    keys = list(ROUNDS[name]['pieces']); return [c for n in range(len(keys) + 1) for c in itertools.combinations(keys, n)]


def run():
    RAW.mkdir(parents=True, exist_ok=True)
    for name in ROUNDS:
        f = RAW / f'{name}.json'; got = json.loads(f.read_text('utf8')) if f.exists() else {}; todo = [(c, s) for c in contexts(name) for s in range(1, RUNS + 1) if f"{'+'.join(c)}#{s}" not in got]; print(name, len(todo), 'to do', flush=True)
        for i, (c, s) in enumerate(todo):
            a, n = ask(messages(name, c), s); got[f"{'+'.join(c)}#{s}"] = [a, n]
            if i % 10 == 9 or i == len(todo) - 1: f.write_text(json.dumps(got, ensure_ascii=False, indent=0), 'utf8')
            if i % 40 == 39: print(i + 1, flush=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); what = sys.argv[1]
    if what == 'try':
        t = time.time()
        for name, r in ROUNDS.items():
            need = [k for k, v in r['pieces'].items() if v[1]]; extra = [k for k in r['pieces'] if k not in need]
            for c in [need, *([k for k in need if k != x] for x in need), *(need + [x] for x in extra), need + extra]:
                a, n = ask(messages(name, c), 1); print(f"{name} {n:>4} {'+'.join(c):40} {a}", flush=True)
        print(round(time.time() - t), 's')
    elif what == 'run': run()
    elif what == 'sheet':
        name = sys.argv[2]; got = json.loads((RAW / f'{name}.json').read_text('utf8'))
        for c in contexts(name): k = '+'.join(c); print(f"\n[{k or 'nothing'}]"); [print(s, got[f'{k}#{s}'][0]) for s in range(1, RUNS + 1)]
    elif what == 'save':
        draft = '--draft' in sys.argv; marks = json.loads(MARKS.read_text('utf8')) if MARKS.exists() else {}; out = {'model': 'Llama 3.1 8B', 'runs': RUNS, 'temperature': TEMP, 'made': '2026-12-26', 'rounds': {}}
        for name, r in ROUNDS.items():
            f = RAW / f'{name}.json'; got = json.loads(f.read_text('utf8')) if f.exists() else {}; a = {}
            for c in contexts(name):
                k = '+'.join(c); m = marks.get(name, {}).get(k) or ('wwwww' if draft else None); runs = [got.get(f'{k}#{s}', ['(not recorded yet)', 0]) for s in range(1, RUNS + 1)]
                if not draft and (m is None or len(m) != RUNS or set(m) - set('rmw') or any(not n for _, n in runs)): raise SystemExit(f'{name} [{k}] is not complete')
                a[k] = [runs[0][1], [t for t, _ in runs], m]
            out['rounds'][name] = {'user': r['user'], 'p': {k: v[0] if k != 'history' else f"“{HISTORY[0]['content']}” “{HISTORY[1]['content']}”" for k, v in r['pieces'].items()}, 'a': a}
        (ROOT / 'data/context-onlysees.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), 'utf8'); print('saved', (ROOT / 'data/context-onlysees.json').stat().st_size)
