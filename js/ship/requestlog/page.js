// Level 18: logs and traces
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { opening, sheet, words, cinema, block, pairs, T, real, pic, plate, label, arrow, desk } from '../kit.js';
import { table } from '../tables.js';
import { fall } from './fall.js';
import { hunt } from './game.js';

const CODE = `import json, time
from contextvars import ContextVar
from uuid import uuid4
from fastapi import FastAPI, Request
from pydantic import BaseModel
from provider import Client

app = FastAPI()
client = Client()
request_id = ContextVar("request_id", default="-")

def log(event, **more):
    print(json.dumps({"id": request_id.get(), "event": event, **more}))

class Question(BaseModel):
    text: str

@app.middleware("http")
async def around(request: Request, call_next):
    began = time.perf_counter()
    response = await call_next(request)
    ms = round((time.perf_counter() - began) * 1000)
    log("done", status=response.status_code, ms=ms)
    return response

@app.post("/chat")
async def chat(question: Question):
    log("question", text=question.text)
    a = await client.chat([{"role": "user", "content": question.text}])
    log("model", input=a.input_tokens, output=a.output_tokens)
    return {"answer": a.text}
`, NUMBER = CODE.replace('    began = time.perf_counter()\n    response = await call_next(request)\n', '    request_id.set(uuid4().hex[:8])\n    began = time.perf_counter()\n    response = await call_next(request)\n    response.headers["x-request-id"] = request_id.get()\n'), CLEAN = NUMBER.replace('text=question.text)\n    a', 'letters=len(question.text))\n    a'), numbered = (c) => /request_id\.set\(/.test(c), clean = (c) => !/log\([^)]*=\s*question\.text\s*\)/.test(c);
const ask = (name, text) => ({ name, method: 'POST', path: '/chat', body: { text } });

/* ---------- a trace: where does the time go? ---------- */
const TRACES = [['A normal question', [['login', 0, 0.02, 'own'], ['load the history', 0.02, 0.04, 'db'], ['search the documents', 0.06, 0.22, 'db'], ['the model', 0.28, 2.9, 'model'], ['save the answer', 3.18, 0.03, 'db']], 'Almost all the time goes to the model. That’s normal. Here, only a shorter answer or a faster model helps, or streaming, so that nobody has to wait for the end.'], ['A missing index', [['login', 0, 0.02, 'own'], ['load the history', 0.02, 4.1, 'db'], ['search the documents', 4.12, 0.24, 'db'], ['the model', 4.36, 2.8, 'model'], ['save the answer', 7.16, 0.03, 'db']], 'The database takes longer than the model. It looks through all the messages of all the users, because the column has no index.'], ['One after the other', [['login', 0, 0.02, 'own'], ['search in document 1', 0.02, 0.9, 'db'], ['search in document 2', 0.92, 0.9, 'db'], ['search in document 3', 1.82, 0.9, 'db'], ['search in document 4', 2.72, 0.9, 'db'], ['the model', 3.62, 2.8, 'model']], 'It looks like a staircase. The four searches don’t need each other, so they could all begin at the same moment. With `asyncio.gather`, that takes 0.9 seconds instead of 3.6.']];
function traces() { const place = h('div', {}), says = h('div', { class: 'sh-says', 'aria-live': 'polite' }), picks = TRACES.map(([t], i) => h('button', { type: 'button', class: 'sh-pick', text: t, onclick: () => { play('tap'); go(i); } })); function go(i) { picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); place.replaceChildren(fall(TRACES[i][1], { long: 7.3 })); says.replaceChildren(T(TRACES[i][2])); } go(0); return h('div', {}, h('div', { class: 'sh-picks', role: 'group', 'aria-label': 'Choose a request' }, picks), place, says); }

/* ---------- twenty requests: the average hides the slow ones ---------- */
const TIMES = [1.6, 1.7, 1.8, 1.8, 1.9, 1.9, 2.0, 2.0, 2.1, 2.1, 2.2, 2.2, 2.3, 2.4, 2.4, 2.5, 2.6, 2.8, 14.2, 19.5];
const spread = () => h('div', { class: 'sh-spread no-voice' }, h('div', { role: 'img', 'aria-label': 'Eighteen quick requests and two very slow ones' }, TIMES.map((t) => h('i', { class: t > 5 ? 'no' : '', style: `height:${(t / 19.5) * 150}px` }))), h('div', { class: 'sh-meters' }, h('p', {}, 'Average ', h('b', { text: `${(TIMES.reduce((a, b) => a + b, 0) / 20).toFixed(1)} s` })), h('p', {}, 'Median (p50) ', h('b', { text: `${((TIMES[9] + TIMES[10]) / 2).toFixed(1)} s` })), h('p', {}, 'p95 ', h('b', { class: 'bad', text: `${TIMES[18]} s` }))));

