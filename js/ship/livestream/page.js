// Level 7: streaming. Server-sent events carry every piece of the answer as soon as it's there
import '../words.js';
import { h, btn, calm } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { questions } from '../../lib/questions.js';
import { opening, desk, sheet, words, cinema, block, notes, pairs, T, real, start, ask, wake, pic, plate, label, arrow } from '../kit.js';
import { variants } from '../ways.js';
import { stream } from './game.js';

const PASTA = 'How long do I boil spaghetti?', PACK = 'What should I pack for a week in Kerala in July?', DOG = 'Give me three ideas for a rainy Sunday.';
const TOP = 'from fastapi import FastAPI\nfrom fastapi.sse import EventSourceResponse, ServerSentEvent\nfrom pydantic import BaseModel\nfrom provider import Client\n\napp = FastAPI()\nclient = Client()\n\nclass Question(BaseModel):\n    text: str\n\n';
const WHOLE = `${TOP}@app.post("/ask")\nasync def ask(question: Question):\n    messages = [{"role": "user", "content": question.text}]\n    answer = await client.chat(messages)\n    return {"text": answer.text}`;
const FLOW = `${TOP}@app.post("/ask", response_class=EventSourceResponse)\nasync def ask(question: Question):\n    messages = [{"role": "user", "content": question.text}]\n    async for piece in client.stream(messages):\n        yield {"text": piece}\n    yield ServerSentEvent(event="done", data={})`;
const flows = (r) => r?.status === 200 && (r.head['content-type'] || '').includes('event-stream');
export const pieces = (body) => body.split('\n\n').filter((x) => x.startsWith('data:')).map((x) => { try { return JSON.parse(x.slice(5)).text ?? ''; } catch { return ''; } });

/* ---------- the same answer, once in one piece and once as a stream ---------- */
function race() {
  const one = (name) => { const text = h('p', { class: 'sh-chat' }), clock = h('b', { text: '' }); return { text, clock, el: h('div', { class: 'sh-racer' }, h('p', { class: 'sh-cap' }, name), text, h('p', { class: 'sh-clock' }, clock)) }; }, a = one('All at once'), b = one('As a stream');
  const go = btn('Ask both', async () => {
    go.disabled = true; for (const x of [a, b]) { x.text.textContent = ''; x.clock.textContent = 'Waiting …'; } await wake(); await Promise.all([start('race1', WHOLE), start('race2', FLOW)]); const body = { text: PACK }, s = (ms) => `${(ms / 1000).toFixed(1)} s`; let first = 0;
    const tell = (m) => { if (!m.part || !el.isConnected) return; const t = pieces(m.part[1]).join(''); if (t && !first) { first = m.part[0]; b.clock.textContent = `First word after ${s(first)}`; } b.text.append(t); };
    const [r1, r2] = await Promise.all([ask('race1', 'POST', '/ask', body).then((r) => { a.text.textContent = JSON.parse(r.body).text; a.clock.textContent = `First word after ${s(r.ms)}, last word after ${s(r.ms)}`; return r; }), ask('race2', 'POST', '/ask', body, {}, tell)]);
    b.clock.textContent = `First word after ${s(first)}, last word after ${s(r2.ms)}`; if (r1) play('good'); go.disabled = false; go.textContent = 'Ask both again';
  }, 'go'), el = h('div', { class: 'sh-race' }, h('p', { class: 'sh-asks' }, h('b', { text: 'The question: ' }), PACK), h('div', { class: 'sh-pairs' }, a.el, b.el), h('div', { class: 'row' }, go)); return el;
}

