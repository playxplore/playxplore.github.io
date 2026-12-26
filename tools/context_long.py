"""Measures what long, similar and badly ordered contexts do to a real model on this computer, for levels 3 and 4 of "Context engineering".

    python tools/context_long.py try | run | more | show | save        (results in films/assets/context/long.json, git-ignored; it can be stopped, and goes on where it was)
20 questions about a made-up theatre. Each one has one note that answers it, and four similar notes that don't: an old value, a plan that was turned down, another group, another play.
The rest of the text are reports that have nothing to do with it. The model may only answer with a number, so plain code can check it.
"""
import json, random, re, sys, time, urllib.request
from pathlib import Path

RAW = Path(__file__).resolve().parent.parent / 'films/assets/context/long.json'; MODEL = 'llama3.1'
PLAYS = ['The Clockmaker', 'Low Tide', 'Nine Letters', 'The Orchard Thief', 'Salt', 'The Glass Uncle']
# question, the note that answers it, the answer, four similar notes that don't answer it
FACTS = [
    ('How many euros does it cost to move a ticket to another evening?', 'Moving a ticket to another evening costs 3 euros.', 3, ['Until last year, moving a ticket to another evening cost 5 euros.', 'A plan to charge 7 euros for moving a ticket was turned down.', 'For school classes, moving all tickets to another evening costs 12 euros.', 'Moving a ticket of the summer festival to another evening costs 8 euros.']),
    ('How many minutes is the break of The Clockmaker?', 'The break of The Clockmaker is 20 minutes long.', 20, ['The break of Low Tide is 25 minutes long.', 'In the first week, the break of The Clockmaker was 35 minutes long.', 'The director wanted a break of 10 minutes for The Clockmaker, but the bar said no.', 'At the matinee for schools, the break of The Clockmaker is 15 minutes long.']),
    ('How many weeks do we keep lost things?', 'We keep lost things for 6 weeks.', 6, ['We used to keep lost things for 10 weeks.', 'We keep lost keys and passports for 26 weeks.', 'The town hall keeps lost things for 52 weeks.', 'A proposal to keep lost things for only 2 weeks was turned down.']),
    ('How many euros does the cloakroom cost for one coat?', 'The cloakroom costs 1 euro for one coat.', 1, ['The cloakroom costs 2 euros for a suitcase.', 'Until March, the cloakroom cost 4 euros for one coat.', 'At the opera house next door, the cloakroom costs 3 euros for one coat.', 'A lost cloakroom token costs 5 euros.']),
    ('How many people make a group that gets the discount?', 'Groups of 15 people or more get the discount.', 15, ['Until 2024, groups of 20 people or more got the discount.', 'School groups of 8 children or more get the discount.', 'Groups of 30 people or more also get a tour behind the stage.', 'Groups of 12 people or more get the discount at Low Tide.']),
    ('How many places does the parking area behind the theatre have?', 'The parking area behind the theatre has 40 places.', 40, ['The parking area at the market has 120 places.', 'Before the building work, the parking area behind the theatre had 65 places.', 'The city wanted 90 places behind the theatre, but there was no room.', 'There are 14 places for bicycles behind the theatre.']),
    ('At which age may children see evening shows?', 'Children may see evening shows from the age of 6.', 6, ['Children may see afternoon shows from the age of 3.', 'Children may see The Glass Uncle in the evening from the age of 12.', 'Until last season, children could see evening shows from the age of 8.', 'Children may work as helpers from the age of 14.']),
    ('How many years are vouchers valid?', 'Vouchers are valid for 3 years.', 3, ['Vouchers from before 2020 were valid for 1 year.', 'Vouchers for the restaurant are valid for 2 years.', 'The law allows vouchers that are valid for 10 years.', 'Season tickets are valid for 4 years if they were a prize.']),
    ('How many minutes after the show does the cloakroom close?', 'The cloakroom closes 20 minutes after the show.', 20, ['The bar closes 45 minutes after the show.', 'On opening nights, the cloakroom closes 60 minutes after the show.', 'The cloakroom used to close 10 minutes after the show.', 'The car park closes 90 minutes after the show.']),
    ('How many ushers work on a normal evening?', 'On a normal evening, 5 ushers work.', 5, ['On an opening night, 9 ushers work.', 'Last winter, 3 ushers worked on a normal evening.', 'In the afternoon, 2 ushers work.', 'The fire service asked for 11 ushers, but that was only a recommendation.']),
    ('How many seats does the gallery have?', 'The gallery has 84 seats.', 84, ['The stalls have 210 seats.', 'Before the repair, the gallery had 96 seats.', 'The circle has 130 seats.', 'An architect planned a gallery with 150 seats, but it was never built.']),
    ('How many days before the show do groups have to pay?', 'Groups have to pay 14 days before the show.', 14, ['Schools have to pay 30 days before the show.', 'Groups used to have to pay 7 days before the show.', 'Companies have to pay 21 days before the show.', 'Groups have to pay 10 days before a show of the summer festival.']),
    ('How many euros is a glass of water at the bar?', 'A glass of water at the bar is 2 euros.', 2, ['A glass of wine at the bar is 6 euros.', 'A glass of water at the bar was 1 euro until May.', 'A bottle of water at the bar is 4 euros.', 'The bar owner wanted 3 euros for a glass of water, but that was turned down.']),
    ('How many wheelchair spaces does the hall have?', 'The hall has 4 wheelchair spaces.', 4, ['The small stage has 2 wheelchair spaces.', 'Until the building work, the hall had 1 wheelchair space.', 'The hall will have 8 wheelchair spaces if the new plan is accepted.', 'The restaurant has 6 wheelchair spaces.']),
    ('In which room is the lost property office?', 'The lost property office is in room 3.', 3, ['Until autumn, the lost property office was in room 11.', 'The office for season tickets is in room 5.', 'The costume store is in room 13.', 'The lost property office was going to move to room 8, but it stayed.']),
    ('How many minutes does The Clockmaker last?', 'The Clockmaker lasts 140 minutes.', 140, ['Low Tide lasts 95 minutes.', 'The first version of The Clockmaker lasted 190 minutes.', 'The version of The Clockmaker for schools lasts 75 minutes.', 'The film of The Clockmaker lasts 110 minutes.']),
    ('How many percent is the group discount?', 'The group discount is 10 percent.', 10, ['The group discount was 15 percent until 2024.', 'The discount for students is 50 percent.', 'The discount for members is 20 percent.', 'The group discount for the summer festival is 25 percent.']),
    ('How many hours before the show does the bar open?', 'The bar opens 1 hour before the show.', 1, ['The restaurant opens 3 hours before the show.', 'On Sundays, the bar opens 2 hours before the show.', 'The box office opens 5 hours before the show.', 'The bar used to open 4 hours before the show.']),
    ('How many tickets can one person buy online?', 'One person can buy 8 tickets online.', 8, ['One person can buy 20 tickets at the box office.', 'For opening nights, one person can buy 2 tickets online.', 'Until June, one person could buy 6 tickets online.', 'Members can buy 12 tickets online.']),
    ('How many days does a refund take?', 'A refund takes 10 days.', 10, ['A refund for a voucher takes 30 days.', 'A refund used to take 21 days.', 'The bank promises that a refund takes 3 days, but that is not our promise.', 'A refund for the restaurant takes 5 days.']),
]
SYS = 'You answer questions about the Lantern Theatre. Use the notes. Answer with the number only, and nothing else.'


