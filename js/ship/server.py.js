// The Python side of js/ship/server.js. It keeps the visitors' FastAPI programs, and hands them requests the way a web server does (ASGI). Nothing leaves the page.
export const SERVER = String.raw`
import asyncio, contextvars, io, json, os, pathlib, sys, time, traceback, types
import anyio.to_thread
from pyodide.webloop import WebLoop
from urllib.parse import unquote

# A browser has no threads. FastAPI puts an endpoint with a plain "def" into one, so here it simply runs at once
async def _inline(func, *args, **more): return func(*args)
anyio.to_thread.run_sync = _inline

from fastapi import FastAPI
from fastapi.routing import APIRoute
APPS = {}

# What an app prints belongs to the request it's working on, also when several run at the same time
_out = contextvars.ContextVar("out", default=None)
class _Print(io.TextIOBase):
    def write(self, text): (_out.get() or sys.__stdout__).write(text); return len(text)
sys.stdout = _Print()

# The clock of the server. With speed = 10, ten seconds of waiting take one second here, also for asyncio.sleep() and asyncio.timeout()
SPEED = 1
_later, _clock, _count = WebLoop.call_later, time.monotonic, time.perf_counter
WebLoop.time = lambda self: _clock() * SPEED
WebLoop.call_later = lambda self, delay, f, *args, **more: _later(self, delay / SPEED, f, *args, **more)
time.monotonic = lambda: _clock() * SPEED
time.perf_counter = lambda: _count() * SPEED

# Every app has its own folder, its own environment variables, and its own small modules, such as provider.py
_first = dict(os.environ)
def _enter(key, more):
    global SPEED
    SPEED = more.get("speed", 1); home = pathlib.Path("/home/pyodide/apps") / key; home.mkdir(parents=True, exist_ok=True); os.chdir(home)
    os.environ.clear(); os.environ.update(_first); os.environ.update(more.get("env", {})); sys.modules.update(more["modules"])
    provider = sys.modules.get("provider")
    if provider: provider.MOOD = more["mood"]; provider.CALLS = more["calls"]

def _problem(e, code):
    frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "main.py"]
    line = e.lineno if isinstance(e, SyntaxError) else frames[-1].lineno if frames else None
    says = "".join(traceback.format_exception_only(e)).strip()
    rows = code.split("\n")
    text = "Traceback (most recent call last):\n" + "".join(f'  File "main.py", line {f.lineno}, in {f.name}\n    {rows[f.lineno - 1].strip() if f.lineno <= len(rows) else ""}\n' for f in frames) + says if frames else says
    return {"line": line, "says": f"{type(e).__name__}: {e.msg}" if isinstance(e, SyntaxError) else says.split("\n")[0][:400], "text": text[-1800:]}

def _provider(text, recorded):
    m = types.ModuleType("provider"); m.__file__ = "provider.py"; exec(compile(text, "provider.py", "exec"), m.__dict__); m.RECORDED.update(json.loads(recorded)); sys.modules["provider"] = m

def _routes(app):
    out = []
    for r in app.routes:
        if isinstance(r, APIRoute): out.append({"methods": sorted(r.methods), "path": r.path, "name": r.name, "line": r.endpoint.__code__.co_firstlineno, "end": max(l for *_, l in r.endpoint.__code__.co_lines() if l), "summary": r.summary or r.name.replace("_", " ").title(), "params": [{"name": p.alias, "kind": k} for k, l in (("path", r.dependant.path_params), ("query", r.dependant.query_params)) for p in l]})
    return out

def start(key, code, more="{}"):
    APPS.pop(key, None); out = io.StringIO(); space = {"__name__": "main", "__file__": "main.py"}; more = json.loads(more); files = more.get("files", {}); more["modules"] = {}; more["calls"] = []; more["mood"] = {"all": more["mood"]} if isinstance(more.get("mood"), list) else more.get("mood", {})
    token = _out.set(out)
    try:
        _enter(key, more)
        if more.get("fresh"): [f.unlink() for f in pathlib.Path(".").iterdir() if f.is_file()]
        for name, text in files.items():
            if not name.endswith(".py"): pathlib.Path(name).write_text(text); continue
            m = types.ModuleType(name[:-3]); m.__file__ = name; more["modules"][name[:-3]] = sys.modules[name[:-3]] = m; exec(compile(text, name, "exec"), m.__dict__)
        exec(compile(code, "main.py", "exec"), space)
        app = next((v for v in [space.get("app"), *space.values()] if isinstance(v, FastAPI)), None)
        if app is None: return json.dumps({"error": None, "noapp": True, "out": out.getvalue(), "routes": []})
        docs = app.openapi(); APPS[key] = (app, code, more, space)
        return json.dumps({"error": None, "out": out.getvalue(), "routes": _routes(app), "docs": docs})
    except BaseException as e: return json.dumps({"error": _problem(e, code), "out": out.getvalue(), "routes": []})
    finally: _out.reset(token)

# One request. more: headers, mood (what the model's provider does: js/ship/provider.py.js), gone (the visitor closes the page after so many milliseconds). tell: gets every piece of the answer as soon as it's sent
async def ask(key, method, path, body, more="{}", tell=None):
    if key not in APPS: return json.dumps({"down": True})
    app, code, own, _ = APPS[key]; more = json.loads(more); own["mood"] = (more["mood"] if isinstance(more["mood"], dict) else {"all": more["mood"]}) if "mood" in more else own["mood"]; _enter(key, own); before = len(own["calls"]); raw = b"" if body is None else body.encode(); name, _, query = path.partition("?"); began = time.perf_counter()
    got = {"status": 0, "head": {}, "parts": []}; sent = False; out = io.StringIO(); bad = None; gone = asyncio.Event(); done = asyncio.Event(); now = lambda: round((time.perf_counter() - began) * 1000, 1)
    async def receive():
        nonlocal sent
        if sent: await gone.wait(); return {"type": "http.disconnect"}
        sent = True; return {"type": "http.request", "body": raw, "more_body": False}
    async def send(m):
        if gone.is_set(): return
        if m["type"] == "http.response.start":
            got["status"] = m["status"]
            for k, v in m["headers"]: k = k.decode(); got["head"][k] = (got["head"][k] + "\n" if k in got["head"] else "") + v.decode()
        else:
            if m.get("body"): got["parts"].append([now(), m["body"].decode("utf-8", "replace")]); tell and tell(json.dumps({"status": got["status"], "part": got["parts"][-1]}))
            if not m.get("more_body"): done.set()
    head = {"host": "127.0.0.1:8000", "accept": "*/*", **({"content-type": "application/json", "content-length": str(len(raw))} if body is not None else {}), **more.get("headers", {})}
    scope = {"type": "http", "asgi": {"version": "3.0", "spec_version": "2.3"}, "http_version": "1.1", "method": method.upper(), "scheme": "http", "path": unquote(name), "raw_path": name.encode(), "query_string": query.encode(), "root_path": "", "headers": [(k.lower().encode(), str(v).encode()) for k, v in head.items()], "client": ("127.0.0.1", 52144), "server": ("127.0.0.1", 8000), "state": {}}
    token = _out.set(out); work = asyncio.ensure_future(app(scope, receive, send)); _out.reset(token)
    if more.get("gone"): asyncio.get_event_loop().call_later(more["gone"] / 1000, lambda: (gone.set(), done.set()))
    end = asyncio.ensure_future(done.wait()); await asyncio.wait({work, end}, return_when=asyncio.FIRST_COMPLETED); end.cancel()
    await asyncio.wait({work}, timeout=0.02 * SPEED)      # work that goes on after the answer (background tasks) doesn't hold it up
    if work.done() and not work.cancelled() and work.exception(): bad = _problem(work.exception(), code)
    elif not work.done(): work.add_done_callback(lambda w: tell and tell(json.dumps({"late": out.getvalue(), "ms": now(), "calls": own["calls"][before:], "error": _problem(w.exception(), code) if not w.cancelled() and w.exception() else None})))
    fn = scope.get("endpoint") if got["status"] not in (405, 422) else None      # with these two, FastAPI answers without calling the function
    return json.dumps({"fn": getattr(fn, "__name__", None), "status": got["status"] or (499 if gone.is_set() else 500), "head": got["head"], "parts": got["parts"], "body": "".join(t for _, t in got["parts"]), "ms": now(), "out": out.getvalue(), "error": bad, "gone": gone.is_set(), "calls": own["calls"][before:]})

# looks into a running app: the value of an expression, for example what's in its database
def look(key, what):
    app, code, own, space = APPS[key]; _enter(key, own); return json.dumps(eval(what, space))
`;