/* ---------- the visitor closes the page after three seconds ---------- */
const LEAVE = [['The whole answer at once', WHOLE.slice(TOP.length), WHOLE, 'The visitor has left after three seconds. But the server is waiting for the whole answer and doesn’t notice. The model writes everything to the end, and you pay for text that nobody reads.'], ['As a stream', FLOW.slice(TOP.length), FLOW, 'When the page closes, FastAPI stops your function in the middle of the loop. That closes the stream to the provider as well, so the model stops writing. You only pay for the tokens up to there.']].map(([name, code, run, text]) => ({ name, code, run, text, show: async (place, { run: go, still }) => {
  place.append(h('p', { class: 'soft', text: 'A visitor asks, and closes the page after three seconds …' })); let late = null, seen = null; const tell = (m) => { if (m.late !== undefined) { seen = m.calls; late?.(); } }, over = new Promise((ok) => { late = ok; }), r = await go('POST', '/ask', { text: PACK }, { gone: 3000 }, tell); if (r.calls?.[0]?.is === 'open') await Promise.race([over, new Promise((ok) => setTimeout(ok, 12000))]); if (!still()) return;
  const all = 44, n = (seen || r.calls)[0]?.tokens ?? all; place.replaceChildren(h('p', { class: 'sh-cap', text: 'Tokens that the model wrote' }), h('div', { class: 'sh-tokens', role: 'img', 'aria-label': `${n} of ${all} tokens` }, Array.from({ length: all }, (_, i) => h('i', { class: i < n ? 'on' : '' }))), h('p', { class: 'sh-end', text: `${n} of ${all} tokens. The visitor read ${name === 'As a stream' ? 'them as they came' : 'none of them'}.` }));
} }));