def noise(rnd, n):
    """n reports that have nothing to do with the question."""
    out = []
    for i in range(n):
        p = rnd.choice(PLAYS); out.append(rnd.choice([
            f'Report of evening {rnd.randint(1, 300)}: {p}, {rnd.randint(90, 420)} guests, curtain at {rnd.randint(18, 20)}:{rnd.choice(["00", "15", "30"])}, one lamp broken on the left side, replaced after the first act.',
            f'Stock: {rnd.randint(3, 90)} metres of {rnd.choice(["red velvet", "black cloth", "rope", "canvas"])} on shelf {rnd.randint(1, 60)}, checked by the stage crew in the morning.',
            f'Rehearsal of {p} on stage {rnd.randint(1, 3)} at {rnd.randint(9, 17)}:00, with {rnd.randint(4, 19)} actors. The scene with the ship was repeated {rnd.randint(2, 6)} times.',
            f'Workshop: painting {rnd.randint(2, 14)} wooden trees for {p}, two coats of green, drying until the next day.']))
    return out


def notes(q, similar, lines, where, seed=1):
    """The notes for question q. where: 0 is at the beginning, 1 at the end. The similar ones are spread evenly."""
    rnd = random.Random(f'{q}-{lines}-{seed}'); _, right, _, wrong = FACTS[q]; out = noise(rnd, lines)
    for i, w in enumerate(wrong[:similar]): out.insert(round((i + .5) / similar * len(out)), w)
    out.insert(round(where * len(out)), right); return out


