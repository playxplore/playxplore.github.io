// Python, part 2, level 15: breakpoints, stepping, breakpoint() and logging
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { boxes } from '../../python/desk.js';
import { opening, sheet, words, cinema, block, T, table, consoled, frame, editor, errorBox, run, onReady, said, has, colours, listing, printed, pic, plate, arrow, slate, real } from '../kit.js';

const SUM = (line) => `def total(prices):\n    result = 0\n    for p in prices:\n        ${line}\n    return result\n\nprint(total([4, 9, 12]))`;
const TALK = '$ python shop.py\n> shop.py(4)total()\n-> breakpoint()\n(Pdb) p p, result\n(4, 0)\n(Pdb) n\n> shop.py(5)total()\n-> result = p\n(Pdb) p result\n0\n(Pdb) c\n> shop.py(4)total()\n-> breakpoint()\n(Pdb) p p, result\n(9, 4)';
export async function build(root) {
  root.append(opening({
    title: 'Debugging and logging', lede: 'No error message, and still the result is wrong. Now you have to look inside.',
    desk: { code: SUM('result = p'), label: 'A program with a hidden mistake', keep: 9, signs: '()[]=+:,_⇥', cls: 'main', quests: [
      { say: 'Press **Run**. The three prices should make 25, but the program says 12. And Python doesn’t complain.', ok: has('12') },
      { say: 'Press **Line by line**, and then **Do this line** until the end. Watch `result`: when does it go wrong?', ok: (r) => r.steps.length > 3 },
      { say: 'Every price pushes the old sum out. Repair line 4: `result = result + p`.', put: SUM('result = result + p'), ok: has('25') },
    ], fin: 'A mistake like this is called a bug. You found it because you looked at the values, not at the code.' },
  }), sheet(
    words('bug', 'debugger', 'breakpoint', 'logword', 'loglevel'),
    cinema('debugging', 'Debugging and logging', 37),
    block('Stop where it gets interesting', 'Going through every line takes too long. So you tell Python where to stop. Tap a line number: that’s a **breakpoint**. Then press **Go on**.', stopping()),
    block('On your own computer', 'Write `breakpoint()` into your program. When Python gets there, it stops and waits for you. This was recorded on a real computer.', h('div', { class: 'wl-both' }, consoled(TALK, 'The terminal'), h('div', {}, listing('for p in prices:\n    breakpoint()\n    result = p', { name: 'shop.py', mark: [2] }), table(['You type', 'What it does'], [['`p result`', 'Prints a value'], ['`n`', 'Next line'], ['`s`', 'Step into the function that’s called'], ['`c`', 'Continue, until the next stop'], ['`q`', 'Quit']]))), T('Editors such as VS Code and PyCharm do the same with the mouse: click beside a line number, and start the program with the debugger.')),
    block('A log tells you afterwards', 'A program on a server runs at night, and nobody is watching. So it writes a **log**. Every message has a level, and you choose from which level on you want to read.', levels()),
    block('Four steps to every bug', null, h('ol', { class: 'wl-steps' }, [['Make it happen again', 'Find the smallest example that goes wrong. A bug that you can repeat is half solved.'], ['Read the last line first', 'If there’s an error message, start at the bottom of the traceback: there stands what happened, and above it, where.'], ['Cut the place in half', 'Stop in the middle. Is the value still right? Then the mistake comes later. With 1,000 lines, ten stops are enough.'], ['Write a test, then repair it', 'The test shows that it’s really gone, and that it doesn’t come back.']].map(([a, b]) => h('li', {}, h('b', { text: a }), T(b))))),
    h('div', { class: 'block' }, wrongline()),
    block('Three quick questions', null, questions('debugging', [
      { q: 'The program runs, but the number at the end is wrong. What helps most?', a: 1, pic: pic('A program that prints 12, and a question mark', slate(134, 50, ['print(total([4, 9, 12]))', '12'], 220, 14) + plate(286, 92, '?', { size: 22 })), o: ['Read the error message', 'Stop at a line and look at the values', 'Install Python again'], why: 'There’s no error message, because for Python everything is fine. Only you know what the values should be.' },
      { q: 'The level is `WARNING`. Which of these is written into the log?', a: 2, pic: pic('Three plates: debug, warning, error', plate(160, 42, 'DEBUG', { size: 16, fill: '#c9b88f', w: 150 }) + plate(160, 88, 'WARNING', { size: 16, w: 150 }) + plate(160, 134, 'ERROR', { size: 16, fill: '#8f2a14', ink: '#fff', w: 150 })), o: ['`logging.debug("x = 3")`', '`logging.info("start")`', '`logging.error("no file")`'], why: '`ERROR` is more important than `WARNING`, so it’s written. `INFO` and `DEBUG` are less important, so they’re left out.' },
      { q: 'At line 1 the value is right, at line 100 it’s wrong. Where do you stop first?', a: 0, pic: pic('A long bar with a mark in the middle', `<rect x="30" y="76" width="260" height="30" rx="4" fill="#f4eddd"/><rect x="30" y="76" width="42" height="30" rx="4" fill="#2c6a4a"/><rect x="248" y="76" width="42" height="30" rx="4" fill="#8f2a14"/>${arrow(160, 32, 160, 72)}`), o: ['At line 50', 'At line 2', 'At line 99'], why: 'One look in the middle takes away half of the lines. After seven stops, only one line is left.' },
    ])), real('The shop, its messages and the three programs in the game are made up. The session in the terminal was recorded with Python 3.14.')));
}

