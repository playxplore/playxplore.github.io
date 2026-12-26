// Level 15: limits and costs for each user
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, T, real, pic, plate, label, arrow, desk } from '../kit.js';
import { variants } from '../ways.js';
import { bill } from './bill.js';
import { flood } from './game.js';

const CODE = `from fastapi import Cookie, Depends, FastAPI, HTTPException
from pydantic import BaseModel
from provider import Client

app = FastAPI()
client = Client()
PRICE_IN, PRICE_OUT = 3.00, 15.00    # for a million tokens
LIMIT = 0.001                        # dollars, per user and day
spent = {}

class Question(BaseModel):
    text: str

def user(session: str = Cookie("")):
    if session not in ("demo-asha", "demo-ben"):
        raise HTTPException(401, "Please log in")
    return session.removeprefix("demo-")

@app.post("/chat")
async def chat(question: Question, me: str = Depends(user)):
    a = await client.chat([{"role": "user", "content": question.text}])
    cost = (a.input_tokens * PRICE_IN + a.output_tokens * PRICE_OUT) / 1_000_000
    spent[me] = spent.get(me, 0) + cost
    return {"answer": a.text, "cost": round(cost, 6), "today": round(spent[me], 6)}

@app.get("/costs")
def costs():
    return {name: round(dollars, 6) for name, dollars in spent.items()}
`, CHECK = '    if spent.get(me, 0) >= LIMIT:\n        raise HTTPException(429, "Your limit for today is used up")\n', CAPPED = CODE.replace('    a = await', `${CHECK}    a = await`), capped = (c) => /if spent\.get\(me,\s*0\)\s*>=?\s*LIMIT/.test(c) && /429/.test(c);
const ask = (name, text) => ({ name, method: 'POST', path: '/chat', body: { text } });

/* ---------- three ways to count per minute ---------- */
const HEAD = 'from fastapi import FastAPI, HTTPException\n\napp = FastAPI()\n', W = {
  fixed: 'count = {}\n\n@app.post("/chat")\ndef chat(me: str, now: float):\n    minute = (me, now // 60)\n    count[minute] = count.get(minute, 0) + 1\n    if count[minute] > 5:\n        raise HTTPException(429, "Too fast")\n    return "ok"',
  slide: 'times = {}\n\n@app.post("/chat")\ndef chat(me: str, now: float):\n    last = [t for t in times.get(me, [])\n            if t > now - 60]\n    if len(last) >= 5:\n        raise HTTPException(429, "Too fast")\n    times[me] = last + [now]\n    return "ok"',
  bucket: 'buckets = {}\n\n@app.post("/chat")\ndef chat(me: str, now: float):\n    tokens, before = buckets.get(me, (5, now))\n    tokens += (now - before) * 5 / 60\n    tokens = min(5, tokens)\n    if tokens < 1:\n        buckets[me] = (tokens, now)\n        raise HTTPException(429, "Too fast")\n    buckets[me] = (tokens - 1, now)\n    return "ok"' };
const AT = [55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 75, 90, 116], x = (t) => `${((t - 50) / 70) * 100}%`;
const show = async (place, { run, still }) => { const got = []; for (const t of AT) got.push((await run('POST', `/chat?me=ben&now=${t}`)).status === 200); if (!still()) return; const early = got.slice(0, 10).filter(Boolean).length; place.append(h('p', { class: 'sh-cap', text: 'Ben sends 13 questions. 5 per minute are allowed.' }), h('div', { class: 'sh-clockline', role: 'img', 'aria-label': `${got.filter(Boolean).length} of 13 questions were answered` }, AT.map((t, i) => h('i', { class: got[i] ? 'ok' : 'no', style: `left:${x(t)};animation-delay:${i * 70}ms` })), [60, 80, 100].map((t) => h('span', { style: `left:${x(t)}`, text: t === 60 ? '1:00' : `1:${t - 60}` }))), h('p', { class: 'sh-key' }, h('i', { class: 'ok' }), 'answered ', h('i', { class: 'no' }), 'refused with 429'), h('p', {}, h('b', { text: `${early} answers within ten seconds, ${got.filter(Boolean).length} in all` }))); };