def ask(system, user, ctx, seed=1, most=12):
    b = {'model': MODEL, 'stream': False, 'keep_alive': '10m', 'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': user}], 'options': {'temperature': 0, 'seed': seed, 'num_ctx': ctx, 'num_predict': most}}
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:11434/api/chat', json.dumps(b).encode(), {'Content-Type': 'application/json'}), timeout=300) as r: x = json.load(r)
    return ' '.join(x['message']['content'].split()), x['prompt_eval_count']


def one(q, similar, lines, where, ctx=8192):
    a, n = ask(SYS + '\n\nNotes:\n- ' + '\n- '.join(notes(q, similar, lines, where)), FACTS[q][0], ctx); m = re.search(r'\d+', a.replace(',', '')); return a, n, bool(m) and int(m[0]) == FACTS[q][2]


# (similar notes, irrelevant lines, place)
AMOUNT = [(s, n, .5) for s in (0, 4) for n in (0, 25, 75, 150)] + [(s, 0, .5) for s in (1, 2)]
PLACE = [(s, 150, w) for s in (0, 4) for w in (0, .25, .75, 1)]

MIX = [(s, n, .5) for s in (1, 2) for n in (25, 75, 150)]
# level 3, parts 1 and 2: every choice out of eight notes. Note 0 answers the question. The number of the question, and how the notes stand in the context: we looked for two orders in which the model fails
CLEAN = {'cloak': (8, [5, 1, 2, 6, 3, 0, 4, 7]), 'online': (18, [1, 5, 2, 6, 3, 4, 7, 0])}
def eight(q): rnd = random.Random(q); return [FACTS[q][1], *FACTS[q][3], *noise(rnd, 3)]
# level 4, part 2: rules, documents and question in every order. Part 3: a rule about the form, at the beginning, at the end, or both
BLOCKS = {'r': SYS, 'd': None, 'q': None}
FORM = 'Important: write the number as a word, not with digits, and in capital letters. For example: SEVEN.'
def text(q, a, n): return 'Notes:\n- ' + '\n- '.join(notes(q, a, n, .5))
def free(user, system=None, seed=1, temp=0, most=12):
    b = {'model': MODEL, 'stream': False, 'keep_alive': '10m', 'messages': ([{'role': 'system', 'content': system}] if system else []) + [{'role': 'user', 'content': user}], 'options': {'temperature': temp, 'seed': seed, 'num_ctx': 8192, 'num_predict': most}}
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:11434/api/chat', json.dumps(b).encode(), {'Content-Type': 'application/json'}), timeout=300) as r: x = json.load(r)
    return ' '.join(x['message']['content'].split()), x['prompt_eval_count']
def formed(a): return bool(re.search(r'\b[A-Z]{3,}', a)) and not re.search(r'\d', a)
def right(q, a): m = re.findall(r'\d+', a.replace(',', '')); return bool(m) and int(m[0]) == FACTS[q][2]


