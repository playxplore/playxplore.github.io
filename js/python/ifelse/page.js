// Python basics, level 5: a program looks at something, and decides which lines it does.
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, desk, lab, repairs, frame, editor, errorBox, run, wait, colours, strip, critter, pic, card, at, text, real } from '../kit.js';

const FIRST = 'degrees = 38\nif degrees > 30:\n    paint("cream", "sand")\n    print("Into the shade!")\nelse:\n    paint("black", "gold")\n    print("Nice and warm.")', painted = (r) => r.events.findLast((e) => e.k === 'paint')?.c || [];
export async function build(root) {
  root.append(opening({
    title: 'if, elif and else', light: 'noon', lede: 'It’s noon in the desert. When it gets hotter than 30 degrees, this python wants a light skin. Below that, it wants a dark one. The program decides.',
    desk: { code: FIRST, label: 'A program that decides about the skin', keep: 7, signs: '"()=<>:⇥', cls: 'main', quests: [
      { say: 'Press **Run**. Python checks the condition in line 2, and then it runs only one of the two blocks.', ok: (r) => !r.error },
      { say: 'Change the number in line 1, until the python turns black and gold.', ok: (r) => !r.error && painted(r)[0] === 'black' },
      { say: 'Press **Line by line**. Which lines does Python skip?', ok: (r) => !r.error && r.steps.length > 0 },
      { say: 'A third way: write `elif degrees < 10:` above the `else:`, and below it, indented, a statement of its own.', ok: (r, code) => !r.error && /^elif\b/m.test(code) },
      { say: 'Take the four spaces at the beginning of line 3 away, and run it. What does Python say?', ok: (r) => /^IndentationError/.test(r.error?.says || '') },
    ], fin: 'Those spaces are the indentation. They show Python which lines belong to the `if`. Put them back, and play on.' },
  }), sheet(
    words('condition', 'bool', 'block', 'indentation'),
    cinema('ifelse', 'if, elif and else', 39),
    block('Only one block runs', 'Python checks one condition after the other, from top to bottom. As soon as one is `True`, it runs the block below it and skips the rest. Move the slider.', fork()),
    block('Conditions: True or False', 'A condition is always `True` or `False`. Watch out for `==`: two signs compare two values, one sign is an assignment.', lab({ value: true, given: { age: 18, city: 'Pune' }, code: 'age >= 18', signs: '"()=<>!', ideas: ['age >= 18', 'age > 18', 'age == 18', 'age != 18', 'city == "pune"', 'age > 12 and city == "Pune"', 'age < 12 or age > 65'], says: {
      'age >= 18': '`>=` means: bigger, or exactly the same. So 18 is enough.', 'age > 18': '`>` means: really bigger. 18 isn’t bigger than 18.', 'age == 18': 'Two signs: are both sides the same?', 'age != 18': '`!=` means: not the same.', 'city == "pune"': 'For Python, a capital P and a small p are two different letters.', 'age > 12 and city == "Pune"': 'With `and`, both sides have to be true.', 'age < 12 or age > 65': 'With `or`, one true side is enough. Here both are false.',
    } })),
    block('What does the ticket cost?', 'Children under 6 pay nothing, children under 14 pay 5, and everybody else pays 9. Try 5, 6, 13 and 14: mistakes like to hide right on the border.', desk({ code: 'age = 11\nif age < 6:\n    price = 0\nelif age < 14:\n    price = 5\nelse:\n    price = 9\nprint(f"Age {age}")\nprint(f"Your ticket costs {price}.")', label: 'A program that knows the prices of a cinema', keep: 9, signs: '"()=<>:⇥', cls: 'slip' })),
    block('Three small signs, three big mistakes', 'Each of these programs has one mistake. Run it, read what Python says, and repair it.', repairs([
      { code: 'age = 18\nif age = 18:\n    print("Welcome!")', want: 'Welcome!', good: 'Right. One `=` is an assignment, and two of them compare.' },
      { code: 'seats = 3\nif seats > 0\n    print("Come in!")', want: 'Come in!', good: 'Right. The colon says: here comes the block that belongs to it.' },
      { code: 'is_open = True\nif is_open:\nprint("We are open.")', want: 'We are open.', good: 'Right. The block that belongs to the `if` has to be indented.' },
    ])),
    h('div', { class: 'block' }, gateGame()),
    block('Three quick questions', null, questions('ifelse', [
      { q: 'What does this program print?', a: 0, pic: pic('A program: rain is False. If rain, print Umbrella. Then, not indented, print Shoes', card(160, 36, ['rain = False', 'if rain:', '    print("Umbrella")', 'print("Shoes")'], 220, 16)), o: ['Only Shoes', 'Umbrella and Shoes', 'Nothing at all'], why: 'The condition is False, so Python skips the umbrella. The last line isn’t indented, so it runs in any case.' },
      { q: 'Which line asks if the age is exactly 18?', a: 1, pic: pic('An if with a gap between age and 18', card(160, 70, ['if age ?? 18:'], 180, 21)), o: ['if age = 18:', 'if age == 18:', 'if age => 18:'], why: 'One = is an assignment. Two == compare.' },
      { q: 'A pool is open from 9:00 to 18:00. Which condition is right?', a: 1, pic: pic('A sign: open from 9 to 18', at(160, 44, `<rect x="-78" width="156" height="84" rx="6" fill="#1f6f74"/><rect x="-71" y="7" width="142" height="70" rx="3" fill="none" stroke="#fff3df" stroke-width="2.5"/>${text(0, 34, 'OPEN', 'sign')}${text(0, 62, '9 – 18', 'sign')}`)), o: ['hour > 9 or hour > 18', 'hour >= 9 and hour < 18', 'hour == 9 and hour == 18'], why: 'Both have to be true at the same time: it’s 9 or later, and it isn’t 18 yet.' },
    ])), real('The ticket prices are made up, and real pythons can’t choose their skin.')));
}

