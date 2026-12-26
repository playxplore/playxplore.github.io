// The log of a made-up web shop, one morning until it stops. It's made here, and it's the same for everybody: about 3,000 lines.
// What happened: since 11:30, every invoice opens a connection to the database and never closes it. The shop only has 50 of them.
export const DAY = '2027-03-05', ROOM = 50, START = 11 * 3600, NEW = 11 * 3600 + 30 * 60, END = 12 * 3600 + 8 * 60 + 58;
const dice = (seed) => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const PARTS = ['home', 'home', 'search', 'search', 'search', 'search', 'cart', 'cart', 'login', 'payment'], two = (n) => String(n).padStart(2, '0');
export const clock = (t, sec = true) => `${two(Math.floor(t / 3600))}:${two(Math.floor(t / 60) % 60)}${sec ? `:${two(t % 60)}` : ''}`;

// fixed: the same visitors, but every invoice closes its connection
function morning(fixed) {
  const roll = dice(1207), calls = [], span = (a, b) => a + Math.floor(roll() * (b - a + 1));
  for (let t = START + 2; t < END; t += span(1, 5)) calls.push([t, PARTS[span(0, 9)]]);
  // invoices: 40 before the new version, and 50 after it. The last ones come quickly, because it's nearly lunch
  for (let i = 0; i < 40; i++) calls.push([START + 20 + i * 44 + span(0, 20), 'invoice']);
  for (let i = 0; i < 45; i++) calls.push([NEW + 16 + i * 48 + span(0, 20), 'invoice']);
  for (const t of [12 * 3600 + 383, 12 * 3600 + 394, 12 * 3600 + 402, 12 * 3600 + 411, 12 * 3600 + 421]) calls.push([t, 'invoice']);
  // when nothing works any more, people click again and again
  for (let t = 12 * 3600 + 424; t < END; t += span(1, 3)) calls.push([t, PARTS[span(0, 9)]]);
  calls.sort((a, b) => a[0] - b[0]);
  const lines = [], put = (t, level, part, text) => lines.push({ t, level, part, text }), closing = []; let open = 0, number = 0, warned = 0;
  const until = (t) => { closing.sort((a, b) => a[0] - b[0]); while (closing.length && closing[0][0] <= t) { const [when, part, n] = closing.shift(); open--; put(when, 'INFO', part, `close ${n}`); } };
  put(START, 'INFO', 'shop', 'good morning'); let old = true;
  for (const [t, part] of calls) {
    until(t); if (old && t >= NEW) { old = false; put(NEW, 'INFO', 'deploy', 'version 2.4 is running'); }
    if (open >= ROOM) { put(t, 'ERROR', part, 'no free connection'); if (roll() < 0.12) lines.push({ raw: 'Traceback (most recent call last):' }, { raw: `  File "${part}.py", line ${span(12, 60)}, in handle` }, { raw: '    db = connect()' }); continue; }
    number++; open++; put(t, 'INFO', part, `open ${number}`); if (part !== 'invoice' || old || fixed) closing.push([t + span(0, 2), part, number]);
    if (open === 40 && !warned++) put(t, 'WARNING', 'db', '40 of 50 connections are open');
    if (roll() < 0.004) put(t, 'WARNING', part, 'this took 2 seconds');
  }
  until(END - 1); put(END, 'CRITICAL', 'shop', 'stopped'); return lines;
}
export const LINES = morning(), LOG = `${['# shop.log, Friday', ...LINES.map((x) => x.raw ?? `${DAY} ${clock(x.t)} ${x.level} ${x.part}: ${x.text}`)].join('\n')}\n`;

// the same results that the visitor's program should find. They're worked out here once more, for the tests and for the picture
const good = LINES.filter((x) => !x.raw), by = {}; for (const x of good) if (x.level === 'ERROR') by[x.part] = (by[x.part] || 0) + 1;
export const ERRORS = Object.entries(by).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)), COUNT = good.length, ALL = LINES.length + 1, FIRST = good.find((x) => x.level === 'ERROR');
const tally = (rows) => { const list = []; let now = 0, mine = 0; const left = new Map(); for (const x of rows) { const [word, n] = x.text.split(' '), m = clock(x.t, false); if (word === 'open') { now++; left.set(n, x.part); if (x.part === 'invoice') mine++; } if (word === 'close') { now--; if (left.get(n) === 'invoice') mine--; left.delete(n); } if (list.at(-1)?.m !== m) list.push({ m, lines: 0, errors: 0 }); Object.assign(list.at(-1), { open: now, invoice: mine }); list.at(-1).lines++; list.at(-1).errors += x.level === 'ERROR'; } return Object.assign(list, { left }); };
export const MINUTES = tally(good), REPAIRED = tally(morning(true).filter((x) => !x.raw));
export const LOST = [...MINUTES.left.values()];
