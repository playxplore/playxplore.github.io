// Level 10: database migrations
import '../words.js';
import { h } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, T, real, pic, plate, label, arrow, desk } from '../kit.js';
import { table } from '../tables.js';
import { wake } from '../server.js';
import { lab } from './lab.js';
import { rebuild } from './game.js';

const CODE = `import sqlite3
from fastapi import FastAPI

MIGRATIONS = [
    "CREATE TABLE messages (id INTEGER PRIMARY KEY, text TEXT)",
]

app = FastAPI()
db = sqlite3.connect("app.db")
db.row_factory = sqlite3.Row
done = db.execute("PRAGMA user_version").fetchone()[0]
for sql in MIGRATIONS[done:]:
    db.execute(sql)
    done += 1
    db.execute(f"PRAGMA user_version = {done}")
print("The database is at version", done)

@app.get("/messages")
def messages():
    return [dict(r) for r in db.execute("SELECT * FROM messages")]

@app.post("/messages")
def add(text: str = "Hello"):
    with db:
        db.execute("INSERT INTO messages (text) VALUES (?)", (text,))
    return messages()
`, OLD = '"CREATE TABLE messages (id INTEGER PRIMARY KEY, text TEXT)",', NEW = CODE.replace(OLD, `${OLD}\n    "ALTER TABLE messages ADD COLUMN model TEXT",`);

/* ---------- renaming a column while the app is running ---------- */
const STEPS = [
  [[], 'Now', 'The program is at version 1. It reads and writes the column `text`. We’d like to call it `content`, because everybody else does.'],
  [['ALTER TABLE messages ADD COLUMN content TEXT'], '1. Add', 'A new column next to the old one. Version 1 doesn’t notice it at all.'],
  [['deploy 2'], '2. Write both', 'Version 2 writes into **both** columns. While it’s being rolled out, version 1 is still running beside it, and both can read everything.'],
  [['UPDATE messages SET content = text WHERE content IS NULL'], '3. Fill', 'The old rows still have an empty `content`. Copy them over. With large tables, you do it in small portions.'],
  [['deploy 3'], '4. Switch', 'Version 3 only knows `content`. Nobody uses the old column any more.'],
  [['ALTER TABLE messages DROP COLUMN text'], '5. Remove', 'Only now can the old column go. If something had gone wrong before, you could always have gone back one step.'],
];
function rename() {
  const view = h('div', { class: 'sh-place' }), says = h('div', { class: 'sh-says', 'aria-live': 'polite' }), on = h('p', { class: 'sh-versions' }); let turn = 0;
  const go = async (i) => { const mine = ++turn; picks.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); says.replaceChildren(T(STEPS[i][2])); const steps = STEPS.slice(0, i + 1).flatMap((s) => s[0]); await wake(); const r = steps.length ? (await lab('/play', steps))?.at(-1) : { running: [1], tables: (await lab('/sql', []))?.tables }; if (mine !== turn || !r?.tables) return; on.replaceChildren('Running now: ', ...r.running.map((v) => h('b', { text: `Version ${v}` })), h('code', { text: (STEPS[i][0][0] || '').replace(/^deploy (.)$/, 'Deploy version $1') })); const m = r.tables.messages; view.replaceChildren(table('messages', m.cols, m.rows, { news: ['content'], mark: (x) => (x.includes(null) ? 'no' : '') })); };
  const picks = STEPS.map(([, n], i) => h('button', { type: 'button', class: 'sh-pick', 'aria-pressed': 'false', text: n, onclick: () => { play('tap'); go(i); } })), el = h('div', { class: 'sh-async' }, h('div', { class: 'sh-picks', role: 'group', 'aria-label': 'The steps' }, picks), h('div', { class: 'sh-two' }, h('div', {}, on, says), view));
  new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); if (!turn) go(0); } }, { rootMargin: '200px' }).observe(el); picks[0].setAttribute('aria-pressed', 'true'); says.append(T(STEPS[0][2])); return el;
}

