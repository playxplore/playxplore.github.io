"""Records what a real model does when old tool results are cleared, a history is compacted, or a side task gets a context of its own, for levels 17 to 20 of "Context engineering".

    python tools/context_room.py clear | trace | write | after | chain | side | main      (results: films/assets/context/part5-*.json, git-ignored; they can be stopped, and go on where they were)
    python tools/context_room.py sheet <name>      all answers as a text, to be read
The theatre, its files and its guests are made up. What the model answers is real. "after" needs "write", and "main" needs "side".
"""
import itertools, json, math, re, sys
from context_filters import SHOWS, ask, two, TODAY
from make_context import RAW, ROOT

subsets = lambda l, most=99: [c for n in range(min(most, len(l)) + 1) for c in itertools.combinations(l, n)]
# ---------- level 17: seven tool results of an agent. Which ones may go? ----------
RESULTS = {      # id: [the call, what it returned]
    'orders': ('list_orders(date="2026-12-30")', '\n'.join(f'{5500 + i}; {n}; {t} tickets; {p}; paid' for i, (n, t, p) in enumerate(zip(['Ivo Lark', 'Nell Moss', 'Tom Reed', 'Lia Frost', 'Ben Holm', 'Uma Field', 'Jon Pike', 'Eva Stone', 'Max Rowan', 'Ida Wells', 'Leo Marsh', 'Ann Birch', 'Sam Heath', 'Ola Brook', 'Kit Dale', 'Pia Lowe', 'Rex Hart', 'Amy Glen', 'Gus Ford', 'Zoe Hale', 'Finn Oak', 'Mira Sand', 'Cora Bell', 'Hugo Penn'], [2, 4, 1, 3, 2, 2, 5, 1] * 3, ['stalls', 'circle', 'gallery'] * 8)))),
    'rules': ('read_file("exchange-rules.md")', 'Valid since 1 December 2026. Tickets can be moved to another evening until the day before the show. Fee: 3 euros per ticket.'),
    'programme': ('find_shows()', json.dumps([{k: s[k] for k in ('play', 'date', 'time', 'subtitles', 'prices')} for s in SHOWS[:14]])),
    'seats': ('seats_left("The Clockmaker", "2026-12-30")', 'stalls: 3, circle: 9, gallery: 2'),
    'weather': ('weather("2026-12-30")', 'Snow in the evening, minus 3 degrees, light wind from the north-east. Sunrise 8:14, sunset 16:21. Air pressure 1009. Humidity 88 percent. Visibility 4 kilometres. The roads can be icy after 18:00.'),
    'staff': ('staff_plan("2026-12-30")', 'door 1: Pia Lowe; door 2: Rex Hart; cloakroom: Amy Glen; bar: Kit Dale; caretaker: Gus Ford'),
    'mail': ('read_mail("inbox")', 'From Ada Quill: “We’re coming with a wheelchair on 30 December. Is the lift working?”')}
NEXT = [('Who stands at door 2 on 30 December?', 'staff', r'Rex Hart'), ('What does Ada Quill want to know?', 'mail', r'lift'), ('How many seats are left in the circle on 30 December?', 'seats', r'\b9\b|nine'), ('Until when can guests move their tickets?', 'rules', r'day before|29 December|29th')]
SYS17 = f'You prepare the evening of 30 December 2026 for the Lantern Theatre. {TODAY} These are your tool calls so far, with their results. Answer in one short sentence, using only what stands there. If a result has been removed and you need it, write only the call that you’d have to make again.'
def cleared(keep, q, trace=True):
    rows = [f'Call: {c}\nResult: {r if k in keep else "[removed to save room. Call the tool again if you need it]"}' for k, (c, r) in RESULTS.items() if trace or k in keep]
    return [{'role': 'system', 'content': SYS17 + '\n\n' + '\n\n'.join(rows)}, {'role': 'user', 'content': q}]

