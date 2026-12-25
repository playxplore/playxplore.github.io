// Python basics, level 3: every value has a type. A string and a number aren't the same, even if they look alike.
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, T, desk, lab, repairs, frame, run, errorBox, printed, skinOf, colours, pic, card, paper, at, real } from '../kit.js';

const FIRST = 'width = 2\nband("orange", width)\nband("black", 1)\nband("orange", width + 2)\nband("black", 1)\nband("orange", width * 3)', widths = (r) => skinOf(r).bands.map(([, w]) => w);
export async function build(root) {
  root.append(opening({
    title: 'Strings and numbers', lede: 'A band can also have a width. That’s a number, so it has no quotation marks, and Python can calculate with it.',
    desk: { code: FIRST, label: 'A program that works out how wide the bands are', keep: 6, signs: '"()=+*/', cls: 'main', quests: [
      { say: 'Press **Run**. The second argument, behind the comma, says how wide the band is.', ok: (r) => !r.error },
      { say: 'Change only the number in line 1. All the orange bands change with it.', ok: (r) => !r.error && widths(r).length > 2 && widths(r)[0] !== 2 },
      { say: 'Now put that number in quotation marks: `width = "2"`. Why does Python stop?', ok: (r) => /number/.test(r.error?.says || '') },
      { say: 'It was a string that only looks like a number. Convert it: `width = int("2")`', ok: (r, code) => !r.error && /\bint\s*\(\s*["']/.test(code) },
      { say: 'Let Python calculate the last width. `*` means times, `/` means divided by. Try `5 / 2`.', ok: (r, code) => !r.error && /\d\s*\/\s*\d|\w\s*\/\s*\d/.test(code) },
    ], fin: 'Two and a half: that’s a float, a number with a decimal point. Now make the bands as wide as you like.' },
  }), sheet(
    words('type', 'string', 'int', 'float', 'comment'),
    cinema('numbers', 'Strings and numbers', 40),
    block('What the plus sign does', 'That depends on the types beside it. Tap the lines, and see what Python makes of them.', lab({ value: true, code: '"3" + "4"', signs: '"()+*/', ideas: ['3 + 4', '"3" + "4"', '"3" + 4', '"ha" * 3', '7 / 2', 'int("3") + 4', 'str(3) + "4"'], says: {
      '3 + 4': 'Two numbers: Python adds them up.', '"3" + "4"': 'Two strings: Python joins them. It doesn’t care that there are digits in them.', '"3" + 4': 'One string and one number: Python could join or add, and it never guesses. So it stops.', '"ha" * 3': 'A string times a number: the string is repeated.', '7 / 2': 'The sign `/` always gives a float. Even `8 / 2` is `4.0`.', 'int("3") + 4': '`int()` converts the string to a whole number. Now Python can add.', 'str(3) + "4"': '`str()` goes the other way: it converts the number to a string.',
    } })),
    block('Three types', 'Every value has a type, and Python always knows which one.', h('div', { class: 'py-kinds' }, [['"14"', 'str, a string', 'For everything that you read and don’t calculate with: names, sentences, and phone numbers, too.'], ['14', 'int, a whole number', 'For counting: guests, days, pages. It’s short for integer.'], ['14.5', 'float, with a decimal point', 'For measuring and for averages. Python always writes a point, never a comma.']].map(([v, name, t]) => h('div', {}, h('code', { class: 'py-kind' }, colours(v)), h('h3', { text: name }), T(t))))),
    block('Split the bill', 'Three friends had dinner. Python adds the tip and divides by three. Try it with your own numbers. Everything behind a `#` is a **comment**, a note for people. Python skips it.', desk({ code: 'bill = 84.5    # what the receipt says\ntip = 8\npeople = 3\neach = (bill + tip) / people\nprint("Each of you pays")\nprint(round(each, 2))', label: 'A program that splits a bill', keep: 6, signs: '"()=+*/.', cls: 'slip', note: 'Without `round(each, 2)`, it would print 30.833333333333332. The 2 says how many digits you want behind the decimal point.' })),
    block('What’s left over? // and %', 'A box holds six eggs. `//` divides and gives you only the whole number: that many boxes are full. `%` gives you the **remainder**: that many eggs are left over. Move the slider.', eggs(), T('It works the same way with time: a film of 135 minutes takes `135 // 60` hours and `135 % 60` minutes. That’s 2 hours and 15 minutes.')),
    block('Three lines that don’t do what they should', 'Run them, look at what comes out, and repair them.', repairs([
      { code: 'print("Room " + 12)', want: 'Room 12', good: 'Right. Now there’s a string on both sides of the plus sign.' },
      { code: 'print(4,50 * 2)', want: '9.0', ok: (r) => +printed(r) === 9, good: 'Right. With a comma, Python saw two arguments: 4, and 50 times 2. A float needs a point.' },
      { code: 'print(int("12 eggs") + 1)', want: '13', good: 'Right. `int()` can only read digits. It has no idea what eggs are.' },
    ])),
    h('div', { class: 'block' }, targetGame()),
    block('Three quick questions', null, questions('numbers', [
      { q: 'What does this line print?', a: 1, pic: pic('A program with one line: print, in brackets, the string 2 times 4', card(160, 70, ['print("2" * 4)'], 190, 19)), o: ['8', '2222', 'An error'], why: 'The 2 stands in quotation marks, so it’s a string. Python repeats it four times.' },
      { q: 'How should a program keep a phone number?', a: 0, pic: pic('A sheet of paper with a phone number that begins with two zeros', paper(160, 56, ['Dr. Rao', '0049 30 5550'], 170)), o: ['As a string, because nobody calculates with it', 'As an int, because there are only digits', 'As a float'], why: 'As a number, it would lose the zeros at its beginning. What you never calculate with is better kept as a string.' },
      { q: '20 people go by taxi, 6 in each one. What does 20 % 6 tell you?', a: 1, pic: pic('Three full taxis with six dots each, and two dots beside them', TAXIS), o: ['How many taxis are full', 'How many people are left over', 'What the ride costs'], why: 'Three taxis are full, that’s 20 // 6. Two people are left over: that’s the remainder, 20 % 6.' },
    ])), real('The bill, the eggs and the other examples are made up.')));
}
const TAXIS = [0, 1, 2].map((i) => at(18 + i * 82, 62, `<rect width="72" height="46" rx="7" fill="#2a1126"/>${[0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${16 + (k % 3) * 20}" cy="${15 + (k > 2) * 17}" r="6" fill="#ffd166"/>`).join('')}`)).join('') + [0, 1].map((k) => `<circle cx="${276 + k * 20}" cy="86" r="7" fill="#2a1126"/>`).join('');

/* eggs in boxes of six */
const EGG = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="10.5" ry="13.5" fill="#e6d6bd"/><ellipse cx="-1.2" cy="-1.6" rx="9" ry="11.6" fill="#f7ecd9"/><ellipse cx="-3.4" cy="-5" rx="3.4" ry="4.4" fill="#fffaf1"/></g>`;
const BOX = (n) => `<svg class="box" width="104" height="78" viewBox="0 0 104 78" aria-hidden="true"><rect y="4" width="104" height="74" rx="10" fill="#7c2f1b" opacity=".3"/><rect width="104" height="74" rx="10" fill="#8e8172"/><rect x="2.5" y="2.5" width="99" height="69" rx="8" fill="#a99b8a"/>${[0, 1, 2, 3, 4, 5].map((i) => { const x = 20 + (i % 3) * 32, y = 21 + (i > 2) * 32; return `<circle cx="${x}" cy="${y}" r="13.5" fill="#776a5c"/><circle cx="${x}" cy="${y + 1.5}" r="12" fill="#5f5449"/>${i < n ? EGG(x, y) : ''}`; }).join('')}</svg>`;
function eggs() {
  const lay = h('div', { class: 'py-lay', role: 'img' }), a = h('div', {}), b = h('div', {}), slide = h('input', { type: 'range', min: 1, max: 35, value: 20, 'aria-label': 'Number of eggs', oninput: () => draw() }), name = h('span', {});
  const draw = () => { const n = +slide.value, full = Math.floor(n / 6), rest = n % 6; name.textContent = `${n} ${n === 1 ? 'egg' : 'eggs'}`; lay.innerHTML = Array.from({ length: full }, () => BOX(6)).join('') + (rest ? `<svg width="${rest * 30 + 6}" height="40" viewBox="0 0 ${rest * 30 + 6} 40" aria-hidden="true">${Array.from({ length: rest }, (_, i) => `<ellipse cx="${19 + i * 30}" cy="32" rx="12" ry="4" fill="#7c2f1b" opacity=".3"/>${EGG(17 + i * 30, 19, [8, -14, 20, -6, 12][i])}`).join('')}</svg>` : ''); lay.setAttribute('aria-label', `${full} full boxes, and ${rest} eggs left over`); a.replaceChildren(...colours(`${n} // 6`), ` → ${full}`, h('small', { text: full === 1 ? 'box is full' : 'boxes are full' })); b.replaceChildren(...colours(`${n} % 6`), ` → ${rest}`, h('small', { text: rest === 1 ? 'egg is left over' : 'eggs are left over' })); };
  draw(); return h('div', { class: 'py-eggs no-voice' }, lay, h('div', { class: 'py-sums' }, h('label', {}, name, slide), a, b));
}

/* the game: convert the values and choose the operator, until the result is the one you want */
const PARTS = [
  { say: 'You have a string and a number. Hit all four targets, in any order. You can convert each value, and you choose the operator.', a: '"3"', b: '4', ops: ['+', '*'], goals: ['7', '"34"', '12', '"3333"'], good: 'The same two values, and four results. The types decide what `+` and `*` do.' },
  { say: 'Now there’s a decimal point in the string. Watch the types of the targets: with a point it’s a float, without one it’s an int or a string.', a: '"7.5"', b: '2', ops: ['+', '*', '/'], goals: ['9.5', '"7.52"', '3.75', '"7.57.5"'], good: '`float()` reads the point. `int("7.5")` would be a ValueError, because that isn’t a whole number.' },
  { say: '20 people, 6 seats in each car. How many cars are full, and how many people are left over? And how do you get the text at the end?', a: '20', b: '"6"', ops: ['+', '/', '//', '%'], goals: ['3', '2', '"206"'], good: '`//` gives the whole number, and `%` gives the remainder. You’ll need both again and again.' },
];
const WAYS = ['', 'int', 'float', 'str'], NAMES = { str: 'string', int: 'int', float: 'float' }, typeOf = (v) => (/^["']/.test(v) ? 'str' : /[.]/.test(v) ? 'float' : 'int');
function aim(f, p, done, last) {
  const set = { a: '', b: '', op: p.ops[0] }, hit = new Set(), line = h('span', {}), says = h('small', { 'aria-live': 'polite', text: 'Press Run, and Python works it out.' }), out = h('div', { class: 'py-out' }), goals = p.goals.map((g) => h('li', {}, h('span', {}, colours(g)), h('small', { text: NAMES[typeOf(g)] }))), side = (k) => (set[k] ? `${set[k]}(${p[k]})` : p[k]); let busy = false;
  const dial = (k, title, list, cls) => { const all = list.map((x) => h('button', { type: 'button', onclick: () => { set[k] = x; draw(); } }, colours(k === 'op' ? x : x ? `${x}(${p[k]})` : p[k]))); return { el: h('fieldset', {}, h('legend', { text: title }), h('div', { class: cls }, all)), draw: () => all.forEach((b, i) => b.setAttribute('aria-pressed', String(list[i] === set[k]))) }; };
  const dials = [dial('a', 'First value', WAYS), dial('op', 'Operator', p.ops, 'ops'), dial('b', 'Second value', WAYS)], code = () => `${side('a')} ${set.op} ${side('b')}`, draw = () => { line.replaceChildren(...colours(code())); dials.forEach((d) => d.draw()); says.textContent = 'Press Run, and Python works it out.'; out.replaceChildren(); };
  const press = btn('Run', async () => {
    if (busy) return; busy = true; await f.wake(); const r = await run('', { tests: [code()] }); busy = false; if (!line.isConnected) return; const t = r.tests[0]; if (!t) return f.lose('Python didn’t answer. Please try again.'); if (t.error) { says.textContent = 'An error'; out.replaceChildren(errorBox({ error: { ...t.error, line: null } })); return f.lose(/^TypeError/.test(t.error.says) ? 'Python stopped, because the types don’t fit. Convert one of the two values.' : 'Python stopped, because this value can’t be converted that way. Read what it says.'); }
    out.replaceChildren(); says.replaceChildren('Python says: ', h('code', { text: t.v }), ` (${NAMES[typeOf(t.v)]})`); const i = p.goals.indexOf(t.v); if (i < 0) return f.lose(`That’s ${typeOf(t.v) === 'int' ? 'an' : 'a'} ${NAMES[typeOf(t.v)]}, but \`${t.v}\` isn’t one of the targets.${p.goals.some((g) => +g.replace(/"/g, '') === +t.v.replace(/"/g, '')) ? ' The value looks right, but the type is another one.' : ''}`);
    if (hit.has(i)) return f.say('You’ve hit this one already. The others are still waiting.'); hit.add(i); goals[i].classList.add('hit'); if (hit.size < p.goals.length) { f.good(); return f.say(`**Hit!** \`${code()}\` gives \`${t.v}\`.`, 'yes'); }
    press.disabled = true; f.win(p.good); f.next(last ? 'See how you did' : 'Next one', done);
  }, 'py-run');
  f.show(h('div', { class: 'py-aim' }, h('ul', { class: 'py-goals', 'aria-label': 'The targets' }, goals), h('div', { class: 'py-one' }, line, says), h('div', { class: 'py-dials no-voice' }, dials.map((d) => d.el)), h('div', { class: 'py-row' }, press), out)); draw();
}
function targetGame() {
  return game({ id: 'numbers-target', title: 'Hit the target', how: 'Every value has a type, and you can convert it with int(), float() or str(). Choose how Python should see the two values, choose the operator, and press Run. Real Python works out the result.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => { if (n === PARTS.length) return f.end(n, 'Every target hit!', 'All targets hit, in the end', 'The type decides what an operator does: `+` adds numbers and joins strings. Python never converts a string to a number by itself, so you do it with `int()`, `float()` or `str()`.'); f.part(n + 1, PARTS[n].say); aim(f, PARTS[n], () => part(n + 1), n === PARTS.length - 1); }; part(0);
  } });
}
