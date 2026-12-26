// Two parts that most levels use. journey(): choose a request, and see what's sent, which lines run, and what comes back. variants(): the same thing written in several ways, and what each of them leads to
import { h, calm } from '../lib/ui.js';
import { play } from '../lib/sound.js';
import { listing, T, start, ask, look, wake, json, verb, badge, trouble } from './kit.js';

let count = 0;
const when = (el, fn) => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: '300px' }).observe(el);

// ways: [{ name, method, path, body, as, headers, text, lit: [from, to] }]. lit: which lines to mark, when it isn't the function that has answered. more: what start() needs. fresh: begin again before every request
export function journey({ code: src, ways, more = {}, fresh = false, file = 'main.py' }) {
  const key = `way${++count}`, code = listing(src, { label: file }), rows = [...code.querySelectorAll('.py-l')], sent = h('pre', { class: 'sh-raw', tabindex: 0 }), back = h('pre', { class: 'sh-raw', 'aria-live': 'polite', tabindex: 0 }), says = h('div', { class: 'sh-says', 'aria-live': 'polite' }); let up = null, turn = 0;
  const picks = ways.map((w, i) => h('button', { type: 'button', class: 'sh-pick', 'aria-pressed': 'false', onclick: () => { play('tap'); go(i); } }, w.name ? w.name : [verb(w.method), h('code', { text: w.path })]));
  async function go(i) {
    const mine = ++turn, w = ways[i], body = w.body === undefined ? null : typeof w.body === 'string' ? w.body : JSON.stringify(w.body); picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); rows.forEach((r) => r.classList.remove('lit')); el.classList.remove('there');
    sent.replaceChildren(h('b', { text: `${w.method} ${w.path}` }), ` HTTP/1.1\nhost: 127.0.0.1:8000\n${Object.entries(w.headers || {}).map(([k, v]) => `${k}: ${v}\n`).join('')}${body === null ? 'accept: */*' : 'content-type: application/json\n\n'}`, ...(body === null ? [] : json(body))); back.replaceChildren(h('span', { class: 'soft', text: 'The server is working …' })); says.replaceChildren();
    if (fresh) up = null; up ||= start(key, src, more); const app = await up; if (app.halt || app.error) { up = null; back.replaceChildren(trouble(app).join(' ')); return; }
    const [r] = await Promise.all([ask(key, w.method, w.path, body, { headers: w.headers || {} }), new Promise((ok) => setTimeout(ok, calm() ? 0 : 450))]); if (mine !== turn) return; if (r.halt) { up = null; back.replaceChildren(trouble(r).join(' ')); return; }
    const route = app.routes.find((x) => x.name === r.fn), [a, b] = w.lit || (route ? [route.line, route.end] : [0, -1]); rows.forEach((x, k) => x.classList.toggle('lit', k + 1 >= a && k + 1 <= b)); el.classList.add('there');
    back.replaceChildren('HTTP/1.1 ', badge(r.status), '\n', ...Object.entries(r.head).map(([k, v]) => `${k}: ${v}\n`), '\n', ...json(r.body)); says.replaceChildren(T(w.text));
  }
  const el = h('div', { class: 'sh-journey' }, h('div', { class: 'sh-picks', role: 'group', 'aria-label': 'Choose a request' }, picks), h('div', { class: 'sh-way' }, h('div', {}, h('b', { text: 'The request' }), sent), h('div', { class: 'sh-mid' }, h('b', { text: file }), code), h('div', {}, h('b', { text: 'The response' }), back)), says);
  when(el, () => wake().then(() => { if (!turn) go(0); })); sent.textContent = 'Choose a request above.'; return el;
}

// list: [{ name, code, show(place), text }]. show fills the place on the right, and may be async. It gets { run, go }: run(method, path, body, more) asks the program on the left
export function variants(list, { label = 'Ways to write it', more = {}, wide = false } = {}) {
  const key = `var${++count}`, left = h('div', {}), place = h('div', { class: 'sh-place', 'aria-live': 'polite' }), says = h('div', { 'aria-live': 'polite', class: 'sh-says' }); let turn = 0;
  async function go(i) {
    const mine = ++turn, v = list[i]; picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); left.replaceChildren(listing(v.code, { label: v.name, mark: v.mark || [] })); says.replaceChildren(T(v.text));
    let up = null; const run = async (method, path, body = null, extra = {}, tell = null) => { up ||= start(key, v.run || v.code, { ...more, ...v.more }); const app = await up; if (app.error || app.halt) return { status: 0, body: trouble(app).join(' ') }; return ask(key, method, path, body, extra, tell); };
    const box = h('div', {}); place.replaceChildren(box); await v.show(box, { run, look: (x) => look(key, x), still: () => mine === turn && place.isConnected });
  }
  const picks = list.map((v, i) => h('button', { type: 'button', class: 'sh-pick', 'aria-pressed': 'false', text: v.name, onclick: () => { play('tap'); go(i); } }));
  const el = h('div', { class: 'sh-async' }, h('div', { class: 'sh-picks', role: 'group', 'aria-label': label }, picks), h('div', { class: `sh-two ${wide ? 'wide' : ''}` }, left, place), says); when(el, () => { if (!turn) go(0); }); picks[0].setAttribute('aria-pressed', 'true'); left.append(listing(list[0].code, { label: list[0].name, mark: list[0].mark || [] })); says.append(T(list[0].text)); return el;
}
// a response as a sheet of paper, for show()
export const answer = (r, title) => h('div', {}, title && h('p', { class: 'sh-cap', text: title }), h('pre', { class: 'sh-raw', tabindex: 0 }, 'HTTP/1.1 ', r.status ? badge(r.status) : '', '\n\n', ...json(r.body)));
