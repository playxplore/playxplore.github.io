// Level 14: answers from the user's own documents
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, T, real, pic, plate, label, arrow, desk } from '../kit.js';
import { variants } from '../ways.js';
import { data } from '../rounds.js';
import { table } from '../tables.js';
import { embeddings } from './docs.js';
import { answers } from './game.js';

const HEAD = `import sqlite3
from fastapi import Cookie, Depends, FastAPI, HTTPException
from embeddings import DOCUMENTS, embed, near
from provider import Client

app = FastAPI()
client = Client()
db = sqlite3.connect(":memory:")
db.create_function("near", 2, near)
db.execute("CREATE TABLE chunks (owner, doc, text, vector)")
for owner, doc, chunks in DOCUMENTS:
    for text in chunks:
        db.execute("INSERT INTO chunks VALUES (?, ?, ?, ?)",
                   (owner, doc, text, embed(text)))

def user(session: str = Cookie("")):
    if session not in ("demo-asha", "demo-ben"):
        raise HTTPException(401, "Please log in")
    return session.removeprefix("demo-")
`, CODE = `${HEAD}
@app.get("/ask")
async def ask(q: str, me: str = Depends(user)):
    doc, text = db.execute(
        "SELECT doc, text FROM chunks"
        " ORDER BY near(vector, ?) DESC LIMIT 1",
        (embed(q),)).fetchone()
    answer = await client.chat([
        {"role": "system", "content": "Answer only from: " + text},
        {"role": "user", "content": q}])
    return {"answer": answer.text, "source": doc, "passage": text}
`, MINE = CODE.replace('FROM chunks"\n        " ORDER BY near(vector, ?) DESC LIMIT 1",\n        (embed(q),))', 'FROM chunks"\n        " WHERE owner = ?"\n        " ORDER BY near(vector, ?) DESC LIMIT 1",\n        (me, embed(q)))');
const WHO = [{ name: 'Asha', headers: { cookie: 'session=demo-asha' } }, { name: 'Ben', headers: { cookie: 'session=demo-ben' } }], q = (name, t = name) => ({ name, method: 'GET', path: `/ask?q=${t}` }), filtered = (c) => /WHERE owner = \?/.test(c);

/* ---------- three ways to search ---------- */
const FIND = { word: 'SELECT owner, doc, text\nFROM chunks\nWHERE text LIKE \'%cancel%\'', near: 'SELECT owner, doc, text,\n       near(vector, :question) AS score\nFROM chunks\nORDER BY score DESC\nLIMIT 4', mine: 'SELECT owner, doc, text,\n       near(vector, :question) AS score\nFROM chunks\nWHERE owner = :me\nORDER BY score DESC\nLIMIT 4' };
const finds = (k) => `${HEAD}\n@app.get("/find")\ndef find():\n    db.row_factory = sqlite3.Row\n    return [dict(r) for r in db.execute("""${FIND[k]}""", {"question": embed("How do I cancel my contract?"), "me": "asha"})]\n`;
const show = async (place, { run, still }) => { const r = data(await run('GET', '/find')) || []; if (!still()) return; place.append(h('p', { class: 'sh-cap', text: 'Asha asks: “How do I cancel my contract?”' }), table('', ['score', 'owner', 'passage'], r.map((x) => [x.score?.toFixed(2) ?? '–', x.owner, `${x.text.slice(0, 44)}…`]), { mark: (x, i) => (x[1] === 'ben' ? 'no' : i === 0 ? 'yes' : '') })); };