export async function build(root) {
  root.append(opening({ title: 'Logs and traces', lede: 'A user writes: “It was slow this morning.” You can’t look over their shoulder. But your app can write down what it’s doing.', photo: 'part-4', desk: desk({ code: CODE, first: '/chat', keep: 18, more: { speed: 6 }, signs: '"()[]{}:=_.,', samples: [ask('Spaghetti?', 'How long do I boil spaghetti?'), ask('Something private', 'My password is sunflower-42. Is that a good one?'), ask('Rainy Sunday?', 'Give me three ideas for a rainy Sunday.')],
    quests: [
      { say: 'Ask about the **spaghetti**. Then look at what the server prints: three lines for one request.', ok: ({ r }) => /"event": "done"/.test(r?.out || '') },
      { say: 'The `id` is only a `-`. If ten people ask at once, nobody knows which line belongs to whom. Give each request a number, in the function `around`.', put: NUMBER, ok: ({ app, code }) => app && numbered(code) },
      { say: 'Now ask something **private**, and read the lines.', ok: ({ r, code }) => numbered(code) && /sunflower/.test(r?.out || '') },
      { say: 'All three lines have the same number. But there’s a password in your log now! Only write down how long the text is: `letters=len(question.text)`.', put: CLEAN, ok: ({ app, code }) => app && numbered(code) && clean(code) },
      { say: 'Send the private question once more.', ok: ({ r, req, code }) => clean(code) && /sunflower/.test(req?.body || '') && r?.status === 200 && !/sunflower/.test(r.out) },
    ], fin: 'You still see everything that you need: which request, how long, how many tokens. And nobody finds a secret in it. The number also goes back to the user, as the header `x-request-id`.' }) }), sheet(
    words('log', 'structured log', 'request id', 'trace', 'span', 'percentile', 'metric', 'redaction'),
    cinema('requestlog', 'Logs and traces', 34),
    block('Three ways to look inside', null, h('div', { class: 'sh-three' }, [['Metrics: is something wrong?', 'Numbers over time: requests per minute, errors, costs, waiting time. They’re cheap, and they wake you up with an **alarm**.'], ['Traces: where is it?', 'The way of one single request, with each step and its time. A step is called a **span**.'], ['Logs: what exactly happened?', 'Lines with details, each one with the **request id**. Write them as JSON, then you can filter them like a table.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('Where does the time go?', 'Each bar is one step. The further to the right it begins, the later it was its turn.', traces()),
    block('The average lies', 'Twenty requests. Eighteen people are happy, and two have been waiting forever. The average belongs to nobody. So look at the **p95**: 95 of 100 requests are at least that fast.', spread()),
    h('div', { class: 'block' }, hunt()),
    block('What belongs in an AI app’s log?', null, table('', ['write down', 'why'], [['request id, user id', 'to find everything about one case'], ['model, and version of the prompt', 'to see what changed'], ['tokens in and out, and the cost', 'to explain the bill'], ['time to the first token, and to the last', 'that’s what users feel'], ['which chunks were found, by their ids', 'to understand a wrong answer'], ['reason for the end: done, length, error', 'to find answers that were cut off']]), T('The questions and answers themselves are private. If you need some of them to improve your app, ask your users first, keep them separately, and delete them after a fixed time.')),
    block('In code', '**OpenTelemetry** is a standard for this. Many tools understand it, so you can change the tool later without changing your app.', pairs(['Python', 'from opentelemetry import trace\ntracer = trace.get_tracer("chat")\n\nwith tracer.start_as_current_span("model") as s:\n    a = await client.chat(messages)\n    s.set_attribute("model", MODEL)\n    s.set_attribute("tokens.input",\n                    a.input_tokens)\n    s.set_attribute("tokens.output",\n                    a.output_tokens)'], ['TypeScript', 'import { trace } from "@opentelemetry/api";\nconst tracer = trace.getTracer("chat");\n\nawait tracer.startActiveSpan("model", async (s) => {\n  const a = await client.chat({ messages });\n  s.setAttribute("model", MODEL);\n  s.setAttribute("tokens.input", a.inputTokens);\n  s.setAttribute("tokens.output", a.outputTokens);\n  s.end();\n  return a;\n});'])),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['Write your log as JSON, one line for each event, simply to the standard output. In the cloud, the platform collects it from there.', 'fastapi run main.py > app.log'], ['Look for a request with `jq`, a small tool for JSON.', 'jq -c \'select(.id == "7f3a90c1")\' app.log\njq -c \'select(.ms > 5000)\' app.log'], ['Show the request id on the error page: “Something went wrong. Number: 7f3a90c1”. Then users can send it to you, and you find the right lines in seconds.', null]].map(([t, c]) => h('li', {}, T(t), c && h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('requestlog', [
      { q: 'A thousand requests are running at once. How do you find the lines of a single one?', a: 1, pic: pic('Lines of different requests, mixed up', ['7f3a  question', 'b21c  question', '7f3a  model', 'e90d  done', '7f3a  done'].map((t, i) => plate(60, 8 + i * 33, 200, [t], { size: 13, fill: t.startsWith('7f3a') ? '#8a5a16' : '#140c06' })).join('')), o: ['By the time', 'By the request id', 'Read all of them'], why: 'The lines of all the requests are mixed up. Only the number keeps those of one request together, even across several servers.' },
      { q: 'The median is 2 seconds, and the p95 is 14. What does that mean?', a: 2, pic: pic('Many short bars and a few very tall ones', TIMES.map((t, i) => `<rect x="${20 + i * 14}" y="${160 - t * 7}" width="10" height="${t * 7}" fill="${t > 5 ? '#ff8a6d' : '#e9b567'}"/>`).join('')), o: ['All requests take 14 seconds', 'The app is broken', 'Most are quick, but 1 in 20 waits 14 seconds or longer'], why: 'Somebody who asks 20 questions a day hits a slow one almost every day. These are the ones that people talk about.' },
      { q: 'What should never be in a log?', a: 0, pic: pic('A line of a log with a secret', plate(24, 60, 272, ['authorization: Bearer eyJ…'], { size: 15, fill: '#5c2416' })), o: ['Session cookies and API keys', 'The status', 'The number of tokens'], why: 'Many people and tools can read logs. Whoever finds a session cookie there is logged in as that user.' },
    ])), real('The program in the box really runs, and writes these lines. The traces, the twenty times and the log in the game are made up, but they show mistakes that are common in real apps. Password, names and numbers are made up, too.')));
}
export { arrow, label };
