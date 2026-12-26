// The game of level 6: the model's provider is slow, overloaded or gone. The visitor sets the timeout, the retries and a second model, and real FastAPI shows what the users get
import { h } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, editor } from '../kit.js';
import { round, code, data, slot } from '../rounds.js';

const CV = 'Write one sentence for my CV: I taught maths for three years.';
const HEAD = 'import asyncio\nfrom fastapi import FastAPI, HTTPException\nfrom provider import Client, ProviderError\n\napp = FastAPI()\nclient = Client()\n', ROUTE = `\n@app.post("/ask")\nasync def ask(question: dict):\n    return await ask_model([{"role": "user", "content": question["text"]}])\n`;
const ask = (mood, name, want, ok) => ({ method: 'POST', path: '/ask', body: { text: CV }, shown: name, name: `“${name}”`, want, ok, mood });
const secs = (r) => (r.ms / 1000).toFixed(0), good = (r) => r.status === 200, FAST = { speed: 12, longest: 60 };

export function alive() {
  return game({ id: 'askmodel-alive', title: 'Keep the app alive', how: 'The provider is having a terrible day. Set up your app so that users get an answer whenever that’s possible, and an honest message whenever it isn’t. The clock runs twelve times as fast.', start(api) {
    const f = frame(api, 3);

    /* 1: timeout, tries and pauses */
    const one = () => {
      const time = slot('Timeout', [['1', '1 second'], ['10', '10 seconds'], ['60', '60 seconds']], '60'), tries = slot('Number of tries', [['1', '1 try'], ['3', '3 tries'], ['10', '10 tries']], '1'), pause = slot('Pause between the tries', [['0', 'no pause'], ['2 ** n', '1, 2, 4 … seconds']], '0');
      const row = (t, s) => h('div', { class: 'sh-set' }, h('span', { text: t }), s);
      round(f, 1, { say: 'Set up the calls. A normal answer takes about four seconds, and nobody wants to wait longer than 40 seconds for anything.', body: h('div', { class: 'sh-lines no-voice' }, h('div', { class: 'sh-fnbox' }, row('Timeout for each call', time), row('How often to try', tries), row('Pause before the next try', pause))), more: FAST,
        text: () => `${HEAD}\nasync def ask_model(messages):\n    for n in range(${tries.value}):\n        try:\n            async with asyncio.timeout(${time.value}):\n                return {"answer": (await client.chat(messages)).text}\n        except (ProviderError, TimeoutError):\n            if n < ${tries.value} - 1: await asyncio.sleep(${pause.value})\n    raise HTTPException(503, "Please try again later.")\n${ROUTE}`,
        list: [ask(['ok'], 'A normal day', 'an answer', good), ask([503, 'ok'], 'One call fails', 'an answer anyway', good), ask(['slow', 'ok'], 'One call hangs', 'an answer within 40 seconds', (r) => good(r) && r.ms < 40000), ask([429, 429, 'ok'], 'Too many requests, twice', 'an answer, with pauses in between', (r) => good(r) && r.ms > 6000), ask([503], 'Everything is down', 'an honest 503 within 40 seconds', (r) => r.status === 503 && r.ms < 40000)],
        hints: ({ q, a }) => (a.ms > 40000 ? `It took ${secs(a)} seconds.` : /normal/.test(q.shown) ? 'A normal answer needs more time than your timeout allows.' : /twice/.test(q.shown) && good(a) ? 'There was no pause. The provider is overloaded, and you keep pushing.' : a.status === 503 ? `There ${a.calls.length === 1 ? 'was 1 call' : `were ${a.calls.length} calls`}. The next one would have worked.` : ''), model: () => { time.value = '10'; tries.value = '3'; pause.value = '2 ** n'; },
        good: 'A timeout above the normal time, a few tries, and pauses that grow. Ten tries would have kept people waiting for minutes, and in the end they’d still have got nothing.', next: two });
    };

    /* 2: which errors are worth another try? */
    const two = () => {
      const ERR = [[400, 'Bad Request: the request itself is wrong'], [401, 'Unauthorized: the API key isn’t valid'], [429, 'Too Many Requests: slow down'], [500, 'Internal Server Error, on their side'], [503, 'Service Unavailable: overloaded']], on = new Set([400, 401]);
      const boxes = ERR.map(([n, t]) => { const b = h('button', { type: 'button', class: 'sh-switch', 'aria-pressed': String(on.has(n)), onclick: () => { play('tap'); on.has(n) ? on.delete(n) : on.add(n); b.setAttribute('aria-pressed', String(on.has(n))); } }, h('i', { 'aria-hidden': 'true' }), h('code', { text: String(n) }), h('small', { text: t })); return b; }), calls = (n) => (r) => r.calls.length === n;
      round(f, 2, { say: 'Not every error goes away if you wait. Switch on the ones where a second try makes sense.', body: h('div', { class: 'sh-switches no-voice' }, h('p', {}, code('RETRY = {…}')), boxes), more: FAST,
        text: () => `${HEAD}\nRETRY = {${[...on].join(', ') || '0'}}\n\nasync def ask_model(messages):\n    for n in range(3):\n        try:\n            return {"answer": (await client.chat(messages)).text}\n        except ProviderError as e:\n            if e.status not in RETRY or n == 2:\n                raise HTTPException(503 if e.status >= 429 else 500, "Something went wrong. We’re looking into it.")\n            await asyncio.sleep(2 ** n)\n${ROUTE}`,
        list: [ask([429, 'ok'], 'Too many requests, for a moment', 'an answer', good), ask([500, 'ok'], 'A hiccup on their side', 'an answer', good), ask([503, 503, 'ok'], 'Overloaded, twice', 'an answer', good), ask([400], 'The chat is too long for the model', 'only one call: the next one would fail, too', calls(1)), ask([401], 'Somebody replaced the API key', 'only one call, and the team hears about it', calls(1))],
        hints: ({ a }) => (good(a) || a.calls.length > 1 ? `Your app called ${a.calls.length} times, with the same mistake each time.` : 'After one more try, it would have worked.'), model: () => boxes.forEach((b, i) => { if ((ERR[i][0] >= 429) !== on.has(ERR[i][0])) b.click(); }),
        good: '429, 500 and 503 can pass. 400 and 401 can’t: there, something is wrong on **your** side, and only a person can repair it. So don’t try again, but raise an alarm.', next: three });
    };

    /* 3: the fallback, written by hand */
    const three = () => {
      const FROM = `${HEAD}\nasync def ask_model(messages):\n    answer = await client.chat(messages, model="large")\n    return {"answer": answer.text, "model": answer.model}\n${ROUTE}`;
      const DONE = FROM.replace('    answer = await client.chat(messages, model="large")\n    return {"answer": answer.text, "model": answer.model}', '    for model in ("large", "small"):\n        try:\n            answer = await client.chat(messages, model=model)\n            return {"answer": answer.text, "model": answer.model}\n        except (ProviderError, ConnectionError):\n            print(model, "failed")\n    raise HTTPException(503, "Please try again later.")');
      const ed = editor({ code: FROM, label: 'The function that asks the model', keep: 21, signs: '@"()/{}:=[]_,' }), from = (m) => (r) => good(r) && data(r)?.model === m;
      round(f, 3, { say: 'Now you write the code. If `"large"` fails, ask the model `"small"`. If both fail, raise an `HTTPException` with status 503. A provider can fail with a `ProviderError` or a `ConnectionError`.', body: h('div', { class: 'sh-write' }, ed.el, ed.keys), text: () => ed.code, change: (line) => (line ? ed.oops(line) : ed.clean()), model: () => { ed.code = DONE; }, more: FAST,
        list: [ask({ large: ['ok'] }, 'A normal day', 'the large model answers', (r) => from('large')(r) && r.calls.length === 1), ask({ large: [503] }, 'The large model is overloaded', 'the small one answers', from('small')), ask({ large: ['gone'] }, 'The large model can’t be reached', 'the small one answers', from('small')), ask({ large: [503], small: ['gone'] }, 'Both are down', 'an honest 503', (r) => r.status === 503)],
        hints: ({ q, a }) => (/reached/.test(q.shown) && a.status === 500 ? 'This time it’s a `ConnectionError`. You can catch both: `except (ProviderError, ConnectionError):`.' : a.status === 500 ? 'Put the call into `try`, and catch the error with `except`.' : /Both/.test(q.shown) ? 'After the last model, raise `HTTPException(503, …)`.' : ''),
        good: 'The large model was gone, and people still got an answer. The response also says which model it was. Write that into your logs, or nobody will notice that the small one has been answering for weeks.', last: true, next: () => f.end('The app stays alive', 'Every call to a model needs a **timeout**. **Retry** a few times, with growing pauses, but only when the error can pass. Then use a **fallback**: a second model, or an honest message. All of it lives in one function of your own.') });
    };
    one();
  } });
}