/* which way does it go? the lines that are done light up */
const WAYS = [['if degrees > 30:', (d) => d > 30, 'print("Into the shade!")', ['cream', 'sand']], ['elif degrees < 10:', (d) => d < 10, 'print("Too cold to move.")', ['blue', 'white']], ['else:', () => true, 'print("Nice and warm.")', ['black', 'gold']]];
function fork() {
  const small = strip(['black', 'gold', 'black', 'gold'], { over: true, label: 'The python' }), num = h('output', {}), slide = h('input', { type: 'range', min: -5, max: 45, value: 22, 'aria-label': 'Degrees', oninput: () => draw() }), rows = WAYS.flatMap(([a, , b]) => [h('li', {}, h('span', {}, colours(a)), a === 'else:' ? null : h('i', {})), h('li', {}, h('span', {}, colours(`    ${b}`)))]); let old = 2;
  const draw = () => { const d = +slide.value, way = WAYS.findIndex(([, f]) => f(d)); num.replaceChildren(...colours(`degrees = ${d}`)); WAYS.forEach(([a, f], i) => { const li = rows[i * 2], v = li.querySelector('i'); li.className = i <= way ? 'asked' : ''; if (v) { v.className = i > way ? '' : f(d) ? 'yes' : 'no'; v.textContent = i > way ? 'not asked' : f(d) ? 'True' : 'False'; } rows[i * 2 + 1].className = i === way ? 'done' : ''; }); if (way !== old) { old = way; small.home.paint(WAYS[way][3]); } };
  draw(); return h('div', { class: 'py-fork no-voice' }, h('ol', {}, rows), h('div', { class: 'py-dial' }, h('label', {}, num, slide), small));
}

