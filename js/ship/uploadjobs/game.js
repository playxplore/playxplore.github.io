// The game of level 13: what belongs in the request, workers that crash, and honest answers
import { h, btn, calm } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, start, ask, trouble, T } from '../kit.js';
import { round, slot, code, data } from '../rounds.js';
import { table } from '../tables.js';

const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 0 : ms)), box = (...k) => h('div', { class: 'sh-fnbox' }, k);
const WORKERS = (S) => `import asyncio, sqlite3
from fastapi import FastAPI

app = FastAPI()

@app.get("/run")
async def run():
    db = sqlite3.connect(":memory:", isolation_level=None); db.row_factory = sqlite3.Row
    db.executescript("""CREATE TABLE jobs (id INTEGER PRIMARY KEY, status TEXT DEFAULT 'waiting', since REAL);
    CREATE TABLE chunks (job INTEGER, page INTEGER);""")
    db.executemany("INSERT INTO jobs (id) VALUES (?)", [(i,) for i in range(1, 7)])
    log = []; crashed = []
    async def take():
        ${S.take}
    async def worker(name):
        while True:
            ${S.lost}
            job = await take()
            if not job:
                if db.execute("SELECT count(*) FROM jobs WHERE status = 'running'").fetchone()[0] and clock() < 40: await asyncio.sleep(1); continue
                return
            ${S.early}
            ${S.clean}
            for page in (1, 2, 3):
                if job["id"] == 3 and page == 3 and not crashed: crashed.append(name); log.append(f"Worker {name} crashes while reading document 3"); return
                await asyncio.sleep(1); db.execute("INSERT INTO chunks VALUES (?, ?)", (job["id"], page))
            ${S.late}
            log.append(f"Worker {name} has read document {job['id']}")
    began = asyncio.get_running_loop().time(); clock = lambda: asyncio.get_running_loop().time() - began
    await asyncio.gather(worker("A"), worker("B"))
    return {"log": log, "docs": [dict(r) for r in db.execute("SELECT id AS document, status, (SELECT count(*) FROM chunks WHERE job = jobs.id) AS pages FROM jobs")]}
`;
export function ten() {
  return game({ id: 'uploadjobs-ten', title: 'Ten big files', how: 'Ten people upload long documents at the same time. Keep the app quick, survive a crash, and always tell the truth about how far it is.', start(api) {
    const f = frame(api, 3);
    /* 1: in the request, or in the worker? */
    const one = () => {
      const JOBS = [['login', 'Check the login', 0.05, 'req', 'A stranger’s file would already lie in the queue, and only then you’d ask who it’s from.'], ['size', 'Check size and type', 0.1, 'req', 'The user hears “thank you”, and minutes later, the file is refused. Tell them right away.'], ['save', 'Save the file', 0.4, 'req', 'The worker can’t save a file that it doesn’t have. As soon as the request is over, the upload is gone.'], ['note', 'Put a note into the queue', 0.02, 'req', 'Without a note, no worker ever hears about this file.'], ['text', 'Get the text out of 12 pages', 9, 'work'], ['chunks', 'Cut the text into chunks', 0.6, 'work'], ['embed', 'Ask the model for the embeddings', 6, 'work'], ['ready', 'Set the status to “ready”', 0.02, 'work', 'The status says “ready”, although nobody has read the document yet.']], S = Object.fromEntries(JOBS.map((j) => [j[0], 'req'])), time = h('b', {}), rest = h('b', {});
      const rows = JOBS.map((j) => { const b = ['req', 'work'].map((w) => h('button', { type: 'button', class: 'sh-pick', 'aria-pressed': String(w === 'req'), text: w === 'req' ? 'Request' : 'Worker', 'aria-label': `${j[1]}: ${w === 'req' ? 'in the request' : 'in the worker'}`, onclick: () => { play('tap'); S[j[0]] = w; b[0].setAttribute('aria-pressed', String(w === 'req')); b[1].setAttribute('aria-pressed', String(w === 'work')); draw(); } })), li = h('li', {}, h('span', { text: j[1] }), h('small', { text: `${j[2]} s` }), b); return li; }), sum = (w) => JOBS.filter((j) => S[j[0]] === w).reduce((a, j) => a + j[2], 0), draw = () => { time.textContent = `${sum('req').toFixed(1)} s`; time.className = sum('req') < 1 ? 'fine' : 'bad'; rest.textContent = `${sum('work').toFixed(1)} s`; }; draw();
      const go = btn('Let ten people upload', async () => { rows.forEach((r) => { r.className = ''; }); f.say(''); const slow = JOBS.find((j) => j[3] === 'work' && S[j[0]] === 'req' && j[2] > 0.5), bad = JOBS.find((j) => j[4] && S[j[0]] !== j[3]); if (slow) { rows[JOBS.indexOf(slow)].className = 'no'; return f.lose(`Each of them waits ${sum('req').toFixed(1)} seconds, and three reload the page out of impatience. “${slow[1]}” alone takes ${slow[2]} seconds. Does the user have to wait for that?`); } if (bad) { rows[JOBS.indexOf(bad)].className = 'no'; return f.lose(`“${bad[1]}”: ${bad[4]}`); } go.disabled = true; rows.forEach((r) => { r.className = 'yes'; }); f.win(`Everybody has an answer after ${sum('req').toFixed(1)} seconds. The request only checks, saves, and writes a note. The ${sum('work').toFixed(1)} seconds of real work happen later.`); f.next('Next part', two); }, 'go');
      f.part(1, 'Everything happens inside the request at the moment. Move work to the worker, so that everybody gets an answer in **less than a second**. But careful: not everything can wait.'); f.show(h('div', { class: 'sh-meters' }, h('p', {}, 'The user waits ', time), h('p', {}, 'Work for later ', rest)), h('ul', { class: 'sh-split' }, rows), h('div', { class: 'row' }, go)); f.help(() => rows.forEach((r, i) => r.querySelectorAll('button')[JOBS[i][3] === 'req' ? 0 : 1].click()));
    };
    /* 2: two workers, and one of them crashes. This really runs */
    const two = () => {
      const A = slot('How a worker takes a job', [['a', 'SELECT … then UPDATE …'], ['b', 'UPDATE … RETURNING   # in one step']]), B = slot('When the job counts as done', [['early', 'before reading'], ['late', 'after reading']]), C = slot('Jobs that were left behind', [['no', 'leave them'], ['back', 'after 5 s: back to waiting']]), D = slot('Old chunks', [['no', 'leave them'], ['del', 'delete them first']]), view = h('div', {}, table('documents', ['document', 'status', 'pages'], [1, 2, 3, 4, 5, 6].map((i) => [i, 'waiting', 0]))), log = h('ol', { class: 'sh-diary no-voice small', 'aria-live': 'polite' });
      const text = () => WORKERS({ take: A.value === 'a' ? `job = db.execute("SELECT id FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1").fetchone()\n        await asyncio.sleep(0.01)\n        if job: db.execute("UPDATE jobs SET status = 'running', since = ? WHERE id = ?", (clock(), job["id"]))\n        return job` : `return db.execute("UPDATE jobs SET status = 'running', since = ? WHERE id = (SELECT id FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1) RETURNING id", (clock(),)).fetchone()`, lost: C.value === 'back' ? `db.execute("UPDATE jobs SET status = 'waiting' WHERE status = 'running' AND since < ?", (clock() - 5,))` : 'pass', early: B.value === 'early' ? `db.execute("UPDATE jobs SET status = 'done' WHERE id = ?", (job["id"],))` : 'pass', clean: D.value === 'del' ? 'db.execute("DELETE FROM chunks WHERE job = ?", (job["id"],))' : 'pass', late: B.value === 'late' ? `db.execute("UPDATE jobs SET status = 'done' WHERE id = ?", (job["id"],))` : 'pass' });
      const go = btn('Start both workers', async () => { go.disabled = true; f.say(''); log.replaceChildren(); await f.wake(); const a = await start('workers', text(), { speed: 12 }), bad = trouble(a); if (bad) { go.disabled = false; return f.lose(bad.join(' ')); } const r = data(await ask('workers', 'GET', '/run')); if (!view.isConnected) return; go.disabled = false; if (!r) return f.lose('The workers have stopped with an error.'); view.replaceChildren(table('documents', ['document', 'status', 'pages'], r.docs.map((d) => [d.document, d.status, d.pages]), { mark: (d) => (d[1] === 'done' && d[2] === 3 ? 'yes' : 'no') })); for (const t of r.log) { log.append(h('li', { class: /crash/.test(t) ? 'no' : 'yes' }, h('p', { text: t }))); } const wrong = r.docs.filter((d) => d.status !== 'done' || d.pages !== 3); if (wrong.length) { const w = wrong.find((d) => d.document === 3) || wrong[0], twice = wrong.find((d) => d.pages > 3 && d.document !== 3); return f.lose(twice ? `Document ${twice.document} has ${twice.pages} pages in the database, but there are only 3. Both workers looked at the same moment, and both took it.` : w.status === 'done' && w.pages < 3 ? `Document 3 counts as done, but one page is missing. The worker crashed after it had already ticked it off. Nobody will ever notice.` : w.status !== 'done' ? 'Document 3 is stuck on “running” forever, because the worker who took it is gone.' : `Document 3 has ${w.pages} pages now. The second try added its pages to those from the first one.`); } go.disabled = true; f.win('Six documents, three pages each, although a worker crashed in the middle. The job was put back, and doing it twice did no harm. That’s what **idempotent** means.'); f.next('Next part', three); }, 'go');
      f.part(2, 'Two workers read six documents with three pages each. One of them will crash while reading document 3. In the end, each document has to be **done**, with exactly **3 pages**.'); const row = (t, s) => h('div', { class: 'sh-set' }, h('span', { text: t }), s); f.show(h('div', { class: 'sh-round' }, h('div', {}, h('div', { class: 'sh-lines no-voice' }, box(row('Take a job', A), row('It’s done', B), row('Lost jobs', C), row('Old chunks', D))), h('div', { class: 'row' }, go), log), view)); f.help(() => { A.value = 'b'; B.value = 'late'; C.value = 'back'; D.value = 'del'; });
    };
    /* 3: the honest status */
    const three = () => {
      const N = [['200', '200 OK'], ['202', '202 Accepted'], ['404', '404 Not Found'], ['413', '413 Content Too Large'], ['415', '415 Unsupported Media Type'], ['500', '500 Server Error']], s = (t, d) => slot(t, N, d), A = s('Accepted', '200'), B = s('Too large', '500'), C = s('Wrong type', '500'), D = slot('A job that failed', [['{"status": "reading"}', '"reading"'], ['{"status": "failed", "error": "The file is locked with a password"}', '"failed", and why'], ['{"status": "ready"}', '"ready"']]);
      const text = () => `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()

class File(BaseModel):
    name: str
    mb: float

@app.post("/documents", status_code=${A.value})
def upload(file: File):
    if file.mb > 10: raise HTTPException(${B.value}, "At most 10 MB, please")
    if not file.name.endswith(".pdf"): raise HTTPException(${C.value}, "Only PDF files, please")
    return {"id": 7, "status": "waiting"}

@app.get("/documents/8")
def failed():
    return ${D.value}
`, up = (name, mb, want, st) => ({ method: 'POST', path: '/documents', body: { name, mb }, shown: `${name}, ${mb} MB`, name, want, ok: (r) => r.status === st });
      round(f, 3, { say: 'The page only knows what your server tells it. Choose the honest answer for each case.', body: h('div', { class: 'sh-lines no-voice' }, box(code('The file is in the queue\n  '), A), box(code('if file.mb > 10\n  '), B), box(code('if it isn’t a PDF\n  '), C), box(code('GET /documents/8, locked with a password\n  '), D)), text, list: [up('lease.pdf', 2.1, 'accepted, but not read yet', 202), up('film.mp4', 9, 'this type isn’t possible', 415), up('scan-of-everything.pdf', 480, 'too large', 413), { method: 'GET', path: '/documents/8', name: 'The locked file', want: 'says that it failed, and why', ok: (r) => /failed/.test(r.body) }],
        hints: (b) => (b.a.status === 500 ? '500 means: the server has made a mistake. But here, the file is the reason, and the user can do something about it.' : b.q.name === 'lease.pdf' ? 'Nothing has been read yet. “OK” would promise too much.' : b.q.name === 'The locked file' ? 'If the page never hears about it, it keeps showing “one moment, please”.' : ''),
        good: 'The user always knows what’s going on: accepted, too large, wrong type, or failed and why. A job that fails quietly is the worst one of all.', next: () => f.end('Everybody was served', 'The request only checks, saves, and puts a note into the **queue**. It answers with **202**. A **worker** does the slow part. It takes each job in one step, ticks it off at the very end, and can do it twice without harm.'), last: true, model: () => { A.value = '202'; B.value = '413'; C.value = '415'; D.selectedIndex = 1; } });
    };
    one();
  } });
}
export { T };
