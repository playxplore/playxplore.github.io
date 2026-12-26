// One part of a game in which requests are sent to a program: the visitor changes the program, sends everything, and real FastAPI answers
import { h, btn } from '../lib/ui.js';
import { play } from '../lib/sound.js';
import { traffic, start, trouble, colours, REASON } from './kit.js';

export const code = (t) => h('span', {}, colours(t));
export const data = (r) => { try { return JSON.parse(r.body); } catch { return null; } };
export const slot = (what, list, value) => { const s = h('select', { class: 'sh-slot', 'aria-label': what }, list.map((x) => { const [v, t] = Array.isArray(x) ? x : [x, x]; return h('option', { value: v, text: t }); })); if (value !== undefined) s.value = value; return s; };
// why a request didn't get what it should
export const miss = ({ q, a }) => { const one = q.name || `\`${q.method} ${q.path}\``; return a.halt ? trouble(a).join(' ') : a.status === 500 ? `${one} got 500: your function stopped with an error. ${a.error ? `Python says: \`${a.error.says}\`.` : ''}` : a.status === 404 && !a.fn ? `${one} got 404: no endpoint has this path.` : a.status === 405 ? `${one} got 405: the path is there, but not for ${q.method}.` : a.status === 422 ? `${one} got 422: ${data(a)?.detail?.[0]?.msg || 'the input didn’t fit'}. No function ran.` : `${one} was answered by \`${a.fn}()\` with ${a.status} ${REASON[a.status] || ''}. It should be: ${q.want}.`; };

// f: the frame of the game. body: what the visitor changes. text(): the program. list: the requests. good: what to say when all are right. model(): fills in one good way. hints(bad, src): one more sentence
export function round(f, n, { say, body, text, list, good, next, last, hints = () => '', change, model, more = {}, key = 'game', send: name }) {
  f.part(n, say); const t = traffic(list), send = btn(name || `Send all ${list.length}`, () => go(), 'go'), id = `${key}${n}`;
  const go = async () => {
    send.disabled = true; f.say(''); await f.wake(); change?.(false); const src = text(), app = await start(id, src, typeof more === 'function' ? more() : more), bad = trouble(app); if (!t.el.isConnected) return;
    if (bad) { t.clear(); send.disabled = false; f.lose(`The server doesn’t start. ${app.error ? `\`${bad[0]}\`.` : bad[0]} ${bad[1] || ''}`); return app.error?.line && change?.(app.error.line); }
    const r = await t.run(id); if (!r) return; if (!r.bad) { f.win(good); return f.next(last ? 'Finish' : 'Next part', next); } send.disabled = false; f.lose(`${r.right} of ${r.all} are right. ${miss(r.bad)} ${hints(r.bad, src)}`);
  };
  f.show(h('div', { class: 'sh-round' }, h('div', { class: 'sh-prog' }, body, h('div', { class: 'row' }, send)), t.el)); if (model) f.help(model);
}

// Sort cards into places, one after the other. cards: [{ text, to, why: { place: what goes wrong there } }], places: [[id, name], …]. f: the frame of the game
export function sorting(f, { cards, places, done }) {
  let n = 0; const what = h('p', { class: 'sh-event', 'aria-live': 'polite' }), count = h('p', { class: 'sh-left' }), bins = places.map(([id, name]) => { const list = h('ul', {}), b = h('button', { type: 'button', class: 'sh-bin', onclick: () => put(id) }, h('b', { text: name }), list); return { id, name, list, b }; });
  const draw = () => { const c = cards[n]; count.textContent = c ? `${n + 1} of ${cards.length}` : 'All sorted'; what.textContent = c ? c.text : ''; if (!c) bins.forEach((x) => { x.b.disabled = true; }); };
  const put = (id) => { const c = cards[n]; if (!c) return; const bin = bins.find((x) => x.id === id); if (!(Array.isArray(c.to) ? c.to : [c.to]).includes(id)) { f.lose(c.why[id] || c.why.all); return; } play('good'); f.say(''); bin.list.append(h('li', { text: c.short || c.text })); n++; draw(); if (n === cards.length) done(); };
  draw(); f.show(h('div', { class: 'sh-sort' }, h('div', { class: 'sh-eventbox' }, count, what), h('div', { class: 'sh-bins', role: 'group', 'aria-label': 'Where does it belong?' }, bins.map((x) => x.b))));
}