export async function build(root) {
  const files = { 'embeddings.py': await embeddings }, more = { files, speed: 4 };
  root.append(opening({ title: 'Answers from your documents', lede: 'Asha has uploaded her lease, and so has Ben. The assistant should answer questions about it, and each of them should only get their own.', photo: 'part-3', desk: desk({ code: CODE, first: '/ask?q=How much is the rent?', keep: 13, users: WHO, more, signs: '"()?=:_,', samples: [q('The rent?', 'How much is the rent?'), q('The door code?', "What's the code for the front door?"), q('E18?', 'The washing machine shows E18. What now?'), q('France?', "What's the capital of France?")],
    quests: [
      { say: 'Asha’s washing machine shows **E18**. Ask as Asha, and look where the answer comes from.', ok: ({ r, req }) => req?.user === 'Asha' && /E18/.test(r?.body || '') },
      { say: 'It works. Now ask for the **door code**, still as Asha.', ok: ({ r, req }) => req?.user === 'Asha' && /4071/.test(r?.body || '') },
      { say: 'That’s the code for **Ben’s** front door. The search looks through everything. Add the line `WHERE owner = ?`, and hand over `me`.', put: MINE, ok: ({ app, code }) => app && filtered(code) && /\(me,\s*embed/.test(code) },
      { say: 'Ask for the door code once more as Asha. Then as **Ben**.', ok: ({ r, req, code }) => filtered(code) && req?.user === 'Ben' && /4071/.test(r?.body || '') },
    ], fin: 'Before you added the line, Asha would even have been told Ben’s rent. A good search isn’t enough. It has to know whose documents it may see.' }) }), sheet(
    words('chunk', 'embedding', 'vector', 'vector search', 'pgvector', 'threshold', 'source', 'rag'),
    cinema('owndocs', 'Answers from your documents', 31),
    block('The way of a document', 'You know most of the parts already. Here they come together. The whole technique is called **RAG**, and there’s a course of its own about it here.', h('ol', { class: 'sh-steps plain' }, ['**Upload.** The request saves the file, and puts a job into the queue.', '**Read.** The worker takes the text out of the file, with the number of each page.', '**Cut.** It cuts the text into **chunks**, for example one for each paragraph.', '**Embed.** A model turns each chunk into a **vector**: a list of numbers that stands for the meaning.', '**Save.** Text, vector, owner and page go into one row of your database.', '**Ask.** The question becomes a vector, too. The database looks for the nearest chunks **of this user**, and the model answers from them.'].map((t) => h('li', {}, T(t))))),
    block('Search by meaning', 'The word “cancel” doesn’t stand anywhere in the lease. It says “end the contract”.', variants([
      { name: 'By word', code: FIND.word, run: finds('word'), more: { files }, text: 'Nothing. A normal search only finds the letters that you’ve typed.', show },
      { name: 'By meaning', code: FIND.near, run: finds('near'), more: { files }, text: 'The nearest passage is the right one, although it uses other words. But look at the second row: that’s Ben’s lease.', show },
      { name: 'Only my own', code: FIND.mine, run: finds('mine'), more: { files }, text: 'The same search, with one more line. The filter stands **in** the query. If you only filter afterwards, Ben’s passages may already have pushed Asha’s out of the list.', show },
    ], { label: 'Three ways to search' })),
    h('div', { class: 'block' }, answers(files)),
    block('In PostgreSQL', 'With the extension **pgvector**, vectors are a normal column. So you don’t need a second database, and `WHERE` works as always.', notes('CREATE EXTENSION vector;\nCREATE TABLE chunks (\n    id bigserial PRIMARY KEY,\n    document_id bigint REFERENCES documents\n        ON DELETE CASCADE,\n    owner_id bigint NOT NULL,\n    page int,\n    content text NOT NULL,\n    embedding vector(1024));\n\nCREATE INDEX ON chunks\n  USING hnsw (embedding vector_cosine_ops);\nCREATE INDEX ON chunks (owner_id);', [[5, 'If a document is deleted, its chunks go with it.'], [6, 'The owner stands right here, so the search can filter without a detour.'], [9, 'The number of values depends on the embedding model. All rows need the same model, otherwise you’d compare different languages.'], [12, 'An index for vectors. It’s fast, but it doesn’t always find the very nearest one.'], [13, 'And one for the owner. If a user has only a few chunks, the database simply looks at all of them.']]), pairs(['Python', 'rows = db.execute("""\n    SELECT content, page FROM chunks\n    WHERE owner_id = %s\n    ORDER BY embedding <=> %s::vector\n    LIMIT 5""", (me.id, str(vector)))'], ['TypeScript', 'const { rows } = await pool.query(\n  `SELECT content, page FROM chunks\n   WHERE owner_id = $1\n   ORDER BY embedding <=> $2::vector\n   LIMIT 5`, [me.id, JSON.stringify(vector)]);'])),
    block('Nothing found is an answer, too', 'A search by meaning always finds something, even for “What’s the capital of France?”. The nearest passage is then simply far away. So set a **threshold**: below it, the app says that there’s nothing about it in the documents. And always show the **source**, with a link to the page. Then people can check it themselves.'),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['You can get embeddings from a provider, or make them on your own computer with a free tool such as Ollama. The model we’ve used here is about 670 MB.', 'ollama pull mxbai-embed-large'], ['Turn a text into a vector.', 'curl localhost:11434/api/embed -d \'{\n  "model": "mxbai-embed-large",\n  "input": "How do I cancel my contract?"}\''], ['Let the worker from level 13 read a PDF with `pypdf`, embed each paragraph, and save it with its owner. Then ask as a second user, and make sure that you find nothing.', 'pip install pypdf']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('owndocs', [
      { q: 'You take the 5 nearest chunks of all users, and then throw out those that aren’t Asha’s. What can go wrong?', a: 0, pic: pic('Five results, of which four belong to others', [0, 1, 2, 3, 4].map((i) => plate(70, 10 + i * 32, 180, [i === 3 ? 'asha' : 'ben'], { size: 13, fill: i === 3 ? '#1e5a3a' : '#5c2416' })).join('')), o: ['Hardly anything is left, although she has good passages', 'It’s too slow', 'Nothing, it’s the same'], why: 'The more users there are, the more often the top five belong to others. Filter first, inside the query.' },
      { q: 'You change to a better embedding model. What do you have to do?', a: 1, pic: pic('Old and new vectors', plate(24, 66, 124, ['model A'], { size: 16 }) + plate(172, 66, 124, ['model B'], { size: 16, fill: '#1e3d2a' })), o: ['Nothing', 'Calculate the vectors of all chunks again', 'Only use it for new documents'], why: 'Vectors of two models can’t be compared. Mixed together, the search returns nonsense.' },
      { q: 'Asha deletes her lease. What has to go?', a: 2, pic: pic('File, chunks and saved answers', plate(110, 18, 100, ['file'], { size: 15 }) + plate(110, 70, 100, ['chunks'], { size: 15 }) + plate(100, 122, 120, ['answers'], { size: 15 })), o: ['The file', 'The file and the row in the list', 'The file, its chunks, and saved answers from it'], why: 'Otherwise the assistant keeps quoting from a document that no longer exists.' },
    ])), real('The search really runs, with embeddings that we’ve recorded from the model mxbai-embed-large, cut to 256 values. The answers were recorded from Qwen 2.5 with 7 billion parameters. The leases, the door code, Asha and Ben are made up. In PostgreSQL, a small distance is good, so it sorts the other way round.')));
}
export { arrow, label };
