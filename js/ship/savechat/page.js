// Level 9: conversations in a database
import '../words.js';
import { h } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, T, real, pic, plate, label, desk } from '../kit.js';
import { variants } from '../ways.js';
import { data } from '../rounds.js';
import { table, rowsOf } from '../tables.js';
import { remember } from './game.js';

const LIST = `from fastapi import FastAPI
from pydantic import BaseModel
from provider import Client

app = FastAPI()
client = Client()
messages = []

class Question(BaseModel):
    text: str

@app.post("/ask")
async def ask(q: Question):
    messages.append({"role": "user", "content": q.text})
    answer = await client.chat(messages)
    messages.append({"role": "assistant",
                     "content": answer.text})
    return {"answer": answer.text}
`, SAVED = `import sqlite3
from fastapi import FastAPI
from pydantic import BaseModel
from provider import Client

app = FastAPI()
client = Client()
db = sqlite3.connect("app.db")
db.row_factory = sqlite3.Row
db.execute("""CREATE TABLE IF NOT EXISTS messages
    (id INTEGER PRIMARY KEY, role TEXT, content TEXT)""")

class Question(BaseModel):
    text: str

def save(role, content):
    with db:
        db.execute("INSERT INTO messages (role, content)"
                   " VALUES (?, ?)", (role, content))

@app.post("/ask")
async def ask(q: Question):
    save("user", q.text)
    rows = db.execute("SELECT role, content FROM messages"
                      " ORDER BY id").fetchall()
    answer = await client.chat([dict(r) for r in rows])
    save("assistant", answer.text)
    return {"answer": answer.text}
`;
const NAME = "What's my name, and where am I going?", top = () => { let was = 0; return desk({ code: LIST, keep: 10, signs: '()[]{}"=._,', more: { speed: 5 }, dial: { name: 'The server', list: [['was started this morning', {}], ['was restarted at noon', {}], ['was restarted again', {}]] }, samples: [{ name: 'Say your name', method: 'POST', path: '/ask', body: { text: "My name is Asha, and I'm planning a trip to Kerala." } }, { name: 'Ask for it', method: 'POST', path: '/ask', body: { text: NAME } }],
  quests: [
    { say: 'Send **Say your name**, and then **Ask for it**. The assistant should know it.', ok: ({ r }) => /name is Asha/.test(r?.body || '') },
    { say: 'Now restart the server: choose **was restarted at noon**. Then ask for your name again.', ok: ({ r, dial }) => dial > 0 && /don.t have your name/.test(r?.body || '') },
    { say: 'Everything’s gone. A variable only lives as long as the program does. So save the messages in a **database**, in the file `app.db`.', put: SAVED, ok: ({ app, code, dial }) => { was = dial; return app && /sqlite3\.connect/.test(code) && /INSERT INTO/i.test(code); } },
    { say: 'Say your name once more, **restart the server again**, and ask for it.', ok: ({ r, dial }) => dial !== was && /name is Asha/.test(r?.body || '') },
  ], fin: 'The program has started again, but the database was still there. That’s the whole idea.' }); };

