// The game of level 7: set up a stream, put the chunks of the network together again, and deal with a stream that breaks
import { h, btn, calm } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, editor } from '../kit.js';
import { round, code, slot } from '../rounds.js';

const PASTA = 'How long do I boil spaghetti?', CV = 'Write one sentence for my CV: I taught maths for three years.';
const HEAD = 'from fastapi import FastAPI\nfrom fastapi.sse import EventSourceResponse, ServerSentEvent\nfrom provider import Client, ProviderError\n\napp = FastAPI()\nclient = Client()\n', FAST = { speed: 6 };
const events = (r) => r.body.split('\n\n').filter(Boolean).map((e) => ({ name: e.match(/^event: ?(.*)$/m)?.[1] || 'message', data: e.match(/^data: ?(.*)$/m)?.[1] || '' }));
const text = (r) => events(r).filter((e) => e.name === 'message').map((e) => { try { return JSON.parse(e.data).text ?? ''; } catch { return ''; } }).join('');
const first = (r) => (r.parts[0] ? r.parts[0][0] : 1e9), ask = (q, name, want, ok, mood) => ({ method: 'POST', path: '/ask', body: { text: q }, shown: name, name: `“${name}”`, want, ok, mood });

export function stream() {
  return game({ id: 'livestream-stream', title: 'Not a word gets lost', how: 'Bring the answer to the page: early, complete, and in the right order. The clock runs six times as fast.', start(api) {
    const f = frame(api, 3);

    /* 1: the parts of a stream */
    const one = () => {
      const kind = slot('Kind of response', [['', 'nothing'], [', response_class=EventSourceResponse', 'EventSourceResponse']]), call = slot('How to call the model', [['chat', 'await client.chat'], ['stream', 'async for … client.stream']]), give = slot('What to hand out', [['all', 'yield everything at the end'], ['piece', 'yield each piece']]), end = slot('How it ends', [['', 'just stop'], ['done', 'send the event done']]);
      const set = (t, s) => h('div', { class: 'sh-set' }, h('span', { text: t }), s);
      const body = () => (call.value === 'chat' ? '    answer = await client.chat(messages)\n    yield {"text": answer.text}\n' : give.value === 'all' ? '    text = ""\n    async for piece in client.stream(messages):\n        text += piece\n    yield {"text": text}\n' : '    async for piece in client.stream(messages):\n        yield {"text": piece}\n') + (end.value ? '    yield ServerSentEvent(event="done", data={})\n' : '');
      round(f, 1, { say: 'Four switches lead from the model to the page. If one of them is wrong, the user waits for the last word.', body: h('div', { class: 'sh-lines no-voice' }, h('div', { class: 'sh-fnbox' }, set('Response', kind), set('Call to the model', call), set('What you hand out', give), set('At the end', end))), more: FAST,
        text: () => `${HEAD}\n@app.post("/ask"${kind.value})\nasync def ask(question: dict):\n    messages = [{"role": "user", "content": question["text"]}]\n${body()}`,
        list: [ask(CV, 'How does the response arrive?', 'as `text/event-stream`, so the browser keeps listening', (r) => (r.head['content-type'] || '').startsWith('text/event-stream') && r.status === 200), ask(PASTA, 'When does the first word come?', 'long before the last one', (r) => first(r) < r.ms * 0.6), ask(PASTA, 'Is the text complete?', 'every word, in the right order', (r) => text(r).startsWith('Boil spaghetti') && text(r).trim().endsWith('.')), ask(CV, 'Does the page know that it’s finished?', 'an event of its own says so', (r) => events(r).at(-1)?.name === 'done')].map((q) => ({ ...q, want: q.want.replaceAll('`', '') })),
        hints: ({ q, a }) => (/arrive/.test(q.shown) ? 'Without `EventSourceResponse`, FastAPI sends JSON.' : /first word/.test(q.shown) ? `The first text came after ${(first(a) / 1000).toFixed(1)} seconds, and that was the end already. Somewhere, the pieces are being collected.` : /finished/.test(q.shown) ? 'When a stream just stops, the page can’t tell whether it’s finished or broken.' : ''), model: () => { kind.selectedIndex = call.selectedIndex = give.selectedIndex = end.selectedIndex = 1; },
        good: 'All four have to pass the pieces on. A stream is only as fast as the place that collects the most.', next: two });
    };

    /* 2: the buffer of the page. Chunks arrive, cut anywhere. Take out what's complete */
    const two = () => {
      const CHUNKS = ['data: {"text": "Boil"}⏎⏎', 'data: {"text": " the"}⏎⏎data: {"te', 'xt": " water"}⏎⏎', 'data: {"text": " for ei', 'ght"}⏎', '⏎data: {"text": " minutes"}⏎⏎data: {"text": "."}⏎⏎eve', 'nt: done⏎data: {}⏎⏎'];
      f.part(2, 'Now you’re the page. Chunks of text arrive, and the network has cut them anywhere. An event is complete when an empty line follows, shown as ⏎⏎. Tap the **last letter** of the first complete event. If there’s none yet, take the next chunk.');
      let buffer = '', n = 0, shown = ''; const box = h('div', { class: 'sh-buffer no-voice', role: 'group', 'aria-label': 'The buffer' }), page = h('p', { class: 'sh-chat', 'aria-live': 'polite' }), left = h('p', { class: 'sh-left' }), more = btn('Next chunk', () => take(), 'go');
      // the buffer as pieces to tap: every piece ends where somebody could cut
      const draw = () => { const cuts = buffer.split(/(?<=⏎)|(?<=[}:,"] )|(?<=\})/); let at = 0; box.replaceChildren(...(buffer ? cuts.map((c) => { at += c.length; const to = at; return h('button', { type: 'button', text: c, onclick: () => cut(to) }); }) : [h('span', { class: 'soft', text: 'The buffer is empty.' })])); left.textContent = n < CHUNKS.length ? `${CHUNKS.length - n} chunks are still on their way.` : 'All chunks are here.'; more.disabled = n >= CHUNKS.length; };
      const take = () => { if (buffer.includes('⏎⏎')) { f.lose('There’s a complete event in the buffer already. Show it first: people are waiting for it.'); return; } play('tap'); f.say(''); buffer += CHUNKS[n++]; draw(); };
      const cut = (to) => {
        const e = buffer.slice(0, to), first = buffer.indexOf('⏎⏎');
        if (first < 0) return f.lose('Nothing is complete yet. There’s no empty line, so the rest is still on its way. Take the next chunk.');
        if (to < first + 2) return f.lose(`You’d read \`${e.replaceAll('⏎', '')}\`. The event goes on after that, up to the empty line.`);
        if (to > first + 2) return f.lose('That’s more than one event. Take only the first one, up to its empty line.');
        buffer = buffer.slice(to); play('good'); f.say(''); if (/^event: done/.test(e)) { draw(); page.textContent = shown; f.win('The page has shown every word, and it knows that the answer is finished. In the code, this is only a few lines: add the chunk to the buffer, split at the empty lines, and keep the last piece for later.'); more.disabled = true; return f.next('Next part', three); }
        shown += JSON.parse(e.slice(6).replaceAll('⏎', '')).text; page.replaceChildren(shown, calm() ? '' : h('i', { class: 'sh-caret' })); draw();
      };
      f.show(h('div', { class: 'sh-two' }, h('div', {}, h('p', { class: 'sh-cap', text: 'The buffer' }), box, h('div', { class: 'row' }, more), left), h('div', {}, h('p', { class: 'sh-cap', text: 'What the user sees' }), page))); draw(); page.textContent = ' ';
    };

    /* 3: the stream breaks in the middle */
    const three = () => {
      const FROM = `${HEAD}\n@app.post("/ask", response_class=EventSourceResponse)\nasync def ask(question: dict):\n    messages = [{"role": "user", "content": question["text"]}]\n    async for piece in client.stream(messages):\n        yield {"text": piece}\n    yield ServerSentEvent(event="done", data={})`;
      const DONE = FROM.replace('    async for piece in client.stream(messages):\n        yield {"text": piece}\n    yield ServerSentEvent(event="done", data={})', '    try:\n        async for piece in client.stream(messages):\n            yield {"text": piece}\n        yield ServerSentEvent(event="done", data={})\n    except ProviderError:\n        yield ServerSentEvent(event="error", data={"say": "Please try again."})');
      const ed = editor({ code: FROM, label: 'The endpoint that streams', keep: 18, signs: '@"()/{}:=[]_,' }), last = (r) => events(r).at(-1)?.name;
      round(f, 3, { say: 'Sometimes, the provider breaks down in the middle of a sentence. The status 200 is gone already, so the bad news has to come as an event. Catch the `ProviderError`, and `yield` a `ServerSentEvent` with the name `error`.', body: h('div', { class: 'sh-write' }, ed.el, ed.keys), text: () => ed.code, change: (line) => (line ? ed.oops(line) : ed.clean()), model: () => { ed.code = DONE; }, more: FAST,
        list: [ask(CV, 'A normal day', 'the whole text, then the event done', (r) => text(r).includes('mathematics') && last(r) === 'done', ['ok']), ask(PASTA, 'It breaks after six pieces', 'the six pieces, then the event error', (r) => text(r).length > 5 && last(r) === 'error', ['breaks']), ask(PASTA, 'It’s overloaded from the start', 'the event error, and never done', (r) => last(r) === 'error' && !events(r).some((e) => e.name === 'done'), [503])],
        hints: ({ q, a }) => (q.mood[0] === 'ok' ? 'On a normal day, everything has to stay as it was.' : a.error ? 'The error went through your whole function, and the stream simply stopped. The page doesn’t know why. Put the loop into `try`.' : last(a) === 'done' ? '`done` comes after an error. Then the page believes that half a sentence is the whole answer.' : 'The name has to be exactly `event="error"`.'),
        good: 'The user keeps the half answer, and reads an honest message below it. The page can offer a button “Try again”.', last: true, next: () => f.end('Early, complete and honest', 'With server-sent events, each piece goes out as soon as it’s there. The page collects the chunks in a buffer, and cuts at the empty lines. The end and an error need events of their own, because the status has already been sent.') });
    };
    one();
  } });
}
