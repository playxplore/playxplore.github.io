// What js/ship/apptests/bench.js runs: the app of the level, seven broken copies of it, and a small stand-in for pytest and the TestClient of FastAPI
export const APP = `from fastapi import Cookie, Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field
from provider import Client, ProviderError

app = FastAPI()
LIMIT = 5
used, chats = {}, {}

class Question(BaseModel):
    text: str = Field(min_length=1, max_length=4000)

def get_model():
    return Client()

def user(session: str = Cookie("")):
    if not session:
        raise HTTPException(401, "Please log in")
    return session

@app.post("/chat")
async def chat(question: Question, me: str = Depends(user),
               model=Depends(get_model)):
    if used.get(me, 0) >= LIMIT:
        raise HTTPException(429, "Your limit is used up")
    messages = chats.get(me, []) + [
        {"role": "user", "content": question.text}]
    try:
        answer = await model.chat(messages)
    except ProviderError:
        raise HTTPException(503, "Please try again later")
    used[me] = used.get(me, 0) + 1
    chats[me] = messages + [
        {"role": "assistant", "content": answer.text}]
    return {"answer": answer.text}
`;
// name, what goes wrong, [old text, new text]
export const BROKEN = [
  ['No login', 'Strangers can ask questions, too.', ['    if not session:\n        raise HTTPException(401, "Please log in")\n', '']],
  ['Empty questions', 'An empty question is sent to the model.', ['Field(min_length=1, max_length=4000)', 'Field(max_length=4000)']],
  ['One too many', 'The limit is 5, but the sixth question still gets through.', ['>= LIMIT', '> LIMIT']],
  ['One limit for all', 'If one user has used up the limit, everybody is locked out.', ['used.get(me, 0) >= LIMIT', 'sum(used.values()) >= LIMIT']],
  ['Crash instead of 503', 'If the model fails, the user only sees “Internal Server Error”.', ['except ProviderError:', 'except ZeroDivisionError:']],
  ['Forgets everything', 'The model doesn’t get the earlier messages.', ['chats.get(me, []) + [', '[] + [']],
  ['Mixed up chats', 'Ben’s question is sent together with Asha’s messages.', ['chats.get(me, []) + [', 'sum(chats.values(), []) + [']],
];
export const FAKES = `from provider import Answer, ProviderError

class FakeModel:
    def __init__(self, *says): self.says, self.got = list(says) or ["Hello!"], []
    async def chat(self, messages, **more):
        self.got.append(messages); a = self.says[min(len(self.got), len(self.says)) - 1]
        if isinstance(a, Exception): raise a
        return Answer(a, "fake", 10, 5)
`;
const CLIENT = `"""A small version of fastapi.testclient."""
import json

class Response:
    def __init__(self, status, body): self.status_code, self.text = status, body
    def json(self): return json.loads(self.text)

class TestClient:
    def __init__(self, app, cookies=None): self.app, self.session = app, (cookies or {}).get("session", "")
    def _send(self, method, path, data=None):
        raw = b"" if data is None else json.dumps(data).encode(); got = {"status": 500, "body": b""}; sent = []
        async def receive():
            if sent: return {"type": "http.disconnect"}
            sent.append(1); return {"type": "http.request", "body": raw, "more_body": False}
        async def send(m):
            if m["type"] == "http.response.start": got["status"] = m["status"]
            else: got["body"] += m.get("body", b"")
        head = [(b"content-type", b"application/json")] + ([(b"cookie", b"session=" + self.session.encode())] if self.session else [])
        run = self.app({"type": "http", "asgi": {"version": "3.0"}, "http_version": "1.1", "method": method, "scheme": "http", "path": path, "raw_path": path.encode(), "query_string": b"", "root_path": "", "headers": head, "client": ("testclient", 1), "server": ("testserver", 80)}, receive, send)
        try:
            for _ in range(10000): run.send(None)      # nothing in these tests really waits, so it can simply run to the end
        except StopIteration: pass      # any other error goes on to the test, as with the real TestClient
        return Response(got["status"], got["body"].decode())
    def get(self, path): return self._send("GET", path)
    def post(self, path, json=None): return self._send("POST", path, json)
    def delete(self, path): return self._send("DELETE", path)
`;
export const HARNESS = (tests, apps) => `import ast, json, sys, time, types
from fastapi import FastAPI
APPS = json.loads(${JSON.stringify(JSON.stringify(apps))})
TESTS = json.loads(${JSON.stringify(JSON.stringify(tests))})
app = FastAPI()
sys.modules["fastapi.testclient"] = sys.modules["small_client"]

def why(e, rows):
    tb = e.__traceback__; line = None
    while tb:
        if tb.tb_frame.f_code.co_filename == "test_main.py": line = tb.tb_lineno; space = {**tb.tb_frame.f_globals, **tb.tb_frame.f_locals}
        tb = tb.tb_next
    if isinstance(e, SyntaxError): return e.lineno, f"SyntaxError: {e.msg}"
    if isinstance(e, AssertionError) and line and not str(e):
        try:
            node = next(n for n in ast.walk(ast.parse("\\n".join(rows))) if isinstance(n, ast.Assert) and n.lineno <= line <= n.end_lineno).test
            if isinstance(node, ast.Compare) and len(node.ops) == 1:
                left = eval(compile(ast.Expression(node.left), "x", "eval"), space); return line, f"assert {ast.unparse(node)}, but it was {left!r}"[:200]
            return line, f"assert {ast.unparse(node)}"
        except Exception: pass
    return line, f"{type(e).__name__}: {e}"[:200]

@app.get("/run")
def run(which: int = 0):
    results = []; rows = TESTS.split("\\n")
    def fresh():
        m = types.ModuleType("main"); exec(compile(APPS[which], "app.py", "exec"), m.__dict__); sys.modules["main"] = m
        t = {"__name__": "test_main"}; exec(compile(TESTS, "test_main.py", "exec"), t); return t
    try: names = [n for n, f in fresh().items() if n.startswith("test") and callable(f)]
    except BaseException as e: line, says = why(e, rows); return {"broken": says, "line": line, "tests": []}
    for n in names:
        t = fresh(); began = time.perf_counter()      # each test gets a new app, so that none depends on another
        try: t[n](); results.append({"name": n, "ok": True, "ms": round((time.perf_counter() - began) * 1000, 1)})
        except BaseException as e: line, says = why(e, rows); results.append({"name": n, "ok": False, "line": line, "says": says})
    return {"tests": results}
`;
export const FILES = { 'fakes.py': FAKES, 'small_client.py': CLIENT };
