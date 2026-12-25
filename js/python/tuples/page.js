// Python basics, level 11: tuples and sets, and what it means that a value can or can't change.
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, T, lab, pairs, pair, prints, repairs, frame, trial, listing, errorBox, run, printed, real, colours, skinOf, pic, card, paper, at } from '../kit.js';
import { threads } from '../threads.js';

const FIRST = 'pair = ("gold", "black")\nmain, stripe = pair\nband(main)\nband(stripe)\n\nseen = ["red", "blue", "red", "red"]\nfor colour in set(seen):\n    band(colour)', bandsOf = (r) => skinOf(r).bands.length;
export async function build(root) {
  root.append(opening({
    title: 'Tuples and sets', light: 'evening', lede: 'A list isn’t the only way to keep several values together. A tuple never changes, and a set has everything only once.',
    desk: { code: FIRST, label: 'A program with a tuple and a set', keep: 8, signs: '"()=[]{},:⇥', cls: 'main', quests: [
      { say: 'Press **Run**. Line 2 takes the tuple apart: `main` gets the first value, `stripe` the second.', ok: (r) => !r.error && bandsOf(r) > 0 },
      { say: 'There are four colours in `seen`, but the set has only two. Write one more `"blue"` into the list. Does that change anything?', ok: (r, code) => !r.error && bandsOf(r) === 4 && (code.match(/"blue"/g) || []).length > 1 },
      { say: 'Try to change the tuple. Write `pair[0] = "white"` in the empty line 5.', ok: (r) => /does not support item assignment/.test(r.error?.says || '') },
      { say: 'A tuple is **immutable**, so this isn’t possible. Make it a list, with square brackets in line 1, and run it again.', ok: (r, code) => !r.error && /pair\s*=\s*\[/.test(code) && /pair\[0\]\s*=/.test(code) },
    ], fin: 'A list can change, a tuple can’t. Now put more colours into `seen`, and see what the set makes of them.' },
  }), sheet(
    words('tuple', 'set', 'mutable', 'unpack'),
    cinema('tuples', 'Tuples and sets', 37),
    block('Three containers', 'All of them hold several values. The brackets show which one it is.', h('div', { class: 'py-kinds small' }, [['["a", "b", "a"]', 'list', 'It has an order, and it can change. Use it for a collection that grows or shrinks.'], ['("a", "b", "a")', 'tuple', 'It has an order, and it can’t change. Use it for values that belong together, such as a point on a map.'], ['{"a", "b"}', 'set', 'It has no order and no duplicates. Use it to remove duplicates, or to check quickly if something is there.']].map(([v, name, t]) => h('div', {}, h('code', { class: 'py-kind' }, colours(v)), h('h3', { text: name }), T(t))))),
    block('Unpacking', 'With commas on the left side, you spread the values over several variables in one line. That’s how you swap two variables, and how a function gives back more than one value.', pairs(
      pair('a = "tea"\nb = "coffee"\na, b = b, a\nprint(a)', prints('coffee'), 'Swap two variables'), pair('def limits(days):\n    return min(days), max(days)\n\nlow, high = limits([18, 31, 25])\nprint(high)', prints('31'), 'Two values come back'))),
    block('One list, two names', 'An assignment never copies a list. In this program, `a` and `b` are two names for the same list. What happens to `a` when `b` gets something new? Run the lines, then try it with a copy.', shared()),
    block('Compare two groups', 'Who was there on both days? Sets can answer that in one line.', lab({ value: true, setup: 'monday = {"Ana", "Omar", "Mei"}\nfriday = {"Mei", "Chen"}', code: 'monday & friday', signs: '"(){}&|-', ideas: ['monday & friday', 'monday | friday', 'monday - friday', '"Ana" in friday', 'set([3, 1, 3, 3])', 'len(set("banana"))'], says: {
      'monday & friday': 'The **intersection**: everybody who’s in both sets.', 'monday | friday': 'The **union**: everybody who’s in at least one of them. Mei is there only once.', 'monday - friday': 'The **difference**: everybody from Monday who isn’t in Friday’s set.', '"Ana" in friday': 'In a set, `in` is as fast as in a dictionary. Python doesn’t have to search.', 'set([3, 1, 3, 3])': '`set()` makes a set out of a list. The duplicates are gone.', 'len(set("banana"))': 'How many different letters are there? b, a and n.',
    } })),
    block('A trap that interviewers love', 'A default value is made only once, when Python reads the `def`. If it’s a list, all the calls share it, and it remembers everything.', pairs(
      pair('def add(item, basket=[]):\n    basket.append(item)\n    return basket\n\nprint(add("tea"))\nprint(add("cake"))', prints("['tea']\n['tea', 'cake']"), 'One list for all calls'), pair('def add(item, basket=None):\n    if basket is None:\n        basket = []\n    basket.append(item)\n    return basket\n\nprint(add("tea"))\nprint(add("cake"))', prints("['tea']\n['cake']"), 'A new list for each call'))),
    h('div', { class: 'block' }, packGame()),
    block('Three quick questions', null, questions('tuples', [
      { q: 'Which one can’t be changed any more?', a: 0, pic: pic('Three cards: 3 and 4 in round brackets, in square brackets and in curly brackets', card(66, 72, ['(3, 4)'], 84, 16) + card(160, 72, ['[3, 4]'], 84, 16) + card(254, 72, ['{3, 4}'], 84, 16)), o: ['(3, 4)', '[3, 4]', '{3, 4}'], why: 'Round brackets make a tuple, and a tuple is immutable.' },
      { q: 'What does this line print?', a: 1, pic: pic('The program prints the length of the set of 2, 2 and 5', card(160, 72, ['print(len(set([2, 2, 5])))'], 240, 16)), o: ['3', '2', '9'], why: 'A set has no duplicates, so only 2 and 5 are left.' },
      { q: 'What does this program print?', a: 2, pic: pic('a is the list 1, 2. b is a. b gets a 3 appended. The program prints a', card(160, 44, ['a = [1, 2]', 'b = a', 'b.append(3)', 'print(a)'], 150, 16)), o: ['[1, 2]', '[3]', '[1, 2, 3]'], why: '`b = a` doesn’t copy the list. Both names refer to the same one, so the change is visible through both.' },
    ])), real('The people, the stops and the seats are made up.')));
}

/* one list with two names, or a real copy */
const WAYS = {
  same: { code: 'a = ["tea"]\nb = a\nb.append("cake")\nprint(a)', says: ['Run the first line.', 'There’s a list with one item, and `a` refers to it.', '`b` refers to the same list. Nothing is copied.', '`append()` changes the list itself. Both names still refer to it, so both of them see the cake.', 'It prints `[\'tea\', \'cake\']`, although nobody touched `a`.'] },
  copy: { code: 'a = ["tea"]\nb = a.copy()\nb.append("cake")\nprint(a)', says: ['Run the first line.', 'There’s a list with one item, and `a` refers to it.', '`a.copy()` makes a new list with the same items, and `b` refers to the new one.', 'Only the list of `b` changes.', 'It prints `[\'tea\']`. The list of `a` is still the same.'] },
};
function shared() {
  const box = h('div', {}), tabs = Object.entries({ same: 'b = a', copy: 'b = a.copy()' }).map(([k, t]) => h('button', { type: 'button', class: 'py-idea', onclick: () => set(k) }, colours(t))), set = (k) => {
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(['same', 'copy'][i] === k))); const way = WAYS[k], one = k === 'same', vals = ['["tea"]', '["tea"]'], see = threads({ names: ['a', 'b'], values: one ? vals.slice(0, 1) : vals, hidden: [0, 1], label: 'Two names and the lists they refer to' }), code = listing(way.code), rows = [...code.querySelectorAll('.py-l')], tell = h('div', { 'aria-live': 'polite' }); let step = 0;
    const draw = () => { rows.forEach((r, i) => { r.classList.toggle('done', i < step); r.classList.toggle('lit', i === step - 1); }); tell.replaceChildren(T(way.says[step])); press.textContent = step < 4 ? 'Run the next line' : 'Start again'; }, go = () => { if (step === 4) return set(k); step++; draw(); if (step === 1) see.tie('a', 0); if (step === 2) see.tie('b', one ? 0 : 1); if (step === 3) see.change(one ? 0 : 1, '["tea", "cake"]'); if (step === 4) see.mark(0, 'right'); }, press = btn('Run the next line', go);
    draw(); box.replaceChildren(h('div', { class: 'py-tied' }, code, see, h('div', { class: 'py-tell' }, tell, press)));
  };
  set('same'); return h('div', { class: 'py-shared' }, h('div', { class: 'py-ideas no-voice', role: 'group', 'aria-label': 'What stands in line 2' }, tabs), box);
}