export async function build(root) {
  root.append(opening({ title: 'Database migrations', lede: 'Your app is running, and the database is full. Now you need one more column. How do you change a table that’s in use?', photo: 'part-3', desk: desk({ code: CODE, first: '/messages', keep: 7, signs: '"(),[]_=', samples: [{ name: 'Write a message', method: 'POST', path: '/messages?text=Hello' }, { name: 'Show all messages', method: 'GET', path: '/messages' }],
    quests: [
      { say: 'Write a message, so that there’s something in the database. Look at what the server prints: version 1.', ok: ({ r, req }) => r?.status === 200 && req?.method === 'POST' },
      { say: 'Each message should also say which **model** wrote it. Try the obvious thing: write `, model TEXT` into line 5, behind `text TEXT`. Then show all messages.', put: CODE.replace('text TEXT)', 'text TEXT, model TEXT)'), ok: ({ r, req, code }) => /text TEXT\s*,\s*model/i.test(code) && req?.method === 'GET' && r?.status === 200 && !/"model"/.test(r.body) },
      { say: 'No `model`. Line 5 ran long ago, and it won’t run again. So leave it as it was, and add a **new** line: `"ALTER TABLE messages ADD COLUMN model TEXT",`.', put: NEW, ok: ({ app, code }) => app && /ALTER TABLE/i.test(code) },
      { say: 'The database is at version 2 now. Show all messages.', ok: ({ r, req, code }) => /ALTER TABLE/i.test(code) && req?.method === 'GET' && /"model"/.test(r?.body || '') },
    ], fin: 'The old message is still there, with an empty `model`. Each new line in this list is a **migration**.' }) }), sheet(
    words('migration', 'schema', 'backfill', 'rollback', 'expand and contract', 'zero downtime', 'backup'),
    cinema('migrations', 'Database migrations', 38),
    block('Why not simply by hand?', 'You could log in to the database and change it yourself. Until there’s a second one.', h('div', { class: 'sh-three' }, [['The same everywhere', 'Your laptop, the test server, the real one, and the laptop of a colleague: all of them run the same steps, in the same order.'], ['Together with the code', 'The migration is in the same pull request as the code that needs it. So somebody else can check it, too.'], ['Each step only once', 'The database remembers how far it has got. A new, empty one begins with step 1, and an old one only does what’s missing.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('What it looks like in a real project', 'With SQLAlchemy, people use **Alembic**. It compares your classes with the database, and writes a first draft. Always read it before you use it.', notes('"""add model to messages"""\nrevision = "8f2c1a"\ndown_revision = "41d07b"\n\ndef upgrade():\n    op.add_column("messages",\n        sa.Column("model", sa.Text(), nullable=True))\n\ndef downgrade():\n    op.drop_column("messages", "model")', [[2, 'The number of this step.'], [3, 'The step before it. So they form a chain, and the order is clear.'], [5, 'What’s new. This runs when you deploy.'], [7, '`nullable=True`: old rows may have an empty field here.'], [9, 'The way back. Careful: the data in the column is gone after that, and no command brings it back.']]), pairs(['Python, with Alembic', 'alembic revision --autogenerate -m "add model"\nalembic upgrade head'], ['TypeScript, with Prisma', 'npx prisma migrate dev --name add_model\nnpx prisma migrate deploy'])),
    block('Two versions at the same time', 'While you roll out a new version, the old one keeps running for a while. The database has to fit **both**. So a new name takes five steps. Go through them: real programs are writing into this table.', rename(), T('This way of working is called **expand and contract**: first more than you need, then switch over, then tidy up.')),
    h('div', { class: 'block' }, rebuild()),
    block('Now for real, on your own computer', 'With this, you don’t need any extra package yet. Alembic is worth it as soon as you use SQLAlchemy.', h('ol', { class: 'sh-steps' }, [['Before each migration on real data, make a backup. For SQLite, that’s one command.', 'python3 -c "import sqlite3; a = sqlite3.connect(\'app.db\'); a.backup(sqlite3.connect(\'backup.db\'))"'], ['Put the list `MIGRATIONS` and the loop from the box at the top into your app, and start it. It says which version the database has.', 'fastapi dev main.py'], ['If something has gone wrong, stop the server, and put the backup back.', 'cp backup.db app.db']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('migrations', [
      { q: 'A migration that’s already running in production contains a mistake. What do you do?', a: 1, pic: pic('Three migrations, the second one has a mistake', plate(30, 26, 260, ['1  create messages  ✓', '2  add modle        ✓', '3  …'], { size: 16 })), o: ['Correct the file', 'Write a new migration that repairs it', 'Delete the database, and start again'], why: 'The database has done step 2 already, and won’t look at the file again. Your colleagues’ databases neither. Only a new step reaches all of them.' },
      { q: 'You add a column that must never be empty. There are 10,000 rows. What happens?', a: 0, pic: pic('A command that adds a column', plate(20, 58, 280, ['ADD COLUMN language TEXT', 'NOT NULL'], { size: 16 })), o: ['The database refuses, because the old rows have no value', 'The old rows are deleted', 'It writes “unknown” into the old rows'], why: 'Give it a default, or do it in steps: add the column, fill the old rows, and forbid empty values afterwards.' },
      { q: 'When may you remove an old column?', a: 2, pic: pic('Version 1 and version 2 use the same table', plate(20, 36, 100, ['version 1'], { size: 14 }) + plate(20, 100, 100, ['version 2'], { size: 14 }) + arrow(130, 54, 50) + arrow(130, 118, 50) + plate(196, 66, 104, ['messages'], { size: 15 })), o: ['Together with the new code', 'Before the new code', 'When no running version uses it any more'], why: 'As long as an old version is running, or you may want to go back to it, it needs the column.' },
    ])), real('All SQL on this page really runs, in a real SQLite database in your browser. Other databases differ in some details: PostgreSQL, for example, can forbid empty values later with `SET NOT NULL`. The three versions of the program are small examples.')));
}
export { label };
