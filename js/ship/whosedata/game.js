// The game of level 12: break in as Ben, close the holes, and write tests that would have found them
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, start, ask, verb, badge, T } from '../kit.js';
import { round, slot, code, data } from '../rounds.js';

const box = (...k) => h('div', { class: 'sh-fnbox' }, k), AS = { asha: { cookie: 'session=demo-a' }, ben: { cookie: 'session=demo-b' }, nobody: {} };
const HEAD = `import sqlite3
from fastapi import Body, Cookie, Depends, FastAPI, HTTPException, Response

app = FastAPI()
db = sqlite3.connect(":memory:"); db.row_factory = sqlite3.Row
db.executescript("""CREATE TABLE chats (id INTEGER PRIMARY KEY, owner TEXT, title TEXT);
INSERT INTO chats VALUES (1, 'asha', 'Trip to Kerala'), (2, 'asha', 'Birthday surprise for Ben'), (3, 'ben', 'My salary'), (4, 'ben', 'Notice period');""")

def user(session: str = Cookie("")):
    who = {"demo-a": "asha", "demo-b": "ben"}.get(session)
    if not who: raise HTTPException(401, "Please log in")
    return who

def rows(sql, *v): return [dict(r) for r in db.execute(sql, v)]
def one(sql, *v):
    r = rows(sql, *v)
    if not r: raise HTTPException(404, "Not found")
    return r[0]

`;
const app = ({ read, rename, list, search }) => `${HEAD}@app.get("/chats")
def all_chats(me = Depends(user)):
    return ${list}

@app.get("/chats/{id}")
def read(id: int, me = Depends(user)):
    return ${read}

@app.get("/chats/{id}/export")
def export(id: int, me = Depends(user)):
    c = ${rename}
    return {"file": "chat.txt", "title": c["title"]}

@app.delete("/chats/{id}")
def delete(id: int, me = Depends(user)):
    c = one("SELECT * FROM chats WHERE id = ? AND owner = ?", id, me)
    return {"deleted": c["title"]}

@app.post("/search")
def search(word: str = Body(""), owner: str = Body(""), me = Depends(user)):
    return ${search}
`;
const MINE = 'one("SELECT * FROM chats WHERE id = ? AND owner = ?", id, me)', ANY = 'one("SELECT * FROM chats WHERE id = ?", id)', OPEN = app({ read: MINE, list: 'rows("SELECT * FROM chats WHERE owner = ?", me)', rename: ANY, search: 'rows("SELECT * FROM chats WHERE owner = ? AND title LIKE ?", owner, f"%{word}%")' }).replace('"SELECT * FROM chats WHERE owner = ?", me)', '"SELECT id, title FROM chats WHERE owner = ?", me)');

