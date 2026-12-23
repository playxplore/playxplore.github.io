// The hotel's books: a real SQLite database (vendor/sqljs), in a thread of its own, so that a slow question never freezes the page.
// main: read only. sand: a copy that may be changed, for the levels about changing things. It can be put back at any time.
importScripts('../../vendor/sqljs/sql-wasm.js');
const CAP = 3000, books = {}; let SQL = null, first = null;
const open = (async () => {
  SQL = await initSqlJs({ locateFile: (f) => `../../vendor/sqljs/${f}` });
  const r = await fetch('../../data/hotel.sql'); if (!r.ok) throw new Error(`hotel.sql: ${r.status}`);
  const db = new SQL.Database(); db.run(await r.text()); first = db.export(); db.close();      // export() closes and reopens the file: the copy is taken once
})();
const book = (name) => { if (!books[name]) { books[name] = new SQL.Database(first); books[name].run(name === 'main' ? 'PRAGMA query_only = 1' : 'PRAGMA foreign_keys = 1'); } return books[name]; };
function ask(name, sql, params) {
  const db = book(name), all = [], t = performance.now();
  if (params) { const st = db.prepare(sql, params), columns = st.getColumnNames(), rows = []; while (rows.length < CAP && st.step()) rows.push(st.get()); st.free(); return { columns, rows, more: false, changed: 0, all: [], ms: performance.now() - t }; }      // the values travel apart from the question
  for (const st of db.iterateStatements(sql)) { const columns = st.getColumnNames(), rows = []; let n = 0, more = false; while (st.step()) { if (columns.length) rows.push(st.get()); if (++n >= CAP) { more = true; break; } } all.push({ columns, rows, more, changed: columns.length ? 0 : db.getRowsModified() }); }
  const shown = all.filter((x) => x.columns.length).at(-1) || all.at(-1) || { columns: [], rows: [], changed: 0 };
  return { ...shown, all, ms: performance.now() - t };
}
onmessage = async ({ data: { id, name = 'main', sql, params, reset } }) => {
  try { await open; if (reset) { books[name]?.close(); delete books[name]; } postMessage({ id, ...(sql == null ? {} : ask(name, sql, params)) }); } catch (e) { postMessage({ id, error: String(e.message || e) }); }
};
