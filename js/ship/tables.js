// Tables of a database, drawn as tables. cols: names, rows: lists of values
import { h } from '../lib/ui.js';
const cell = (v) => (v === null || v === undefined ? h('i', { text: 'NULL' }) : String(v));
// mark(row, i): a class for a row. tap(row, i): rows can be tapped. news: names of columns that are new
export function table(name, cols, rows, { mark = () => '', tap = null, news = [], more = 0 } = {}) {
  const el = h('div', { class: 'sh-table no-voice' }, name && h('p', { text: name }), h('div', { class: 'sh-scroll', tabindex: 0 }, h('table', {}, h('thead', {}, h('tr', {}, cols.map((c) => h('th', { scope: 'col', class: news.includes(c) ? 'new' : '', text: c })))), h('tbody', {}, rows.length ? rows.map((r, i) => h('tr', { class: mark(r, i) }, r.map((v, k) => h('td', { class: news.includes(cols[k]) ? 'new' : typeof v === 'number' ? 'is-num' : '' }, tap && !k ? h('button', { type: 'button', text: String(v), onclick: () => tap(r, i) }) : cell(v))))) : h('tr', {}, h('td', { colspan: cols.length, class: 'none', text: 'no rows' }))))), more > 0 && h('p', { class: 'more', text: `… and ${more} more` }));
  return el;
}
// an answer of the server with { cols, rows }, drawn as a table
export const rowsOf = (list, name = '', o = {}) => (list?.length ? table(name, Object.keys(list[0]), list.map((x) => Object.values(x)), o) : table(name, ['result'], [], o));