/* the game: choose the container, and see if the program works with it */
const PARTS = [
  { say: 'A bus tour. The order of the stops counts, and one more is added on the way. Which container fits?', code: 'stops = ?\nstops.append("Harbour")\nprint(stops[0], "to", stops[2])', opts: ['["Museum", "Market"]', '("Museum", "Market")', '{"Museum", "Market"}'], want: 'Museum to Harbour', good: 'A list has an order, and it can grow.' },
  { say: 'Everybody gets one letter, even if they signed up twice. Which container does that by itself?', code: 'guests = ?\nprint(len(guests), "letters")', opts: ['["Ana", "Omar", "Ana"]', '("Ana", "Omar", "Ana")', '{"Ana", "Omar", "Ana"}'], want: '2 letters', miss: 'That’s one letter too many: Ana is in there twice.', good: 'A set keeps every value only once.' },
  { say: 'In a theatre, a seat has a row and a number. It should be the key of a dictionary.', code: 'seat = ?\nbooked = {seat: "Ana"}\nprint(booked[seat])', opts: ['["F", 7]', '("F", 7)', '{"F", 7}'], want: 'Ana', good: 'A key has to be **hashable**, so it must not change. Of the three, only the tuple is immutable.' },
  { say: 'Who came on both days? Write one line that makes the set `both`. Turn the lists into sets first.', type: '', given: { monday: ['Ana', 'Omar', 'Mei', 'Chen'], friday: ['Mei', 'Zoe', 'Chen'] }, tail: '\nprint(sorted(both))', text: "['Chen', 'Mei']", keep: 2, signs: '"(){}=&|-', miss: 'Those aren’t the people who came on both days. The sign for the intersection is `&`.', model: 'both = set(monday) & set(friday)', good: '`set(monday) & set(friday)`: without sets, you’d need a loop in a loop.' },
  { say: 'The plan changes, but the backup should stay as it was. Repair one line.', type: 'plan = ["Museum", "Market"]\nbackup = plan\nplan.append("Harbour")\nprint(backup)', text: "['Museum', 'Market']", keep: 5, signs: '"()=[].,:', async check(r, code) { return /append/.test(code) && /print\(backup\)/.test(code) ? '' : 'The plan still has to get the harbour, and `backup` is what’s printed. Change only line 2.'; }, miss: '`plan` and `backup` are two names for one list. Line 2 has to make a copy.', model: 'plan = ["Museum", "Market"]\nbackup = plan.copy()\nplan.append("Harbour")\nprint(backup)', good: '`plan.copy()` makes a new list. `list(plan)` and `plan[:]` do it as well.' },
];
function choose(f, p, done) {
  const code = listing(p.code), rows = [...code.querySelectorAll('.py-l')], start = p.code.split('\n')[0].split('?')[0], out = h('div', { class: 'py-out', 'aria-live': 'polite' }); let busy = false, over = false;
  const put = (o) => rows[0].replaceChildren(...colours(start), h('span', { class: 'py-slot' }, o ? colours(o) : '?'), '\n'); put('');
  const all = p.opts.map((o) => h('button', { type: 'button', class: 'py-pack' }, h('code', {}, colours(o)))); all.forEach((b, i) => b.addEventListener('click', async () => {
    if (busy || over) return; busy = true; const o = p.opts[i]; put(o); all.forEach((x) => { x.setAttribute('aria-pressed', String(x === b)); }); out.replaceChildren(); await f.wake(); const r = await run(p.code.replace('?', o)); if (!out.isConnected) return; const said = printed(r).trim(), bad = errorBox(r), ok = !bad && said === p.want;
    out.replaceChildren(...[said && h('div', { class: 'py-line', text: said }), bad].filter(Boolean)); b.classList.add(ok ? 'good' : 'bad'); busy = false; if (!ok) return f.lose(bad ? 'This container can’t do that. Read what Python says, and take another one.' : p.miss || 'It runs, but it prints something else than it should.'); over = true; all.forEach((x) => { x.disabled = true; }); f.win(p.good); f.next('Next one', done);
  }));
  f.show(h('div', { class: 'py-choose' }, code, h('p', { class: 'py-want' }, 'It should print ', h('b', { text: p.want })), h('b', { text: 'Pack it into one of these, and Python runs the program' }), h('div', { class: 'py-packs no-voice', role: 'group', 'aria-label': 'Three containers' }, all), out));
}
function packGame() {
  return game({ id: 'tuples-pack', title: 'Pack it the right way', how: 'A list, a tuple and a set are good at different things. Choose the container, and real Python runs the program with it. In the last two parts, you write the line yourself.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => { if (n === PARTS.length) return f.end(n, 'Everything is well packed!', 'All the programs work, in the end', 'A **list** is ordered and mutable, a **tuple** is ordered and immutable, and a **set** has no order and no duplicates. An assignment doesn’t copy a list: two variables can refer to the same one, so make a copy if you need two.'); f.part(n + 1, PARTS[n].say); (PARTS[n].code ? choose : trial)(f, PARTS[n], () => part(n + 1), n === PARTS.length - 1); }; part(0);
  } });
}