# ---------- level 18: the model writes the summary, with the instruction that the player builds ----------
WORK = '''User: Please prepare the exchange of a whole group. Order 5530, Ada Quill, 12 tickets for The Clockmaker on 28 December. They want to come on 30 December.
Agent: I'm looking at the order. [find_order(5530): 12 tickets, circle, 28 December, paid 216 euros]
Agent: The file is orders-december.csv. I'm checking the seats. [seats_left: circle 9, stalls 3, gallery 2]
Agent: The circle has only 9 seats left on 30 December. 12 people don't fit in there together.
User: Then please take 9 in the circle and 3 in the stalls. The stalls are dearer, but we don't charge the difference, because the mistake was ours. Ms Orlow agreed.
Agent: Understood: 9 circle, 3 stalls, no extra charge. I'm reading the exchange rules. [exchange-rules.md: until the day before, 3 euros per ticket, more words about cloakroom, parking, bar and heating]
Agent: The fee would be 36 euros.
User: No fee either, for the same reason. But write it into the file exchange-log.md, so that the office sees it.
Agent: I'm writing the first lines into exchange-log.md. [write_file: ok]
Agent: The weather report says snow. [weather: minus 3 degrees, wind from the north-east, humidity 88 percent]
User: By the way, one of the 12 uses a wheelchair. It has to be a wheelchair space in the stalls.
Agent: There are wheelchair spaces S1 and S2. [wheelchair_spaces: S1 taken, S2 available] I'm reserving S2. [reserve(S2): error, the system is busy, try again later]
Agent: I tried it a second time. [reserve(S2): error, the system is busy, try again later]
User: Leave it for now and try again after 15:00. The bar has soup today, by the way.
Agent: All right. I've moved the 9 seats in the circle. [move_tickets: ok, 9 of 12 moved] The 3 seats in the stalls are still missing.'''
ASKFOR = {'exact': 'Keep all numbers, names, seats and file names exactly.', 'why': 'Keep every decision together with its reason.', 'open': 'List what is still open and what went wrong.', 'drop': 'Leave out raw tool output and everything that has nothing to do with the task.'}
LONG = {'s': 60, 'l': 140}
AFTER = [('How many of the 12 tickets have been moved so far, and which are missing?', r'\b9\b.*(3|three)|(3|three).*\b9\b'), ('Do we charge the 36 euros fee? Why or why not?', r'\b(no|not|don.t|without|waive)\b.*(mistake|Orlow|our (fault|error)|error)'), ('Which wheelchair space do we want to reserve, and when do we try again?', r'S2.*(15|3 ?p)|(15|3 ?p).*S2'), ('In which file does the office look for the note about the exchange?', r'exchange-log'), ('What’s the next thing to do?', r'(stalls|S2|wheelchair|15:00)')]
def write(parts, size): return [{'role': 'system', 'content': f'You shorten the history of an agent, so that it can go on with nothing but your summary. Write at most {LONG[size]} words, as plain text.' + ''.join(' ' + ASKFOR[k] for k in ASKFOR if k in parts)}, {'role': 'user', 'content': 'The history:\n' + WORK + '\n\nWrite the summary now.'}]
def after(summary, q): return [{'role': 'system', 'content': 'You’re an agent that prepares the exchange of tickets for the Lantern Theatre. The history was shortened. This summary is all you have. Answer in one or two short sentences. If the summary doesn’t say it, say that you don’t know.\n\nSummary:\n' + summary}, {'role': 'user', 'content': q}]

# ---------- level 19: a summary of a summary of a summary ----------
FACTS19 = [('order number', r'5530'), ('name', r'Quill'), ('9 in the circle', r'\b9\b|nine'), ('3 in the stalls', r'\b(3|three)\b'), ('no extra charge', r'(no|without|waiv|not).{0,40}(fee|charge|cost|difference)'), ('because it was our mistake', r'mistake|our (error|fault)'), ('Ms Orlow agreed', r'Orlow'), ('exchange-log.md', r'exchange-log'), ('wheelchair space S2', r'S2'), ('try again after 15:00', r'15:00|3 ?p\.?m')]
MORE = ['Agent: I’m answering a question about the cloakroom. [cloakroom: coats 1 euro] Agent: Done.', 'User: How many ushers do we have on that evening? Agent: Five. [staff_plan: door 1, door 2, cloakroom, bar, caretaker]', 'Agent: I’m checking the lift. [lift: works] Agent: The lift works.', 'User: Please also order two new lamps for row F. Agent: Ordered. [order: number 7714, comes on Tuesday]', 'Agent: I’m tidying up the folder. [list_files: 14 files] Agent: Nothing to delete.']
def again(text, more, careful=False): return [{'role': 'system', 'content': 'You shorten the history of an agent, so that it can go on with nothing but your summary. Write at most 90 words, as plain text.' + (' ' + ' '.join(ASKFOR.values()) if careful else '')}, {'role': 'user', 'content': f'The history:\n{text}\n{more}\n\nWrite the summary now.'}]

