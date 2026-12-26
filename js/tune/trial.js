// The desk at the top of most levels: choose something, train the tiny model for real, and compare. And the same thing in small for the games
import { h, btn } from '../lib/ui.js';
import { play } from '../lib/sound.js';
import { ask, kb, many } from './model.js';
import { T, curve, picks } from './kit.js';

export const LOST = 'The model didn’t load. Please reload the page.';
// a row of answers to the same messages, before and after
export const chat = (list) => { const out = list.map(() => h('p', { class: 'ft-answer' }, '…')); return { el: h('div', { class: 'ft-chat' }, list.map((t, i) => h('div', {}, h('p', { class: 'ft-ask', text: t }), out[i]))), put: (said) => said.forEach((t, i) => { if (out[i] && out[i].textContent !== t) out[i].textContent = t || '(nothing)'; }) }; };
// results with a bar for each: [{ name, n, of, more, ok }]
export const bars = (cls = '') => { const el = h('ol', { class: `ft-tried ${cls}`, 'aria-live': 'polite' }); return { el, put: (rows) => el.replaceChildren(...rows.map((r) => h('li', { class: r.ok === undefined ? '' : r.ok ? 'yes' : 'no' }, h('b', { text: r.name }), h('span', { class: 'ft-meter', 'aria-hidden': 'true' }, h('i', { style: `width:${100 * r.n / (r.of || 100)}%` })), h('span', { text: r.text ?? `${r.n} of ${r.of || 100}` }), h('span', { text: r.more || '' })))) }; };

// says: what the dark field on top says, worked out from { runs, last, now }. ways: [{ name, list: [[label, args], …] }]. base: args for every training.
// show: messages whose answers are on the page. facts: [[name, (r) => [text, share]]]. log: (run) => a row of the list below, so that people can compare
export function trial({ says, ways = [], base = {}, show = [], facts = [], log = null, steps = 100, button = 'Train', first = {}, watch = false, before = null, op = 'train', loss = 'Loss: how wrong it still is' }) {
  const now = ways.map((w) => w.now || 0), runs = [], line = curve({ steps }), talk = show.length ? chat(show) : null, status = h('span', { class: 'ft-status', role: 'status' }, 'Not trained yet'), top = h('div', { class: 'ft-task', 'aria-live': 'polite' }), list = log ? bars() : null; let busy = false, last = null;
  const args = () => Object.assign({ steps, show, watch }, base, ...ways.map((w, i) => w.list[now[i]][1])), name = () => ways.map((w, i) => w.list[now[i]][0]).join(', '), tell = () => { top.replaceChildren(T(says({ runs, last, now, args: args() }))); }, F = facts.map(([t, f]) => { const b = h('b', {}, '–'), bar = h('i', {}); return { f, el: h('div', {}, h('dt', { text: t }), h('dd', {}, b, h('span', { class: 'ft-meter', 'aria-hidden': 'true' }, bar))), put(r) { const [x, p] = r ? f(r, args()) : ['–', 0]; b.textContent = x; bar.style.width = `${100 * p}%`; } }; });
  const reset = async () => { last = null; F.forEach((x) => x.put(first.right === undefined ? null : first)); status.textContent = 'Not trained yet'; tell(); if (!talk) return; try { await ask('reset'); talk.put(await ask('say', { list: show })); } catch { status.textContent = LOST; } };
  const rows = ways.map((w, i) => { const p = picks(w.name, w.list.map((x) => x[0]), (k) => { now[i] = k; w.go?.(k); if (!busy) reset(); }, now[i]); return Object.assign(ways.length > 1 || w.label ? h('div', { class: 'ft-way1' }, h('span', { text: w.label || w.name }), p) : p, { lock: p.lock }); });
  const go = btn(button, async () => {
    if (busy) return; busy = true; play('tap'); go.disabled = true; rows.forEach((r) => r.lock(true)); line.clear(); const mine = args(), called = name(); let r;
    try { r = await ask(op, mine, (x) => { line.add(x.step, x.loss, x.valid); status.textContent = `Step ${x.step} of ${mine.steps}`; if (x.said) talk?.put(x.said); }); } catch { status.textContent = LOST; }
    if (r && !r.stopped) { last = { ...r, args: mine, name: called }; const old = runs.findIndex((x) => x.name === called); if (old >= 0) runs.splice(old, 1); runs.push(last); talk?.put(r.said); F.forEach((x) => x.put(r)); status.textContent = `Trained in ${(r.ms / 1000).toFixed(0)} seconds`; list?.put(runs.map((x) => log(x))); tell(); play('good'); } else if (r) status.textContent = 'Stopped';
    busy = false; go.disabled = false; rows.forEach((x) => x.lock(false));
  }, 'go');
  F.forEach((x) => x.put(first.right === undefined ? null : first)); tell(); if (talk) ask('reset').then(() => ask('say', { list: show })).then((s) => { if (!last && !busy) talk.put(s); }).catch(() => { status.textContent = LOST; });
  return h('div', { class: 'ft-bench no-voice' }, top, before, h('div', { class: `ft-ctl ${rows.length > 1 || ways[0]?.label ? 'tall' : ''}` }, rows, go), talk?.el, h('div', { class: 'ft-run' }, h('div', { class: 'ft-cap' }, h('b', { text: loss }), status), line.el, watch ? h('p', { class: 'ft-key' }, h('i', { class: 'a' }), 'training examples', h('i', { class: 'b' }), 'new examples (validation)') : null), facts.length ? h('dl', { class: 'ft-facts' }, F.map((x) => x.el)) : null, h('div', { class: 'ft-foot' }, list?.el));
}
export const RIGHT = ['New job: tickets', (r) => [`${r.right} of 100 right`, r.right / 100]], OLD = ['Old job: polite answers', (r) => [`${r.old} of 100 right`, r.old / 100]], OTHER = ['Other skill: questions', (r) => [`${r.other} of 100 right`, r.other / 100]], SIZE = ['File you save', (r) => [kb(r.trained), r.trained / r.all]], TRAINED = ['Numbers it trains', (r) => [`${many(r.trained)} of ${many(r.all)}`, r.trained / r.all]];

