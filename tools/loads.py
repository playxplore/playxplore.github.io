"""Lists which files each page needs, so browsers can load them side by side instead of one after another.
Run it after adding or renaming a file in js/:  python tools/loads.py
Writes js/loads.js and the list in index.html. If you forget, everything still works, only a little slower."""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
read = lambda f: (ROOT / f).read_text(encoding='utf8')
STATIC = re.compile(r"""^\s*(?:import|export)\b[^'"\n;]*?(?:from\s*)?['"](\.[^'"]+)['"]""", re.M)
OWN = re.compile(r"""['"](\./[\w/-]+\.js)['"]""")                       # pieces a page loads later, from its own folder
DATA = re.compile(r"""(?<![.\w])(?:load|get)\(['"]([\w-]+)(?:\.json)?['"]\)|data/([\w-]+)\.json""")
CSS = re.compile(r"css/[\w-]+\.css")


def near(f, x):
    return (ROOT / f).parent.joinpath(x).resolve().relative_to(ROOT).as_posix()


def needs(start, own=False):
    """Every file that start imports, itself first."""
    found, todo = [], [start]
    while todo:
        f = todo.pop(0)
        if f in found or not (ROOT / f).is_file():
            continue
        found.append(f)
        todo += [near(f, x) for x in STATIC.findall(read(f)) + (OWN.findall(read(f)) if own and f.startswith(start[:-3]) else [])]
    return found


def save(f, text):
    (ROOT / f).write_text(text, encoding='utf8', newline='\n')


first = needs('js/main.js')
if 'js/loads.js' not in first:
    first.append('js/loads.js')
loads = {}
for stub in sorted([*ROOT.glob('js/stations/*.js'), *ROOT.glob('js/rag/*.js'), *ROOT.glob('js/learn/*.js'), *ROOT.glob('js/kitchen/*.js'), *ROOT.glob('js/hotel/*.js'), *ROOT.glob('js/rail/*.js'), *ROOT.glob('js/agents/*.js'), *ROOT.glob('js/evals/*.js'), *ROOT.glob('js/news/*.js'), *ROOT.glob('js/context/*.js'), *ROOT.glob('js/python/*.js'), *ROOT.glob('js/python2/*.js'), *ROOT.glob('js/cloud/*.js'), *ROOT.glob('js/ship/*.js'), *ROOT.glob('js/rain/*.js'), *ROOT.glob('js/tune/*.js'), *ROOT.glob('js/models/*.js')]):
    f = stub.relative_to(ROOT).as_posix()
    files = [x for x in needs(f, own=True) if x not in first]
    if not files:
        continue
    text = '\n'.join(read(x) for x in files if x.startswith(f[:-3]))      # only the station's own files name its data
    text = re.sub(r'^\s*//.*$', '', text, flags=re.M)                    # a file named in a comment isn't needed
    data = sorted({f'data/{a or b}.json' for a, b in DATA.findall(text) if (ROOT / f'data/{a or b}.json').is_file()})
    loads[f[3:-3]] = files + data + sorted(set(CSS.findall(text)))

save('js/loads.js', '// Made by tools/loads.py: the files each station needs, so they can load side by side.\nexport const LOADS = '
     + json.dumps(loads, indent=0).replace('\n', '').replace('],"', '],\n"').replace(',"', ', "').replace('{"', '{\n"', 1).replace(']}', ']\n}') + ';\n')
page = read('index.html')
START, END = '  <!-- made by tools/loads.py -->\n', '  <!-- end -->\n'
links = START + ''.join(f'  <link rel="modulepreload" href="{f}">\n' for f in first) + END
page = re.sub(re.escape(START) + '.*?' + re.escape(END), links, page, flags=re.S) if START in page else page.replace('</head>', links + '</head>')
save('index.html', page)
print(len(first), 'files for the first page;', ', '.join(f'{k.split("/")[1]} {len(v)}' for k, v in loads.items()))
