// Level 12: who may see what?
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, pairs, T, real, pic, plate, label, arrow, desk, badge } from '../kit.js';
import { variants } from '../ways.js';
import { table } from '../tables.js';
import { doors } from './game.js';

const CODE = `from fastapi import Cookie, Depends, FastAPI, HTTPException

app = FastAPI()
SESSIONS = {"demo-a": "asha", "demo-b": "ben"}
CHATS = {
    1: {"owner": "asha", "title": "Trip to Kerala"},
    2: {"owner": "asha", "title": "Washing machine"},
    3: {"owner": "ben", "title": "My salary is 82,000"},
}

def user(session: str = Cookie("")):
    if session not in SESSIONS:
        raise HTTPException(401, "Please log in")
    return SESSIONS[session]

@app.get("/chats/{chat_id}")
def read(chat_id: int, me: str = Depends(user)):
    chat = CHATS.get(chat_id)
    if chat is None:
        raise HTTPException(404, "No such chat")
    return chat
`, SAFE = CODE.replace('if chat is None:', 'if chat is None or chat["owner"] != me:'), WHO = [{ name: 'Asha', headers: { cookie: 'session=demo-a' } }, { name: 'Ben', headers: { cookie: 'session=demo-b' } }, { name: 'nobody', headers: {} }], checks = (c) => /chat\[["']owner["']\]\s*!=\s*me|me\s*!=\s*chat\[["']owner["']\]/.test(c);

/* ---------- where should the check stand? ---------- */
const BASE = `import sqlite3
from fastapi import Cookie, Depends, FastAPI, HTTPException

app = FastAPI()
db = sqlite3.connect(":memory:")
db.row_factory = sqlite3.Row
db.executescript("""CREATE TABLE chats (id INTEGER PRIMARY KEY, user_id TEXT, title TEXT);
INSERT INTO chats VALUES (1, 'asha', 'Trip to Kerala'), (3, 'ben', 'My salary is 82,000');""")

def user(session: str = Cookie("")):
    who = {"demo-a": "asha", "demo-b": "ben"}.get(session)
    if not who: raise HTTPException(401, "Please log in")
    return who

`, V = { none: '@app.get("/chats/{chat_id}")\ndef read(chat_id: int, me = Depends(user)):\n    row = db.execute(\n        "SELECT * FROM chats WHERE id = ?",\n        (chat_id,)).fetchone()\n    if row is None:\n        raise HTTPException(404)\n    return dict(row)', query: '@app.get("/chats/{chat_id}")\ndef read(chat_id: int, me = Depends(user)):\n    row = db.execute(\n        "SELECT * FROM chats"\n        " WHERE id = ? AND user_id = ?",\n        (chat_id, me)).fetchone()\n    if row is None:\n        raise HTTPException(404)\n    return dict(row)', dep: 'def my_chat(chat_id: int, me = Depends(user)):\n    row = db.execute(\n        "SELECT * FROM chats"\n        " WHERE id = ? AND user_id = ?",\n        (chat_id, me)).fetchone()\n    if row is None:\n        raise HTTPException(404)\n    return dict(row)\n\n@app.get("/chats/{chat_id}")\ndef read(chat = Depends(my_chat)):\n    return chat' };
const both = async (place, { run, still }) => { const rows = []; for (const [w, who, id] of [['Asha', 'demo-a', 1], ['Asha', 'demo-a', 3], ['Ben', 'demo-b', 3], ['Ben', 'demo-b', 1]]) { const r = await run('GET', `/chats/${id}`, null, { headers: { cookie: `session=${who}` } }); rows.push([w, `GET /chats/${id}`, r.status, r.status === 200 ? JSON.parse(r.body).title : '–']); } if (still()) place.append(table('', ['who', 'request', 'status', 'what they see'], rows, { mark: (x, i) => ((i % 2 === 0) === (x[2] === 200) ? 'yes' : 'no') })); };

export async function build(root) {
  root.append(opening({ title: 'Who may see what?', lede: 'Everybody has to log in now. So everything’s safe, isn’t it? Be Asha for a moment, and find out.', photo: 'part-3', desk: desk({ code: CODE, first: '/chats/1', keep: 14, users: WHO, signs: '"[]()!=:_',
    quests: [
      { say: 'As **Asha**, read your chat number 1.', ok: ({ r, req }) => req?.user === 'Asha' && req.path === '/chats/1' && r?.status === 200 },
      { say: 'Now try it as **nobody**, without a login.', ok: ({ r, req }) => req?.user === 'nobody' && r?.status === 401 },
      { say: 'Good, that’s 401. Be Asha again, and change the number in the address to **3**.', ok: ({ r, req }) => req?.user === 'Asha' && req.path === '/chats/3' && r?.status === 200 },
      { say: 'You’re reading Ben’s chat. The app knows **who** you are, but it never asks whether the chat is **yours**. Write in line 19: `if chat is None or chat["owner"] != me:`', put: SAFE, ok: ({ app, code }) => app && checks(code) },
      { say: 'Try number 3 as Asha once more. And then as **Ben**, because he should still get it.', ok: ({ r, req, code }) => checks(code) && req?.user === 'Ben' && req.path === '/chats/3' && r?.status === 200 },
    ], fin: 'One line was missing. This hole is the most common one in APIs, and it’s easy to find: you only have to count up a number.' }) }), sheet(
    words('authentication', 'authorization', 'idor', 'least privilege', 'role', 'uuid', 'dependency', 'audit log'),
    cinema('whosedata', 'Who may see what?', 35),
    block('Three questions, three answers', 'Each request has to pass them, in this order.', h('div', { class: 'sh-three' }, [[401, 'Who are you?', '**Authentication.** There’s no valid login. Please log in, and try again.'], [403, 'Are you allowed to do this?', '**Authorization.** We know you, but you may not do this. For example, only admins see the bill.'], [404, 'Is there such a thing, for you?', 'Somebody else’s chat? Then answer as if it didn’t exist. A 403 would tell a stranger: “Yes, chat 3 exists.”']].map(([s, t, x]) => h('div', {}, h('p', {}, badge(s)), h('h3', { text: t }), T(x))))),
    block('Where does the check belong?', 'As close to the data as possible. Then nobody can forget it so easily.', variants([
      { name: 'No check', code: V.none, run: BASE + V.none, text: 'Being logged in is enough here. In the list of the most important security risks for APIs, by the organization OWASP, this mistake is number one. It’s called **Broken Object Level Authorization**, or IDOR.', show: both },
      { name: 'In the query', code: V.query, run: BASE + V.query, text: 'The database only finds rows that belong to this user. Somebody else’s chat never even gets into your program.', show: both },
      { name: 'Once, for all endpoints', code: V.dep, run: BASE + V.dep, text: 'Reading, renaming, deleting, exporting: each endpoint needs the same check. So write it **once**, as a dependency, and let all of them use it. Whoever adds a new endpoint gets the check along with it.', show: both },
    ], { label: 'Three ways' })),
    h('div', { class: 'block' }, doors()),
    block('Isn’t a secret number enough?', 'Many apps use a **UUID** such as `9f1c2a7e-…` instead of 1, 2, 3. That’s good, because nobody can count up. But addresses end up in emails, in screenshots and in the history of the browser. So a UUID makes guessing harder, but it doesn’t replace the check.'),
    block('Roles', 'Sometimes it isn’t about whose data it is, but about what somebody does in the company. Then people get **roles**, and each role gets as few rights as possible.', table('', ['', 'user', 'support', 'admin'], [['read own chats', 'yes', 'yes', 'yes'], ['read other people’s chats', 'no', 'only if they agree', 'no'], ['see the bill', 'no', 'no', 'yes'], ['delete an account', 'only their own', 'no', 'yes']])),
    block('The model never decides about rights', 'Soon, your app will search documents and use tools. Some people then write into the prompt: “Only show Asha her own documents.” That’s a request and not a lock, because a clever text can talk a model out of it.', pairs(['A request', 'prompt = """You help Asha.\nNever show documents of other users."""\ndocs = search(question)', 'All documents get into the prompt. Whatever is in there can come out again.'], ['A lock', 'docs = search(question, owner=me)\nprompt = make_prompt(question, docs)', 'The model only gets what Asha may see. It can’t give away what it doesn’t know.'])),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['Open your app twice: once in a normal window, once in a private one. Create two accounts.', 'fastapi dev main.py'], ['Copy the address of a chat from the first window into the second one. Do that with every page, and with every button that changes something.', 'curl -b ben.txt localhost:8000/chats/1\ncurl -b ben.txt -X DELETE localhost:8000/chats/1'], ['Write a test out of each of these tries. Then the hole can’t come back. You’ll do that in level 17.', 'def test_ben_cannot_read_ashas_chat():\n    assert ben.get("/chats/1").status_code == 404']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('whosedata', [
      { q: 'The button “Delete” is hidden for normal users. Is that enough?', a: 1, pic: pic('A page without a button, and a request that still arrives', plate(18, 60, 110, ['(no button)'], { size: 14 }) + label(160, 40, 'DELETE /chats/3', 16, '#ff9d86') + arrow(140, 82, 44) + plate(200, 60, 100, ['Backend'], { size: 14 })), o: ['Yes, nobody can press it', 'No, the backend has to check it, too', 'Yes, if the address is secret'], why: 'Anybody can send the request without a button. The page makes things comfortable, and only the backend makes them safe.' },
      { q: 'Asha asks for chat 3. It exists, but it’s Ben’s. What’s a good answer?', a: 2, pic: pic('A request for chat 3', plate(60, 64, 200, ['GET /chats/3'], { size: 18 })), o: ['200, with an empty chat', '403 “This chat belongs to Ben”', '404 “No such chat”'], why: 'The second answer gives away two things: that the chat exists, and whose it is.' },
      { q: 'Where does the owner of a new chat come from?', a: 0, pic: pic('A request that names an owner in its body', plate(40, 40, 240, ['POST /chats', '{"title": "Hi",', ' "owner": "ben"}'], { size: 16 })), o: ['From the session', 'From the body of the request', 'From a hidden field in the page'], why: 'The body and hidden fields come from the user, who can write whatever they like. The session comes from you.' },
    ])), real('All programs here really run. The sessions `demo-a` and `demo-b` are short so that you can read them; real ones are long and random, as in the level before. Asha, Ben and their chats are made up. The name of the risk comes from the OWASP API Security Top 10 of 2023.')));
}
