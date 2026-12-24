"""Records real drafts for the course "LangChain & LangGraph", level "Back to the desk": a language model on this PC writes a headline, plain code checks it,
and the model gets the criticism back, up to ten rounds. Needs Ollama with llama3.1.   python tools/make_news_runs.py   ->  data/news.json"""
import json, urllib.request, pathlib, sys, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
MODEL, WIDE, ROUNDS, RUNS = 'llama3.1', 30, 10, 6
# (id, tip, the place that has to be in the headline)
TIPS = [('scissors', 'Somebody bought very big scissors yesterday, in the shop on Fold Street.', 'Fold Street'), ('gold', 'A woman found a strip of gold paper on her balcony at the harbour.', 'harbour'), ('kite', 'A kite was found on the roof of the school, with a yellow scrap stuck to its tail.', 'school'),
        ('ladder', 'The very long ladder of the fire station has been missing since the evening.', 'fire station'), ('glue', 'The night guard at the glue factory saw somebody carry away something round and bright.', 'glue factory'), ('clock', 'The town clock stopped at 23:05, five minutes before the sun was gone.', 'clock'),
        ('tram', 'The driver of the last tram saw yellow paper scraps on the bridge.', 'bridge'), ('orchestra', 'The orchestra at the opera house plays on, although it is dark.', 'opera house')]


def ask(messages, seed):
    body = json.dumps({'model': MODEL, 'messages': messages, 'stream': False, 'options': {'temperature': .8, 'seed': seed, 'num_predict': 40}}).encode()
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:11434/api/chat', body, {'Content-Type': 'application/json'}), timeout=120) as r: return json.load(r)['message']['content']


def clean(t): return re.sub(r'\s+', ' ', t.strip().splitlines()[0]).strip(' "“”*')
def check(t, place):
    """The editor's three rules, in plain code."""
    out = []
    if len(t) > WIDE: out.append('long')
    if place.lower() not in t.lower(): out.append('place')
    if '!' in t: out.append('shout')
    return out
def criticism(t, bad, place):
    say = {'long': f'It has {len(t)} characters, but only {WIDE} fit into the frame.', 'place': f'It does not name the place: {place}.', 'shout': 'It has an exclamation mark.'}
    return f'Your headline was: {t}\n' + ' '.join(say[b] for b in bad) + ' Write a better one. Answer only with the headline.'


def main():
    out = []
    for id, tip, place in TIPS:
        runs = []
        for run in range(RUNS):
            talk = [{'role': 'system', 'content': 'You write headlines for a small newspaper.'}, {'role': 'user', 'content': f'Write one headline for this tip: {tip}\nRules: at most {WIDE} characters including spaces, it names the place ({place}), no exclamation mark. Answer only with the headline.'}]; drafts = []
            for n in range(ROUNDS):
                t = clean(ask(talk, 100 * run + n)); bad = check(t, place); drafts.append([t, bad])
                if not bad: break
                talk = talk[:2] + [{'role': 'assistant', 'content': t}, {'role': 'user', 'content': criticism(t, bad, place)}]
            runs.append(drafts)
        out.append({'id': id, 'tip': tip, 'place': place, 'runs': runs}); print(id, [len(r) if not r[-1][1] else f'{len(r)} never' for r in runs], '|', runs[0][-1][0], flush=True)
    (ROOT / 'data/news.json').write_text(json.dumps({'model': 'Llama 3.1 8B', 'wide': WIDE, 'rounds': ROUNDS, 'redraft': out}, ensure_ascii=False, separators=(',', ':')), encoding='utf8', newline='\n')


if __name__ == '__main__': main()
