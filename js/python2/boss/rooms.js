// The final boss of "Python, part 2": what happened at 12:07? One program in six steps reads the log of a shop that stopped. Every step runs in real Python with the whole log (js/python2/boss/log.js).
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, bench, desk, T } from '../kit.js';
import { LOG, ERRORS, COUNT, ALL, ROOM, MINUTES, REPAIRED, LOST } from './log.js';

const svg = (tag, more, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(more || {})) e.setAttribute(k, v); e.append(...kids.flat().filter((x) => x || x === 0)); return e; };
const many = (n) => n.toLocaleString('en-US'), at = (m) => MINUTES.find((x) => x.m === m).open, rows = LOG.trimEnd().split('\n'), crash = rows.findIndex((x) => x.includes('ERROR')), LOOK = [...rows.slice(0, 9), '…', ...rows.slice(crash - 4, crash + 17), '…', ...rows.slice(-2)].join('\n');
const FILES = { 'shop.log': LOG }, READ = 'log = list(entries("shop.log"))';
const SHOP = `# shop.py: gives out the connections to the database
open_now = 0
PRICES = {1: 40, 2: 12, 3: 95}

class Connection:
    def __enter__(self):
        return self

    def __exit__(self, kind, error, trace):
        self.close()

    def price_of(self, number):
        return PRICES[number]

    def close(self):
        global open_now
        open_now -= 1

def connect():
    global open_now
    open_now += 1
    return Connection()
`;
const SLOW = `


def lost(log):
    parts = []
    for a in log:
        if a.text.startswith("open"):
            number = a.text.split()[1]
            texts = [b.text for b in log]
            if "close " + number not in texts:
                parts.append(a.part)
    return parts`, FAST = `


def lost(log):
    still = {}
    for entry in log:
        if entry.text.startswith("open"):
            still[entry.text.split()[1]] = entry.part
        elif entry.text.startswith("close"):
            still.pop(entry.text.split()[1])
    return list(still.values())`;
