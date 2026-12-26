// The game of level 9: keep the chats apart, send the right part of a long chat, and save all or nothing
import { h } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame } from '../kit.js';
import { round, slot, code, data } from '../rounds.js';

const HEAD = `import sqlite3
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
`, TABLE = `db.execute("CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, chat_id INTEGER, role TEXT, content TEXT)")`;
const box = (...k) => h('div', { class: 'sh-fnbox' }, k);
export function remember() {
  return game({ id: 'savechat-remember', title: 'The app remembers', how: 'Asha and Ben are chatting at the same time, one chat has become very long, and the connection to the model breaks. Nothing may get lost, and nothing may get mixed up.', start(api) {
    const f = frame(api, 3);

    /* 1: two chats at the same time */
    const one = () => {
      const A = slot('What gets saved', [['(role, content) VALUES (?, ?)|(m.role, m.content)', '(role, content) VALUES (?, ?)'], ['(chat_id, content) VALUES (?, ?)|(chat_id, m.content)', '(chat_id, content) VALUES (?, ?)'], ['(chat_id, role, content) VALUES (?, ?, ?)|(chat_id, m.role, m.content)', '(chat_id, role, content) VALUES (?, ?, ?)']]), B = slot('Which rows are loaded', [['', '(all rows)'], [" WHERE role = 'user'", "WHERE role = 'user'"], [' WHERE chat_id = ?', 'WHERE chat_id = ?']]);
      const text = () => { const [q, v] = A.value.split('|'), w = B.value; return `${HEAD}
app = FastAPI()
db = sqlite3.connect("app.db")
db.row_factory = sqlite3.Row
${TABLE}

class Message(BaseModel):
    role: str
    content: str

@app.post("/chats/{chat_id}", status_code=201)
def save(chat_id: int, m: Message):
    with db:
        db.execute("INSERT INTO messages ${q}", ${v})

@app.get("/chats/{chat_id}")
def history(chat_id: int):
    rows = db.execute("SELECT role, content FROM messages${w} ORDER BY id"${w.includes('?') ? ', (chat_id,)' : ''})
    return [dict(r) for r in rows]
`; }, m = (role, content) => ({ role, content }), talk = (list) => (r) => { const d = data(r); return Array.isArray(d) && JSON.stringify(d.map((x) => `${x.role}: ${x.content}`)) === JSON.stringify(list); }, post = (id, who, role, t) => ({ method: 'POST', path: `/chats/${id}`, body: m(role, t), shown: `${who}: ${t}`, want: 'is saved', ok: (r) => r.status === 201 });
      round(f, 1, { say: 'Asha is in chat 1, and Ben is in chat 2. They write at the same time. Choose what gets saved, and which rows are loaded.', body: h('div', { class: 'sh-lines no-voice' }, box(code('INSERT INTO messages\n  '), A), box(code('SELECT role, content FROM messages\n  '), B, code('\nORDER BY id'))), text, more: { fresh: true },
        list: [post(1, 'Asha', 'user', 'My name is Asha'), post(2, 'Ben', 'user', 'I want to move out'), post(2, 'The model, to Ben', 'assistant', 'When?'), post(1, 'The model, to Asha', 'assistant', 'Hello Asha'), { method: 'GET', path: '/chats/1', name: 'Asha’s chat', want: 'Asha’s two messages, and who said them', ok: talk(['user: My name is Asha', 'assistant: Hello Asha']) }, { method: 'GET', path: '/chats/2', name: 'Ben’s chat', want: 'Ben’s two messages, and who said them', ok: talk(['user: I want to move out', 'assistant: When?']) }],
        hints: (b) => (B.value.includes('chat_id') && !A.value.includes('chat_id') ? 'You search for a chat_id, but none was ever saved.' : !B.value ? 'Asha is reading Ben’s messages. That mustn’t happen.' : !A.value.includes('role') ? 'Nobody saved who said it. The model would think that the user has said everything.' : 'The answers of the model are missing.'),
        good: 'The messages are mixed up in the table, but the `chat_id` brings each chat back together. And because `role` was saved too, the model knows later who said what.', next: two, model: () => { A.selectedIndex = 2; B.selectedIndex = 2; } });
    };

    /* 2: which part of a long chat goes to the model? */
    const two = () => {
      const O = slot('In which order', [['ORDER BY id', 'ORDER BY id'], ['ORDER BY id DESC', 'ORDER BY id DESC'], ['ORDER BY content', 'ORDER BY content']]), N = slot('How many', [['', '(no limit)'], [' LIMIT 1', 'LIMIT 1'], [' LIMIT 6', 'LIMIT 6']]), R = slot('What is returned', ['rows', 'rows[::-1]']);
      const text = () => `${HEAD}
app = FastAPI()
db = sqlite3.connect(":memory:")
db.row_factory = sqlite3.Row
${TABLE}
db.executemany("INSERT INTO messages (chat_id, role, content) VALUES (?, ?, ?)", [(1, "user" if i % 2 else "assistant", f"message {i}") for i in range(1, 401)] + [(2, "user", "Hello"), (2, "assistant", "Hi"), (2, "user", "How are you?")])

@app.get("/chats/{chat_id}/for-the-model")
def history(chat_id: int):
    rows = db.execute("SELECT content FROM messages WHERE chat_id = ? ${O.value}${N.value}", (chat_id,)).fetchall()
    return [r["content"] for r in ${R.value}]
`, is = (list) => (r) => JSON.stringify(data(r)) === JSON.stringify(list);
      round(f, 2, { say: 'Chat 1 has 400 messages. The model should get only the **newest six**, in the order in which they were said. And a short chat should still arrive complete.', body: h('div', { class: 'sh-lines no-voice' }, box(code('rows = db.execute("""\n  SELECT content FROM messages\n  WHERE chat_id = ?\n  '), O, code('\n  '), N, code('""", (chat_id,)).fetchall()')), box(code('return '), R)), text, more: { fresh: true },
        list: [{ method: 'GET', path: '/chats/1/for-the-model', name: 'The long chat', want: 'messages 395 to 400, in this order', ok: is([395, 396, 397, 398, 399, 400].map((i) => `message ${i}`)) }, { method: 'GET', path: '/chats/2/for-the-model', name: 'The short chat', want: 'all three, in the right order', ok: is(['Hello', 'Hi', 'How are you?']) }],
        hints: (b, src) => { const d = b.a.body; return !N.value ? 'All 400 go to the model, and you pay for each of them, with every question.' : N.value === ' LIMIT 1' ? 'One single message isn’t a conversation.' : O.value === 'ORDER BY content' ? 'Sorted by the alphabet, “message 99” comes last.' : /"message 1"/.test(d) ? 'These are the first six. The database sorts first, and counts afterwards.' : 'These are the right ones, but the newest one stands first. The model reads the conversation backwards.'; },
        good: 'Take the newest first, stop after six, and turn them round. People often forget the last step, and then wonder about strange answers.', next: all, model: () => { O.selectedIndex = 1; N.selectedIndex = 2; R.selectedIndex = 1; } });
    };

    /* 3: all or nothing */
    const all = () => {
      const A = slot('Before the call', [['pass', '(nothing)'], ['add("user", q.text); db.commit()', 'add("user", question); db.commit()']]), B = slot('After the call', [['add("user", q.text)\n    add("assistant", answer.text)', 'add("user", question); add("assistant", answer)'], ['with db:\n        add("assistant", answer.text)', 'with db: add("assistant", answer)'], ['with db:\n        add("user", q.text)\n        add("assistant", answer.text)', 'with db: add("user", question); add("assistant", answer)']]);
      const text = () => `${HEAD}from provider import Client, ProviderError

app = FastAPI()
client = Client()
db = sqlite3.connect("app.db")
${TABLE}

def add(role, content):
    db.execute("INSERT INTO messages (chat_id, role, content) VALUES (1, ?, ?)", (role, content))

class Question(BaseModel):
    text: str

@app.post("/chats/1")
async def ask(q: Question):
    ${A.value}
    try:
        answer = await client.chat([{"role": "user", "content": q.text}])
    except ProviderError:
        raise HTTPException(503, "Please try again")
    ${B.value}
    return {"answer": answer.text}

@app.get("/chats/1")
def history():
    new = sqlite3.connect("app.db"); new.row_factory = sqlite3.Row
    return [r["role"] for r in new.execute("SELECT role FROM messages ORDER BY id")]
`, Q = { text: 'What is a notice period?' };
      round(f, 3, { say: 'The provider is overloaded, so the first try fails. The user presses “Try again”, and it works. In the end, the database should contain exactly **one question and one answer**.', body: h('div', { class: 'sh-lines no-voice' }, box(A), box(code('answer = await client.chat(…)   # may fail')), box(B)), text, more: () => ({ fresh: true, speed: 8, mood: [503, 'ok'] }),
        list: [{ method: 'POST', path: '/chats/1', body: Q, shown: 'What is a notice period?', name: 'The first try', want: 'fails with 503', ok: (r) => r.status === 503 }, { method: 'GET', path: '/chats/1', name: 'After the first try', want: 'nothing is saved yet', ok: (r) => r.body === '[]' }, { method: 'POST', path: '/chats/1', body: Q, shown: 'What is a notice period?', name: 'Try again', want: 'gets its answer', ok: (r) => r.status === 200 }, { method: 'GET', path: '/chats/1', name: 'After a restart', want: 'one question, one answer', ok: (r) => r.body === '["user","assistant"]' }],
        hints: (b) => (A.value !== 'pass' ? 'The question was saved, but the answer never came. After “Try again”, the question would be in the chat twice.' : !B.value.startsWith('with') ? 'Without `with db:` or `commit()`, nothing is written for good. Another program, or your own after a restart, doesn’t see it.' : 'An answer without its question is useless for the history.'),
        good: '`with db:` makes a **transaction** out of the two lines: both are saved, or none. It also starts only after the call. A transaction that waits for a slow model blocks others for all that time.', next: () => f.end('Nothing is forgotten', 'The model remembers nothing, so the app saves every message with its **chat_id** and its **role**. It sends the newest ones along, in the right order. And a **transaction** saves things that belong together, all or nothing.'), last: true, model: () => { A.selectedIndex = 0; B.selectedIndex = 2; } });
    };
    one();
  } });
}