export function doors() {
  return game({ id: 'whosedata-doors', title: 'Whose door is it?', how: 'First you’re Ben, and you look for doors that shouldn’t be open. Then you change sides, close them, and write tests so that they stay closed.', start(api) {
    const f = frame(api, 3);
    /* 1: be Ben, and try the doors */
    const one = () => {
      const found = new Set(), out = h('div', { class: 'sh-sees', 'aria-live': 'polite' }, h('p', { class: 'soft', text: 'Here you’ll see what the app answers to Ben.' })), left = h('p', { class: 'sh-left', text: 'Open doors found: 0 of 2' });
      const DOORS = [['GET', '/chats', null], ['GET', '/chats/', 'id'], ['GET', '/chats/', 'id', '/export'], ['DELETE', '/chats/', 'id'], ['POST', '/search', 'owner']], TELL = { 2: 'The export asks for a login, but not for the owner. Somebody added it later, and forgot the check.', 4: 'The search believes the name that stands in the request. Ben simply writes “asha”.' };
      const rowsEl = DOORS.map(([m, p, kind, tail = ''], i) => { const s = kind === 'id' ? slot('Number', ['1', '2', '3', '4'], '3') : kind === 'owner' ? slot('Owner in the body', ['ben', 'asha']) : null, go = btn('Send', async () => { go.disabled = true; f.say(''); await f.wake(); const a = await start('doors', OPEN); if (a.halt) { go.disabled = false; return; } const path = kind === 'id' ? p + s.value + tail : p, body = kind === 'owner' ? { word: '', owner: s.value } : null, r = await ask('doors', m, path, body, { headers: AS.ben }); if (!out.isConnected) return; go.disabled = false; play(r.status < 400 ? 'tap' : 'bad'); const d = data(r), leak = /Kerala|Birthday/.test(r.body); out.replaceChildren(h('p', {}, verb(m), h('code', { text: path }), badge(r.status)), h('pre', { text: JSON.stringify(d, null, 1).replace(/\n\s*/g, ' ') })); out.classList.toggle('leak', leak);
        if (!leak) return f.say(r.status === 404 ? 'This door holds. The app acts as if there were no such chat.' : 'These are Ben’s own chats. That’s all right.'); if (!found.has(i)) { found.add(i); play('good'); li.classList.add('found'); left.textContent = `Open doors found: ${found.size} of 2`; } if (found.size < 2) return f.say(`Ben can read Asha’s chats here. ${TELL[i]} Find the other open door.`, 'yes'); f.win(`${TELL[i]} Two of five doors were open, although every one of them asks for a login.`); f.next('Next part', two); }, 'go'); const li = h('li', {}, verb(m), h('code', { text: p }), s, tail && h('code', { text: tail }), kind === 'owner' && h('small', { text: 'owner in the body' }), go); return li; });
      f.part(1, 'You’re **Ben**, and you’re logged in. Chats 1 and 2 belong to Asha, 3 and 4 are yours. Try every door, with different numbers. Which ones show you something of Asha’s?'); f.show(left, h('div', { class: 'sh-round' }, h('ul', { class: 'sh-doors no-voice' }, rowsEl), out));
    };
    /* 2: close them */
    const two = () => {
      const q = (name) => slot(name, [[ANY, 'WHERE id = ?'], ['one("SELECT * FROM chats WHERE owner = ?", me)', 'WHERE owner = ?'], [MINE, 'WHERE id = ? AND owner = ?']]), A = q('The export'), B = slot('The search', [['owner', 'owner   # from the body'], ['me', 'me   # from the session'], ['"asha"', '"asha"']]), C = slot('The list', [['rows("SELECT id, title FROM chats")', '(all chats)'], ['rows("SELECT id, title FROM chats WHERE owner = ?", me)', 'WHERE owner = ?   # me']]);
      const r = (name, as, method, path, want, ok, body) => ({ method, path, headers: AS[as], as: as[0].toUpperCase() + as.slice(1), name, want, ok, ...(body ? { body, shown: JSON.stringify(body) } : {}) }), safe = (x) => !/Kerala|Birthday/.test(x.body);
      round(f, 2, { say: 'Now you’re the developer. Close the doors, but don’t lock out the owners. Somebody has just added the list, too.', body: h('div', { class: 'sh-lines no-voice' }, box(code('@app.get("/chats")\nSELECT id, title FROM chats\n  '), C), box(code('@app.get("/chats/{id}/export")\nSELECT * FROM chats\n  '), A), box(code('@app.post("/search")\nWHERE title LIKE ? AND owner = '), B)), text: () => app({ read: MINE, list: C.value, rename: A.value, search: `rows("SELECT * FROM chats WHERE owner = ? AND title LIKE ?", ${B.value}, f"%{word}%")` }),
        list: [r('Ben’s list', 'ben', 'GET', '/chats', 'only chats 3 and 4', (x) => safe(x) && data(x)?.length === 2), r('Asha’s export', 'asha', 'GET', '/chats/2/export', 'chat 2, because it’s hers', (x) => /Birthday/.test(x.body)), r('Ben’s try with chat 2', 'ben', 'GET', '/chats/2/export', '404', (x) => x.status === 404), r('Ben’s own export', 'ben', 'GET', '/chats/4/export', 'chat 4', (x) => /Notice/.test(x.body)), r('Ben’s search for “asha”', 'ben', 'POST', '/search', 'none of Asha’s chats', (x) => x.status === 200 && safe(x), { word: '', owner: 'asha' }), r('Asha’s search', 'asha', 'POST', '/search', 'her chat about Kerala', (x) => /Kerala/.test(x.body), { word: 'Kerala', owner: 'asha' })],
        hints: (b) => (/surprise|Kerala/.test(b.a.body) && b.q.as === 'Ben' ? 'Ben can still read Asha’s chats. Careful, one of them is about his birthday.' : b.q.name === 'Ben’s own export' || b.q.name === 'Asha’s export' ? 'That’s the wrong chat. The number still matters, too.' : ''),
        good: 'Two conditions, always together: the number **and** the owner. And the owner comes from the session, never from the request.', next: three, model: () => { A.selectedIndex = 2; B.selectedIndex = 1; C.selectedIndex = 1; } });
    };
    /* 3: tests that find it. They really run against four versions of the app */
    const three = () => {
      const L = 'rows("SELECT id, title FROM chats WHERE owner = ?", me)', S = 'rows("SELECT * FROM chats WHERE owner = ? AND title LIKE ?", me, f"%{word}%")', GOOD = app({ read: MINE, list: L, rename: MINE, search: S }), APPS = [['The right version', GOOD, true], ['Forgot the owner', app({ read: ANY, list: L, rename: MINE, search: S }), false], ['Forgot the login', GOOD.replace('def read(id: int, me = Depends(user)):', 'def read(id: int, me: str = "asha"):'), false], ['Locks everybody out', app({ read: 'one("SELECT * FROM chats WHERE id = ? AND owner = ?", id, "nobody")', list: L, rename: MINE, search: S }), false]];
      const T3 = [0, 1, 2].map((i) => [slot(`Test ${i + 1}: who`, ['asha', 'ben', 'nobody'], 'asha'), slot(`Test ${i + 1}: status`, ['200', '401', '404'], '200')]), list = h('ol', { class: 'sh-people no-voice' }, APPS.map(([n, , good]) => h('li', {}, h('b', { text: n }), h('span', { text: good ? 'Goal: all tests pass.' : 'Goal: at least one test fails.' }), h('q', {}))));
      const go = btn('Run the tests on all 4', async () => { go.disabled = true; f.say(''); await f.wake(); let bad = null, good = 0; for (const [i, [name, src, fine]] of APPS.entries()) { const li = list.children[i]; li.className = 'go'; await start('tests', src); let fails = ''; for (const [who, want] of T3) { const r = await ask('tests', 'GET', '/chats/1', null, { headers: AS[who.value] }); if (String(r.status) !== want.value) fails ||= `${who.value}.get("/chats/1") gave ${r.status} and not ${want.value}`; } if (!list.isConnected) return; const ok = fine === !fails; li.className = ok ? 'yes' : 'no'; li.querySelector('q').textContent = fails || 'All tests pass.'; if (ok) good++; else bad ||= [name, fine, fails]; } go.disabled = false; if (bad) return f.lose(bad[1] ? `Your tests complain about the right version: ${bad[2]}. Chat 1 belongs to Asha.` : `${good} of 4. “${bad[0]}” gets through, and no test notices it. ${bad[0] === 'Forgot the owner' ? 'Who has to knock for that to show up?' : bad[0] === 'Forgot the login' ? 'Nobody tried it without a login.' : 'Nobody checked whether the owner gets in.'}`); go.disabled = true; f.win('Three short tests: the owner gets in, a stranger doesn’t, and without a login, nobody does. Write these three for every endpoint. That’s all it takes against the most common hole in APIs.'); f.next('Finish', () => f.end('Every door knows its owner', '**Authentication** says who somebody is, and **authorization** checks what they may do, for each single object. The check stands in the query: number **and** owner. The owner comes from the session. And a second user in your tests finds the doors that you’ve forgotten.')); }, 'go');
      f.part(3, 'Chat 1 belongs to Asha. Write three tests for `GET /chats/1`. They should pass with the right version of the app, and notice each of the three broken ones.'); f.show(h('div', { class: 'sh-round' }, h('div', { class: 'sh-lines no-voice' }, T3.map(([a, b], i) => box(code(`# test ${i + 1}\n`), a, code('.get("/chats/1").status_code == '), b)), h('div', { class: 'row' }, go)), list)); f.help(() => [['asha', '200'], ['ben', '404'], ['nobody', '401']].forEach(([a, b], i) => { T3[i][0].value = a; T3[i][1].value = b; }));
    };
    one();
  } });
}
export { T };
