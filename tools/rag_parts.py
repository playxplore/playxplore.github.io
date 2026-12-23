"""The real answers and numbers for stations 3 to 11 of the RAG course. Run it through make_rag.py, which has the models."""
import itertools, json, math, re
import numpy as np

# ---------- station 3, chunks: two pages, cut at these places. Every run of neighbouring parts could become a chunk ----------
CUT = {
    'boats': (['From April to September, boats leave Tindle Island at 9:00, 12:00 and 17:45.', 'On Sundays the last boat leaves early,', 'at 15:30,', 'because the whole crew sings in the village choir.', 'Be at the pier ten minutes before.', 'A ticket costs 6 shells.'],
              [("When does the last boat leave on Sundays?", r'15:30|3:30'), ("How much is a boat ticket?", r'6 shells|six shells'), ("Why does the last boat leave early on Sundays?", r'choir|sing')]),
    'lost': (['Did you lose something?', 'Odile, the lighthouse keeper,', 'keeps everything that people find in a blue chest behind the lighthouse.', 'She looks after it for 40 days.', 'After that, it goes to the school\'s costume box.'],
             [("Who keeps the things that people lose?", r'odile'), ("For how many days are lost things kept?", r'40|forty'), ("Where do lost things go after 40 days?", r'costume')]),
}


NOT = r"unfortunately|no information|not mention|n't mention|not provide|n't provide|not specif(?!y that)|n't specif(?!y that)|not explicitly|n't explicitly"
def right(good, a): return int(bool(re.search(good, a, re.I)) and not re.search(NOT, a, re.I))


def chunks(ask, vec, save, book, rules):
    out = []
    for page, (parts, asks) in CUT.items():
        runs = [(i, j) for i in range(len(parts)) for j in range(i, len(parts))]; V = {r: vec(' '.join(parts[r[0]:r[1] + 1])) for r in runs}; qs = []
        for q, good in asks:
            u = vec(q); rows = {}
            for r in runs:
                a = ask(rules, f"From the handbook of {book['island']}\n{' '.join(parts[r[0]:r[1] + 1])}\n\nQuestion: {q}"); rows[f'{r[0]}-{r[1]}'] = [round(float(u @ V[r]), 3), a, right(good, a)]
            qs.append({'q': q, 'runs': rows})
        out.append({'page': page, 'parts': parts, 'asks': qs})
    save('chunks', out)
    for p in out:
        n = len(p['parts']); best = []
        for cuts in range(2 ** (n - 1)):
            edges = [0] + [i + 1 for i in range(n - 1) if cuts >> i & 1] + [n]; rr = [(edges[i], edges[i + 1] - 1) for i in range(len(edges) - 1)]; ok = 0; words = 0
            for q in p['asks']:
                b = max(rr, key=lambda r: q['runs'][f'{r[0]}-{r[1]}'][0]); ok += q['runs'][f'{b[0]}-{b[1]}'][2]; words += len(' '.join(p['parts'][b[0]:b[1] + 1]).split())
            best.append((ok, -words, rr))
        best.sort(reverse=True); print(p['page'], 'of', len(best), 'cuts, all right:', sum(b[0] == len(p['asks']) for b in best)); [print('  ', b) for b in best[:4]]; print('   none:', best and [b for b in best if len(b[2]) == 1], 'all:', [b for b in best if len(b[2]) == n])


# ---------- station 4, meaning as numbers: two words steer a question to a page ----------
WORDS = ['puppy', 'ferry', 'snow', 'sunshine', 'hungry', 'tired', 'missing', 'tower', 'wild animals', 'beach', 'climb', 'dessert']
LAND = ["Where can my puppy get a drink?", "I'm hungry. Where can I get a hot meal?", "I need a place to sleep.", "Someone found my umbrella. Where is it now?", "Do ferries go in the snow?", "How high is the tower?", "Can I get close to the wild animals on the sand?", "I lost my hat on Tindle Island. Where should I look for it?"]


