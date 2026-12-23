"""Runs the example programs of the course "Python & TypeScript basics" for real, and writes what they printed, and when, to data/kitchen.json.
The pages only ever show this output, so no result on them is made up.
Run from the project folder: python tools/kitchen_runs.py [part of a name]      (needs Python 3.11+ and Node 22.18+, which runs TypeScript directly)"""
import json, os, pathlib, platform, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parent.parent
CODE, OUT = ROOT / 'js/kitchen/code', ROOT / 'data/kitchen.json'
NODE = subprocess.run(['node', '--version'], capture_output=True, text=True).stdout.strip().lstrip('v')


def run(f):
    cmd = [sys.executable, '-u', f.name] if f.suffix == '.py' else ['node', '--disable-warning=ExperimentalWarning', f.name]
    p = subprocess.Popen(cmd, cwd=CODE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env={**os.environ, 'PYTHONIOENCODING': 'utf8'})
    out, first = [], None                       # [seconds, text, 1 if it goes on in the same line as before]
    while piece := os.read(p.stdout.fileno(), 65536):
        now = time.perf_counter()
        first = first or now                    # the start of Python or Node itself doesn't count
        text, open_line = piece.decode('utf8').replace('\r', ''), bool(out) and not out[-1][1].endswith('\n')
        for part in text.splitlines(keepends=True):
            out.append([round(now - first, 2), part, open_line])
            open_line = not part.endswith('\n')
    p.wait(timeout=60)
    lines = []                                  # Python often writes the end of a line on its own: put what belongs together back together
    for t, s, on in out:
        if on and t - lines[-1][0] < 0.05:
            lines[-1][1] += s
        else:
            lines.append([t, s, 1] if on else [t, s])
    # folders of this computer are nobody's business. A name of a file is enough
    for x in lines:
        x[1] = re.sub(r'[A-Za-z]:\\(?:[^\\:\n]+\\)*?(?=\w+\\\w+\.py)', '', x[1].rstrip('\n')).replace('\\', '/')
    # programs that only speak at the end say themselves how long they took
    if (m := re.fullmatch(r'([\d.]+) seconds', lines[-1][1])) and (late := float(m[1]) - lines[-1][0]) > 0.2:
        for x in lines:
            x[0] = round(x[0] + late, 2)
    result = {'code': f.read_text(encoding='utf8').rstrip(), 'out': lines, 'exit': p.returncode}
    if f.name in TRACE:
        result['trace'] = trace(f)
    return f.name, result


# which line runs when, and for which guest: written down by Python itself while the program runs
TRACE = {'turns-three.py'}
def trace(f):
    spy = """
import sys, json, time, asyncio
seen, t0 = [], time.perf_counter()
def look(frame, event, arg):
    if frame.f_code.co_filename != sys.argv[1]: return None
    if event == 'line' and frame.f_code.co_name != '<module>': seen.append([round(time.perf_counter() - t0, 2), frame.f_locals.get('name', 'main'), frame.f_lineno])
    return look
src = compile(open(sys.argv[1], encoding='utf8').read(), sys.argv[1], 'exec')
sys.settrace(look); exec(src, {'__name__': '__main__'}); sys.settrace(None)
print('TRACE' + json.dumps(seen))
"""
    out = subprocess.run([sys.executable, '-c', spy, f.name], cwd=CODE, capture_output=True, text=True, encoding='utf8').stdout
    return json.loads(out.split('TRACE')[1])


want = sys.argv[1] if len(sys.argv) > 1 else ''
files = sorted(f for f in CODE.iterdir() if f.suffix in ('.py', '.ts') and want in f.name)
data = json.loads(OUT.read_text(encoding='utf8')) if OUT.exists() else {'runs': {}}
data['with'] = {'python': platform.python_version(), 'node': NODE}
with ThreadPoolExecutor(4) as pool:
    data['runs'].update(pool.map(run, files))
data['runs'] = {k: v for k, v in sorted(data['runs'].items()) if (CODE / k).exists()}
assert pathlib.Path.home().name.split()[0].lower() not in json.dumps(data, ensure_ascii=False).lower(), 'a path with a name in it'
OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf8')
for f in files:
    r = data['runs'][f.name]
    print(f"{f.name} (exit {r['exit']})", *(f"  {x[0]:5.2f}  {'+ ' if len(x) > 2 else ''}{x[1]}" for x in r['out']), *([f"  trace {r['trace']}"] if 'trace' in r else []), sep='\n')
