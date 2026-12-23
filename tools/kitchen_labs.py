"""The two laboratories of chapter 2 in "Python & TypeScript basics". Writes data/kitchen-labs.json:
types: what mypy and tsc say about small programs, and what the programs really print
door:  what Pydantic and Zod say to every delivery, for every set of rules that a visitor can choose
Run from the project folder: KITCHEN_NODE=<folder with node_modules/zod and node_modules/typescript> python tools/kitchen_labs.py"""
import itertools, json, os, pathlib, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from typing import Any, Literal

import importlib.metadata
from pydantic import ConfigDict, Field, ValidationError, create_model

ROOT, BOX = pathlib.Path(__file__).resolve().parent.parent, pathlib.Path(os.environ['KITCHEN_NODE'])
version = lambda p: json.loads((BOX / 'node_modules' / p / 'package.json').read_text(encoding='utf8'))['version']

# ---------- types ----------
PY, TS = 'def price(bowls: int) -> int:\n    return bowls * 9\n', 'function price(bowls: number): number {\n  return bowls * 9;\n}\n'
VALUES = [('2', '2', '2'), ('"2"', '"2"', '"2"'), ('"two"', '"two"', '"two"'), ('2.5', '2.5', '2.5'), ('None', 'null', 'null')]      # Python, TypeScript, JSON
progs = {}
for i, (py, ts, js) in enumerate(VALUES):
    progs[f'code{i}.py'] = f'{PY}\nprint(price({py}))\n'
    progs[f'code{i}.ts'] = f'{TS}\nconsole.log(price({ts}));\n'
    progs[f'json{i}.py'] = f"import json\n\n{PY}\nbowls: int = json.loads('{js}')\nprint(price(bowls))\n"
    progs[f'json{i}.ts'] = f"{TS}\nconst bowls: number = JSON.parse('{js}');\nconsole.log(price(bowls));\n"

DC = 'from dataclasses import dataclass\n@dataclass\nclass Order:\n    dish: str\n    bowls: int\norder = Order("ramen", 2)\n'
TC = 'type Order = { dish: string; bowls: number };\nconst order: Order = { dish: "ramen", bowls: 2 };\n'
MENU, TMENU = 'menu = {"ramen": "noodles in broth"}\n', 'const menu = new Map([["ramen", "noodles in broth"]]);\n'
LIST, TLIST = 'dishes = ["ramen", "udon", "gyoza"]\n', 'const dishes = ["ramen", "udon", "gyoza"];\n'
# id, before (py), the lines (py), before (ts), the lines (ts), does the checker see it?, why
CARDS = [
    ('text', PY, 'price("2")', TS, 'price("2");', True, 'price wants a number and gets a text. That’s exactly what types are for.'),
    ('typo', DC, 'print(order.dsih)', TC, 'console.log(order.dsih);', True, 'An order has no “dsih”. The checker knows every name.'),
    ('maybe', MENU, 'menu.get("udon").upper()', TMENU, 'menu.get("udon").toUpperCase();', True, 'get may find nothing. The checker reminds you of that.'),
    ('forgot', PY, 'price()', TS, 'price();', True, 'One value is missing. The checker counts them.'),
    ('back', '', 'def name() -> str:\n    return 5', '', 'function name(): string {\n  return 5;\n}', True, 'The function promises a text and gives back a number.'),
    ('outside', 'import json\ntext = "{}"\n' + DC, 'order = json.loads(text)', 'const text = "{}";\ntype Order = { dish: string; bowls: number };\n', 'const order: Order = JSON.parse(text);', False, 'What’s in the text is only known when it arrives.'),
    ('seventh', LIST, 'print(dishes[7])', TLIST, 'console.log(dishes[7]);', False, 'There are only three dishes. But the checker doesn’t count what’s in a list.'),
    ('minus', PY, 'price(-3)', TS, 'price(-3);', False, 'Minus three is a number, so the type is fine. That it makes no sense is something else.'),
    ('broken', 'import json\n', 'json.loads("{oops")', '', 'JSON.parse("{oops");', False, 'It’s a text, and texts are allowed. That it’s broken only shows when it’s read.'),
    ('wrong', PY, 'print("total:", price(2) + 100)', TS, 'console.log("total:", price(2) + 100);', False, 'Why plus 100? All types fit, but the sum is wrong. No checker can know what you meant.'),
]
for key, a, b, c, d, _, _ in CARDS:
    progs[f'card_{key}.py'], progs[f'card_{key}.ts'] = f'{a}{b}\n', f'{c}{d}\n'

with tempfile.TemporaryDirectory(dir=BOX) as tmp:
    tmp = pathlib.Path(tmp)
    for name, text in progs.items():
        (tmp / name).write_text(text + ('export {};\n' if name.endswith('.ts') else ''), encoding='utf8', newline='\n')
    said = {name: [] for name in progs}
    out = subprocess.run([sys.executable, '-m', 'mypy', '--no-error-summary', '--no-color-output', '--no-incremental', *sorted(p for p in progs if p.endswith('.py'))], cwd=tmp, capture_output=True, text=True, encoding='utf8').stdout
    for m in re.finditer(r'^(\S+\.py):(\d+): error: (.*?)(?:  \[[\w-]+\])?$', out, re.M):
        said[m[1]].append(m[3])
    # the checker of TypeScript, asked through its library, so that a copy without the tsc command works, too
    (tmp / 'check.mjs').write_text("""import ts from 'typescript'; const files = process.argv.slice(2), p = ts.createProgram(files, { noEmit: true, strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, types: [] });
console.log(JSON.stringify(ts.getPreEmitDiagnostics(p).map((d) => [d.file?.fileName.split('/').pop() ?? '', ts.flattenDiagnosticMessageText(d.messageText, ' ')])));""", encoding='utf8')
    out = subprocess.run(['node', 'check.mjs', *sorted(p for p in progs if p.endswith('.ts'))], cwd=tmp, capture_output=True, text=True, encoding='utf8', check=True).stdout
    for name, message in json.loads(out):
        said[name].append(message)      # an error without a file would stop here, and it should

    def run(name):
        p = subprocess.run([sys.executable, name] if name.endswith('.py') else ['node', '--disable-warning=ExperimentalWarning', name], cwd=tmp, capture_output=True, text=True, encoding='utf8')
        if p.returncode == 0:
            return name, p.stdout.strip()
        return name, 'crash: ' + next(l for l in reversed(p.stderr.strip().split('\n')) if re.match(r'\w*(Error|Exception)', l))
    with ThreadPoolExecutor(4) as pool:
        ran = dict(pool.map(run, [p for p in progs if not p.startswith('card_')]))