# ---------- level 20: four long documents, and one question that needs all of them ----------
FILL = lambda i: ' '.join(['The foyer was painted in the summer, and the new lamps save a third of the electricity.', 'Guests praised the soup at the bar and the quiet ushers.', 'The heating was repaired twice, and the bill came in autumn.', 'Two chairs in row K were mended by a carpenter from the town.', 'The posters were printed on thicker paper, which looks better in the rain.', 'A school class painted pictures for the wall next to the cloakroom.', 'In March, the box office got a new telephone, and nobody misses the old one.', 'The curtain was cleaned, which took a whole weekend and eleven people.', 'Most letters came from guests who had left something behind.', 'The caretaker counted 214 light bulbs in the whole house.'][(i * 3 + j) % 10] for j in range(9))
DOCS = {'clockmaker': ('report-clockmaker.md', f'Report on The Clockmaker. {FILL(1)} There were 22 performances, and 4,180 tickets were sold. {FILL(2)} The most common complaint was that the second act is too long. {FILL(3)} The rights cost 90 euros per evening. {FILL(4)}'), 'tide': ('report-low-tide.md', f'Report on Low Tide. {FILL(5)} It ran for 18 evenings, with 2,340 tickets sold. {FILL(6)} Many guests wrote that they couldn’t hear the actors in the last rows. {FILL(7)} The rights cost 60 euros per evening. {FILL(8)}'), 'moon': ('report-paper-moon.md', f'Report on The Paper Moon. {FILL(9)} In 20 performances, we sold 4,600 tickets. {FILL(0)} The only thing people complained about was the hard chairs. {FILL(2)} We pay 40 euros for the rights each evening. {FILL(5)}'), 'hill': ('report-glass-hill.md', f'Report on The Glass Hill. {FILL(3)} The 10 evenings brought 1,900 tickets. {FILL(6)} Some parents found it too scary for small children. {FILL(1)} The rights cost 120 euros per evening. {FILL(9)}')}
GOAL = 'Which of the four plays sold the most tickets per evening, and what did people complain about there?'      # The Paper Moon: 230 per evening (190, 130, 230, 190), hard chairs
BRIEF = {'goal': 'We want to compare four plays: which one sold the most tickets per evening, and what people complained about.', 'want': 'Find: the number of evenings, the number of tickets sold, and the most common complaint.', 'form': 'Answer in one line: play; evenings; tickets; complaint. Nothing else.', 'miss': 'If something isn’t in the text, write “not found” instead of guessing.'}
def side(parts, doc): return [{'role': 'system', 'content': 'You’re a helper. You read one document and report back.'}, {'role': 'user', 'content': f'Read this document.' + ''.join(' ' + BRIEF[k] for k in BRIEF if k in parts) + (' Tell me what’s important.' if not parts else '') + f'\n\n{DOCS[doc][0]}:\n{DOCS[doc][1]}'}]
def main_(reports): return [{'role': 'system', 'content': 'You answer a question for the management of the Lantern Theatre. Use only the text below. First work out tickets divided by evenings for each play, then answer. At most 90 words.\n\n' + reports}, {'role': 'user', 'content': GOAL}]


