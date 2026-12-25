// Asks the hotel's books (db-worker.js). ask('SELECT …') gives { columns, rows, ms }, or { error, says } with the mistake in plain words.
let w = null, n = 0, waiting = new Map();
const begin = () => { w = new Worker(new URL('./db-worker.js', import.meta.url)); w.onmessage = ({ data }) => { const q = waiting.get(data.id); if (q) { waiting.delete(data.id); clearTimeout(q.late); q.ok(data); } }; w.onerror = (e) => { console.error('hotel books', e.message); stop('The hotel’s books didn’t load. Please reload the page.'); }; };
const stop = (error) => { w?.terminate(); w = null; const all = [...waiting.values()]; waiting = new Map(); all.forEach((q) => { clearTimeout(q.late); q.ok({ error, stopped: true }); }); };
const send = (msg, ms) => new Promise((ok) => { if (!w) begin(); const id = ++n, q = { ok }; waiting.set(id, q); q.late = setTimeout(() => stop('That took too long, so I stopped it. Is there a join without its condition?'), ms); w.postMessage({ id, ...msg }); });

// what SQLite says, in plain words
const PLAIN = [
  [/no such column: "?([^"]+)"?/, (m) => `There’s no column called ${m[1]}. If you mean a text, put it in single quotes.`], [/no such table: (\S+)/, (m) => `There’s no table called ${m[1]}. Look at the list of tables.`], [/no such function: (\S+)/, (m) => `There’s no function called ${m[1]}.`],
  [/near "([^"]*)": syntax error/, (m) => `SQLite stumbled over “${m[1]}”. Look right there, and at the word before it.`], [/incomplete input/, () => 'The question isn’t finished. Something is missing at the end.'], [/ambiguous column name: (\S+)/, (m) => `More than one table has a column called ${m[1]}. Say which one you mean, such as stays.${m[1].split('.').pop()}.`],
  [/misuse of aggregate/, () => 'COUNT, SUM and AVG can’t stand in WHERE, because WHERE looks at one row at a time. That’s what HAVING is for.'], [/attempt to write a readonly|query_only|readonly database/, () => 'You may only read here. Nothing was changed.'], [/unrecognized token: "([^"]+)"/, (m) => `SQLite can’t read ${m[1]}. Is a quote missing?`],
  [/FOREIGN KEY/, () => 'Another table still points to this row, so the database refused.'], [/UNIQUE constraint failed: (\S+)/, (m) => `There’s already a row with this ${m[1].split('.').pop()}. The database refused.`], [/NOT NULL constraint failed: (\S+)/, (m) => `${m[1].split('.').pop()} may not stay empty. The database refused.`], [/SELECTs to the left and right/, () => 'Both halves of a UNION need the same number of columns.'],
];
export const plain = (e) => { for (const [re, say] of PLAIN) { const m = e.match(re); if (m) return say(m); } return e; };
export async function ask(sql, { book = 'main', wait = 9000, params } = {}) { const r = await send({ sql, name: book, params }, wait); return r.error ? { ...r, says: r.stopped ? r.error : plain(r.error) } : r; }
export const putBack = (book = 'sand') => send({ reset: true, name: book }, 9000);
// the same answer? names of columns don't matter, and the order of rows only if ordered
const cell = (v) => (typeof v === 'number' ? (Math.round(v * 1e6) / 1e6).toString() : v === null ? '\u0000null' : String(v)), line = (r) => r.map(cell).join('\u0001');
export function same(a, b, ordered = false) { if (a.error || b.error || a.columns.length !== b.columns.length || a.rows.length !== b.rows.length) return false; const x = a.rows.map(line), y = b.rows.map(line); if (!ordered) { x.sort(); y.sort(); } return x.every((v, i) => v === y[i]); }
// the tables, for the list beside a desk
export const BOOKS = { rooms: ['room', 'floor', 'kind', 'price'], guests: ['guest_id', 'name', 'city'], stays: ['stay_id', 'guest_id', 'room', 'arrived', 'nights'], orders: ['order_id', 'stay_id', 'day', 'item', 'amount'], staff: ['staff_id', 'name', 'job', 'boss_id'], keylog: ['log_id', 'room', 'taken_at', 'back_at', 'staff_id', 'guest_id'], calls: ['call_id', 'room', 'called_at', 'wish'], luggage: ['piece_id', 'guest_id', 'kind', 'tag'], lost: ['item_id', 'room', 'found_on', 'item'] };
