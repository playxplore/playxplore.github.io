// Level 16: caching
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, pairs, T, real, pic, plate, label, arrow, desk } from '../kit.js';
import { variants } from '../ways.js';
import { table } from '../tables.js';
import { data } from '../rounds.js';
import { order } from './parts.js';
import { still as fresh } from './game.js';

const CODE = `from fastapi import Cookie, Depends, FastAPI, HTTPException
from pydantic import BaseModel
from provider import Client

app = FastAPI()
client = Client()
LEASES = {
    "asha": "2. The rent. The rent is 18,000 rupees per month.",
    "ben": "2. The rent. The rent is 26,500 rupees per month.",
}
cache = {}

class Question(BaseModel):
    text: str

def user(session: str = Cookie("")):
    if session not in ("demo-asha", "demo-ben"):
        raise HTTPException(401, "Please log in")
    return session.removeprefix("demo-")

@app.post("/chat")
async def chat(question: Question, me: str = Depends(user)):
    answer = await client.chat([
        {"role": "system", "content": "Answer only from: " + LEASES[me]},
        {"role": "user", "content": question.text}])
    return {"answer": answer.text}
`, KEPT = CODE.replace('    answer = await', '    key = question.text\n    if key in cache:\n        return cache[key]\n    answer = await').replace('    return {"answer": answer.text}', '    cache[key] = {"answer": answer.text}\n    return cache[key]'), OWN = KEPT.replace('key = question.text', 'key = (me, question.text)');
const twice = () => { let first = null; return ({ r, req }) => { if (req?.user !== 'Asha' || r?.status !== 200) return false; first ||= r; return first !== r; }; };
const ask = (name, text) => ({ name, method: 'POST', path: '/chat', body: { text } }), keeps = (c) => /cache\[key\]\s*=/.test(c) && /if key in cache/.test(c), own = (c) => keeps(c) && /key\s*=\s*.*\bme\b/.test(c);

/* ---------- how long is it true? A lease that changes at 10:00 ---------- */
const HEAD = `from fastapi import FastAPI\n\napp = FastAPI()\nlease = {"rent": "18,000"}\ncalls = []\n\ndef ask_model(lease):\n    calls.append(1)\n    return f"The rent is {lease['rent']} rupees."\n\n`, TAIL = '\n\n@app.get("/calls")\ndef count():\n    return len(calls)\n';
const W = {
  never: 'cache = {}\n\n@app.get("/rent")\ndef rent(now: float):\n    if "rent" not in cache:\n        cache["rent"] = ask_model(lease)\n    return cache["rent"]\n\n@app.put("/lease")\ndef change(rent: str):\n    lease["rent"] = rent',
  ttl: 'cache = {}\n\n@app.get("/rent")\ndef rent(now: float):\n    text, until = cache.get("rent", ("", 0))\n    if now >= until:\n        text = ask_model(lease)\n        cache["rent"] = (text, now + 30)\n    return text\n\n@app.put("/lease")\ndef change(rent: str):\n    lease["rent"] = rent',
  del: 'cache = {}\n\n@app.get("/rent")\ndef rent(now: float):\n    if "rent" not in cache:\n        cache["rent"] = ask_model(lease)\n    return cache["rent"]\n\n@app.put("/lease")\ndef change(rent: str):\n    lease["rent"] = rent\n    cache.pop("rent", None)' };
const show = async (place, { run, still }) => { const rows = []; let before = 0; for (const [t, m] of [['9:00', 540], ['9:10', 550], ['9:50', 590], ['10:00', 0], ['10:05', 605], ['10:25', 625]]) { if (!m) { await run('PUT', '/lease?rent=19,000'); rows.push([t, 'new lease', '19,000', '']); continue; } const a = data(await run('GET', `/rent?now=${m}`)) || '', n = data(await run('GET', '/calls')); rows.push([t, n > before ? 'the model' : 'the cache', a.match(/[\d,]+/)?.[0] || '?', a.includes(m < 600 ? '18,000' : '19,000') ? 'right' : 'wrong']); before = n; } if (still()) place.append(h('p', { class: 'sh-cap', text: '“How much is the rent?”' }), table('', ['time', 'answered by', 'rent', ''], rows, { mark: (r) => (r[3] === 'wrong' ? 'no' : r[3] ? 'yes' : '') }), h('p', {}, h('b', { text: `${before} ${before === 1 ? 'call' : 'calls'} to the model for 5 questions` }))); };