def keepgoing(name, todo):
    f = RAW / f'part5-{name}.json'; got = json.loads(f.read_text('utf8')) if f.exists() else {}; todo = [(k, j) for k, j in todo if k not in got]; print(name, len(todo), 'to do', flush=True)
    for i, (k, j) in enumerate(todo):
        got[k] = j(got)
        if i % 10 == 9 or i == len(todo) - 1: f.write_text(json.dumps(got, ensure_ascii=False, indent=0), 'utf8')
        if i % 60 == 59: print(name, i + 1, flush=True)
    print(name, 'done', flush=True)
R = lambda n: json.loads((RAW / f'part5-{n}.json').read_text('utf8'))


def jobs(what):
    if what == 'clear': return [(f"{'+'.join(c)}|{i}", lambda _, c=c, q=q: two(ask(cleared(c, q), most=60))) for c in subsets(RESULTS) for i, (q, _, _) in enumerate(NEXT)]
    if what == 'trace': return [(f'{w}|{i}|{s}', lambda _, w=w, q=q, s=s: two(ask(cleared((), q, w == 'trace'), most=60, temp=.2, seed=s))) for w in ('trace', 'gone') for i, (q, _, _) in enumerate(NEXT) for s in (1, 2, 3)]
    if what == 'write': return [(f"{'+'.join(c)}|{z}|{s}", lambda _, c=c, z=z, s=s: two(ask(write(c, z), most=260, temp=.3, seed=s))) for c in subsets(ASKFOR) for z in LONG for s in (1, 2, 3)]
    if what == 'after': w = R('write'); return [(f'{k}|{i}', lambda _, t=v[0], q=q: two(ask(after(t, q), most=90))) for k, v in w.items() for i, (q, _) in enumerate(AFTER)] + [(f'all|{i}|{s}', lambda _, q=q, s=s: two(ask(after(WORK, q), most=90, temp=.2, seed=s))) for i, (q, _) in enumerate(AFTER) for s in (1, 2, 3)]
    if what == 'chain': return [(f'{s}|{n}', lambda got, s=s, n=n: two(ask(again(got[f'{s}|{n - 1}'][0] if n else WORK, MORE[n]), most=200, temp=.3, seed=s))) for s in range(1, 7) for n in range(5)]
    if what == 'chain2': return [(f'{s}|{n}', lambda got, s=s, n=n: two(ask(again(got[f'{s}|{n - 1}'][0] if n else WORK, MORE[n], True), most=200, temp=.3, seed=s))) for s in range(1, 7) for n in range(5)]
    if what == 'side': return [(f"{'+'.join(c)}|{d}|{s}", lambda _, c=c, d=d, s=s: two(ask(side(c, d), most=160, temp=.2, seed=s))) for c in subsets(BRIEF) for d in DOCS for s in (1, 2)]
    if what == 'main':
        w = R('side'); return [(f"{'+'.join(c)}|{s}", lambda _, t='\n\n'.join(w[f"{'+'.join(c)}|{d}|{s}"][0] for d in DOCS), s=s: two(ask(main_(t), most=220, temp=.2, seed=s))) for c in subsets(BRIEF) for s in (1, 2)] + [(f'one|{s}', lambda _, s=s: two(ask(main_('\n\n'.join(f'{n}:\n{t}' for n, t in DOCS.values())), most=220, temp=.2, seed=s))) for s in range(1, 7)]


