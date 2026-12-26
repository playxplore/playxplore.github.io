// The part that runs inside Python (vendor/pyodide). It runs a visitor's program, writes down what happened in which line, and hands back Python's own error messages.
// paint() and band() aren't part of Python. They're the two commands of this course that give the python on the page its colours.
export const COLOURS = ['gold', 'yellow', 'orange', 'red', 'pink', 'purple', 'blue', 'turquoise', 'green', 'olive', 'brown', 'sand', 'cream', 'white', 'silver', 'gray', 'black'];
export const RUNNER = String.raw`
import ast, builtins, importlib, io, json, linecache, os, random, shutil, sys, time, traceback, types
sys.dont_write_bytecode = True      # a visitor's own modules change all the time
if '' not in sys.path: sys.path.insert(0, '')

FILE, COLOURS, SAME = 'program.py', ${JSON.stringify(COLOURS)}, {'grey': 'gray', 'golden': 'gold', 'violet': 'purple'}
MOST_EVENTS, MOST_STEPS, MOST_LINES = 2500, 600, 250_000

class Halt(BaseException):
    pass

now = None      # the program that is running

class Out(io.TextIOBase):
    def __init__(self, kind): self.kind = kind
    def writable(self): return True
    def write(self, text):
        if now and text: now.event(self.kind, t=str(text))
        return len(text)

def colour(name):
    if not isinstance(name, str): raise TypeError(f'a colour is a string in quotes, such as "gold", but this is {show(name)}')
    n = name.strip(' ').lower(); n = SAME.get(n, n)      # only spaces are forgiven: a line from a file still has its line break
    if n in COLOURS: return n
    import difflib
    near = difflib.get_close_matches(n, COLOURS, 1, 0.6)
    raise ValueError(f'I don\'t know the colour {name!r}.' + (f' Did you mean {near[0]!r}?' if near else ' Try ' + ', '.join(repr(c) for c in COLOURS[:6]) + '.'))

def paint(*colours):
    """Paints the whole python with these colours, one after the other, again and again."""
    if len(colours) == 1 and isinstance(colours[0], (list, tuple)): colours = tuple(colours[0])
    if not colours: raise TypeError('paint() needs at least one colour, such as paint("gold")')
    now.event('paint', c=[colour(c) for c in colours])

def band(colour_name, width=1):
    """Paints the next band of the python, behind the last one."""
    if not isinstance(width, (int, float)) or isinstance(width, bool): raise TypeError(f'the width of a band is a number, but this is {show(width)}')
    if width <= 0: raise ValueError('the width of a band has to be more than 0')
    now.event('band', c=colour(colour_name), w=min(width, 60))

def ask(prompt='', /):
    p = str(prompt)
    if now.asked < len(now.inputs):
        v = str(now.inputs[now.asked]); now.asked += 1; now.event('in', t=p, v=v); return v
    now.event('ask', t=p); raise Halt('input', p)

def nap(seconds):
    if seconds < 0: raise ValueError('sleep length must be non-negative')
    now.event('nap', s=float(seconds))

# values are shown the way they stand in the program: strings in double quotation marks
def mine(v): return type(v).__module__ == '__main__' and hasattr(v, '__dict__')      # an object of a class that the visitor wrote
def tell(v):
    if type(v) is str: r = repr(v); return '"' + r[1:-1] + '"' if r[0] == "'" and '"' not in v else r
    if type(v) is list: return '[' + ', '.join(map(tell, v)) + ']'
    if type(v) is tuple: return '(' + ', '.join(map(tell, v)) + (',)' if len(v) == 1 else ')')
    if type(v) is dict: return '{' + ', '.join(tell(k) + ': ' + tell(x) for k, x in v.items()) + '}'
    if type(v) is set: return '{' + ', '.join(map(tell, v)) + '}' if v else 'set()'
    if mine(v) and type(v).__repr__ is object.__repr__: return f'<{type(v).__name__} object>'
    return repr(v)

def show(v, most=140):
    try: t = tell(v)
    except Exception: t = f'<{type(v).__name__}>'
    return t if len(t) <= most else t[:most - 1] + '…'

def box(name, v):
    kind = type(v).__name__; parts = None
    if isinstance(v, (types.FunctionType, types.BuiltinFunctionType)): return [name, 'function', name + '()', None]
    if isinstance(v, types.ModuleType): return [name, 'module', v.__name__, None]
    if isinstance(v, type): return [name, 'class', v.__name__, None]
    if mine(v): return [name, 'object', type(v).__name__, [[k, show(x, 40)] for k, x in vars(v).items()]]
    if isinstance(v, (list, tuple)): parts = [show(x, 40) for x in v[:24]]
    elif isinstance(v, dict): parts = [[show(k, 40), show(x, 40)] for k, x in list(v.items())[:24]]
    return [name, kind, show(v), parts]

class Program:
    def __init__(self, job):
        self.code, self.inputs, self.record = job['code'], job.get('inputs') or [], bool(job.get('trace'))
        self.events, self.steps, self.lines, self.asked, self.line, self.space = [], [], 0, 0, 0, {'__name__': '__main__', '__builtins__': builtins}
        self.most = job.get('most') or MOST_LINES; self.space.update(job.get('given') or {})      # names that already have a value before line 1
    def event(self, kind, **more):
        if len(self.events) >= MOST_EVENTS: raise Halt('much')
        last = self.events[-1] if self.events else None
        if kind == 'out' and last and last['k'] == 'out' and last['l'] == self.line and not last['t'].endswith('\n'): last['t'] += more['t']; return
        self.events.append({'k': kind, 'l': self.line, **more})
    def names(self, scope): return [box(k, v) for k, v in scope.items() if not k.startswith('__')]
    def trace(self, frame, what, value):
        if frame.f_code.co_filename != FILE: return None
        inside = frame.f_code.co_name != '<module>'
        if what == 'line':
            self.line = frame.f_lineno; self.lines += 1
            if self.lines > self.most: raise Halt('lines')
        if self.record and what in ('line', 'return') and len(self.steps) < MOST_STEPS and not frame.f_code.co_name.startswith('<g'):
            s = {'l': frame.f_lineno, 'w': what, 'e': len(self.events), 'v': self.names(self.space)}
            if inside: s['f'] = frame.f_code.co_name; s['i'] = self.names(frame.f_locals)
            if what == 'return': s['r'] = show(value) if inside else None
            self.steps.append(s)
        return self.trace
    def call(self, fn):
        sys.settrace(self.trace)
        try: return fn()
        finally: sys.settrace(None)

def oops(e):
    t = traceback.TracebackException(type(e), e, e.__traceback__)
    at = [f for f in t.stack if f.filename == FILE]; t.stack = traceback.StackSummary.from_list(at); t.__context__ = None if not t.__suppress_context__ and not at else t.__context__
    says = [x.rstrip('\n') for x in t.format_exception_only()]
    r = {'type': type(e).__name__, 'says': says[-1], 'text': ''.join(t.format()).rstrip('\n'), 'line': at[-1].lineno if at else None}
    if isinstance(e, SyntaxError) and e.filename == FILE: r.update(line=e.lineno, col=e.offset, end=e.end_offset if e.end_lineno == e.lineno else None, syntax=True)
    return r

def run(raw):
    global now
    job = json.loads(raw); code = job['code']; p = now = Program(job); r = {'error': None, 'halt': None, 'ask': None, 'tests': [], 'uses': [], 'files': {}}
    linecache.cache[FILE] = (len(code), None, [x + '\n' for x in code.split('\n')], FILE)
    old = sys.stdout, sys.stderr, time.sleep; sys.stdout, sys.stderr, time.sleep = Out('out'), Out('err'), nap
    builtins.input, builtins.paint, builtins.band = ask, paint, band
    random.seed(job.get('seed')); files = job.get('files') or {}
    for f in os.listdir('.'):
        if os.path.isfile(f): os.remove(f)
        else: shutil.rmtree(f)      # only the page's own small disk, which lives in the memory of the browser
    for name, text in files.items():
        if '/' in name: os.makedirs(os.path.dirname(name), exist_ok=True)      # a package is a folder with files
        with open(name, 'w', encoding='utf8') as f: f.write(text)
    try:
        tree = ast.parse(code, FILE)
        r['uses'] = sorted({type(n).__name__ for n in ast.walk(tree)} | {'call:' + n.func.id for n in ast.walk(tree) if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)} | {'call:.' + n.func.attr for n in ast.walk(tree) if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute)})
        made = compile(tree, FILE, 'exec')
        p.call(lambda: exec(made, p.space))
        p.record = False
        for t in job.get('tests') or []:
            k = len(p.events)
            try: v = p.call(lambda: eval(compile(t, 'test', 'eval'), p.space)); r['tests'].append({'v': show(v, 400)})
            except Halt: raise
            except BaseException as e: r['tests'].append({'error': oops(e)})
            finally: r['tests'][-1:] and r['tests'][-1].update(events=p.events[k:]); del p.events[k:]
    except Halt as h: r['halt'] = h.args[0]; r['ask'] = h.args[1] if len(h.args) > 1 else None
    except SystemExit: pass
    except BaseException as e: r['error'] = oops(e)
    finally:
        sys.settrace(None); sys.stdout, sys.stderr, time.sleep = old
        home = os.getcwd() + '/'
        for name in [n for n, m in sys.modules.items() if any(os.path.abspath(str(f)).startswith(home) for f in [getattr(m, '__file__', None) or '/x', *(getattr(m, '__path__', None) or [])])]: del sys.modules[name]      # next time, they're read again
        importlib.invalidate_caches()
    for f in [os.path.relpath(os.path.join(d, n)) for d, _, names in os.walk('.') for n in names]:
        if '__pycache__' not in f:
            try: text = open(f, encoding='utf8').read()
            except Exception: continue
            if files.get(f) != text: r['files'][f] = text
    r.update(events=p.events, steps=p.steps, lines=p.lines, vars=p.names(p.space)); now = None
    return json.dumps(r)
`;