lab = {l: {way: [{'code': progs[f'{way}{i}.{l}'].strip(), 'value': VALUES[i][0 if l == 'py' else 1], 'said': said[f'{way}{i}.{l}'], 'ran': ran[f'{way}{i}.{l}']} for i in range(len(VALUES))] for way in ('code', 'json')} for l in ('py', 'ts')}
cards = []
for key, a, b, c, d, sees, why in CARDS:
    for l in ('py', 'ts'):
        assert bool(said[f'card_{key}.{l}']) == sees, (key, l, said[f'card_{key}.{l}'])      # the real checkers have the last word
    cards.append({'py': b, 'ts': d, 'sees': sees, 'why': why, 'said': {l: (said[f'card_{key}.{l}'] or [''])[0] for l in ('py', 'ts')}})

# ---------- the door ----------
BOXES = ['{"dish": "ramen", "bowls": 2}', '{"dish": "udon", "bowls": 1}', '{"dish": "gyoza", "bowls": 20}', '{"dish": "ramen", "bowls": "two"}', '{"dish": "ramen", "bowls": 0}', '{"dish": "ramen", "bowls": 500}',
         '{"bowls": 2}', '{"dish": "pizza", "bowls": 1}', '{"dish": "udon", "bowls": 2.5}', '{"dish": "ramen", "bowls": 1, "discount": 100}', '{"dish": "udon", "bowls": "3"}', '{"dish": "gyoza", "bowls": 3, "note": "no onions"}']
RULES = ['text', 'whole', 'least', 'most', 'menu', 'only']
words = ['']


def number(message):
    if message not in words:
        words.append(message)
    return words.index(message)


def pydantic(on):
    dish = (Literal['ramen', 'udon', 'gyoza'], ...) if 'menu' in on else (str, ...) if 'text' in on else (Any, None)
    limits = {**({'ge': 1} if 'least' in on else {}), **({'le': 20} if 'most' in on else {})}
    bowls_ = (int, Field(**limits)) if 'whole' in on else (Any, None)
    Order = create_model('Order', __config__=ConfigDict(extra='forbid' if 'only' in on else 'ignore'), dish=dish, bowls=bowls_)
    row = []
    for text in BOXES:
        try:
            Order.model_validate_json(text)
            row.append(0)
        except ValidationError as e:
            x = e.errors()[0]
            row.append(number(f"{x['loc'][0]}: {x['msg']}"))
    return row


sets = [[r for i, r in enumerate(RULES) if n >> i & 1] for n in range(64)]
py = [pydantic(on) for on in sets]
script = """import { z } from 'zod'; const [sets, boxes] = JSON.parse(process.argv[2]);
console.log(JSON.stringify(sets.map((on) => { const has = (r) => on.includes(r); let n = z.number().int(); if (has('least')) n = n.min(1); if (has('most')) n = n.max(20);
const shape = { dish: has('menu') ? z.enum(['ramen', 'udon', 'gyoza']) : has('text') ? z.string() : z.any().optional(), bowls: has('whole') ? n : z.any().optional() }, Order = has('only') ? z.strictObject(shape) : z.object(shape);
return boxes.map((b) => { const r = Order.safeParse(JSON.parse(b)); if (r.success) return ''; const x = r.error.issues[0]; return `${x.path[0] ?? 'order'}: ${x.message}`; }); })));"""
(BOX / 'lab.mjs').write_text(script, encoding='utf8')
zod = json.loads(subprocess.run(['node', 'lab.mjs', json.dumps([sets, BOXES])], cwd=BOX, capture_output=True, text=True, encoding='utf8', check=True).stdout)
ts = [[number(m) if m else 0 for m in row] for row in zod]

data = {'with': {'pydantic': importlib.metadata.version('pydantic'), 'mypy': importlib.metadata.version('mypy'), 'zod': version('zod'), 'typescript': version('typescript')},
        'types': lab, 'cards': cards, 'door': {'rules': RULES, 'boxes': BOXES, 'words': words, 'py': py, 'ts': ts}}
text = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
assert pathlib.Path.home().name.split()[0].lower() not in text.lower()
(ROOT / 'data/kitchen-labs.json').write_text(text, encoding='utf8', newline='\n')
print(data['with'], len(text), 'bytes')
for l in ('py', 'ts'):
    for way in ('code', 'json'):
        for x in lab[l][way]:
            print(l, way, x['value'], '|', x['said'][:1], '|', x['ran'][:80])
print(*[f"{c['sees']} {c['said']}" for c in cards], sep='\n')
for l in ('py', 'ts'):
    print(l, 'all rules', [words[i] for i in data['door'][l][63]])