/* ---------- three tables, and how they belong together ---------- */
const USERS = [[1, 'Asha', 'asha@example.com'], [2, 'Ben', 'ben@example.com']], CHATS = [[1, 1, 'Trip to Kerala'], [2, 1, 'Washing machine'], [3, 2, 'Notice period']], MSGS = [[1, 1, 'user', 'My name is Asha, and I’m …'], [2, 1, 'assistant', 'Great choice! Kerala is …'], [3, 3, 'user', 'How much notice do I …'], [4, 2, 'user', 'What does E18 mean?'], [5, 3, 'assistant', 'You have to give …'], [6, 1, 'user', 'What’s my name, and …']];
function three() {
  const el = h('div', { class: 'sh-tables' }), says = h('div', { 'aria-live': 'polite', class: 'sh-says' }); let on = [0, 1];
  const draw = () => { const [t, id] = on, chat = (c) => (t === 0 ? c[1] === id : t === 1 ? c[0] === id : MSGS[id - 1][1] === c[0]), chats = CHATS.filter(chat), users = new Set(chats.map((c) => c[1])), m = (x) => (t === 2 ? x[0] === id : chats.some((c) => c[0] === x[1])); el.replaceChildren(table('users', ['id', 'name', 'email'], USERS, { tap: (r) => go(0, r[0]), mark: (r) => (users.has(r[0]) ? 'on' : '') }), table('chats', ['id', 'user_id', 'title'], CHATS, { tap: (r) => go(1, r[0]), mark: (r) => (chat(r) ? 'on' : '') }), table('messages', ['id', 'chat_id', 'role', 'content'], MSGS, { tap: (r) => go(2, r[0]), mark: (r) => (m(r) ? 'on' : '') })); const n = MSGS.filter(m).length; says.replaceChildren(T(t === 0 ? `\`SELECT … WHERE chats.user_id = ${id}\`: everything that belongs to ${USERS[id - 1][1]}, that’s ${chats.length} chat${chats.length > 1 ? 's' : ''} with ${n} messages.` : t === 1 ? `\`SELECT … FROM messages WHERE chat_id = ${id}\`: the messages of this chat. In the table, they’re mixed with others. The number brings them together.` : `This message has the \`chat_id\` ${MSGS[id - 1][1]}. This chat has the \`user_id\` ${chats[0][1]}. So it belongs to ${USERS[chats[0][1] - 1][1]}.`)); };
  const go = (t, id) => { play('tap'); on = [t, id]; draw(); el.querySelectorAll('table')[t].querySelectorAll('button')[id - 1].focus({ preventScroll: true }); }; draw();
  return h('div', {}, el, says);
}

/* ---------- SQL out of texts, and an index ---------- */
const SEED = `import sqlite3
from fastapi import FastAPI

app = FastAPI()
db = sqlite3.connect(":memory:")
db.row_factory = sqlite3.Row
db.executescript("""
CREATE TABLE messages (id INTEGER PRIMARY KEY, chat_id INTEGER, content TEXT);
INSERT INTO messages (chat_id, content) VALUES
 (1, 'My name is Asha'), (2, 'What does E18 mean?'),
 (3, 'My salary is 82,000 rupees'), (3, 'How much notice do I have to give?');
""")
`, FIND = (sql) => `@app.get("/chats/{chat_id}/search")\ndef search(chat_id: int, word: str):\n${sql}\n    return [dict(r) for r in rows]\n`;
const BADSQL = FIND('    rows = db.execute(\n        "SELECT content FROM messages"\n        f" WHERE chat_id = {chat_id}"\n        f" AND content LIKE \'%{word}%\'")'), GOODSQL = FIND('    rows = db.execute(\n        "SELECT content FROM messages"\n        " WHERE chat_id = ? AND content LIKE ?",\n        (chat_id, f"%{word}%"))');
const EVIL = "x' OR 'a' LIKE '", attack = async (place, { run, still }) => { for (const [who, w] of [['A normal search in chat 1', 'name'], ['An attacker’s search in chat 1', EVIL]]) { const r = await run('GET', `/chats/1/search?word=${encodeURIComponent(w)}`); if (!still()) return; place.append(h('p', { class: 'sh-cap', text: `${who}: ` }, h('code', { text: w })), rowsOf(data(r))); } };
const MANY = (index) => `import sqlite3, time
from fastapi import FastAPI

app = FastAPI()
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE messages (id INTEGER PRIMARY KEY, chat_id INTEGER, content TEXT)")
db.executemany("INSERT INTO messages (chat_id, content) VALUES (?, ?)", ((i * 7919 % 5000, "Hello, this is message number %d" % i) for i in range(60000)))
${index ? 'db.execute("CREATE INDEX messages_chat ON messages (chat_id)")' : ''}
SQL = "SELECT id, content FROM messages WHERE chat_id = 42 ORDER BY id"

@app.get("/plan")
def plan():
    began = time.perf_counter()
    for _ in range(20): rows = db.execute(SQL).fetchall()
    ms = (time.perf_counter() - began) * 1000 / 20
    return {"plan": " / ".join(r[3] for r in db.execute("EXPLAIN QUERY PLAN " + SQL)), "found": len(rows), "ms": round(ms, 2)}
`, plan = async (place, { run, still }) => { const r = data(await run('GET', '/plan')); if (!still() || !r) return; place.append(h('p', { class: 'sh-cap', text: 'What the database plans to do' }), h('pre', { class: 'sh-raw', tabindex: 0, text: r.plan }), h('p', { class: 'sh-big' }, h('b', { text: `${r.ms} ms` }), ` for ${r.found} of 60,000 rows, measured just now in your browser`)); };

