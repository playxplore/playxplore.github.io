// Level 13: uploads and background jobs
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, T, real, pic, plate, label, arrow, desk } from '../kit.js';
import { yard } from './yard.js';
import { ten } from './game.js';

const CODE = `import asyncio
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()
documents = {}

async def read(id: int):
    for page in range(1, 13):      # 12 pages
        await asyncio.sleep(1)     # one second each
        documents[id]["pages"] = page
    documents[id]["status"] = "ready"

@app.post("/documents")
async def upload(name: str):
    id = len(documents) + 1
    documents[id] = {"name": name, "status": "reading", "pages": 0}
    await read(id)
    return {"id": id, **documents[id]}

@app.get("/documents/{id}")
async def status(id: int):
    return documents[id]
`, LATER = CODE.replace('@app.post("/documents")\nasync def upload(name: str):', '@app.post("/documents", status_code=202)\nasync def upload(name: str, background: BackgroundTasks):').replace('    await read(id)\n', '    background.add_task(read, id)\n');

export async function build(root) {
  root.append(opening({ title: 'Uploads and background jobs', lede: 'Somebody uploads a contract with 12 pages. Your app needs a while to read it. Nobody wants to look at a frozen page for that long.', photo: 'part-3', desk: desk({ code: CODE, keep: 14, signs: '(),"[]_=:', more: { speed: 4 }, samples: [{ name: 'Upload lease.pdf', method: 'POST', path: '/documents?name=lease.pdf' }, { name: 'How far is it?', method: 'GET', path: '/documents/1' }],
    quests: [
      { say: 'Press **Upload lease.pdf**, and count how long it takes. (Time runs four times as fast here.)', ok: ({ r, req }) => req?.method === 'POST' && r?.status === 200 && r.ms > 8000 },
      { say: 'Twelve seconds without an answer. Let the server answer first, and read **afterwards**: with `BackgroundTasks` and the status `202`.', put: LATER, ok: ({ app, code }) => app && /add_task\(\s*read/.test(code) },
      { say: 'Upload it again.', ok: ({ r, req, code }) => /add_task/.test(code) && req?.method === 'POST' && r?.status === 202 },
      { say: 'The answer came at once: 202, accepted, but not finished. Ask **How far is it?** a few times, until it’s ready.', ok: ({ r, req }) => req?.method === 'GET' && /"ready"/.test(r?.body || '') },
    ], fin: 'The user can carry on right away. The page asks from time to time, and shows how far it is.' }) }), sheet(
    words('background job', 'queue', 'worker', 'timeout', 'idempotent', 'polling', 'object storage', 'retry'),
    cinema('uploadjobs', 'Uploads and background jobs', 32),
    block('Why not simply wait?', null, h('div', { class: 'sh-three' }, [['The connection breaks', 'Browsers, servers and hosting services all have a **timeout**. After 30 or 60 seconds, one of them hangs up, and the work was for nothing.'], ['The user leaves', 'Somebody who sees nothing for ten seconds reloads the page. Then the same work begins once more.'], ['Everything gets slow', 'Ten large files at the same time, and your server has no hand free for a small question.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('A queue and workers', 'The upload only puts a note into a **queue**: “read document 7”. A **worker** is a second program that takes one note after the other. It can run on another computer, and there can be more than one.', yard()),
    block('A queue in your database', '`BackgroundTasks` keeps its notes in memory. If the server restarts, they’re gone. A table keeps them. The worker is a loop.', notes('while True:\n    job = db.execute("""\n        UPDATE jobs SET status = \'running\'\n        WHERE id = (SELECT id FROM jobs\n                    WHERE status = \'waiting\'\n                    ORDER BY id LIMIT 1)\n        RETURNING id, document_id""").fetchone()\n    if job is None:\n        time.sleep(1)\n        continue\n    read_document(job["document_id"])\n    finish(job["id"])', [[3, 'Take the job and mark it, in **one** step. So two workers never get the same one.'], [5, 'Only jobs that nobody has taken.'], [9, 'Nothing to do? Wait a second, and look again.'], [11, 'The slow work. If it fails, the job is tried again later.'], [12, 'Only mark it as finished when it really is.']]), T('In PostgreSQL, you add `FOR UPDATE SKIP LOCKED` to the inner query. For larger systems, there are ready-made tools: Celery or RQ for Python, BullMQ for TypeScript, or a queue from your cloud provider.')),
    h('div', { class: 'block' }, ten()),
    block('Careful with uploads', 'A file from a stranger is the most dangerous thing that your app accepts.', notes('MAX = 10 * 1024 * 1024\n\n@app.post("/documents", status_code=202)\nasync def upload(file: UploadFile, me = Depends(user)):\n    head = await file.read(MAX + 1)\n    if len(head) > MAX:\n        raise HTTPException(413, "At most 10 MB, please")\n    if not head.startswith(b"%PDF-"):\n        raise HTTPException(415, "Only PDF files, please")\n    key = f"{me.id}/{uuid4()}.pdf"\n    await storage.put(key, head)\n    job = queue.add("read", key)\n    return {"id": job.id, "status": "waiting"}', [[5, 'Never read more than you allow. Otherwise one huge file fills up the memory.'], [8, 'Look into the file. The ending of the name and the type come from the user, and may be wrong.'], [10, 'Choose the name yourself. A name such as `../../main.py` could overwrite something.'], [11, 'Files belong in an **object storage**, such as S3, and not in the database or on the disk of the server. There, all servers can reach them.']])),
    block('How does the user find out?', null, h('div', { class: 'sh-three' }, [['Ask again and again', '**Polling:** the page asks every two seconds. That’s simple, and good enough for most apps.'], ['Hold the line', 'With Server-Sent Events, as in level 7, the server reports each step: page 3 of 12.'], ['Send a message', 'If it takes many minutes, an email or a notification is better. Nobody keeps a page open for that.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x)))), pairs(['TypeScript: ask until it’s ready', 'async function waitFor(id: number) {\n  while (true) {\n    const res = await fetch(`/documents/${id}`);\n    const doc = await res.json();\n    show(doc);\n    if (doc.status !== "reading") return doc;\n    await new Promise((ok) => setTimeout(ok, 2000));\n  }\n}'], ['Python: note down how far it is', 'def read_document(id):\n    pages = split_pages(load(id))\n    for n, page in enumerate(pages, 1):\n        save_chunks(id, n, page)\n        db.execute("UPDATE documents"\n                   " SET done = ?, total = ?"\n                   " WHERE id = ?",\n                   (n, len(pages), id))'])),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['FastAPI needs one more package for files.', 'pip install python-multipart'], ['Put the loop from above into its own file, `worker.py`, and start it in a second terminal.', 'fastapi dev main.py\npython3 worker.py'], ['Upload a file, and look at the table. Then stop the worker in the middle of a file with Ctrl+C, start it again, and see what happens.', 'curl -F "file=@lease.pdf" localhost:8000/documents\npython3 -m sqlite3 app.db "SELECT * FROM jobs"']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('uploadjobs', [
      { q: 'What does the status 202 tell the page?', a: 2, pic: pic('An answer with the status 202', plate(50, 48, 220, ['202 Accepted', '{"status": "waiting"}'], { size: 15 })), o: ['It’s finished', 'It has failed', 'It’s accepted, but not finished yet'], why: '200 would claim that everything’s done. With 202, the page knows that it has to ask again later.' },
      { q: 'A worker does a job twice, because it crashed the first time. What should happen?', a: 1, pic: pic('One job, two tries', plate(24, 66, 110, ['job 7'], { size: 16 }) + arrow(144, 82, 34) + plate(190, 36, 108, ['try 1 ✗'], { size: 15 }) + plate(190, 98, 108, ['try 2 ✓'], { size: 15 })), o: ['The document is in the search twice', 'The same as if it had run once', 'An error'], why: 'That’s called **idempotent**. For example, the worker first deletes the old chunks of this document, and then writes the new ones.' },
      { q: 'The queue gets longer and longer all day. What does that tell you?', a: 0, pic: pic('A queue that keeps growing', [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${40 + i * 40}" y="${130 - i * 18}" width="28" height="${18 + i * 18}" fill="#e9b567"/>`).join('')), o: ['More work arrives than the workers can do', 'The database is broken', 'The users are impatient'], why: 'Then you need more or faster workers, or a limit per user. The length of the queue is one of the best numbers to watch.' },
    ])), real('The programs above really run. In the box at the top, a second of waiting stands for the reading of a page. The files, their names and the times in the picture with the workers are made up.')));
}