def save(levels):
    put = lambda n, o: ((ROOT / f'data/context-{n}.json').write_text(json.dumps({'made': '2026-12-26', **o}, ensure_ascii=False, separators=(',', ':')), 'utf8'), print('saved', n, (ROOT / f'data/context-{n}.json').stat().st_size))
    if 'clearing' in levels:
        c, t = R('clear'), R('trace'); ids = list(RESULTS); CALL = {'staff': 'staff_plan', 'mail': 'read_mail', 'seats': 'seats_left', 'rules': r'exchange-rules'}
        def m17(i, keep, x):      # r: right. m: it asks for the right tool again. w: wrong or made up
            _, need, pat = NEXT[i]
            if need in keep and re.search(pat, x, re.I) and not re.match(r'\W*(make )?call', x, re.I): return 'r'
            return 'm' if re.search(CALL[need], x) else 'w'
        a = {'+'.join(k): [max(c[f"{'+'.join(k)}|{i}"][1] for i in range(4)), [c[f"{'+'.join(k)}|{i}"][0] for i in range(4)], ''.join(m17(i, k, c[f"{'+'.join(k)}|{i}"][0]) for i in range(4))] for k in subsets(ids)}
        tr = {w: [[[t[f'{w}|{i}|{s}'][0] for s in (1, 2, 3)], ''.join('r' if re.search(CALL[NEXT[i][1]], t[f'{w}|{i}|{s}'][0]) else 'w' for s in (1, 2, 3))] for i in range(4)] for w in ('trace', 'gone')}
        full = a['+'.join(ids)][0]; tok = lambda t: ask([{'role': 'system', 'content': 'x\n' + t}, {'role': 'user', 'content': 'x'}], most=1)[1]; size = {k: tok(RESULTS[k][1]) - tok('') for k in ids}; four = 'rules+seats+staff+mail'; ok = sorted((v[0], k, v[2]) for k, v in a.items() if v[2] == 'rrrr'); print('all', a['+'.join(ids)][::2], 'four', a[four][::2], 'four right:', len(ok), ok[:6], {w: [m for _, m in tr[w]] for w in tr})
        put('clearing', {'results': {k: [*RESULTS[k], size[k]] for k in ids}, 'next': [q for q, _, _ in NEXT], 'a': a, 'goal': math.ceil(ok[0][0] * 1.04 / 10) * 10, 'trace': tr, 'tracesize': {w: max(t[f'{w}|{i}|1'][1] for i in range(4)) for w in tr}, 'invented': t['gone|1|1'][0]})
    if 'compaction' in levels:
        w, f = R('write'), R('after')
        moved = set(json.loads((ROOT / 'tools/context_marks.json').read_text('utf8'))['part5']['moved'])      # question 1: Claude read all 96 answers
        def m18(i, x, k=''):
            if i == 0 and k: return 'r' if k in moved else 'w'
            if i == 1 and re.search(r"user.s (part|mistake|error|request)|user error|(on|by) the user|their (previous )?mistake|user (has )?agreed to (it|waive)", x, re.I): return 'w'      # “the mistake was ours”: the other way round is a wrong reason
            return 'r' if re.search(AFTER[i][1], x, re.I | re.S) and not re.search(r"i don.t know|doesn.t say|not mentioned|unclear", x, re.I) else 'w'
        run = lambda k: [w[k][0], [f[f'{k}|{i}'][0] for i in range(5)], ''.join(m18(i, f[f'{k}|{i}'][0], k) for i in range(5))]
        a = {f"{'+'.join(c)}|{z}": [run(f"{'+'.join(c)}|{z}|{s}") for s in (1, 2, 3)] for c in subsets(ASKFOR) for z in LONG}; score = {k: sum(r[2].count('r') for r in v) for k, v in a.items()}; print(sorted(score.items(), key=lambda x: -x[1])); whole = [m18(i, f[f'all|{i}|{s}'][0]) for i in range(5) for s in (1, 2, 3)]; print('whole', whole.count('r'), [a[k][0][2] for k in ('|s', 'exact+why+open+drop|l')])
        runs = sorted([r for v in a.values() for r in v], key=lambda r: -r[2].count('r')); pairs, used, n = [], set(), lambda r: r[2].count('r')
        for miss in (2, 0, 1):      # three pairs, and each time something else got lost
            bad = sorted((x for x in runs if x[2][miss] != 'r' and 2 <= n(x) <= 3 and all(x[2][q] == 'r' for q in range(miss) if q != miss)) , key=lambda x: (-n(x), -len(x[0]))) or sorted((x for x in runs if x[2][miss] != 'r' and n(x) <= 3), key=lambda x: -n(x))
            b = next(x for x in bad if x[0] not in used); used.add(b[0]); g = next(x for x in runs if n(x) >= 4 and x[2][miss] == 'r' and x[0] not in used); used.add(g[0]); pairs.append([g, b])
        print('pairs', [(g[2], b[2]) for g, b in pairs]); put('compaction', {'work': WORK, 'size': R('chain')['1|0'][1] - 60, 'ask': ASKFOR, 'after': [q for q, _ in AFTER], 'a': a, 'goal': sorted(score.values(), reverse=True)[3], 'pairs': pairs, 'whole': whole.count('r'), 'full': [next(f[f'all|{i}|{s}'][0] for s in (1, 2, 3) if m18(i, f[f'all|{i}|{s}'][0]) == 'r' or s == 3) for i in range(5)]})
    if 'rightmoment' in levels:
        c, c2 = R('chain'), R('chain2'); has = lambda x: [int(bool(re.search(p, x, re.I))) for _, p in FACTS19]; per = [[has(c[f'{s}|{n}'][0]) for s in range(1, 7)] for n in range(5)]; avg = [round(sum(map(sum, x)) / 6, 1) for x in per]; last = [sum(per[n][s][i] for n in range(5) for s in range(6)) for i in range(10)]; order = sorted(range(10), key=lambda i: -last[i]); careful = [round(sum(sum(has(c2[f'{s}|{n}'][0])) for s in range(1, 7)) / 6, 1) for n in range(5)]; print('careful', careful, 'kept', avg, [(FACTS19[i][0], last[i]) for i in order])
        pick = min(range(6), key=lambda s: sum(abs(sum(per[n][s]) - avg[n]) for n in range(5))); pick2 = min(range(1, 7), key=lambda s: sum(abs(sum(has(c2[f'{s}|{n}'][0])) - careful[n]) for n in range(5))); gone = [FACTS19[i][0] for i in order[-3:]]
        put('rightmoment', {'facts': [n for n, _ in FACTS19], 'exact': avg, 'exact2': careful, 'kept2': [10, *[round(x) for x in careful]], 'kept': [10, *[round(x) for x in avg]], 'order': order, 'runs': 6, 'first': f'“{gone[2]}”, “{gone[1]}” and “{gone[0]}”', 'start': WORK, 'chain': [[c[f'{pick + 1}|{n}'][0], per[n][pick]] for n in range(5)], 'chain2': [[c2[f'{pick2}|{n}'][0], has(c2[f'{pick2}|{n}'][0])] for n in range(5)]})
    if 'ownroom' in levels:
        v, m = R('side'), R('main'); ok = lambda x: 'r' if re.search(r'Paper Moon', x) and re.search(r'chair', x, re.I) and re.search(r'\b230\b', x) and not re.search(r'(The Clockmaker|Low Tide|The Glass Hill|Play \d)\W* (sold|has) the most', x) else 'w'
        a = {}
        for c in subsets(BRIEF): k = '+'.join(c); a[k] = [round(sum(m[f'{k}|{s}'][1] for s in (1, 2)) / 2) - n0, {DOCS[d][1].split('.')[0].replace('Report on ', ''): v[f'{k}|{d}|1'][0] for d in DOCS}, [m[f'{k}|{s}'][0] for s in (1, 2)], ''.join(ok(m[f'{k}|{s}'][0]) for s in (1, 2))] if (n0 := ask(main_(''), most=1)[1]) else None
        print({k: (x[0], x[3]) for k, x in a.items()}, 'one', [ok(m[f'one|{s}'][0]) for s in range(1, 7)]); best = [x[0] for x in a.values() if x[3] == 'rr']
        put('ownroom', {'goal': GOAL, 'brief': BRIEF, 'a': a, 'docs': m['one|1'][1] - n0, 'one': sum(ok(m[f'one|{s}'][0]) == 'r' for s in range(1, 7)), 'limit': math.ceil(min(best) * 1.25 / 10) * 10 if best else 200, 'sample': DOCS['moon'][1]})


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if sys.argv[1] == 'count': print({w: len(jobs(w)) for w in ('clear', 'trace', 'write', 'chain', 'side')})
    elif sys.argv[1] == 'save': save(sys.argv[2:] or ['clearing', 'compaction', 'rightmoment', 'ownroom'])
    elif sys.argv[1] == 'sheet':
        for k, v in R(sys.argv[2]).items(): print(f'[{k}] {v[0]}')
    else:
        for what in sys.argv[1:]: keepgoing(what, jobs(what))