/* the game: write the condition for the gate */
const C = (colour, length) => ({ colour, length }), SKINS = { gold: ['gold', 'brown'], red: ['red', 'black'], black: ['black', 'gray'], green: ['green', 'olive'], white: ['white', 'silver'], blue: ['blue', 'turquoise'] };
const PARTS = [
  { say: 'Only the long ones may come in: let every python through that is longer than 3 metres.', who: [C('red', 2), C('green', 4), C('gold', 3), C('black', 6), C('blue', 1), C('white', 5)], right: (p) => p.length > 3, model: 'length > 3', good: 'Right. The one with exactly 3 metres stays outside, because it isn’t longer than 3.' },
  { say: 'Now it’s about the colour. Let only the golden ones in.', who: [C('gold', 2), C('green', 5), C('gold', 6), C('black', 3), C('red', 4), C('gold', 1)], right: (p) => p.colour === 'gold', model: 'colour == "gold"', good: 'Right. Two signs to compare, and quotation marks around the string.' },
  { say: 'Everybody may come in, except the red ones.', who: [C('red', 5), C('white', 2), C('blue', 4), C('red', 1), C('green', 3), C('gold', 6)], right: (p) => p.colour !== 'red', model: 'colour != "red"', good: 'Right. “Not the same” saves you a long list of all the other colours.' },
  { say: 'Two conditions at once: green, and at least 4 metres long.', who: [C('green', 4), C('green', 2), C('black', 5), C('green', 6), C('gold', 4), C('green', 3)], right: (p) => p.colour === 'green' && p.length >= 4, model: 'colour == "green" and length >= 4', good: 'Right. With `and`, both have to be true. And “at least 4” means that 4 is enough.' },
  { say: 'The last one: black ones may come in, and also everybody who is shorter than 3 metres.', who: [C('black', 6), C('white', 2), C('red', 4), C('black', 1), C('blue', 3), C('gold', 1)], right: (p) => p.colour === 'black' || p.length < 3, model: 'colour == "black" or length < 3', good: 'Right. In everyday language we say “and” here, but for each single python it’s an `or`: one of the two is enough.' },
];
function gateGame() {
  return game({ id: 'ifelse-gate', title: 'Who may come in?', how: 'A condition is True or False. Six pythons wait at the gate, and each has a colour and a length. Write the condition behind the if, and Python checks it for every single one of them. There are five parts.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => {
      if (n === PARTS.length) return f.end(n, 'The right ones came in, every time!', 'The right ones came in, in the end', 'A condition is `True` or `False`. You compare with `==`, `!=`, `<`, `<=`, `>` and `>=`, and you combine conditions with `and` and `or`. Always test a value that lies right on the border: that’s where most mistakes hide.');
      const p = PARTS[n], out = h('div', { class: 'py-out', 'aria-live': 'polite' }), press = btn('Open the gate', () => go(), 'py-run'), ed = editor({ code: '', label: 'The condition behind if', one: true, go: () => go() }); let over = false;
      const cards = p.who.map((w) => { const trail = h('div', { class: 'trail' }, critter(SKINS[w.colour], { long: w.length, size: innerWidth < 600 ? Math.min(0.2, ((innerWidth - 76) / 2 - 16) / 892) : 0.34, label: `A ${w.colour} python, ${w.length} metres long` })), went = h('dd', { class: 'went', text: '' }); return { w, trail, went, li: h('li', {}, trail, h('dl', {}, h('dt', { text: 'colour' }), h('dd', {}, colours(`"${w.colour}"`)), h('dt', { text: 'length' }), h('dd', {}, colours(String(w.length))), went)) }; });
      const go = async () => {
        if (over || press.disabled) return; const rule = ed.code.trim().replace(/^if\s+/, '').replace(/\s*:$/, ''); if (!rule) { f.say('Write a condition first, for example `length > 5`.'); return ed.area.focus(); } press.disabled = true; out.replaceChildren(); await f.wake(); let bad = null, fine = 0; const snakes = cards.map((c) => c.trail.firstElementChild); snakes.forEach((s) => { s.style.transition = 'none'; s.style.transform = ''; });
        for (const c of cards) { c.li.className = ''; c.went.textContent = ''; }
        for (const c of cards) {
          const r = await run(`if ${rule}:\n    come_in = True\nelse:\n    come_in = False`, { given: c.w }); if (!out.isConnected) return; if (r.error || r.halt) { bad = r; break; } const inside = r.vars.find(([k]) => k === 'come_in')[2] === 'True', ok = inside === p.right(c.w); fine += ok; const s = c.trail.firstElementChild; if (inside) { s.style.transition = 'transform .8s ease-in'; s.style.transform = `translateX(${c.trail.clientWidth + 20}px)`; } c.li.className = ok ? 'good' : 'bad'; c.went.textContent = ok ? (inside ? '✓ comes in' : '✓ stays outside') : inside ? '✗ should stay outside' : '✗ should come in'; await wait(170);
        }
        if (bad) { out.append(errorBox({ ...bad, error: { ...bad.error, line: null } })); f.lose('Python can’t work out this condition. Look at what it says, and try again.'); press.disabled = false; return; }
        if (fine < cards.length) { f.lose(fine === cards.length - 1 ? 'Almost. Look at the one with the cross: what’s special about it?' : `${fine} of 6 are right. Read the sentence at the top once more, word by word.`); press.disabled = false; return; } over = true; f.win(p.good); f.next(n === PARTS.length - 1 ? 'See how you did' : 'Next one', () => part(n + 1));
      };
      f.part(n + 1, p.say); f.help(ed, p.model); f.show(h('ul', { class: 'py-gate' }, cards.map((c) => c.li)), h('div', { class: 'py-rule no-voice' }, h('b', { text: 'if' }), ed.el, h('span', { text: ':' }), press), out);
    }; part(0);
  } });
}