def vectors(ask, vec, save, book, rules):
    P = [vec(f"{p['title']}. {p['text']}") for p in book['pages']]; ids = [p['id'] for p in book['pages']]; M = np.array(P)
    C = M - M.mean(0); _, _, B = np.linalg.svd(C, full_matrices=False)
    near = lambda t: [round(float(x), 3) for x in M @ vec(t)]
    pairs = {'+'.join(map(str, c)): near('Tell me about ' + ' and '.join(WORDS[i] for i in c) + '.') for c in itertools.combinations(range(len(WORDS)), 2)}
    save('vectors', {'pages': ids, 'words': WORDS, 'pairs': pairs, 'asks': [{'q': q, 'near': near(q)} for q in LAND], 'first': [round(float(x), 3) for x in vec(LAND[7])[:24]], 'between': [[round(float(x), 3) for x in r] for r in M @ M.T]})
    hit = {}
    for k, v in pairs.items(): hit.setdefault(ids[int(np.argmax(v))], []).append('+'.join(WORDS[int(i)] for i in k.split('+')))
    [print(' ', i, len(hit.get(i, [])), hit.get(i, [])[:9]) for i in ids]; [print(' ', q, ids[int(np.argmax(near(q)))], sorted(near(q))[::-1][:3]) for q in LAND]


# ---------- station 6, search: every sentence of the handbook is a piece ----------
NET = [("When does the last boat leave on a Sunday in July?", ['On Sundays the last boat leaves early']), ("What can I eat on the island, and until when?", ['It serves fish soup']), ("Where can my dog go, and where not?", ['Dogs are welcome', "They can't go up", 'Near the seals they must', 'Next to the door']),
       ("I missed the last boat. Where can I sleep?", ['If you miss the last boat', 'There is one guesthouse']), ("When can I visit the lighthouse?", ['You can visit it from'])]


def pieces(book): return [{'page': p['id'], 'text': s.strip()} for p in book['pages'] for s in re.split(r'(?<=[.?!]) ', p['text'])]


def search(ask, vec, save, book, rules):
    L = pieces(book); title = {p['id']: p['title'] for p in book['pages']}; V = np.array([vec(f"{title[x['page']]}. {x['text']}") for x in L]); out = []
    for q, need in NET:
        s = V @ vec(q); want = [i for i, x in enumerate(L) if any(x['text'].startswith(n) for n in need)]; assert len(want) == len(need), (q, want); order = [int(i) for i in np.argsort(-s)]
        ans = {}
        for k in (1, 2, 3, 5, 8, 12): ans[k] = ask(rules, f"From the handbook of {book['island']}\n" + '\n'.join(f"{title[L[i]['page']]}: {L[i]['text']}" for i in order[:k]) + f"\n\nQuestion: {q}")
        out.append({'q': q, 'need': want, 'near': [round(float(x), 3) for x in s], 'answers': ans}); print(' ', q, 'needed at place', [order.index(i) + 1 for i in want], [round(float(s[i]), 3) for i in want]); [print('    ', k, a) for k, a in ans.items()]
    save('search', {'pieces': L, 'asks': out})


# ---------- station 7, words and meaning ----------
MIX = ["Who is Bram?", "What is The Knot?", "Where can I get a hot meal?", "Is there a place to spend the night?", "What happens in Odile's chest?", "Can I take my puppy up the tower?", "How much is 6 shells?", "Do ferries sail when it storms?", "When are the pups born?", "What was built in 1871?", "I left my jacket somewhere. Who has it?", "Can I pitch a tent?"]
MIXED = ['cafe', 'sleep', 'cafe', 'sleep', 'lost', 'dogs', 'boats', 'winter', 'seals', 'lighthouse', 'lost', 'sleep']


def bm25(docs):
    tok = lambda t: re.findall(r"[a-z0-9:]+", t.lower().replace("'s", '')); D = [tok(d) for d in docs]; avg = sum(map(len, D)) / len(D); idf = lambda w: math.log(1 + (len(D) - (n := sum(w in d for d in D)) + 0.5) / (n + 0.5))
    one = lambda w, d: idf(w) * d.count(w) * 2.5 / (d.count(w) + 1.5 * (0.25 + 0.75 * len(d) / avg)); return tok, one, D