def more():
    import itertools
    f = RAW.parent / 'long-more.json'; got = json.loads(f.read_text('utf8')) if f.exists() else {}; keep = lambda: f.write_text(json.dumps(got, ensure_ascii=False), 'utf8')
    for name, (q, order) in CLEAN.items():
        all8 = eight(q)
        for mask in range(256):
            for s in range(1, 4):
                k = f'{name}|{mask}|{s}'      # a new order of the notes needs a new name, because finished answers are kept
                if k not in got: got[k] = free(FACTS[q][0], SYS + '\n\nNotes:\n' + ('\n'.join('- ' + all8[i] for i in order if mask >> i & 1) or '(none)'), s, .3)
            if mask % 16 == 15: keep()
        print(name, sum(right(q, got[f'{name}|255|{s}'][0]) for s in (1, 2, 3)), 'of 3 with everything', flush=True)
    for order in itertools.permutations('rdq'):
        for q in range(20):
            k = f"order|{''.join(order)}|{q}"
            if k not in got: got[k] = free('\n\n'.join({'r': SYS, 'd': text(q, 4, 75), 'q': 'Question: ' + FACTS[q][0]}[b] for b in order))
        keep(); print(''.join(order), sum(right(q, got[f"order|{''.join(order)}|{q}"][0]) for q in range(20)), flush=True)
    for where in ('first', 'last', 'both'):
        for q in range(20):
            k = f'form|{where}|{q}'
            if k not in got: got[k] = free('\n\n'.join([*([FORM] if where != 'last' else []), text(q, 0, 75), 'Question: ' + FACTS[q][0], *([FORM] if where != 'first' else [])]), most=16)
        keep(); print('form', where, sum(formed(got[f'form|{where}|{q}'][0]) for q in range(20)), flush=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); what = sys.argv[1]; got = json.loads(RAW.read_text('utf8')) if RAW.exists() else {}
    if what == 'try':
        for c in ((0, 0, .5), (4, 0, .5), (4, 25, .5), (4, 150, .5), (0, 150, .5)):
            t = time.time(); r = [one(q, *c) for q in range(3)]; print(c, [(x[0], x[2]) for x in r], r[0][1], 'tokens', round((time.time() - t) / 3, 1), 's each', flush=True)
    elif what == 'run':
        for c in AMOUNT + PLACE:
            for q in range(len(FACTS)):
                k = f'{c[0]}|{c[1]}|{c[2]}|{q}'
                if k not in got: got[k] = one(q, *c)
            RAW.write_text(json.dumps(got, ensure_ascii=False), 'utf8'); print(c, sum(got[f'{c[0]}|{c[1]}|{c[2]}|{q}'][2] for q in range(len(FACTS))), '/', len(FACTS), flush=True)
    elif what == 'more':
        for c in MIX:
            for q in range(len(FACTS)):
                k = f'{c[0]}|{c[1]}|{c[2]}|{q}'
                if k not in got: got[k] = one(q, *c)
            RAW.write_text(json.dumps(got, ensure_ascii=False), 'utf8'); print(c, sum(got[f'{c[0]}|{c[1]}|{c[2]}|{q}'][2] for q in range(len(FACTS))), '/', len(FACTS), flush=True)
        more()
    elif what == 'show':
        for c in AMOUNT + MIX + PLACE: r = [got.get(f'{c[0]}|{c[1]}|{c[2]}|{q}') for q in range(len(FACTS))]; print(c, sum(bool(x and x[2]) for x in r), '/', sum(x is not None for x in r), 'tokens', r[0] and r[0][1], 'wrong:', [(q, x[0]) for q, x in enumerate(r) if x and not x[2]])
    elif what == 'save':
        m = json.loads((RAW.parent / 'long-more.json').read_text('utf8')); ROOT = RAW.parents[3]; bits = lambda c: ''.join('1' if got[f'{c[0]}|{c[1]}|{c[2]}|{q}'][2] else '0' for q in range(len(FACTS)))
        import itertools
        tok = lambda k: m[k + '|0'][1]; out = {'model': 'Llama 3.1 8B', 'made': '2026-12-26', 'place': {f'{c[0]}|{c[2]}': [got[f'{c[0]}|{c[1]}|{c[2]}|0'][1], bits(c)] for c in PLACE + [(0, 150, .5), (4, 150, .5)]},
               'order': {''.join(o): [tok('order|' + ''.join(o)), ''.join('1' if right(q, m[f"order|{''.join(o)}|{q}"][0]) else '0' for q in range(20)), [m[f"order|{''.join(o)}|{q}"][0] for q in range(20)]] for o in itertools.permutations('rdq')},
               'form': {w: [tok('form|' + w), ''.join('1' if formed(m[f'form|{w}|{q}'][0]) else '0' for q in range(20)), [m[f'form|{w}|{q}'][0] for q in range(20)]] for w in ('first', 'last', 'both')}, 'rule': FORM, 'sys': SYS, 'questions': [f[0] for f in FACTS], 'answers': [f[2] for f in FACTS]}
        f = ROOT / 'data/context-whatfirst.json'; f.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), 'utf8'); print('saved', f.stat().st_size)
        def runs(name, q, mask): a = [m[f'{name}|{mask}|{s}'] for s in (1, 2, 3)]; return [a[0][1], [x[0] for x in a], ''.join('r' if right(q, x[0]) else 'w' for x in a)]
        out = {'model': 'Llama 3.1 8B', 'made': '2026-12-26', 'grid': {f'{c[0]}|{c[1]}': [got[f'{c[0]}|{c[1]}|{c[2]}|0'][1], bits(c)] for c in AMOUNT + MIX}, 'clean': {n: {'q': FACTS[q][0], 'answer': FACTS[q][2], 'notes': eight(q), 'order': o, 'a': [runs(n, q, k) for k in range(256)]} for n, (q, o) in CLEAN.items()}}
        f = ROOT / 'data/context-toomuch.json'; f.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), 'utf8'); print('saved', f.stat().st_size)