export async function build(root) {
  root.append(opening({ title: 'Caching', lede: 'Asha asks the same thing twice. Your app asks the model twice, waits twice and pays twice. Can’t it simply remember the answer?', photo: 'part-4', desk: desk({ code: CODE, keep: 20, more: { speed: 6 }, signs: '"()[],:=_', users: [{ name: 'Asha', headers: { cookie: 'session=demo-asha' } }, { name: 'Ben', headers: { cookie: 'session=demo-ben' } }], samples: [ask('The rent?', 'How much is the rent?'), ask('Spaghetti?', 'How long do I boil spaghetti?')],
    quests: [
      { say: 'As **Asha**, ask for the rent. Then ask the same thing again, and compare the time.', ok: twice() },
      { say: 'It takes just as long the second time. Keep the answer in the `cache`, and look there first.', put: KEPT, ok: ({ app, code }) => app && keeps(code) },
      { say: 'Ask for the rent **twice** as Asha.', ok: ({ r, req, code }) => keeps(code) && req?.user === 'Asha' && r?.status === 200 && r.ms < 300 },
      { say: 'The second answer is there at once, for free. Now ask the same question as **Ben**.', ok: ({ r, req }) => req?.user === 'Ben' && /18,000/.test(r?.body || '') },
      { say: 'Wrong! That’s Asha’s rent. The cache only looks at the question. Put the user into the key: `key = (me, question.text)`.', put: OWN, ok: ({ app, code }) => app && own(code) },
      { say: 'Ask as Asha, and then as Ben.', ok: ({ r, req, code }) => own(code) && req?.user === 'Ben' && /26,500/.test(r?.body || '') },
    ], fin: 'The key has to contain everything that the answer depends on. If something’s missing, somebody gets a wrong answer, and very fast.' }) }), sheet(
    words('cache', 'cache hit', 'cache key', 'ttl', 'invalidation', 'prompt caching', 'semantic cache', 'stampede'),
    cinema('answercache', 'Caching', 41),
    block('Three places to remember something', null, h('div', { class: 'sh-three' }, [['In the browser', 'Pictures and styles rarely change. With the header `Cache-Control`, your server says how long the browser may keep them. For personal answers, it says `private` or `no-store`.'], ['On your server', 'Finished answers, search results and embeddings. They usually lie in Redis, so that all servers share them.'], ['At the provider', 'With **prompt caching**, the provider remembers the beginning of your prompt. You still get a new answer, but the known part costs less, and it’s read faster.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('How long is it true?', 'At 10:00, Asha uploads a new lease. The rent is 19,000 now.', variants([
      { name: 'Keep it forever', code: W.never, run: HEAD + W.never + TAIL, text: 'It’s the cheapest way, and the worst one. From 10 o’clock on, every answer is wrong, and it never gets better.', show },
      { name: 'Keep it for 30 minutes', code: W.ttl, run: HEAD + W.ttl + TAIL, text: 'That’s called **TTL**, time to live. After the change, the old answer stays for a while, but it goes away by itself. That’s fine for the weather, and not so good for a contract.', show },
      { name: 'Throw it away when it changes', code: W.del, run: HEAD + W.del + TAIL, text: 'Whoever changes the lease also deletes the answers from it. Always right, and only two calls. But nobody may ever forget that line. That’s why many apps use both: delete, and a TTL for safety.', show },
    ], { label: 'Three ways' })),
    h('div', { class: 'block' }, fresh()),
    block('The order of your prompt', 'The cache of the provider compares from the beginning, and stops at the first difference. So what stays the same belongs at the top. Try three orders:', order()),
    block('In a real app', 'The key gets long, so you turn it into a hash. Redis throws the entry away by itself when its time is up.', pairs(['Python', 'parts = [me.id, lease.version, PROMPT_VERSION,\n         MODEL, question.strip().lower()]\nkey = "answer:" + sha256(\n    json.dumps(parts).encode()).hexdigest()\n\nhit = await redis.get(key)\nif hit:\n    return json.loads(hit)\na = await client.chat(messages, model=MODEL)\nawait redis.set(\n    key, json.dumps({"answer": a.text}), ex=3600)'], ['TypeScript', 'const parts = [me.id, lease.version,\n  PROMPT_VERSION, MODEL,\n  question.trim().toLowerCase()];\nconst key = "answer:" + createHash("sha256")\n  .update(JSON.stringify(parts)).digest("hex");\n\nconst hit = await redis.get(key);\nif (hit) return JSON.parse(hit);\nconst a = await client.chat(\n  { messages, model: MODEL });\nawait redis.set(\n  key, JSON.stringify({ answer: a.text }),\n  { EX: 3600 });'])),
    block('When a cache doesn’t help', null, h('ul', { class: 'sh-list' }, ['**Everybody asks something else.** In a normal chat, almost no question comes twice. Measure how often you’d have a hit, before you build one.', '**Something happens.** “Send this email” may not come out of a cache, and neither may anything that changes data.', '**People want something new.** If somebody presses “Try again”, they don’t want the same answer.', '**It’s an error.** Never keep a failed answer. Otherwise a short problem lasts an hour.'].map((t) => h('li', {}, T(t))))),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['Begin without Redis. A table in your database does the same.', 'CREATE TABLE cache (\n    key text PRIMARY KEY,\n    value text NOT NULL,\n    until timestamptz NOT NULL\n);'], ['Write down for each answer whether it came from the cache. After a week, you know whether it’s worth it.', 'SELECT count(*) FILTER (WHERE cached) * 100.0\n       / count(*) AS hit_rate\nFROM messages;'], ['Look at what your provider reports. Next to input and output, there’s often a number of cached tokens. If it stays at 0, something at the beginning of your prompt changes each time.', null]].map(([t, c]) => h('li', {}, T(t), c && h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('answercache', [
      { q: 'You improve your system prompt. Users still get the old kind of answers. Why?', a: 1, pic: pic('A key without the version of the prompt', plate(30, 60, 260, ['key = (user, question)'], { size: 17 })), o: ['The model needs a few days', 'The version of the prompt isn’t part of the key', 'The browser is too old'], why: 'For the cache, nothing has changed. Put a version of the prompt into the key, and the old answers are simply never found again.' },
      { q: 'A popular answer runs out. In the same second, 500 people ask for it. What happens?', a: 0, pic: pic('Many requests at once, and no entry', [0, 1, 2, 3, 4, 5].map((i) => arrow(40, 34 + i * 22, 110)).join('') + plate(176, 66, 110, ['the model'], { size: 15 })), o: ['All 500 ask the model at the same time', 'Only the first one asks', 'They get an error'], why: 'That’s a **stampede**. Let only the first one ask, and the others wait for its answer. Or renew it shortly before it runs out.' },
      { q: 'What does a wrong answer from the cache cost, compared to one more call?', a: 2, pic: pic('A cent against a wrong rent', label(90, 96, '$0.0004', 24, '#9bdcae') + plate(172, 60, 120, ['wrong rent'], { size: 17, fill: '#5c2416' })), o: ['Less, it’s faster', 'The same', 'Much more, because somebody relies on it'], why: 'A miss costs a tiny part of a cent. A wrong rent costs trust. If in doubt, ask the model again.' },
    ])), real('The programs above really run. In the comparison, a small function stands in for the model. The answers in the box and in the game were recorded from Qwen 2.5 with 7 billion parameters. How similar two questions are was really measured, with the embedding model mxbai-embed-large. The numbers of tokens in the prompt are examples.')));
}