/* a small debugger. The program runs once, and every step is written down. Then you can go from stop to stop */
// change(line): called when somebody taps a line of code. used(n): how many different stops there have been
function stopper(code, { change = null, used = () => {} } = {}) {
  let steps = [], at = -1, stop = 0, tried = new Set(), end = null; const rows = code.split('\n').map((l, i) => { const dot = h('button', { type: 'button', class: 'wl-dot', disabled: !l.trim(), 'aria-pressed': 'false', 'aria-label': `Stop at line ${i + 1}: ${l.trim()}`, text: String(i + 1), onclick: () => set(i + 1) }), text = h(change && l.trim() ? 'button' : 'span', { class: 'wl-codeline', ...(change && l.trim() ? { type: 'button', 'aria-label': `Change line ${i + 1}: ${l.trim()}`, onclick: () => change(i + 1) } : {}) }, colours(l || ' ')); return { dot, text, li: h('li', {}, dot, text) }; });
  const where = h('p', { class: 'wl-where' }), vals = h('div', { class: 'py-names no-voice' }), next = btn('Go on', () => go(), 'py-run'), one = btn('One line on', () => step(at + 1), 'quiet'), list = h('ol', { class: 'wl-stops no-voice' }, rows.map((r) => r.li)), pane = h('div', { class: 'wl-values', 'aria-live': 'polite' }, where, vals), row = h('div', { class: 'py-row' }, next, one);
  const load = async () => { const r = await run(code, { trace: true }); end = r; steps = r.steps.filter((s) => s.w === 'line'); };
  const draw = () => {
    const s = steps[at]; rows.forEach((r, i) => { r.li.classList.toggle('now', !!s && s.l === i + 1); r.dot.setAttribute('aria-pressed', String(stop === i + 1)); }); one.disabled = !s; next.disabled = !stop && !s;
    if (!s) { where.replaceChildren(...T(at >= steps.length && steps.length ? `The program is at its end. It prints \`${printed(end).trim()}\`.` : stop ? 'Press **Go on**, and the program runs up to your stop.' : 'Tap a line number. The program will stop there, just before this line runs.').childNodes); vals.replaceChildren(); return; }
    const times = steps.slice(0, at + 1).filter((x) => x.l === s.l).length, all = steps.filter((x) => x.l === s.l).length, box = boxes(s.f ? s.i || [] : s.v.filter(([, k]) => k !== 'function')); where.replaceChildren(h('b', { text: `Line ${s.l} comes next` }), all > 1 ? ` (${times} of ${all} times)` : ''); vals.replaceChildren(...(box ? [box] : [h('p', { text: 'No values yet' })]));
  };
  const step = (k) => { at = Math.min(k, steps.length); play('tap'); draw(); }, go = async () => { if (!steps.length) await load(); const start = at >= steps.length ? -1 : at; let k = start + 1; while (k < steps.length && steps[k].l !== stop) k++; step(k); if (steps[k]) { tried.add(stop); used(tried.size); } };
  const set = (l) => { stop = stop === l ? 0 : l; at = -1; play('tap'); draw(); if (stop) go(); };
  draw(); return { el: h('div', { class: 'wl-stopper' }, list, h('div', {}, pane, row)), list, rows, set, get used() { return tried.size; } };
}
const LONGEST = 'def longest(words):\n    best = ""\n    for word in words:\n        if len(word) > len(best):\n            best = word\n    return best\n\nwords = ["tea", "sugar", "milk"]\nprint(longest(words))';
const stopping = () => h('div', { class: 'wl-lab' }, h('div', { class: 'wl-board' }, stopper(LONGEST).el), h('div', { class: 'wl-tell' }, T('Try line 5: the program stops there only when it has found a longer word. **One line on** goes a single line further.')));

