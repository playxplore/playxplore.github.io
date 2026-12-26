// The game of level 4: requests arrive, and every one needs the right endpoint. The visitor builds the routes, puts them in order, and in the end writes the code. Real FastAPI answers
import { h } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, editor } from '../kit.js';
import { round as rounds, code, data } from '../rounds.js';

const HEAD = 'from fastapi import FastAPI\n\napp = FastAPI()\n';
export function requests() {
  return game({ id: 'firstroute-requests', title: 'Requests arrive', how: 'Your server is running, and requests are waiting. Give each of them the right endpoint. When you press the button, they’re all sent to real FastAPI, one after the other.', start(api) {
    const f = frame(api, 3);
    const round = (n, o) => rounds(f, n, o);

    /* 1: choose the method and the path for three functions */
    const one = () => {
      const FN = [['health', '', '{"status": "ok"}'], ['list_chats', '', '["Trip to Kerala", "My CV"]'], ['new_chat', ', status_code=201', '{"id": 3}']], pick = (what, list, name) => h('select', { class: 'sh-slot', 'aria-label': `${what} for ${name}()` }, h('option', { value: '', text: '…' }), list.map((x) => h('option', { value: x, text: x })));
      const rows = FN.map(([name, more, gives]) => ({ name, more, gives, m: pick('Method', ['get', 'post', 'delete'], name), p: pick('Path', ['/health', '/chats', '/new_chat'], name) }));
      const text = () => HEAD + rows.map((r) => `\n@app.${r.m.value || 'get'}("${r.p.value || `/not-chosen-${r.name}`}"${r.more})\ndef ${r.name}():\n    return ${r.gives}\n`).join('');
      round(1, { say: 'Three functions are ready, but nobody can reach them. Choose a method and a path for each. The requests are the only clue.', text, model: () => rows.forEach((r, i) => { r.m.value = ['get', 'get', 'post'][i]; r.p.value = ['/health', '/chats', '/chats'][i]; }),
        body: h('div', { class: 'sh-lines no-voice' }, rows.map((r) => h('div', { class: 'sh-fnbox' }, h('div', {}, code('@app.'), r.m, '(', h('span', { class: 'k-text', text: '"' }), r.p, h('span', { class: 'k-text', text: '"' }), code(`${r.more})`)), h('div', {}, code(`def ${r.name}():`)), h('div', {}, code(`    return ${r.gives}`))))),
        list: [{ method: 'GET', path: '/health', want: 'is the app still running?', ok: (r) => r.status === 200 && r.fn === 'health' }, { method: 'GET', path: '/chats', want: 'the list of chats', ok: (r) => r.status === 200 && r.fn === 'list_chats' }, { method: 'POST', path: '/chats', want: 'a new chat, status 201', ok: (r) => r.status === 201 && r.fn === 'new_chat' }, { method: 'POST', path: '/health', want: 'has to be refused with 405', ok: (r) => r.status === 405 }],
        good: 'Two endpoints share the path `/chats`. That’s normal: the path says **what** it’s about, and the method says what should **happen** with it. And nobody had to write the 405. FastAPI does that itself.', next: two });
    };

    /* 2: the order of the endpoints, and the type of the parameter */
    const two = () => {
      const type = h('select', { class: 'sh-slot', 'aria-label': 'Type of chat_id' }, [['', 'no type'], [': str', ': str'], [': int', ': int'], [': float', ': float']].map(([v, t]) => h('option', { value: v, text: t })));
      const all = [{ id: 'read', top: '@app.get("/chats/{chat_id}")', def: () => `def read_chat(chat_id${type.value}):`, show: () => [code('def read_chat(chat_id'), type, code('):')], gives: '{"id": chat_id}' }, { id: 'newest', top: '@app.get("/chats/newest")', def: () => 'def newest_chat():', gives: '{"id": 12}' }, { id: 'count', top: '@app.get("/chats/count")', def: () => 'def count_chats():', gives: '{"count": 12}' }]; let order = [0, 1, 2]; const body = h('div', { class: 'sh-lines no-voice' });
      const move = (at, by) => { const [x] = order.splice(at, 1); order.splice(at + by, 0, x); draw(); body.querySelectorAll('.sh-fnbox')[at + by].querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); };
      const draw = () => body.replaceChildren(...order.map((i, at) => { const x = all[i], name = x.def().match(/def (\w+)/)[1]; return h('div', { class: 'sh-fnbox moves' }, h('div', {}, code(x.top)), h('div', {}, x.show ? x.show() : code(x.def())), h('div', {}, code(`    return ${x.gives}`)), h('div', { class: 'sh-move' }, h('button', { type: 'button', text: '↑', disabled: at === 0, 'aria-label': `Move ${name} up`, onclick: () => move(at, -1) }), h('button', { type: 'button', text: '↓', disabled: at === 2, 'aria-label': `Move ${name} down`, onclick: () => move(at, 1) }))); })); draw();
      round(2, { say: 'Now one path has a gap: `{chat_id}`. Everything fits into a gap, also words that aren’t meant for it. Move the endpoints, and choose a type for `chat_id`.', body, text: () => HEAD + order.map((i) => `\n${all[i].top}\n${all[i].def()}\n    return ${all[i].gives}\n`).join(''), model: () => { order = [1, 2, 0]; type.value = ': int'; draw(); },
        list: [{ method: 'GET', path: '/chats/7', want: 'chat 7, as a number', ok: (r) => r.fn === 'read_chat' && data(r)?.id === 7 && !r.body.includes('7.0') }, { method: 'GET', path: '/chats/newest', want: 'the newest chat', ok: (r) => r.fn === 'newest_chat' }, { method: 'GET', path: '/chats/count', want: 'how many there are', ok: (r) => r.fn === 'count_chats' }, { method: 'GET', path: '/chats/7.5', want: 'has to be refused with 422', ok: (r) => r.status === 422 }, { method: 'GET', path: '/chats/abc', want: 'has to be refused with 422', ok: (r) => r.status === 422 }],
        hints: ({ q, a }) => (/newest|count/.test(q.path) ? 'FastAPI takes the first endpoint that fits, from top to bottom.' : a.fn === 'read_chat' && q.path === '/chats/7' ? 'Look at the answer: is the 7 a string or a number there?' : a.fn === 'read_chat' ? 'With this type, the value is allowed.' : ''),
        good: 'Fixed paths first, gaps below. And one word, `int`, keeps wrong values out before your function even runs.', next: three });
    };

    /* 3: write it yourself */
    const three = () => {
      const FROM = `${HEAD}messages = {\n    1: ["Hello", "Hi! How can I help?", "Plan a trip"],\n    2: ["Good morning"],\n}\n\n@app.get("/chats/{chat_id}/messages")\ndef read_messages(chat_id: int):\n    return messages[chat_id]`;
      const DONE = FROM.replace('import FastAPI', 'import FastAPI, HTTPException').replace('chat_id: int):', 'chat_id: int, limit: int = 20):\n    if chat_id not in messages:\n        raise HTTPException(status_code=404, detail="Chat not found")').replace('return messages[chat_id]', 'return messages[chat_id][-limit:]');
      const ed = editor({ code: FROM, label: 'The endpoint that returns the messages of a chat', keep: 16, signs: '@"()/{}:=[]_,-' }), same = (r, x) => r.status === 200 && JSON.stringify(data(r)) === JSON.stringify(x);
      round(3, { say: 'Now you write the code. This endpoint has two problems. It can’t limit the number of messages, and it breaks when a chat doesn’t exist. `messages[chat_id][-2:]` gives you the last two.', body: h('div', { class: 'sh-write' }, ed.el, ed.keys), text: () => ed.code, change: (line) => (line ? ed.oops(line) : ed.clean()), model: () => { ed.code = DONE; },
        list: [{ method: 'GET', path: '/chats/1/messages', want: 'all three messages', ok: (r) => same(r, ['Hello', 'Hi! How can I help?', 'Plan a trip']) }, { method: 'GET', path: '/chats/1/messages?limit=1', want: 'only the last message', ok: (r) => same(r, ['Plan a trip']) }, { method: 'GET', path: '/chats/1/messages?limit=two', want: 'has to be refused with 422', ok: (r) => r.status === 422 }, { method: 'GET', path: '/chats/9/messages', want: '404, because there’s no chat 9', ok: (r) => r.status === 404 && !!r.fn }],
        hints: ({ q, a }) => (/limit/.test(q.path) ? 'The function needs a second argument with a default: `limit: int = 20`.' : a.status === 500 ? 'Check first whether the chat exists, and raise an `HTTPException` with status 404 if it doesn’t.' : ''),
        good: 'A clear 404 instead of a crash with 500. For the program that asks, that’s a big difference: with 404, it asked for the wrong thing. With 500, your server is broken.', last: true, next: () => f.end('Every request gets its answer', 'A route is a method and a path, and FastAPI takes the first one that fits. Type hints check the input before your function runs. Whether something exists, only your code can know: then it raises an `HTTPException` with status 404.') });
    };
    one();
  } });
}