export async function build(root) {
  root.append(opening({
    title: 'Streaming the answer', lede: 'A model writes one word after the other. Right now, your user has to wait for the last one. Change that.', photo: 'part-2',
    desk: desk({ code: WHOLE, keep: 13, samples: [{ name: 'Spaghetti', method: 'POST', path: '/ask', body: { text: PASTA } }, { name: 'Kerala', method: 'POST', path: '/ask', body: { text: PACK } }, { name: 'Rainy Sunday', method: 'POST', path: '/ask', body: { text: DOG } }], quests: [
      { say: 'Ask about **Spaghetti**, and count the seconds until you see the first word.', ok: (s) => s.r?.status === 200 },
      { say: 'Now send every piece at once: use `client.stream()` with `async for`, and `yield` each piece. `EventSourceResponse` keeps the connection open.', put: FLOW, ok: (s) => flows(s.r) },
      { say: 'Ask about **Kerala**, a longer answer. The first word doesn’t come any later than before.', ok: (s) => flows(s.r) && s.req.body.includes('Kerala') },
    ], fin: 'The model isn’t any faster now. But your user reads after a moment, and doesn’t stare at an empty page.' }),
  }), sheet(
    words('streaming', 'server-sent events', 'generator', 'first token', 'event stream', 'buffer', 'websocket'),
    cinema('livestream', 'Streaming the answer', 39),
    block('The same answer, two ways', 'Both ask the same model the same question. Watch when the first word appears.', race(), T('The time until the first word is called **time to first token**. For the feeling of speed, it matters more than the total time.')),
    block('What goes over the line', 'With **server-sent events** (SSE), the server answers once, and then simply doesn’t close the connection. It keeps writing small events in plain text.', notes('HTTP/1.1 200 OK\ncontent-type: text/event-stream\n\ndata: {"text": "Boil"}\n\ndata: {"text": " sp"}\n\nevent: done\ndata: {}\n', [
      [2, 'This content type tells the browser: more is coming.'],
      [4, 'One **event**. The line begins with `data:`, and a piece of JSON follows.'],
      [5, 'An **empty line** ends the event. Without it, the browser waits for more.'],
      [8, 'An event can have a name. We use `done`, so the page knows the difference between “finished” and “the connection broke”.'],
    ])),
    block('When the visitor leaves', 'Somebody asks a question, and closes the page after three seconds. Who pays for the rest?', variants(LEAVE, { label: 'Two ways to answer' })),
    h('div', { class: 'block' }, stream()),
    block('The other end: reading the stream', 'The browser gets the text in chunks, and a chunk can end anywhere, even in the middle of a word. So the page collects them in a **buffer**, and only takes out what’s complete.', pairs(
      ['The server in Python', '@app.post("/ask",\n          response_class=EventSourceResponse)\nasync def ask(question: Question):\n    async for piece in ask_model(question.text):\n        yield {"text": piece}\n    yield ServerSentEvent(event="done", data={})', 'A function with `yield` is a generator: it hands out one value after the other. FastAPI writes each one as an event.'],
      ['The page in TypeScript', 'const res = await fetch("/ask", { method: "POST", body, headers });\nconst reader = res.body!\n  .pipeThrough(new TextDecoderStream()).getReader();\nlet buffer = "";\nwhile (true) {\n  const { value, done } = await reader.read();\n  if (done) break;\n  buffer += value;\n  const events = buffer.split("\\n\\n");\n  buffer = events.pop()!;   // not complete yet\n  events.forEach(show);\n}', 'The browser also has a ready-made `EventSource`, but it can only send GET requests. Chat apps mostly send POST.'],
    )),
    block('SSE, WebSocket or asking again?', 'There are three usual ways to bring news to a page.', h('div', { class: 'sh-three' }, [['Server-sent events', 'One direction, from the server to the page. Normal HTTP, easy to build. Right for answers of a model.'], ['WebSocket', 'Both directions, all the time. Right for games, or for several people in one document. More work: you look after the connection yourself.'], ['Polling', 'The page asks again every few seconds: “Is it ready?” Simple, and right for jobs that take minutes. Too slow for text that’s being written.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('Now for real, on your own computer', 'Go on with your project from the last level.', h('ol', { class: 'sh-steps' },
      [['Change your endpoint as above. With the real library, the loop looks like this.', 'stream = await client.chat.completions.create(\n    model="qwen2.5:1.5b", messages=messages, stream=True)\nasync for chunk in stream:\n    if chunk.choices and chunk.choices[0].delta.content:\n        yield {"text": chunk.choices[0].delta.content}'], ['Try it in a second terminal. `-N` tells curl not to collect the output first.', 'curl -N -X POST http://127.0.0.1:8000/ask \\\n  -H "Content-Type: application/json" \\\n  -d \'{"text": "How long do I boil spaghetti?"}\'']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c)))),
      T('If it works on your computer but arrives in one piece later on, something in between is collecting it: often a proxy in front of your app. FastAPI sends the header `X-Accel-Buffering: no`, and Nginx understands it. For others, look for “buffering” in the settings.')),
    block('Three quick questions', null, questions('livestream', [
      { q: 'With streaming, what gets faster?', a: 1, pic: pic('Two bars of the same length. In the second one, the first word comes early', label(20, 62, 'All at once', 15, '#fbf0dc', 'start') + '<rect x="20" y="72" width="250" height="18" fill="#6d5334"/><rect x="262" y="72" width="8" height="18" fill="#e9b567"/>' + label(20, 122, 'Stream', 15, '#fbf0dc', 'start') + '<rect x="20" y="132" width="60" height="18" fill="#6d5334"/><rect x="80" y="132" width="190" height="18" fill="#e9b567"/>'), o: ['The model', 'The time until the first word', 'The whole answer'], why: 'The model works just as long. But people begin to read much earlier, and that’s what they notice.' },
      { q: 'The provider breaks down in the middle of your stream. Can you still send status 503?', a: 0, pic: pic('A response with status 200 and three events. Then it breaks', plate(24, 24, 272, ['200 OK', 'data: {"text": "Boil"}', 'data: {"text": " sp"}', '???'], { size: 14 })), o: ['No, the 200 has already been sent', 'Yes, the last status counts', 'Yes, but only with POST'], why: 'The status is the first thing in a response. So the bad news has to come as an event of its own, such as `event: error`.' },
      { q: 'This chunk arrives. What does the page do with it?', a: 2, pic: pic('A chunk of text that ends in the middle of an event', plate(18, 56, 284, ['data: {"text": "Hi"}⏎⏎data: {"te'], { size: 13 })), o: ['Throw it away', 'Read all of it as JSON', 'Show “Hi”, and keep the rest in the buffer'], why: 'The first event ends with an empty line, so it’s complete. The rest waits until the next chunk brings its end.' },
    ])), real('The stream is real: FastAPI sends each event as soon as the function yields it. The words come from a recording of the model Qwen 2.5 7B on a laptop, at the speed they were written. There’s no network in between, so chunks never get cut in half here. In the game, we cut them for you.')));
}
