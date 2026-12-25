// The front desk: showing answers as tables, putting questions together out of tiles, and a place to type your own SQL.
import { h, P, btn, calm, shuffle } from '../lib/ui.js';
import { play } from '../lib/sound.js';
import { ask, same, putBack, BOOKS } from './db.js';

/* ---------- SQL with colours ---------- */
const WORDS = /('(?:[^']|'')*')|(--[^\n]*)|\b(SELECT|DISTINCT|FROM|WHERE|AND|OR|NOT|IN|LIKE|BETWEEN|IS|NULL|ORDER BY|GROUP BY|PARTITION BY|HAVING|LIMIT|ASC|DESC|AS|LEFT JOIN|INNER JOIN|JOIN|ON|USING|WITH|OVER|CASE|WHEN|THEN|ELSE|END|INSERT INTO|VALUES|UPDATE|SET|DELETE|BEGIN|COMMIT|ROLLBACK|CREATE INDEX|CREATE TABLE|EXPLAIN QUERY PLAN|EXISTS|UNION|ROWS|PRECEDING|CURRENT ROW|UNBOUNDED|AND)\b|\b(COUNT|SUM|AVG|MIN|MAX|ROUND|COALESCE|RANK|ROW_NUMBER|DENSE_RANK|LAG|SUBSTR|LENGTH)\b(?=\s*\()|(\b\d+(?:\.\d+)?\b)/gi;
export function sql(text, cls = '') { const el = h('code', { class: `hh-sql ${cls}` }); let at = 0; for (const m of text.matchAll(WORDS)) { if (m.index > at) el.append(text.slice(at, m.index)); el.append(h('span', { class: m[1] ? 'q-text' : m[2] ? 'q-note' : m[3] ? 'q-word' : m[4] ? 'q-fn' : 'q-num', text: m[0] })); at = m.index + m[0].length; } el.append(text.slice(at)); return el; }
export const code = (text) => h('pre', { class: 'hh-code no-voice' }, sql(text));
// a paragraph in which `this` is SQL
export const T = (text, cls) => { const p = P(text.replace(/`[^`]+`/g, (m) => `\u0002${m.slice(1, -1)}\u0003`), cls), walk = (n) => { for (const c of [...n.childNodes]) { if (c.nodeType !== 3) { walk(c); continue; } if (!c.data.includes('\u0002')) continue; const f = document.createDocumentFragment(); c.data.split(/(\u0002[^\u0003]*\u0003)/).forEach((x) => { if (x) f.append(x[0] === '\u0002' ? sql(x.slice(1, -1), 'in') : x); }); c.replaceWith(f); } }; walk(p); return p; };

/* ---------- an answer as a table ---------- */
// most: how many rows are shown. mark(row, i): lights a row up. pick(row, i): makes rows buttons
export function grid(r, { most = 8, mark = null, name = '', small = false, empty = 'No rows. The answer is empty.' } = {}) {
  if (r.error) return h('div', { class: 'hh-oops', role: 'status' }, h('p', { text: r.says }));
  if (!r.columns.length) return h('p', { class: 'hh-done', text: r.changed ? `Done. ${r.changed} ${r.changed === 1 ? 'row' : 'rows'} changed.` : 'Done.' });
  const cells = (v) => h('td', { class: v === null ? 'nul' : typeof v === 'number' ? 'nr' : null }, v === null ? h('i', { text: 'NULL' }) : String(v)), left = r.rows.length - most;
  return h('figure', { class: `hh-table no-voice ${small ? 'small' : ''}` }, name && h('figcaption', { text: name }), h('div', { class: 'hh-scroll', tabindex: r.columns.length > 4 ? 0 : null }, h('table', {}, h('thead', {}, h('tr', {}, r.columns.map((c, i) => h('th', { scope: 'col', class: typeof r.rows.find((x) => x[i] !== null)?.[i] === 'number' ? 'nr' : null, text: c })))), h('tbody', {}, r.rows.slice(0, most).map((row, i) => h('tr', { class: mark?.(row, i) ? 'lit' : null, style: `--i:${i}` }, row.map(cells)))))),
    h('p', { class: 'hh-count', text: !r.rows.length ? empty : left > 0 ? `${r.more ? 'More than ' : ''}${r.rows.length.toLocaleString('en')} rows. These are the first ${most}.` : `${r.rows.length} ${r.rows.length === 1 ? 'row' : 'rows'}` }));
}
const kind = (t) => (/^'|^\d/.test(t) ? 'val' : /^(COUNT|SUM|AVG|MIN|MAX|ROUND|COALESCE|RANK|ROW_NUMBER)/.test(t) ? 'fn' : /^[A-Z][A-Z ]+$/.test(t) ? 'kw' : /^[^\w']+$/.test(t) ? 'op' : 'col');
const BREAK = /^(FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|JOIN|LEFT JOIN|UNION|SET|VALUES|AND|OR)$/, tight = (a, b) => !a || a === '(' || /^[,).]/.test(b) || (b === '(' && /^[A-Z]+$/.test(a) && !/^(IN|AND|OR|AS|FROM|WHERE|VALUES|OVER|EXISTS|NOT)$/.test(a));
export const write = (list) => list.reduce((s, t, i) => s + (i === 0 ? '' : BREAK.test(t) && !(t === 'AND' && list.slice(0, i).lastIndexOf('BETWEEN') > list.slice(0, i).findLastIndex((x) => BREAK.test(x))) ? '\n' : tight(list[i - 1], t) ? '' : ' ') + t, '');

/* ---------- a question made of tiles ---------- */
// task: { goal, sql: 'SELECT ¦room ¦FROM ¦keylog', extra: [tiles that aren't needed], ordered, hint, why, most }. done(points, 0 to 2)
// task.accept(r): for free questions. Any answer in which the fact can be seen is right; task.needs says what is looked for
// task.check: for changes. A question that shows if the change was right. Both are tried on a fresh copy of the books
export function compose(task, { right, wrong, say, done, book = 'main' }) {
  const put = async (text) => { if (!task.check) return ask(text, { book }); await putBack('sand'); const r = await ask(text, { book: 'sand' }); return r.error ? r : ask(task.check, { book: 'sand' }); };
  const need = task.sql.split('¦').map((x) => x.trim()).filter(Boolean), goalSql = write(need), all = shuffle([...new Set([...need, ...(task.extra || [])])]), order = { kw: 0, fn: 1, col: 2, op: 3, val: 4 }; all.sort((a, b) => order[kind(a)] - order[kind(b)]);
  let list = [], at = 0, miss = 0, shown = false, over = false, typing = false, wanted = null;
  const line = h('div', { class: 'hh-line', role: 'group', tabindex: 0, 'aria-label': 'Your question. Arrow keys move, Backspace deletes, Enter asks.' }), box = h('textarea', { class: 'hh-type', rows: 4, spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'Your question in SQL', hidden: true }), yours = h('div', { class: 'hh-yours' }), want = h('div', { class: 'hh-want' }, h('p', { class: 'hh-wait', text: 'The porter is thinking …' }));
  const draw = (fresh = -1) => { const kids = []; list.forEach((t, i) => { if (i === at) kids.push(h('i', { class: 'caret' })); if (i && BREAK.test(t) && write(list.slice(0, i + 1)).slice(0, -t.length).endsWith('\n')) kids.push(h('span', { class: 'br' })); kids.push(h('button', { type: 'button', class: `hh-t ${kind(t)} ${i === fresh ? 'new' : ''}`, tabindex: -1, 'aria-label': `Take ${t} out`, text: t, onclick: () => { list.splice(i, 1); at = i; play('tap'); draw(); } })); }); if (at === list.length) kids.push(h('i', { class: 'caret' })); if (!list.length) kids.push(h('span', { class: 'ghost', text: 'Tap the tiles below' })); line.replaceChildren(...kids); };
  const add = (t) => { if (over) return; if (typing) { const p = box.selectionStart ?? box.value.length, before = box.value.slice(0, p), after = box.value.slice(box.selectionEnd ?? p); box.value = `${before}${before && !/[\s(]$/.test(before) && !/^[,).]/.test(t) ? ' ' : ''}${t}${after}`; box.focus(); return; } list.splice(at, 0, t); at++; play('tap'); draw(at - 1); };
  line.addEventListener('keydown', (e) => { if (over) return; const k = e.key; if (k === 'Backspace' && at) { list.splice(--at, 1); draw(); } else if (k === 'Delete' && at < list.length) { list.splice(at, 1); draw(); } else if (k === 'ArrowLeft') { at = Math.max(0, at - 1); draw(); } else if (k === 'ArrowRight') { at = Math.min(list.length, at + 1); draw(); } else if (k === 'Enter' && e.target === line) run(); else return; e.preventDefault(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
  const run = async () => {
    const text = typing ? box.value.trim() : write(list); if (!text || over || go.disabled) return; go.disabled = true; const r = await put(text), w = wanted || (wanted = await put(goalSql)); go.disabled = false; if (!root.isConnected || over) return;
    const ok = task.accept ? !r.error && r.columns.length > 0 && task.accept(r) : same(r, w, task.ordered); yours.replaceChildren(h('h4', { text: task.check ? 'The table after your change' : task.accept ? 'The answer of the database' : 'Your answer' }), grid(r, { most: task.most || 5 })); yours.classList.remove('flash'); void yours.offsetWidth; yours.classList.add('flash'); yours.dataset.ok = ok ? 1 : 0;
    if (ok) { over = true; root.classList.add('solved'); right(); say(`${shown ? 'That’s it.' : miss ? 'Yes, that’s it now!' : task.accept ? 'There it is!' : 'Exactly right, at the first try!'} ${task.why}`); done(shown ? 0 : miss ? 1 : 2); return; }
    miss++; wrong(); const n = w.rows.length, m = r.rows?.length; let what = r.error ? r.says : task.accept ? (!r.columns.length ? 'That was no question, but a change. Ask with SELECT.' : m === 0 ? 'No rows at all. Something in your condition is too strict.' : m > 12 ? `${m} rows. That’s too many to be a clue. Narrow it down.` : 'It isn’t in there yet, or there’s too much around it.') : r.columns.length !== w.columns.length ? `You show ${r.columns.length} ${r.columns.length === 1 ? 'column' : 'columns'}. The porter wants ${w.columns.length}: ${w.columns.join(', ')}.` : m !== n ? `You get ${m} ${m === 1 ? 'row' : 'rows'}. The porter wants ${n}.` : same(r, w) ? 'These are the right rows, but in the wrong order.' : 'The number of rows is right, but what’s in them isn’t. Compare the two tables.';
    if (miss >= 2 && task.hint) what += ` A hint: ${task.hint}`; say(what); if (miss >= 3) help.hidden = false;
  };
  const go = btn('Run the query', run, 'go'), help = btn('Show me', () => { shown = true; list = [...need]; at = list.length; box.value = goalSql; draw(); say('This is one way to ask it. Read it once, then press “Run the query”.'); }, 'quiet'); help.hidden = true;
  const clear = btn('Clear', () => { list = []; at = 0; box.value = ''; draw(); }, 'quiet'), flip = btn('Type it instead', () => { typing = !typing; if (typing) box.value = write(list); box.hidden = !typing; line.hidden = typing; flip.textContent = typing ? 'Use the tiles' : 'Type it instead'; if (typing) box.focus(); }, 'quiet');
  const tray = h('div', { class: 'hh-tray', role: 'group', 'aria-label': 'Tiles' }, all.map((t) => h('button', { type: 'button', class: `hh-t ${kind(t)}`, text: t, onclick: () => add(t) })));
  const root = h('div', { class: 'hh-compose' }, h('div', { class: 'hh-ask no-voice' }, line, box, tray, h('div', { class: 'row' }, go, clear, flip, help)), h('div', { class: 'hh-both no-voice' }, want, yours)); draw();
  put(goalSql).then((w) => { if (w.error) console.error('task', goalSql, w.error); wanted = w; if (task.needs) return want.replaceChildren(h('h4', { text: 'What the case needs' }), h('p', { class: 'hh-needs', text: task.needs })); want.replaceChildren(h('h4', { text: task.check ? 'How the table should look' : 'What the porter wants' }), grid(w, { most: Math.min(4, task.most || 4) })); });
  root.solve = () => { list = [...need]; at = list.length; typing = false; draw(); return run(); }; return root;      // for tests
}

/* ---------- a desk for your own questions ---------- */
export function bench({ title = 'Now ask the hotel yourself', lead = 'Everything you type goes to a real database on this page. You can’t break anything.', tries, book = 'main', tables = Object.keys(BOOKS) }) {
  const box = h('textarea', { class: 'hh-type', rows: 5, spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'Your question in SQL' }), out = h('div', { class: 'hh-out', 'aria-live': 'polite' }), note = h('p', { class: 'hh-ms no-voice' }); box.value = tries[0][1];
  const run = async () => { go.disabled = true; const r = await ask(box.value, { book }); go.disabled = false; out.replaceChildren(grid(r, { most: 10 })); out.classList.remove('flash'); void out.offsetWidth; out.classList.add('flash'); note.textContent = r.error ? '' : `The database needed ${r.ms < 1 ? 'less than one millisecond' : `${Math.round(r.ms)} ms`}.`; play(r.error ? 'bad' : 'tap'); }, go = btn('Run the query', run, 'go');
  box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
  const put = (t) => { const p = box.selectionStart, b = box.value.slice(0, p); box.setRangeText(`${b && !/[\s(.]$/.test(b) ? ' ' : ''}${t}`, p, box.selectionEnd, 'end'); box.focus(); };
  return h('section', { class: 'hh-bench' }, h('h2', { text: title }), P(lead), h('div', { class: 'hh-tries' }, tries.map(([t, q]) => h('button', { type: 'button', class: 'hh-try', text: t, onclick: () => { box.value = q; run(); } }))),
    h('div', { class: 'hh-bench-in no-voice' }, h('div', {}, box, h('div', { class: 'row' }, go, note), out), h('div', { class: 'hh-books', 'aria-label': 'The tables' }, tables.map((t) => h('details', { open: tables.length < 3 }, h('summary', { text: t }), h('div', {}, h('button', { type: 'button', text: t, class: 'tab', onclick: () => put(t) }), BOOKS[t].map((c) => h('button', { type: 'button', text: c, onclick: () => put(c) }))))))));
}
export { ask, same, putBack, calm };
