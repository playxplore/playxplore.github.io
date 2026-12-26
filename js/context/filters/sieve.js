// The filters of level 10 as they run in the page. The same rules stand in tools/context_filters.py (passed), where the answers were recorded.
import { h } from '../parts.js';

export const TODAY = '2026-12-26';
export const START = { whose: 'all', dates: 0, staff: 0, most: 24 };
// notes that get through for one guest, best first
export const passed = (d, g, s) => d.guests[g].order.filter((i) => { const [, whose, until, staff] = d.notes[i]; return (s.whose === 'all' || whose === d.guests[g].name || (s.whose === 'own' && !whose)) && (!s.dates || !until || until >= TODAY) && (!s.staff || !staff); }).slice(0, s.most);
export const answer = (d, g, s) => d.a[`${g}|${passed(d, g, s).join('.')}`];
const tag = (t) => (t.includes(':') && t.indexOf(':') < 48 ? t.split(':')[0] : t.length > 34 ? `${t.slice(0, 32)}…` : t);
// all notes as small tags: the ones that get through are lit
export function stream(d) {
  const tags = d.notes.map(([t]) => h('li', { text: tag(t) })), count = h('p', { class: 'ce-room' }), list = h('ul', { class: 'full' }), root = h('div', { class: 'ce-stream no-voice' }, count, h('ul', { class: 'tags' }, tags), h('details', {}, h('summary', { text: 'Read the notes that get through' }), list));
  root.set = (ids) => { tags.forEach((li, i) => li.classList.toggle('in', ids.includes(i))); count.textContent = `${ids.length} of ${d.notes.length} notes get through`; list.replaceChildren(...ids.map((i) => h('li', { text: d.notes[i][0] }))); }; return root;
}
// the controls: four filters, one after the other
export function controls(s, change, only = ['whose', 'dates', 'staff', 'most']) {
  const row = (key, name, opts) => { const bs = opts.map(([v, t]) => h('button', { type: 'button', class: 'ce-way', 'data-k': key, 'data-v': v, 'aria-pressed': String(s[key] === v), text: t, onclick: () => { s[key] = v; bs.forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0] === v))); change(); } })); return h('div', { class: 'ce-ways no-voice' }, h('small', { text: name }), h('div', {}, bs)); };
  const all = { whose: ['1. Whose notes?', [['all', 'Everybody’s'], ['own', 'This guest’s and general ones'], ['only', 'Only this guest’s']]], dates: ['2. Is it still valid?', [[0, 'Don’t check'], [1, 'Only valid ones']]], staff: ['3. May the guest see it?', [[0, 'Don’t check'], [1, 'Nothing for the staff']]], most: ['4. How many of the best?', [[3, '3'], [6, '6'], [12, '12'], [24, 'All']]] };
  return h('div', { class: 'ce-filters' }, only.map((k) => row(k, ...all[k])));
}