export async function build(root) {
  root.append(opening({ title: 'Saving conversations', lede: 'The model forgets you after every single answer. Your app has to remember, even when the server starts again.', photo: 'part-3', desk: top() }), sheet(
    words('history', 'table', 'primary key', 'foreign key', 'sql', 'sql injection', 'index', 'transaction', 'orm'),
    cinema('savechat', 'Saving conversations', 33),
    block('The model remembers nothing', 'Each call begins from zero. An app such as a chat only seems to have a memory, because it sends the whole **history** along with each new question. Both answers come from the same model.', pairs(['Only the question', 'messages = [\n  {"role": "user", "content":\n    "What\'s my name, and where am I going?"},\n]', '“I don’t have your name or know where you’re going. Can you provide more details?”'], ['With the history', 'messages = [\n  {"role": "user", "content":\n    "My name is Asha, and I\'m planning a trip …"},\n  {"role": "assistant", "content":\n    "Great choice! Kerala is beautiful …"},\n  {"role": "user", "content":\n    "What\'s my name, and where am I going?"},\n]', '“Your name is Asha, and you’re going to Kerala.”'])),
    block('Three tables', 'One table for the users, one for the chats, one for the messages. Numbers connect them. Tap a number in the first column, and see what belongs to it.', three()),
    block('The code for it', 'Load the conversation, ask the model, and save both.', notes('def history(chat_id, last=20):\n    rows = db.execute(\n        "SELECT role, content FROM messages"\n        " WHERE chat_id = ?"\n        " ORDER BY id DESC LIMIT ?",\n        (chat_id, last)).fetchall()\n    return [dict(r) for r in reversed(rows)]\n\ndef save(chat_id, *messages):\n    with db:\n        db.executemany(\n            "INSERT INTO messages (chat_id, role,"\n            " content) VALUES (?, ?, ?)",\n            [(chat_id, *m) for m in messages])', [[4, 'Only the messages of this one chat.'], [5, 'The newest 20. A long history costs money with each question, and one day it won’t fit into the model any more.'], [7, '`DESC` puts the newest first. The model needs them in the order in which they were said, so turn them round.'], [10, 'A **transaction**: either all of these rows are saved, or none.'], [13, 'Question marks for the values. The next part shows why.']])),
    block('Never build SQL out of texts', 'Here’s a search in one chat. The attacker doesn’t type a word, but a piece of SQL.', variants([
      { name: 'Text put together', code: BADSQL, run: SEED + BADSQL, text: 'The attacker’s `\'` ends the text, and the rest is read as a command. Now the condition is always true, and the messages of **all** chats come back. That’s called **SQL injection**.', show: attack },
      { name: 'With question marks', code: GOODSQL, run: SEED + GOODSQL, text: 'The database gets the command and the values separately. So a value can never turn into a command. Every database has this, and it isn’t any slower.', show: attack },
    ], { label: 'Two ways to pass a value' })),
    h('div', { class: 'block' }, remember()),
    block('Fast, even with many messages', 'Without help, the database reads the whole table for every question. An **index** is a sorted list that shows it where to look.', variants([
      { name: 'Without an index', code: 'SELECT id, content FROM messages\nWHERE chat_id = 42\nORDER BY id', run: MANY(false), text: '`SCAN` means: read all 60,000 rows, and look at each one. With ten times as many messages, it takes ten times as long.', show: plan },
      { name: 'With an index', code: 'CREATE INDEX messages_chat\n  ON messages (chat_id);\n\nSELECT id, content FROM messages\nWHERE chat_id = 42\nORDER BY id', run: MANY(true), text: '`SEARCH … USING INDEX` means: go straight to the right rows. The price: each new message also has to be written into the index. So give an index to the columns you search by, and not to all of them.', show: plan },
    ], { label: 'Without and with an index' })),
    block('Which database?', null, h('div', { class: 'sh-three' }, [['SQLite', 'One file, no server, already part of Python. Great for learning, for tests, and for small apps on one server.'], ['PostgreSQL', 'A database server that many programs can use at the same time. It’s the usual choice for a web app, and it can also search by meaning, as you’ll see in level 14.'], ['With an ORM', 'An **ORM** such as SQLAlchemy, or Prisma in TypeScript, turns rows into objects, and writes most of the SQL for you. Learn some SQL anyway: when a page is slow, you need to understand what it writes.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x)))), pairs(['Python, with SQLAlchemy', 'class Message(Base):\n    __tablename__ = "messages"\n\n    id: Mapped[int] = mapped_column(primary_key=True)\n    chat_id: Mapped[int] = mapped_column(\n        ForeignKey("chats.id"), index=True)\n    role: Mapped[str]\n    content: Mapped[str]'], ['TypeScript, with pg', 'const { rows } = await pool.query(\n  `SELECT role, content FROM messages\n   WHERE chat_id = $1\n   ORDER BY id DESC LIMIT $2`,\n  [chatId, 20],\n);\nconst history = rows.reverse();'])),
    block('Now for real, on your own computer', 'SQLite comes with Python, so there’s nothing to install.', h('ol', { class: 'sh-steps' }, [['Put the code of the box at the top (press “Write it for me”) into your main.py. Ask something, stop the server with Ctrl+C, and start it again.', 'fastapi dev main.py'], ['Look into the file yourself.', 'python3 -m sqlite3 app.db "SELECT * FROM messages"'], ['The database belongs to your data and not to your code. So Git should ignore it.', 'echo "*.db" >> .gitignore']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('savechat', [
      { q: 'How does the model know what was said before?', a: 1, pic: pic('A list of messages goes to the model', plate(22, 24, 150, ['user: …', 'assistant: …', 'user: …'], { size: 15 }) + '<path d="M182 72h38m-9 -7l9 7l-9 7" fill="none" stroke="#e9b567" stroke-width="3"/>' + plate(230, 56, 74, ['model'], { size: 15 })), o: ['It remembers each user', 'The app sends the earlier messages along', 'The database tells it'], why: 'Each call starts from zero. The app loads the history, and sends it with the new question.' },
      { q: 'Which line is safe?', a: 2, pic: pic('A question mark as a placeholder in SQL', plate(26, 62, 268, ['WHERE chat_id = ?'], { size: 20 })), o: ['f"WHERE title = \'{title}\'"', '"WHERE title = \'" + title + "\'"', '"WHERE title = ?", (title,)'], why: 'Only in the third line does the value travel separately from the command. The first two are the same mistake, written in two ways.' },
      { q: 'A chat with 400 messages gets slower and more expensive. What helps first?', a: 0, pic: pic('A very long history', plate(100, 14, 120, ['user: …', 'assistant: …', 'user: …', 'assistant: …', '… 396 more'], { size: 13 }) + label(160, 164, '9,000 tokens', 16, '#e9b567')), o: ['Only send the newest messages', 'A larger model', 'An index on content'], why: 'You pay for the history again with each question. Send the newest messages, and if older ones matter, a short summary of them.' },
    ])), real('The programs above really run in your browser, with real FastAPI and a real SQLite database. The answers of the assistant are recorded from the model Qwen 2.5 with 7 billion parameters. Asha, Ben and their messages are made up.')));
}
export { label };
