// A database with chats and messages, in which migrations really run while programs are using it
import { start, ask } from '../kit.js';
import { data } from '../rounds.js';
const LAB = String.raw`
import sqlite3
from fastapi import FastAPI, Body
app = FastAPI()

def fresh():
    db = sqlite3.connect(":memory:")
    db.executescript("""CREATE TABLE chats (id INTEGER PRIMARY KEY, user_id INTEGER);
    CREATE TABLE messages (id INTEGER PRIMARY KEY, chat_id INTEGER, text TEXT);
    INSERT INTO chats (user_id) VALUES (1), (1), (2);
    INSERT INTO messages (chat_id, text) VALUES (1, 'Trip to Kerala'), (2, 'What does E18 mean?'), (1, 'And what should I pack?');""")
    return db

def tables(db):
    out = {}
    for (name,) in db.execute("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").fetchall():
        c = db.execute(f"SELECT * FROM {name}"); out[name] = {"cols": [d[0] for d in c.description], "rows": [list(r) for r in c.fetchall()]}
    return out

@app.post("/sql")
def sql(steps: list[str] = Body()):
    db = fresh(); done = []
    for s in steps:
        try: db.execute(s); done.append(None)
        except sqlite3.Error as e: done.append(str(e)); break
    return {"done": done, "tables": tables(db)}

# three versions of the program. Each one writes a message, and reads them all again
WRITE = {1: "INSERT INTO messages (chat_id, text) VALUES (1, :m)", 2: "INSERT INTO messages (chat_id, text, content) VALUES (1, :m, :m)", 3: "INSERT INTO messages (chat_id, content) VALUES (1, :m)"}
READ = {1: "SELECT text FROM messages", 2: "SELECT COALESCE(content, text) FROM messages", 3: "SELECT content FROM messages"}

@app.post("/play")
def play(steps: list[str] = Body()):
    db = fresh(); now = 1; n = 3; out = []
    for s in steps:
        running = [now]; error = None
        try:
            if s.startswith("deploy"): v = int(s[-1]); running = sorted({now, v}); now = v
            else: db.execute(s)
        except sqlite3.Error as e: error = "The migration stops: " + str(e); running = []
        for v in running:
            n += 1
            try:
                db.execute(WRITE[v], {"m": f"message {n}"}); empty = sum(r[0] is None for r in db.execute(READ[v]).fetchall())
                if empty: error = f"Version {v} runs, but for its users, {empty} message{'s are' if empty > 1 else ' is'} empty"
            except sqlite3.Error as e: error = f"Version {v} is still running, and its users get status 500: {e}"
            if error: break
        out.append({"running": running, "error": error, "tables": tables(db)})
        if error: break
    return out
`;
let up = null;
export const lab = async (path, steps) => { up ||= start('migrationslab', LAB); const a = await up; if (a.halt || a.error) up = null; return data(await ask('migrationslab', 'POST', path, steps)); };