/* five messages, and the level decides which of them are written */
const LEVELS = { DEBUG: 'Every small thing. You switch it on while you’re looking for a bug.', INFO: 'What the program is doing. Good for a normal day.', WARNING: 'Something is strange, but it goes on. If you don’t choose a level, Python takes this one.', ERROR: 'Something didn’t work.', CRITICAL: 'Now it’s serious: the program may not be able to go on.' }, NOTES = [['debug', 'cart = 2 things'], ['info', 'Mina has placed an order'], ['warning', 'Only 3 cups are left'], ['error', 'The payment failed'], ['critical', 'The database is gone']];
function levels() {
  const names = Object.keys(LEVELS), list = h('ol', { class: 'wl-time' }), tell = h('div', { class: 'wl-tell', 'aria-live': 'polite' }), press = names.map((n) => h('button', { type: 'button', class: 'py-idea', onclick: () => { play('tap'); go(n); } }, n)), code = h('div', { class: 'wl-top' }); let turn = 0;
  const go = async (n) => {
    const me = ++turn; press.forEach((b, i) => b.setAttribute('aria-pressed', String(names[i] === n))); const r = await run(`import logging, sys\nlogging.basicConfig(level=logging.${n}, format="%(levelname)s %(message)s", stream=sys.stdout, force=True)\n${NOTES.map(([l, t]) => `logging.${l}("${t}")`).join('\n')}`); if (me !== turn || r.error || r.halt) return; const out = said(r);
    code.replaceChildren(h('div', { class: 'py-listing' }, h('pre', { tabindex: 0, class: 'wl-fold' }, h('code', {}, colours('logging.basicConfig('), h('span', { class: 'wl-piece' }, colours(`level=logging.${n})`)))))); list.replaceChildren(...NOTES.map(([l, t]) => { const on = out.includes(`${l.toUpperCase()} ${t}`); return h('li', { class: on ? 'ran' : 'off' }, h('code', {}, colours(`logging.${l}("${t}")`)), h('small', { text: on ? 'Written' : 'Left out' })); })); tell.replaceChildren(T(`**${n}**: ${LEVELS[n]}`), T('Compared with `print()`, a log can go into a file, it can write down the time, and you can switch the small messages off without changing the program.')); };
  list.append(...NOTES.map(([l, t]) => h('li', { class: 'off' }, h('code', {}, colours(`logging.${l}("${t}")`)), h('small', { text: '…' })))); onReady(() => go('WARNING')); return h('div', { class: 'wl-lab' }, h('div', { class: 'py-ideas no-voice', role: 'group', 'aria-label': 'The level' }, press), code, h('div', { class: 'wl-board res' }, list), tell);
}

