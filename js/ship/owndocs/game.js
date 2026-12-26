// The game of level 14: bring a document into the search, find only what's yours, and delete it without a trace
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, start, ask, trouble } from '../kit.js';
import { round, slot, code, data } from '../rounds.js';
import { steps } from '../migrations/game.js';

const box = (...k) => h('div', { class: 'sh-fnbox' }, k), AS = { Asha: { cookie: 'session=asha' }, Ben: { cookie: 'session=ben' } }, get = (as, q, want, ok, name) => ({ method: 'GET', path: `/ask?q=${encodeURIComponent(q)}`, headers: AS[as], as, name: name || `${as}: “${q}”`, shown: `“${q}”`, body: undefined, want, ok });
const TOP = `import sqlite3
from fastapi import Cookie, Depends, FastAPI, HTTPException
from embeddings import DOCUMENTS, embed, near
from provider import Client

app = FastAPI(); client = Client()
db = sqlite3.connect(":memory:"); db.create_function("near", 2, near)
db.execute("CREATE TABLE chunks (owner, doc, text, vector)")
def me_(session: str = Cookie("")): return session

`;
export function answers(files) {
  return game({ id: 'owndocs-answers', title: 'From the file to the answer', how: 'Build the way of a document into the search. Then make sure that everybody only finds their own. And in the end, somebody wants a document deleted, completely.', start(api) {
    const f = frame(api, 3);
    /* 1: the steps of the worker, as real lines of Python */
    const one = () => {
      const view = h('ol', { class: 'sh-people no-voice' }), QS = [['How much is the rent?', '2. The rent'], ['Can I get a dog?', '6. Pets'], ['When do I get my deposit back?', '3. The deposit']], draw = (r) => view.replaceChildren(...QS.map(([q], i) => { const x = r?.[i]; return h('li', { class: x ? (x.ok ? 'yes' : 'no') : '' }, h('b', { text: `“${q}”` }), h('span', { text: x ? `Found, with ${x.n} letters:` : 'nothing in the search yet' }), x && h('code', { text: x.t.length > 90 ? `${x.t.slice(0, 88)} …` : x.t })); })); draw();
      const go = btn('Read the lease', async () => {
        go.disabled = true; f.say(''); await f.wake(); draw(); const lines = s.list, src = `${TOP}def read_pdf(file): return "\\n".join(file)\ndef save(owner, doc, chunks, vectors):\n    for t, v in zip(chunks, vectors): db.execute("INSERT INTO chunks VALUES (?, ?, ?, ?)", (owner, doc, t, v))\n\nowner, doc, file = DOCUMENTS[0]\ndef worker():\n    global text, chunks, vectors\n${lines.map((l) => `    ${l}`).join('\n') || '    pass'}\nworker()\n\n@app.get("/find")\ndef find(q: str):\n    r = db.execute("SELECT text FROM chunks ORDER BY near(vector, ?) DESC LIMIT 1", (embed(q),)).fetchone()\n    return {"text": r[0] if r else ""}\n`, a = await start('worker14', src, { files }), bad = trouble(a); if (!view.isConnected) return; go.disabled = false;
        if (bad) { const says = a.error?.says || bad[0], miss = says.match(/name '(\w+)' is not defined/)?.[1]; return f.lose(miss ? `The worker stops: \`${says}\`. At this point, nobody has made \`${miss}\` yet.` : /save\(\)/.test(says) ? `The worker stops: \`${says}\`. A vector alone can’t be read. The text has to be saved with it.` : `The worker stops: \`${says}\`.`); }
        const r = []; for (const [q, w] of QS) { const t = data(await ask('worker14', 'GET', `/find?q=${encodeURIComponent(q)}`))?.text || ''; r.push({ t, n: t.length, ok: t.startsWith(w) && t.length < 200 }); } if (!view.isConnected) return; if (!r[0].t) return f.lose('The worker is done, but nothing is in the search. Has anybody saved something?'); draw(r); if (r.some((x) => !x.ok)) return f.lose(`Every question finds the whole lease, all ${r[0].n} letters of it. You’d pay for all of it with each question, and nobody can say where the answer stands.`); go.disabled = true; f.win('Each question finds exactly its paragraph. Get the text out, cut it up, make the vectors, and save both together.'); f.next('Next part', two);
      }, 'go'), s = steps([['save(owner, doc, vectors)', 'save(owner, doc, vectors)'], ['vectors = [embed(c) for c in chunks]', 'vectors = [embed(c) for c in chunks]'], ['chunks = [text]', 'chunks = [text]'], ['save(owner, doc, chunks, vectors)', 'save(owner, doc, chunks, vectors)'], ['text = read_pdf(file)', 'text = read_pdf(file)'], ['chunks = text.split("\\n")', 'chunks = text.split("\\n")']], { run: go, title: 'What the worker does' });
      f.part(1, 'Asha has uploaded her lease. Tell the worker what to do with it, so that each question finds the right paragraph. You don’t need all the lines.'); f.show(s.el, view); f.help(() => s.set([4, 5, 1, 3]));
    };
    /* 2: only mine, only if it fits, and with a source */
    const two = () => {
      const W = slot('Whose passages', [['', '(all of them)'], ['sql', 'WHERE owner = ?   # in the query'], ['py', 'afterwards: if owner != me: nothing']]), S = slot('How near it has to be', [['0', '(anything counts)'], ['0.5', 'score > 0.5'], ['0.75', 'score > 0.75']]), R = slot('What comes back', [['{"answer": answer.text}', 'the answer'], ['{"answer": answer.text, "source": doc}', 'the answer, and its source']]);
      const text = () => `${TOP}for o, d, chunks in DOCUMENTS:
    for t in chunks: db.execute("INSERT INTO chunks VALUES (?, ?, ?, ?)", (o, d, t, embed(t)))

NOTHING = {"answer": "I can't find that in your documents."}

@app.get("/ask")
async def ask(q: str, me: str = Depends(me_)):
    row = db.execute("SELECT owner, doc, text, near(vector, ?) AS score FROM chunks ${W.value === 'sql' ? 'WHERE owner = ? ' : ''}ORDER BY score DESC LIMIT 1", (embed(q),${W.value === 'sql' ? ' me' : ''})).fetchone()
    owner, doc, text, score = row
    ${W.value === 'py' ? 'if owner != me: return NOTHING' : 'pass'}
    if score <= ${S.value}: return NOTHING
    answer = await client.chat([{"role": "system", "content": "Answer only from: " + text}, {"role": "user", "content": q}])
    return ${R.value}
`, none = (r) => /can't find that in your/.test(r.body), src = (r) => /source/.test(r.body), DOOR = "What's the code for the front door?";
      round(f, 2, { say: 'Ben has uploaded his lease now, too. Choose where the search may look, how near a passage has to be, and what comes back.', body: h('div', { class: 'sh-lines no-voice' }, box(code('SELECT … FROM chunks\n  '), W, code('\nORDER BY near(vector, question) DESC\nLIMIT 1')), box(code('It only counts if\n  '), S), box(code('return '), R)), text, more: { files, speed: 9 }, send: 'Ask all 5 questions',
        list: [get('Asha', 'How much is the rent?', '18,000, with a source', (r) => /18,000/.test(r.body) && src(r)), get('Asha', DOOR, 'nothing found, because her lease doesn’t say it', none), get('Ben', DOOR, '4071, with a source', (r) => /4071/.test(r.body) && src(r)), get('Asha', 'The washing machine shows E18. What now?', 'from the manual, with a source', (r) => /filter/.test(r.body) && src(r)), get('Asha', "What's the capital of France?", 'nothing found', none)],
        hints: (b) => { const t = b.a.body; return /26,500/.test(t) ? 'That’s Ben’s rent.' : /4071/.test(t) && b.q.as === 'Asha' ? 'That’s the code for Ben’s front door.' : W.value === 'py' && none(b.a) ? 'The nearest passage was Ben’s, and it was thrown away. Asha’s own came second, and the search had stopped before that.' : S.value === '0.75' && none(b.a) ? 'The right passage has a score of about 0.7. You’re asking for too much.' : S.value === '0' ? 'Some passage is always the nearest, even if it has nothing to do with the question.' : !src(b.a) ? 'The answer is right. But where does it stand? Nobody can check it.' : ''; },
        good: 'The search only looks through the user’s own passages, and it stops if nothing fits. And each answer says where it comes from.', next: three, model: () => { W.value = 'sql'; S.value = '0.5'; R.selectedIndex = 1; } });
    };
    /* 3: delete it, all of it */
    const three = () => {
      const L = [['db.execute("DELETE FROM documents WHERE id = ? AND owner = ?", (id, me))', 'DELETE FROM documents\nWHERE id = ? AND owner = ?'], ['db.execute("DELETE FROM chunks WHERE document_id = ?", (id,))', 'DELETE FROM chunks\nWHERE document_id = ?'], ['FILES.pop(id, None)', 'storage.delete(file)'], ['db.execute("DELETE FROM answers WHERE document_id = ?", (id,))', 'DELETE FROM answers\nWHERE document_id = ?'], ['db.execute("DELETE FROM chunks WHERE owner = ?", (me,))', 'DELETE FROM chunks\nWHERE owner = ?']], on = new Set([0]);
      const keys = L.map(([, t], i) => h('button', { type: 'button', class: 'sh-switch one', 'aria-pressed': String(on.has(i)), onclick: (e) => { play('tap'); on.has(i) ? on.delete(i) : on.add(i); e.currentTarget.setAttribute('aria-pressed', String(on.has(i))); } }, h('i', { 'aria-hidden': 'true' }), h('code', { text: t })));
      const text = () => `${TOP.replace('chunks (owner, doc, text, vector)', 'chunks (owner, document_id, text, vector)')}db.executescript("""CREATE TABLE documents (id INTEGER PRIMARY KEY, owner, name); CREATE TABLE answers (owner, question, text, document_id);
INSERT INTO answers VALUES ('asha', 'When is the rent due?', 'The rent is due on the fifth day of each month.', 1);""")
FILES = {}
for id, (o, d, chunks) in enumerate(DOCUMENTS, 1):
    db.execute("INSERT INTO documents VALUES (?, ?, ?)", (id, o, d)); FILES[id] = (o, d)
    for t in chunks: db.execute("INSERT INTO chunks VALUES (?, ?, ?, ?)", (o, id, t, embed(t)))

@app.delete("/documents/{id}")
def delete(id: int, me: str = Depends(me_)):
    if not db.execute("SELECT 1 FROM documents WHERE id = ? AND owner = ?", (id, me)).fetchone(): raise HTTPException(404, "No such document")
    ${[...on].sort().map((i) => L[i][0]).join('; ') || 'pass'}
    return {"deleted": id}

@app.get("/documents")
def documents(me: str = Depends(me_)): return [r[0] for r in db.execute("SELECT name FROM documents WHERE owner = ?", (me,))]

@app.get("/files/{id}")
def file(id: int, me: str = Depends(me_)):
    if FILES.get(id, ("",))[0] != me: raise HTTPException(404, "No such file")
    return {"file": FILES[id][1]}

@app.get("/ask")
async def ask(q: str, me: str = Depends(me_)):
    old = db.execute("SELECT text FROM answers WHERE owner = ? AND question = ?", (me, q)).fetchone()
    if old: return {"answer": old[0]}
    row = db.execute("SELECT text, near(vector, ?) AS score FROM chunks WHERE owner = ? ORDER BY score DESC LIMIT 1", (embed(q), me)).fetchone()
    if not row or row[1] <= 0.5: return {"answer": "I can't find that in your documents."}
    answer = await client.chat([{"role": "system", "content": "Answer only from: " + row[0]}, {"role": "user", "content": q}])
    return {"answer": answer.text}
`, none = (r) => /can't find that/.test(r.body), plain = (method, path, as, name, want, ok) => ({ method, path, headers: AS[as], as, name, want, ok });
      round(f, 3, { say: 'Asha moves out, and presses “Delete” next to her lease. Nothing of it may be left. But her other document has to stay. Which lines belong in the function?', body: h('div', { class: 'sh-switches' }, keys), text, more: { files, speed: 9 }, send: 'Delete it, and look',
        list: [plain('DELETE', '/documents/1', 'Ben', 'Ben’s try', 'Ben may not delete it: 404', (r) => r.status === 404), plain('DELETE', '/documents/1', 'Asha', 'Asha’s click', 'deleted', (r) => r.status === 200), plain('GET', '/documents', 'Asha', 'Her list', 'only the manual', (r) => r.body === '["Washing machine manual"]'), plain('GET', '/files/1', 'Asha', 'The old link', 'the file is gone: 404', (r) => r.status === 404), get('Asha', 'How much is the rent?', 'nothing found', none), get('Asha', 'When is the rent due?', 'nothing found', none), get('Asha', 'The washing machine shows E18. What now?', 'still answered from the manual', (r) => /filter/.test(r.body))],
        hints: (b) => (/18,000/.test(b.a.body) ? 'The lease has disappeared from her list, but its passages are still in the search.' : /fifth/.test(b.a.body) ? 'This question was asked before, and the old answer was kept. It’s part of the document, too.' : b.q.name === 'The old link' ? 'Whoever still has the link can open the file.' : /E18/.test(b.q.name) ? 'Now the manual is gone from the search as well. You’ve deleted too much.' : ''),
        good: 'The list, the file, the passages and the kept answers: a document leaves traces in four places. Write them down, because the law gives people a right to have their data deleted.', next: () => f.end('Everybody finds their own', 'A document gets read, cut into **chunks**, turned into **vectors**, and saved with its **owner**. The search filters by the owner inside the query, and stops below a **threshold**. Each answer names its **source**. And whoever deletes a document gets rid of all its traces.'), last: true, model: () => keys.forEach((b, i) => { if ((i < 4) !== on.has(i)) b.click(); }) });
    };
    one();
  } });
}
