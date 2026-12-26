// The part that runs inside Python (js/rain/worker.js). It runs a visitor's program like a notebook does: what's printed comes out, and so does the value of the last line. Tables stay tables.
export const LAB = String.raw`
import ast, builtins, importlib, io, json, linecache, os, random, shutil, sys, traceback
import numpy as np, pandas as pd
sys.dont_write_bytecode = True
if '' not in sys.path: sys.path.insert(0, '')
FILE, MOST = 'program.py', 60
class Halt(BaseException): pass

def cell(v):
    if v is None or v is pd.NaT or v is pd.NA: return None
    if isinstance(v, (float, np.floating)): return None if np.isnan(v) else (f'{v:.1f}' if float(v).is_integer() else f'{v:.3f}'.rstrip('0') if abs(v) >= .001 else f'{v:.3g}')
    if isinstance(v, (bool, np.bool_)): return str(bool(v))
    if isinstance(v, pd.Timestamp): return str(v.date()) if v == v.normalize() else str(v)
    return str(v)
def number(t): return bool(pd.api.types.is_numeric_dtype(t) and not pd.api.types.is_bool_dtype(t))
def table(v, most=MOST):
    one = isinstance(v, pd.Series); f = v.to_frame(name=v.name if v.name is not None else '') if one else v; n = len(f); g = f.head(most)
    index = [cell(i) if not isinstance(i, tuple) else ', '.join(map(str, i)) for i in g.index]
    return {'k': 'table', 'one': one, 'cols': [str(c) for c in f.columns], 'types': [str(t) for t in f.dtypes], 'nums': [number(t) for t in f.dtypes], 'name': ' / '.join(str(x) for x in f.index.names if x is not None), 'index': index, 'rows': [[cell(x) for x in r] for r in g.itertuples(index=False, name=None)], 'n': n, 'w': len(f.columns)}

class Out(io.TextIOBase):
    def writable(self): return True
    def write(self, t):
        if t: put_text(str(t))
        return len(t)
shown = []
def put_text(t):
    if len(shown) > 400: raise Halt('much')
    if shown and shown[-1]['k'] == 'text' and len(shown[-1]['t']) < 20000: shown[-1]['t'] += t
    else: shown.append({'k': 'text', 't': t})
def display(*things):
    for v in things:
        if len(shown) > 400: raise Halt('much')
        if isinstance(v, (pd.DataFrame, pd.Series)): shown.append(table(v))
        elif isinstance(v, pd.Index): shown.append({'k': 'text', 't': repr(list(v)) + '\n'})
        elif isinstance(v, np.generic): shown.append({'k': 'text', 't': repr(v.item()) + '\n'})
        else: shown.append({'k': 'text', 't': repr(v) + '\n'})

def oops(e):
    t = traceback.TracebackException(type(e), e, e.__traceback__); at = [f for f in t.stack if f.filename == FILE]; says = [x.rstrip('\n') for x in t.format_exception_only()]
    r = {'type': type(e).__name__, 'says': says[-1][:400], 'line': at[-1].lineno if at else None}
    if isinstance(e, SyntaxError) and e.filename == FILE: r['line'] = e.lineno
    return r

# job: { code, files: { name: text }, want: [expressions], seed }. want is worked out after the program, and comes back as plain values
def run(raw):
    job = json.loads(raw); code = job['code']; shown.clear(); r = {'error': None, 'halt': None, 'want': []}; space = {'__name__': '__main__', '__builtins__': builtins, 'display': display}
    linecache.cache[FILE] = (len(code), None, [x + '\n' for x in code.split('\n')], FILE); random.seed(job.get('seed')); np.random.seed(job.get('seed', 1) % 2**32)
    for f in os.listdir('.'): os.remove(f) if os.path.isfile(f) else shutil.rmtree(f)      # only the page's own small disk, in the memory of the browser
    for name, text in (job.get('files') or {}).items():
        with open(name, 'w', encoding='utf8') as f: f.write(text)
    old = sys.stdout, sys.stderr; sys.stdout = sys.stderr = Out()
    try:
        tree = ast.parse(code, FILE); last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
        exec(compile(tree, FILE, 'exec'), space)
        if last is not None:
            v = eval(compile(ast.Expression(last.value), FILE, 'eval'), space)
            if v is not None: display(v)
        for w in job.get('want') or []:
            try:
                v = eval(w, space); r['want'].append(None if v is None else json.loads(v.to_json(orient='split', double_precision=6)) if isinstance(v, (pd.DataFrame, pd.Series)) else v.item() if isinstance(v, np.generic) else v if isinstance(v, (int, float, str, bool, list, dict)) else str(v))
            except Exception: r['want'].append(None)
    except Halt as h: r['halt'] = h.args[0]
    except SystemExit: pass
    except BaseException as e: r['error'] = oops(e)
    finally:
        sys.stdout, sys.stderr = old; home = os.getcwd() + '/'
        for name in [n for n, m in sys.modules.items() if os.path.abspath(str(getattr(m, '__file__', None) or '/x')).startswith(home)]: del sys.modules[name]
        importlib.invalidate_caches()
    r['shown'] = shown; return json.dumps(r, allow_nan=False, default=str)
run(json.dumps({'code': 'import pandas as pd\nt = pd.DataFrame({"a": [1.0, None], "b": ["x", "y"]})\nt.groupby("b")["a"].median()'}))      # the first call is slow, so it happens before anybody waits
`;