const STEPS = [
  { say: 'First, one line. An `Entry` needs three more fields: `level`, `part` and `text`. And the pattern only fits the time and the level so far. Complete both.', look: ['shop.log', LOOK], tail: 'LINE = "2027-03-05 12:07:04 ERROR search: no free connection"',
    type: () => 'import re\nfrom dataclasses import dataclass\nfrom datetime import datetime\n\n@dataclass\nclass Entry:\n    when: datetime\n\nPATTERN = r"(\\S+ \\S+) (\\w+)"\n\ndef read_line(line):\n    found = re.fullmatch(PATTERN, line.strip())\n    if not found:\n        return None\n    when, level, part, text = found.groups()\n    when = datetime.strptime(when, "%Y-%m-%d %H:%M:%S")\n    return Entry(when, level, part, text)',
    model: (c) => c.replace('    when: datetime\n', '    when: datetime\n    level: str\n    part: str\n    text: str\n').replace('(\\w+)"', '(\\w+) (\\w+): (.+)"'),
    tests: [['read_line(LINE).level', '"ERROR"'], ['read_line(LINE).part', '"search"'], ['read_line(LINE).when.minute', '7'], ['read_line("    db = connect()")', 'None']],
    help: (g, r, code) => (g[0] === 'TypeError' ? 'The pattern has all its groups now, but an `Entry` doesn’t have all its fields yet: `level: str`, `part: str` and `text: str`.' : g[0] === 'ValueError' ? 'The line below needs exactly four groups. A group is a pair of round brackets.' : g[0] === 'AttributeError' ? 'The pattern doesn’t fit the line yet, so you get `None`. After the level come a space, the part, a colon, a space, and the text: `(\\w+): (.+)`.' : /:"$/.test(g[1] || '') ? 'The colon is still in the part. Put it outside the brackets.' : ''), good: 'A line of text has become an object with a real time in it. And what isn’t an entry gives you `None`.' },
  { say: 'Now the whole file. `entries(name)` hands out one entry after the other, with `yield`. Lines that don’t fit are left out, such as the ones of a traceback.', look: ['shop.log', LOOK],
    type: (c) => `${c}\n\n\ndef entries(name):\n    with open(name) as file:\n        for line in file:\n            `, model: (c) => `${c}entry = read_line(line)\n            if entry:\n                yield entry`,
    tests: [['next(entries("shop.log")).text', '"good morning"'], ['len(list(entries("shop.log")))', String(COUNT)]], check: (r, code) => (/def entries[\s\S]*\byield\b/.test(code) ? '' : 'The numbers are right, but the whole list is built first. Hand out every entry with `yield`.'),
    help: (g, r, code) => (!/read_line\(line\)/.test(code.split('def entries')[1] || '') ? 'Every line has to become an entry first: `entry = read_line(line)`.' : g[1] === String(ALL) ? `Those are all ${many(ALL)} lines. For some of them, \`read_line()\` gives you \`None\`. Leave these out.` : g[1] === '1' ? 'It stops after the first entry. Use `yield`, and not `return`.' : g[0] === 'TypeError' ? '`next()` needs a generator. Hand out every entry with `yield`.' : g[0] === 'AttributeError' ? 'The first line of the file isn’t an entry, so `read_line()` gives you `None`. Leave out lines like that.' : g[0] === '""' ? 'Hand out the entry, and not the line.' : ''), good: `${many(COUNT)} entries, and only one of them at a time is in the memory. The log could be a thousand times as long.` },
  { say: 'Which part of the shop has the most errors? `errors(log)` returns a list of pairs, such as `("cart", 3)`, with the biggest number first. Only the level `ERROR` counts.', look: ['shop.log', LOOK], tail: READ,
    type: (c) => `${c}\n\n\ndef errors(log):\n    counts = {}\n    for entry in log:\n        `, model: (c) => `${c}if entry.level == "ERROR":\n            counts[entry.part] = counts.get(entry.part, 0) + 1\n    return sorted(counts.items(), key=lambda pair: pair[1], reverse=True)`,
    tests: [['errors(log)[0]', `("${ERRORS[0][0]}", ${ERRORS[0][1]})`], ['errors(log)[-1]', `("${ERRORS.at(-1)[0]}", ${ERRORS.at(-1)[1]})`], ['len(errors(log))', String(ERRORS.length)], ['errors([])', '[]']],
    help: (g) => { const n = Number(/"\w+", (\d+)/.exec(g[0] || '')?.[1]); return g[0] === 'KeyError' ? 'The first time, a part isn’t in the dictionary yet. `counts.get(entry.part, 0)` gives you 0 then.' : n > ERRORS[0][1] ? 'Those are too many. Only count an entry if its level is `"ERROR"`.' : g[0] === `("${ERRORS.at(-1)[0]}", ${ERRORS.at(-1)[1]})` ? 'The smallest number comes first. `reverse=True` turns the order around.' : /^\("(cart|home)"/.test(g[0] || '') ? 'They’re not sorted by their number. The key has to take it out of the pair: `key=lambda pair: pair[1]`.' : g[2] === '1' ? 'It stops after the first error. Is the `return` inside the loop?' : ''; }, good: '`search` has the most errors. But be careful: an error tells you where it hurts, and not why. Most people use `search`, so it hurts most there.' },
  { say: `The errors say: no free connection. The shop has ${ROOM} connections to its database. If a part takes number 17, the log says \`open 17\`. If it gives it back, the log says \`close 17\`. \`busy(log)\` returns a dictionary that says how many are open at the end of each minute.`, look: ['shop.log', LOOK], tail: READ,
    type: (c) => `${c}\n\n\ndef busy(log):\n    now = 0\n    minutes = {}\n    for entry in log:\n        minute = entry.when.strftime("%H:%M")\n        `, model: (c) => `${c}if entry.text.startswith("open"):\n            now += 1\n        elif entry.text.startswith("close"):\n            now -= 1\n        minutes[minute] = now\n    return minutes`,
    tests: [['busy(log)["11:20"]', String(at('11:20'))], ['busy(log)["11:45"]', String(at('11:45'))], ['busy(log)["12:07"]', String(at('12:07'))]],
    help: (g) => (Number(g[2]) > 1000 ? 'It only goes up. A line that begins with `close` has to take one away.' : Number(g[2]) < 0 ? 'It goes below zero. Does every `open` add one?' : g[0] === 'KeyError' ? 'This minute isn’t in the dictionary. Write `minutes[minute] = now` for every entry.' : g[2] === '0' && g[1] === '0' ? 'It’s always 0. The text of an entry begins with `open` or `close`, and then comes a number. `startswith()` helps.' : ''), good: 'Look at the picture: until 11:30, hardly any connection is open. Then it only goes up, until all 50 are taken at 12:07. And what does the log say at 11:30? `version 2.4 is running`.' },
  { say: 'Somebody opens connections and never closes them. `lost(log)` finds out who. But for every open connection, it goes through the whole log again. After 250,000 lines of Python, we stopped it. Make it fast.', look: ['shop.log', LOOK], tail: READ, broken: true, stuck: 'Stopped after 250,000 lines of Python. It had only got through a small part of the log.',
    type: (c) => c + SLOW, model: (c) => c.replace(SLOW, FAST), tests: [['len(lost(log))', String(LOST.length)], ['set(lost(log))', '{"invoice"}']],
    help: (g, r) => (r.halt ? 'It still goes through the log again and again. Use a dictionary for the connections that are open: `open` puts one in, and `close` takes it out.' : r.error?.type === 'KeyError' || g[0] === 'KeyError' ? 'Something is taken out that isn’t there. The key is the number of the connection: `entry.text.split()[1]`.' : Number(g[0]) > 1000 ? 'Those are all connections. The ones that were closed have to be taken out again.' : g[1] && /\d/.test(g[1]) ? 'Those are the numbers of the connections. We’d like to know which part opened them.' : ''), good: `It was \`invoice\`, all ${LOST.length} times. And you went through the log only once: that’s O(n).` },
  { say: 'You’ve found it. This is `invoice.py` from version 2.4: it opens a connection, and nobody closes it. Repair it, so that every connection comes back, even if there’s an error.', look: ['shop.py', SHOP], own: true, files: { 'shop.py': SHOP },
    type: () => 'from shop import connect\n\ndef make_invoice(number):\n    db = connect()\n    price = db.price_of(number)\n    return f"Invoice {number}: {price} euros"', model: () => 'from shop import connect\n\ndef make_invoice(number):\n    with connect() as db:\n        price = db.price_of(number)\n    return f"Invoice {number}: {price} euros"',
    tail: 'import shop\n\nfor number in [1, 2, 3, 99]:\n    try:\n        make_invoice(number)\n    except KeyError:\n        print("There is no invoice", number)', tests: [['make_invoice(2)', '"Invoice 2: 12 euros"'], ['shop.open_now', '0']],
    help: (g) => (g[1] === '1' ? 'Nearly! There’s no invoice 99, so an error came, and it jumped over your `close()`. A `with` statement closes the connection in any case.' : g[1] === '5' ? 'Five calls, and five connections are still open. `with connect() as db:` closes the connection at the end of its block.' : /^-/.test(g[1] || '') ? 'Now it’s closed twice. `with` already does it for you.' : ''), good: 'Now every connection comes back, also after an error. Version 2.5 can go online.' },
];

/* ---------- the picture on top: the shop's morning, minute by minute. Every step that works shows more of it ---------- */
const GOLD = '#ffcf5e', RED = '#ff8a62', TEAL = '#57b3a1', MOST = Math.max(...MINUTES.map((x) => x.lines));
function morning() {
  const slim = matchMedia('(max-width: 699px)').matches, W = slim ? 372 : 1000, H = slim ? 196 : 220, L = slim ? 31 : 42, R = slim ? 10 : 20, TOP = 16, B = 30, n = MINUTES.length, wide = (W - L - R) / n, x = (i) => L + (i + 0.5) * wide, y = (v, top) => H - B - (v / top) * (H - B - TOP), sum = (list) => list.reduce((a, m) => a + m.errors, 0);
  const what = h('p', { 'aria-live': 'polite' }), pic = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), key = h('ul', { class: 'wl-key' }), word = (px, py, t, more = {}) => svg('text', { x: px, y: py, ...more }, t), path = (list, get, top) => list.map((m, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(get(m), top).toFixed(1)}`).join('');
  const area = (list, a, b, top) => `${path(list, a, top)}${[...list.keys()].reverse().map((i) => `L${x(i).toFixed(1)} ${y(b(list[i]), top).toFixed(1)}`).join('')}Z`, chip = (c, t) => h('li', {}, h('i', { style: `background:${c}` }), t);
  const axis = (top, unit) => [...[0, 0.5, 1].map((k) => svg('g', { class: 'grid' }, svg('line', { x1: L, x2: W - R, y1: y(k, 1), y2: y(k, 1) }), word(L - 7, y(k, 1) + 5, String(top * k), { 'text-anchor': 'end' }))), ...(slim ? [0, 30, 60] : [0, 15, 30, 45, 60]).map((i) => word(x(i), H - 8, MINUTES[i].m, { 'text-anchor': i ? 'middle' : 'start', class: 'time' })), unit && word(L + 4, TOP - 3, unit, { class: 'unit' })];
  const line = (list, label) => [svg('path', { d: path(list, (m) => m.open, ROOM), class: 'wl-climb' }), label && svg('g', { class: 'mark' }, svg('line', { x1: x(30), x2: x(30), y1: TOP, y2: H - B }), word(x(30) - 7, TOP + 16, label, { 'text-anchor': 'end' }))];
  const VIEWS = [
    () => ['The morning of the shop, minute by minute. Every step that works shows you more of it.', [...axis(80), word(W / 2, H / 2, 'Nobody has read the log yet', { 'text-anchor': 'middle', class: 'big' })], [], 'An empty chart from 11:00 to 12:08'],
    () => ['One line of the log is an entry now. It’s the dot at 12:07.', [...axis(80), svg('circle', { cx: x(67), cy: y(8, 80), r: 6, fill: GOLD })], [], 'One dot at 12:07'],
    () => [`${many(COUNT)} entries. Every bar is one minute.`, [...axis(80, 'entries'), ...MINUTES.map((m, i) => svg('rect', { x: x(i) - wide * 0.36, y: y(m.lines, 80), width: wide * 0.72, height: y(0, 80) - y(m.lines, 80), fill: GOLD }))], [], `Bars with the number of entries in every minute, at most ${MOST}`],
    () => ['The errors only begin at 12:07. Until then, everything looked fine.', [...axis(80, 'entries'), ...MINUTES.flatMap((m, i) => [svg('rect', { x: x(i) - wide * 0.36, y: y(m.lines, 80), width: wide * 0.72, height: y(m.errors, 80) - y(m.lines, 80), fill: GOLD }), m.errors && svg('rect', { x: x(i) - wide * 0.36, y: y(m.errors, 80), width: wide * 0.72, height: y(0, 80) - y(m.errors, 80), fill: RED })])], [chip(GOLD, 'Entries'), chip(RED, 'Errors')], `Bars for every minute. ${sum(MINUTES)} errors, all of them from 12:07 on`],
    () => ['How many connections are open. At 12:07, all 50 are taken.', [...axis(ROOM, 'open connections'), ...line(MINUTES, 'version 2.4')], [], 'A line that stays near 0 until 11:30, and then climbs to 50 at 12:07'],
    () => ['The same line, and who opened the connections.', [...axis(ROOM, 'open connections'), svg('path', { d: area(MINUTES, (m) => m.invoice, () => 0, ROOM), fill: RED, 'fill-opacity': 0.85 }), svg('path', { d: area(MINUTES, (m) => m.open, (m) => m.invoice, ROOM), fill: TEAL }), ...line(MINUTES, 'version 2.4')], [chip(RED, 'invoice'), chip(TEAL, 'everybody else')], 'Nearly the whole area under the line belongs to invoice'],
    () => [`The same morning with your repair, worked out from the same visitors: at the end of a minute, never more than ${Math.max(...REPAIRED.map((m) => m.open))} connections are open.`, [...axis(ROOM, 'open connections'), ...line(REPAIRED, 'version 2.5')], [], 'A line that stays near 0 the whole morning'],
  ];
  let level = -1; const show = (n) => { if (n === level || !VIEWS[n]) return; level = n; const [text, parts, legend, label] = VIEWS[n](); what.replaceChildren(text); pic.setAttribute('aria-label', label); pic.replaceChildren(...parts.flat().filter(Boolean)); key.replaceChildren(...legend); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); }, el = h('div', { class: 'wl-morning no-voice' }, h('div', { class: 'wl-says' }, what, key), pic); show(0); return { el, show };
}
const save = (name, text) => { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const MAIN = 'import json\nfrom report import entries, errors, busy, lost\n\nlog = list(entries("shop.log"))\nfirst = next(e for e in log if e.level == "ERROR")\nminutes = busy(log)\ntimes = ["11:00", "11:30", "12:07"]\n\nreport = {\n    "first error": first.when.isoformat(),\n    "errors": dict(errors(log)),\n    "open connections": {m: minutes[m] for m in times},\n    "never closed by": sorted(set(lost(log))),\n}\nprint(json.dumps(report, indent=2))';

export const fight = (place) => place.replaceChildren(game({
  id: 'nexttalk-boss', title: 'What happened at 12:07?', how: 'You write one program in six steps, and it reads the log of a shop that stopped. Every step has to pass its tests before the next one begins. If you’re stuck, you get help after three tries.',
  start(api) {
    const f = frame(api, STEPS.length, 'Step'), top = morning(); api.body.prepend(top.el); let program = '';
    const step = (n) => {
      if (n === STEPS.length) return end(); const p = STEPS[n], type = p.type(program), [name, text] = p.look, last = n === STEPS.length - 1; f.part(n + 1, p.say); top.show(n);
      bench(f, { signs: '"()=[]{}<>:.,+-*/%_\\⇥', keep: Math.min(16, type.split('\n').length + 3), type, model: p.model(type), won: () => top.show(n + 1), good: p.good, tail: p.tail, tests: p.tests, help: p.help, check: p.check, files: p.files || FILES, broken: p.broken, stuck: p.stuck }, (code) => { if (!p.own) program = code.trimEnd(); step(n + 1); }, last);
      f.stage.prepend(h('details', { class: 'py-data' }, h('summary', {}, `Look into ${name}`), name === 'shop.log' && h('p', { class: 'small', text: `It has ${many(ALL)} lines. These are some of them.` }), h('pre', { tabindex: 0, text }))); const ed = f.stage.querySelector('.py-ed'); if (n) requestAnimationFrame(() => { ed.scrollTop = ed.scrollHeight; });
    };
    const end = () => {
      f.end(STEPS.length, 'You found it, and you repaired it', 'You found it, and you repaired it', 'Regular expressions and a data class took the log apart. A generator read it, a key sorted it, and times showed when it began. A dictionary made the search fast, and a context manager repaired the cause. That’s how a real problem on a real server is solved: step by step, and every step is tested.');
      const d = desk({ code: MAIN, files: { 'report.py': `${program}\n` }, quiet: FILES, label: 'Your finished program', steps: false, keep: 17, signs: '"()=:._⇥' }), files = [['report.py', () => d.files['report.py']], ['program.py', () => `${d.ed.code}\n`], ['shop.log', () => LOG]];
      api.body.querySelector('.result').append(h('div', { class: 'py-finale' }, h('h3', { text: 'Your report' }), T('These lines import what you’ve written, and print a report as **JSON**, so that another program can read it. Press **Run**.'), d, h('h3', { text: 'Take it home' }), T('Save the three files into one folder, open a terminal there, and type `python program.py`. Now it runs on your own computer, without this page.'), h('div', { class: 'row' }, files.map(([name, text]) => btn(`Save ${name}`, () => save(name, text()))))));
    };
    step(0);
  },
}));
