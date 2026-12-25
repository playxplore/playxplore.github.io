"""Records what the choice of examples does, for level 7 of "Context engineering".

    python tools/context_samples.py try | run        (results: films/assets/context/samples.json, git-ignored)
The task: turn a guest's message into one line for the box office, in a form that is only shown by examples and never explained: TOPIC | URGENT or LATER | up to four words.
Nine examples can be chosen, three at a time: 84 choices, six new messages each. Plain code checks the form and the topic.
"""
import itertools, json, re, sys, time
from context_long import free, RAW

F = RAW.parent / 'samples.json'
EX = [('I left my blue scarf in the gallery yesterday.', 'LOST | LATER | blue scarf, gallery'), ('I left my red gloves in the circle on Friday.', 'LOST | LATER | red gloves, circle'), ('I forgot my black hat in the stalls.', 'LOST | LATER | black hat, stalls'),
      ('The show starts in 20 minutes and I can’t find my tickets!', 'TICKETS | URGENT | lost, show starts soon'), ('Can I move two tickets from Friday to Sunday?', 'TICKETS | LATER | move to Sunday'), ('How much is a seat in the gallery?', 'QUESTION | LATER | price of gallery'),
      ('Somebody has fainted in the foyer!', 'HELP | URGENT | guest fainted, foyer'), ('Your usher was so kind to my grandmother. Thank you!', 'PRAISE | LATER | kind usher'), ('The hall was freezing and nobody helped us.', 'COMPLAINT | LATER | hall too cold')]
# message, topic, urgent?
NEW = [('My umbrella is still in your cloakroom, I think.', 'LOST', 'LATER'), ('There’s smoke coming out of the bar!', 'HELP', 'URGENT'), ('What a wonderful evening, we cried and laughed.', 'PRAISE', 'LATER'), ('I’m standing outside, the show has begun, and the door is locked!', None, 'URGENT'), ('We waited 40 minutes for a glass of water. That’s not okay.', 'COMPLAINT', 'LATER'), ('Do you have a place for a wheelchair on Tuesday?', 'QUESTION', 'LATER')]


def prompt(c, m): return 'Turn the message into a line for the box office. Answer with the line only.\n\n' + '\n\n'.join(f'Message: {EX[i][0]}\nLine: {EX[i][1]}' for i in c) + ('\n\n' if c else '') + f'Message: {m}\nLine:'
def check(a, topic, when): p = [x.strip() for x in a.split('|')]; form = len(p) == 3 and p[0].isupper() and p[1] in ('URGENT', 'LATER'); return ('f' if form else '-') + ('w' if form and p[1] == when else '-') + ('t' if form and (topic is None or p[0] == topic) else '-')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); got = json.loads(F.read_text('utf8')) if F.exists() else {}
    if sys.argv[1] == 'try':
        for c in ((), (0, 1, 2), (0, 3, 6), (3, 5, 8), (6, 7, 8)): print(c, [(a := free(prompt(c, m), most=24)[0], check(a, t, w)) for m, t, w in NEW], flush=True)
    else:
        for c in [(), *itertools.combinations(range(9), 3)]:
            for i, (m, t, w) in enumerate(NEW):
                k = f"{','.join(map(str, c))}|{i}"
                if k not in got: got[k] = free(prompt(c, m), most=24)[0]
            F.write_text(json.dumps(got, ensure_ascii=False), 'utf8')
        print('done', len(got))