def keywords(ask, vec, save, book, rules):
    docs = [f"{p['title']}. {p['text']}" for p in book['pages']]; ids = [p['id'] for p in book['pages']]; tok, one, D = bm25(docs); M = np.array([vec(d) for d in docs]); out = []
    for q, page in zip(MIX, MIXED):
        words = {w: [round(one(w, d), 2) for d in D] for w in dict.fromkeys(tok(q))}; b = np.array(list(words.values())).sum(0); s = M @ vec(q); out.append({'q': q, 'page': page, 'words': words, 'near': [round(float(x), 3) for x in s]})
        n = lambda v: (v - v.min()) / max(1e-9, v.max() - v.min()); good = [a for a in range(11) if ids[int(np.argmax((1 - a / 10) * n(b) + a / 10 * n(s)))] == page]; print(f"  {q:45} words:{ids[int(np.argmax(b))] if b.max() > 0 else '-':10} meaning:{ids[int(np.argmax(s))]:10} want:{page:10} good dials {good}")
    save('keywords', {'pages': ids, 'asks': out})


# ---------- station 8, a second look: Llama gets the closest pieces side by side and picks the most useful one, three times ----------
AGAIN = [("I lost my hat on the beach. Where should I look for it?", [21]), ("What can I pay with at the café?", [19]), ("Will the boat go when there are big waves?", [7]), ("What can I eat on the island?", [17]), ("What does the boat trip cost for my dog?", [12]), ("I missed the last boat. Where can I sleep?", [28])]
PICK = 'You get a question and some numbered lines. Which line helps most to answer the question? Reply with its number only.'


def rerank(ask, vec, save, book, rules):
    L = pieces(book); title = {p['id']: p['title'] for p in book['pages']}; V = np.array([vec(f"{title[x['page']]}. {x['text']}") for x in L]); out = []
    for q, need in AGAIN:
        s = V @ vec(q); order = [int(i) for i in np.argsort(-s)][:10]; picks = {}
        for n in (3, 5, 8, 10):
            left, got = order[:n], []
            while left and len(got) < 3:
                a = ask(PICK, f"Question: {q}\n\n" + '\n'.join(f"{k + 1}. {title[L[i]['page']]}: {L[i]['text']}" for k, i in enumerate(left)) + '\n\nNumber:', 5); m = re.search(r'\d+', a); got.append(left.pop(min(len(left) - 1, max(0, int(m[0]) - 1)) if m else 0))
            picks[n] = got
        out.append({'q': q, 'need': need, 'order': order, 'near': [round(float(s[i]), 3) for i in order], 'picks': picks}); print(' ', q, 'first search: place', order.index(need[0]) + 1, picks)
    save('rerank', {'pieces': L, 'asks': out})


# ---------- station 9, the prompt: every way to pack it ----------
RULE = 'Use only the pages below. If they do not answer the question, say so.'; SHORT = 'Answer in one or two short sentences.'
PACK = [("It's a Sunday in July. When does the last boat leave, and where can I sleep if I miss it?", ['boats', 'sleep', 'winter', 'lost'], [r'15:30', r'knot|bell|bed']), ("Can my dog come on the boat, and can it go up the lighthouse?", ['dogs', 'lighthouse', 'boats', 'seals'], [r'free|welcome|yes', r"can't|cannot|not|steep"]), ("Is the water at the north beach safe for swimming?", ['seals', 'cafe', 'lighthouse', 'boats'], [r"^(?!.*unsafe)(?!.*recommend).*(no information|not mention|n't mention|not answer|not specif)"])]