/* the game: three programs, and one line in each of them is wrong */
function find(f, p, done, last = false) {
  let over = false, box = null; const out = h('div', { class: 'py-out', 'aria-live': 'polite' }), lines = p.code.split('\n');
  const change = (n) => {
    if (over) return; close(); const own = lines[n - 1], pad = own.match(/^ */)[0], ed = editor({ code: own.trim(), label: `Line ${n}`, one: true, signs: '()[]=+-*/._,', go: () => go() }), press = btn('Run', () => go(), 'py-run'), away = btn('Close', () => { close(); play('tap'); }, 'quiet'); stops.rows[n - 1].li.classList.add('open');
    const go = async () => {
      if (press.disabled) return; press.disabled = true; out.replaceChildren(); await f.wake(); const now = lines.map((l, i) => (i === n - 1 ? pad + ed.code.trim() : l)).join('\n'), r = await run(now), text = printed(r).trim(), bad = errorBox(r); if (!out.isConnected) return; press.disabled = false; if (bad) { out.append(bad); return f.lose('Python stopped. Read what it says, and try again.'); }
      if (text !== p.want) return f.lose(ed.code.trim() === own.trim() ? 'You haven’t changed anything in this line yet.' : text === p.now ? `It still prints \`${text}\`. This line doesn’t seem to be the problem.` : `Now it prints \`${text}\`. It should be \`${p.want}\`.`); over = true; ed.lock(true); press.disabled = away.disabled = true; const n2 = stops.used, more = n2 > p.most; f.win(`${p.good} ${n2 === 0 ? 'And you didn’t need a single stop!' : `You needed ${n2} ${n2 === 1 ? 'stop' : 'stops'}.`}`); if (more) f.add(-0.5); f.next(last ? 'See how you did' : 'Next one', done); };
    box = { n, el: h('div', { class: 'wl-change' }, h('div', { class: 'py-try' }, ed.el, press), ed.keys, away), ed }; stops.rows[n - 1].li.append(box.el); ed.area.focus({ preventScroll: true }); }, close = () => { if (!box) return; stops.rows[box.n - 1].li.classList.remove('open'); box.el.remove(); box = null; };
  const stops = stopper(p.code, { change, used: (n) => f.tell(`${n} ${n === 1 ? 'stop' : 'stops'}, ${p.most} are enough`) }); f.help({ el: stops.el, set code(t) { change(p.line); box.ed.code = t; } }, p.model); f.tell(`${p.most} stops are enough`);
  f.show(h('div', { class: 'wl-find' }, h('div', { class: 'wl-board' }, stops.el), out));
}
function wrongline() {
  return game({ id: 'debugging-line', title: 'One line is wrong', how: 'Three programs run without an error, but the result is wrong. Tap a line number to stop there and see all values. When you’ve found the wrong line, tap the line itself and repair it. Use as few stops as you can.', start(api) {
    const f = frame(api, 3);
    const one = () => { f.part(1, 'Two people share a bill of 20 euros, and they give a tip of 10 percent. Everybody should pay `11.0`, but the program says `9.0`.'); find(f, { most: 2, now: '9.0', want: '11.0', line: 6, model: 'total = total + tip', code: 'def share(items, guests):\n    total = 0\n    for price, count in items:\n        total = total + price * count\n    tip = total * 0.1\n    total = total - tip\n    return total / guests\n\nprint(share([(4, 2), (12, 1)], 2))', good: 'Before line 7, `total` was 18. With a tip, it has to be more than 20, not less. So the line just before it was wrong.' }, two); };
    const two = () => { f.part(2, 'How many days in a row did it rain? Two rainy days, one dry day, one rainy day: that’s `2`. The program says `3`.'); find(f, { most: 2, now: '3', want: '2', line: 8, model: 'row = 0', code: 'def rainy_row(days):\n    best = 0\n    row = 0\n    for rain in days:\n        if rain:\n            row = row + 1\n        else:\n            best = 0\n        if row > best:\n            best = row\n    return best\n\nprint(rainy_row([True, True, False, True]))', good: 'On the dry day, `row` was still 2. The program put the wrong counter back to 0. A value that doesn’t change when it should: that’s worth a look.' }, three); };
    const three = () => { f.part(3, 'Everybody can sign up, and some people type their name twice. The program should count `{\'mina\': 2, \'ben\': 1}`, but it finds three different people.'); find(f, { most: 2, now: "{'Mina': 1, 'mina ': 1, 'Ben': 1}", want: "{'mina': 2, 'ben': 1}", line: 8, model: 'seen[key] = seen.get(key, 0) + 1', code: 'def clean(name):\n    return name.strip().lower()\n\ndef count(names):\n    seen = {}\n    for name in names:\n        key = clean(name)\n        seen[name] = seen.get(key, 0) + 1\n    return seen\n\nprint(count(["Mina", "mina ", "Ben"]))', good: '`clean()` works, and `key` is right as well. But the dictionary was filled with `name`. No error message in the world tells you that. The values do.' }, () => f.end(3, 'You found all three!', 'All three programs are right now', 'A **breakpoint** stops the program at a line, and you see all values. Compare them with what you expect, and cut the place in half until one line is left. For a program that runs somewhere else, you read its **log**.'), true); };
    one();
  } });
}