export async function build(root) {
  root.append(opening({ title: 'Limits and costs for each user', lede: 'Each question costs you money. A single one is almost nothing. But who stops the person who asks ten thousand?', photo: 'part-4', desk: desk({ code: CODE, keep: 14, more: { speed: 9 }, signs: '"()[],:>=_.', users: [{ name: 'Asha', headers: { cookie: 'session=demo-asha' } }, { name: 'Ben', headers: { cookie: 'session=demo-ben' } }], samples: [ask('Spaghetti?', 'How long do I boil spaghetti?'), ask('Rainy Sunday?', 'Give me three ideas for a rainy Sunday.'), ask('Notice period?', 'What is a notice period?'), { name: 'The costs', method: 'GET', path: '/costs' }],
    quests: [
      { say: 'Ask something as **Asha**, and look at the `cost`.', ok: ({ r, req }) => req?.user === 'Asha' && /cost/.test(r?.body || '') && r.status === 200 && req.method === 'POST' },
      { say: 'A tiny part of a cent. But it adds up. Ask again until `today` is above **0.001**. That should be her limit.', ok: ({ r }) => { try { return JSON.parse(r.body).today >= 0.001; } catch { return false; } } },
      { say: 'Nothing stops her. Write the check **above** the call to the model: `if spent.get(me, 0) >= LIMIT:`, and then raise a `429`.', put: CAPPED, ok: ({ app, code }) => app && capped(code) },
      { say: 'The counter has begun again at zero. Ask as Asha until the app says no.', ok: ({ r, code }) => capped(code) && r?.status === 429 },
      { say: 'And **Ben**? He hasn’t asked anything yet.', ok: ({ r, req, code }) => capped(code) && req?.user === 'Ben' && req.method === 'POST' && r?.status === 200 },
    ], fin: 'Everybody has a limit of their own. When Asha’s is used up, Ben doesn’t even notice.' }) }), sheet(
    words('rate limit', 'quota', 'budget', 'token bucket', 'burst', 'retry-after', 'race condition', 'max tokens'),
    cinema('spendcap', 'Limits and costs for each user', 36),
    block('What does a chat cost?', 'You pay for each token that goes **into** the model, and more for each one that comes **out**. Move the sliders, and look at the month.', bill()),
    block('Three limits, for three reasons', null, h('div', { class: 'sh-three' }, [['Per minute', 'A **rate limit** protects your server. A program that sends 100 questions a minute would take the places of all the others.'], ['Per user and day', 'A **quota** protects you from a single user. Count tokens, not questions, because one question can be as long as a book.'], ['For the whole app', 'A **budget** protects you from everything that you didn’t think of, for example a mistake in your own code. Set an alarm at half of it, and a hard stop at the end.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('How do you count “five per minute”?', 'There’s more than one way. Here, Ben sends ten questions within ten seconds, just around the full minute, and three more later.', variants([
      { name: 'Fixed window', code: W.fixed, run: HEAD + W.fixed, text: 'Each minute begins at zero. That’s simple, but it has a gap: five questions just before the full minute, five right after it, and Ben has had ten in ten seconds.', show },
      { name: 'Sliding window', code: W.slide, run: HEAD + W.slide, text: 'It looks back over the last 60 seconds, wherever they begin. Now it’s exact. But it has to remember each single time.', show },
      { name: 'Token bucket', code: W.bucket, run: HEAD + W.bucket, text: 'A bucket with five tokens. Each question takes one, and every 12 seconds, one drops in again. Short **bursts** are fine, and later it flows evenly. It only remembers two numbers for each user. These tokens have nothing to do with those of the model.', show },
    ], { label: 'Three ways to count' })),
    h('div', { class: 'block' }, flood()),
    block('With more than one server', 'The dictionary `spent` lives in the memory of one program. If the server restarts, it’s empty. With two servers, everybody has twice the limit. So the count belongs in the database, or in a fast store such as Redis. And checking and counting have to be **one** step:', notes('INSERT INTO usage (user_id, day, tokens)\nVALUES (:me, current_date, :tokens)\nON CONFLICT (user_id, day) DO UPDATE\n  SET tokens = usage.tokens + excluded.tokens\n  WHERE usage.tokens + excluded.tokens <= 100000\nRETURNING tokens;', [[1, 'One row for each user and day. So at midnight, everybody begins again by themselves.'], [3, 'Is there a row for today already? Then add to it.'], [5, 'But only if it still fits into the limit.'], [6, 'A row comes back: go ahead. No row comes back: 429.']])),
    block('Before you ask, and afterwards', 'You only know the real number of tokens after the answer. So **reserve** the most that it can cost, and give back the rest later. For that, there has to be a “most”: `max_tokens`.', pairs(['Python', 'most = count_tokens(messages) + 1000\nif not reserve(me, most):\n    raise HTTPException(\n        429, "Your limit is used up",\n        headers={"Retry-After": "3600"})\ntry:\n    a = await client.chat(\n        messages, max_tokens=1000)\nexcept ProviderError:\n    give_back(me, most)\n    raise HTTPException(503, "Try again")\ngive_back(me, most - a.input_tokens\n              - a.output_tokens)'], ['TypeScript', 'const most = countTokens(messages) + 1000;\nif (!(await reserve(me, most))) {\n  return new Response("Your limit is used up", {\n    status: 429,\n    headers: { "Retry-After": "3600" } });\n}\ntry {\n  const a = await client.chat(\n    { messages, maxTokens: 1000 });\n  await giveBack(me, most - a.inputTokens\n                 - a.outputTokens);\n} catch {\n  await giveBack(me, most);\n}'])),
    block('Spend less for the same', null, h('ul', { class: 'sh-list' }, ['**A smaller model** for simple work, such as finding a title for a chat. Test first whether it’s good enough.', '**A shorter history.** Send the last few messages, and a summary of the older ones.', '**Shorter answers.** Output costs more than input. Ask for three sentences, and set `max_tokens`.', '**A cache**, so that you don’t pay twice for the same thing. That’s the next level.'].map((t) => h('li', {}, T(t))))),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['Most providers let you set a limit for each month in your account. Do that first, before you put anything online. It still works if your own code has a mistake.', null], ['Save the tokens with every answer: the user, the model, input, output, and the time. Then you can ask your database what the most expensive user has cost this week.', 'SELECT user_id,\n       sum(input_tokens) AS input,\n       sum(output_tokens) AS output\nFROM messages\nWHERE created_at > now() - interval \'7 days\'\nGROUP BY user_id ORDER BY output DESC LIMIT 10;'], ['Try your limit with a loop. The last lines should say 429.', 'for i in $(seq 20); do\n  curl -s -o /dev/null -w "%{http_code}\\n" \\\n    -b asha.txt -d \'{"text": "Hi"}\' \\\n    -H "Content-Type: application/json" \\\n    localhost:8000/chat\ndone']].map(([t, c]) => h('li', {}, T(t), c && h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('spendcap', [
      { q: 'Why does the tenth question of a chat cost more than the first?', a: 1, pic: pic('Bars that get taller with each question', [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${40 + i * 40}" y="${130 - i * 18}" width="28" height="${18 + i * 18}" fill="#e9b567"/>`).join('')), o: ['The model gets tired', 'The whole history is sent along', 'Prices go up during the day'], why: 'The model remembers nothing. Your app sends all the earlier messages again, and you pay for them each time.' },
      { q: 'You allow 20 questions a day. Somebody pastes a whole book into each one. What was missing?', a: 2, pic: pic('A very long question', plate(30, 24, 150, ['question 1', 'book …', 'book …', 'book …'], { size: 14 }) + label(248, 82, '400,000', 22, '#ff9d86') + label(248, 106, 'tokens', 16)), o: ['A faster server', 'A login', 'A limit in tokens'], why: 'Count what you pay for. And refuse questions that are too long before you send them to the model.' },
      { q: 'Two servers each count in their own memory. The limit is 5. How many can a user get through?', a: 0, pic: pic('Two servers with a counter each', plate(24, 60, 124, ['server 1', 'count: 5'], { size: 15 }) + plate(172, 60, 124, ['server 2', 'count: 5'], { size: 15 })), o: ['Up to 10', '5', 'None'], why: 'Each server only sees its own half. The count has to be in one place that both can reach.' },
    ])), real('The programs in the box and in the comparison really run, and the numbers of tokens come from recorded answers of a real model, Qwen 2.5 with 7 billion parameters. All prices are made up, because real ones change often. So are the people in the game, and what they use up.')));
}
export { arrow };