// a training in a game: await lab.run(args) draws the curve and gives the result, or null if the page has been left
export function lab(f, { steps = 100, top = 12, watch = false } = {}) {
  const line = curve({ steps, top }), status = h('span', { class: 'ft-status', role: 'status' }, 'Not trained yet'), el = h('div', { class: 'ft-lab' }, h('div', { class: 'ft-cap' }, h('b', { text: 'Loss' }), status), line.el, watch ? h('p', { class: 'ft-key' }, h('i', { class: 'a' }), 'training examples', h('i', { class: 'b' }), 'new examples (validation)') : null);
  return { el, line, status, async run(args, live) { line.clear(); status.textContent = 'Training …'; try { const r = await ask('train', { steps, watch, ...args }, (x) => { line.add(x.step, x.loss, x.valid); status.textContent = `Step ${x.step} of ${args.steps || steps}`; live?.(x); }); if (!el.isConnected || r.stopped) return null; status.textContent = `${r.right} of 100 right`; return r; } catch { if (el.isConnected) { status.textContent = ''; f.say(LOST); } return null; } } };
}
// a slider with its name and its value. list: the values it can have
export function slider(name, list, show = String, go = () => {}, at = 0) {
  const out = h('output', {}), input = h('input', { type: 'range', min: 0, max: list.length - 1, step: 1, value: at, 'aria-label': name, oninput: () => { put(); go(list[+input.value]); } }), put = () => { out.textContent = show(list[+input.value]); input.setAttribute('aria-valuetext', show(list[+input.value])); }; put();
  return { el: h('label', { class: 'ft-slide' }, h('span', {}, `${name}: `, out), input), get value() { return list[+input.value]; }, set(i) { input.value = i; put(); }, lock(v) { input.disabled = v; } };
}
// minus and plus for a small number
export function stepper(name, min, max, at, go, show = String) {
  let v = at, off = false; const out = h('output', {}), less = h('button', { type: 'button', 'aria-label': `Less: ${name}`, text: '−', onclick: () => set(v - 1) }), more = h('button', { type: 'button', 'aria-label': `More: ${name}`, text: '+', onclick: () => set(v + 1) }), draw = () => { out.textContent = show(v); less.disabled = off || v <= min; more.disabled = off || v >= max; }, set = (x) => { v = Math.max(min, Math.min(max, x)); play('tap'); draw(); go(v); }; draw();
  return { el: h('div', { class: 'ft-step' }, h('b', { text: name }), less, out, more), get value() { return v; }, lock(x) { off = x; draw(); } };
}