def augment(ask, vec, save, book, rules):
    P = {p['id']: p for p in book['pages']}; out = []
    for q, offer, good in PACK:
        rows = {}
        for rule in (0, 1):
            for n in range(5):
                for c in itertools.combinations(range(4), n):
                    body = '\n\n'.join(filter(None, [RULE if rule else '', '\n\n'.join(f"Page: {P[offer[i]]['title']}\n{P[offer[i]]['text']}" for i in c), f'Question: {q}'])); a = ask(SHORT, body); rows[f"{rule}:{''.join(map(str, c))}"] = [a, int(all(re.search(g, a, re.I) for g in good))]
        nothing = ask(SHORT, RULE + '\n\n' + '\n\n'.join(f"Page: {P[i]['title']}\n{P[i]['text']}" for i in offer[:2])); out.append({'q': q, 'offer': offer, 'rows': rows, 'noq': nothing}); print(' ', q); [print('    ', k, v) for k, v in rows.items() if len(k) < 5]
    save('augment', {'rule': RULE, 'asks': out})


# ---------- station 10, the answer: Llama writes with the source of each sentence ----------
TELL = [("What should I know before I visit the lighthouse with my dog and my five-year-old?", ['lighthouse', 'dogs']), ("I want to see the seals and eat something afterwards. What should I know?", ['seals', 'cafe']), ("I'm staying until the last boat on Sunday in summer. What if I miss it?", ['boats', 'sleep'])]


def answer(ask, vec, save, book, rules):
    P = {p['id']: p for p in book['pages']}; out = []
    for q, use in TELL:
        L = [{'page': i, 'text': s} for i in use for s in re.split(r'(?<=[.?!]) ', P[i]['text'])]; sheet = '\n'.join(f"[{n + 1}] {x['text']}" for n, x in enumerate(L))
        a = ask('Answer in three or four short sentences. Use only the numbered lines. After every sentence, write the number of the line it comes from, like [3].', f"From the handbook of {book['island']}\n{sheet}\n\nQuestion: {q}", 180); free = ask('You are a helpful assistant. Answer in three short sentences.', f"{q} I am on {book['island']}.", 150)
        out.append({'q': q, 'lines': L, 'answer': a, 'free': free}); print('\n ', q, '\n   ', a, '\n    FREE:', free); print('   ', sheet.replace('\n', '\n    '))
    save('answer', out)


# ---------- station 11, when it goes wrong: what the writer says behind each broken part ----------
def checks(ask, vec, save, book, rules):
    P = {p['id']: p for p in book['pages']}; t = lambda i: f"Page: {P[i]['title']}\n{P[i]['text']}"; head = f"From the handbook of {book['island']}\n"; r = {}
    old = P['boats']['text'].replace('6 shells', '4 shells'); r['old'] = ask(rules, f"{head}Page: Boats in summer\n{old}\n\nQuestion: What does a boat ticket cost?"); r['new'] = ask(rules, f"{head}{t('boats')}\n\nQuestion: What does a boat ticket cost?")
    r['cut'] = ask(rules, f"{head}After that, it goes to the school's costume box.\n\nQuestion: For how many days are lost things kept?"); r['cutok'] = ask(rules, f"{head}{t('lost')}\n\nQuestion: For how many days are lost things kept?")
    r['find'] = ask(rules, f"{head}{t('boats')}\n\nQuestion: I lost my hat on Tindle Island. Where should I look for it?"); r['findok'] = ask(rules, f"{head}{t('lost')}\n\nQuestion: I lost my hat on Tindle Island. Where should I look for it?")
    q = 'Does the island have a swimming pool?'; r['pack'] = ask('You are a helpful assistant. Answer in one short sentence, and always give a clear yes or no.', f"{q} I am on {book['island']}."); r['packok'] = ask(rules, f"{head}{t('sleep')}\n\n{t('seals')}\n\nQuestion: {q}")
    q = 'Is the lighthouse white?'; r['write'] = ask('Answer in one short sentence.', q + f" I mean the one on {book['island']}."); r['writeok'] = ask(rules, f"{head}{t('lighthouse')}\n\nQuestion: {q}")
    [print(f'  {k}: {v}') for k, v in r.items()]; save('checks', r)


PARTS = {f.__name__: f for f in (chunks, vectors, search, keywords, rerank, augment, answer, checks)}
