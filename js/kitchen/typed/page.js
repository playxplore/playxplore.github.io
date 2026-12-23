// Python & TypeScript basics, level 8: what types can see, and what they can't. Every word of the checkers and every result is real (data/kitchen-labs.json, tools/kitchen_labs.py).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { race, language, onLanguage, tabs, code } from '../code.js';
import { title, newWords, flow, sheet, panel, spot, movie } from '../level.js';
import { pic, at, words, arrow } from '../draw.js';
import { crate } from '../figures.js';
import { figure, actor } from '../cast.js';
import { inspect } from './inspect.js';

const note = (x, y, w, t, c = '#fffaf0', f = '#24121a') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="5" fill="${c}" stroke="#24121a" stroke-width="3"/>${words(0, 7, t, { s: 18, f })}</g>`;
export async function build(root) {
  const [data, labs] = await Promise.all([load('kitchen'), load('kitchen-labs')]);
  root.append(...film(['store', 'belt', 'stall']), office(labs), sheet(
    newWords('type', 'type checker', 'type hint', 'runtime', 'json'),
    movie('kitchen-typed', 'What types can do', 31),
    block('An inspector who comes before the guests', 'With types, you write down what you mean: bowls is a whole number, dish is a text. A [[type checker]] reads your code before it runs, and finds every place where that doesn’t fit. It’s fast, it never gets tired, and it finds the mistakes that people overlook.',
      flow('What a type checker does in three pictures', [
        ['You write down what you mean', pic('A label on a jar', note(160, 56, 210, 'bowls: int'), note(160, 112, 210, 'dish: str'))],
        ['The inspector reads the code', pic('An owl with a lantern', at(96, 96, figure('owl', 'lens'), 0.66), note(226, 64, 136, 'price("2")'), note(226, 112, 136, 'price(2)'))],
        ['And finds what doesn’t fit', pic('The owl has found something', at(96, 96, figure('owl', 'alarm'), 0.66), note(226, 64, 136, 'price("2")', '#ff9c86'), note(226, 112, 136, 'price(2)', '#9be08a'))],
      ])),
    h('div', { class: 'block' }, inspect(labs)),
    block('Types don’t stand at the door', 'Both languages throw the types away before the program runs. Python keeps the [[type hint|type hints]] as notes and ignores them. TypeScript cuts them out. So if somebody sends you a text instead of a number, no one says a word. Here it is for real: the checker finds nothing in these programs, and look what they print.', race(data, [['Written in the code', 'typed-bug', /"2"/], ['Sent from outside', 'typed-json', /json\.loads|JSON\.parse/]])),
    block('What to remember', 'Use types everywhere in your own code. They save you hours. But at every place where data comes in from outside, from an API, a file, a form or an AI, you need someone who looks at the real thing. That’s the next level.', spot(pic('', at(84, 96, figure('owl', 'puzzled'), 0.66), at(226, 98, crate(), 1.9), words(226, 48, '?', { s: 34 })))),
    block('Three quick questions', null, questions('typed', [
      { q: 'When does a type checker look at your code?', a: 0, pic: pic('An owl with a lantern', at(160, 96, figure('owl', 'look'), 0.66)), o: ['Before it runs', 'While guests are using it', 'After something has crashed'], why: 'It only reads the code. It never starts it.' },
      { q: 'In Python it says “bowls: int”. Then a text arrives from outside. What does Python do?', a: 2, pic: pic('A closed crate', at(160, 92, crate(), 2.2)), o: ['It stops with a type error', 'It turns the text into a number', 'Nothing. It goes on with the text'], why: 'The note is only for people and for the checker. When the program runs, Python doesn’t look at it.' },
      { q: 'Which mistake can a type checker not find?', a: 1, pic: pic('Two notes', note(160, 56, 220, 'order.dsih'), note(160, 112, 220, 'price(-3)')), o: ['A name that’s spelled wrong', 'A number that makes no sense', 'A value that’s missing'], why: 'Minus three bowls is nonsense, but it’s a number. For the checker, that fits.' },
    ])),
    P(`Everything the inspector says is real. We asked mypy ${labs.with.mypy} for Python and the checker of TypeScript ${labs.with.typescript}, with strict rules, and ran each program with Python ${data.with.python} and Node ${data.with.node}. Other checkers may use other words, or find a little more. The inspector was painted with an AI, Nano Banana 3.`, 'source')));
}

// one small program, five values, two ways in. The inspector reads, then the shop opens
function office(labs) {
  let way = 'code', i = 1, busy = false, run = 0; const star = actor('owl'), bird = h('div', { class: 'kn-owl' }, star), pane = h('div'), says = h('p', { class: 'kn-says', role: 'status' }), check = h('div', { class: 'kn-verdict' }), out = h('div', { class: 'kn-verdict' }), face = (m) => star.mood(m), it = () => labs.types[language()][way][i];
  const chips = h('div', { class: 'kn-values no-voice', role: 'group', 'aria-label': 'What gets handed over' }), draw = () => { chips.replaceChildren(...labs.types[language()].code.map((x, q) => h('button', { type: 'button', class: 'kn-choice', 'aria-pressed': String(q === i), text: x.value, onclick: () => { i = q; reset(); } }))); pane.replaceChildren(code(it().code, undefined, /price\((?!bowls: )|json\.loads|JSON\.parse/)); };
  const reset = () => { run++; busy = false; go.disabled = false; face('look'); check.dataset.s = out.dataset.s = ''; check.replaceChildren(h('small', { text: 'The inspector' }), h('p', { text: '…' })); out.replaceChildren(h('small', { text: 'The program prints' }), h('p', { text: '…' })); draw(); says.textContent = way === 'code' ? 'The value stands right in the code. What will the inspector say?' : 'Now the same value comes from outside, as JSON. For the inspector, the box is closed.'; };
  const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 80 : ms)), start = async () => { if (busy) return; reset(); busy = true; go.disabled = true; const mine = run, x = it(), bad = x.said.length > 0, odd = i !== 0; face('lens'); says.textContent = 'The inspector reads the code, line by line.'; await wait(1300); if (mine !== run || !box1.isConnected) return; check.dataset.s = bad ? 'bad' : 'ok'; check.lastChild.textContent = bad ? x.said[0] : 'Nothing to complain about.'; face(bad ? 'alarm' : 'happy'); play(bad ? 'bad' : 'good'); await wait(1500); if (mine !== run || !box1.isConnected) return; const crash = x.ran.startsWith('crash'); out.dataset.s = crash ? 'bad' : odd && x.ran !== '22.5' && x.ran !== '18' ? 'odd' : 'ok'; out.lastChild.textContent = crash ? x.ran.slice(7) : x.ran; if (!bad && (crash || out.dataset.s === 'odd')) face('puzzled'); play(crash ? 'bad' : 'tap'); busy = false; go.disabled = false;
    says.textContent = !odd ? 'Two bowls, nine each: 18. All is well. Now try another value.' : bad ? `The inspector has seen it before a single guest came. ${crash ? 'Otherwise, the program would have crashed.' : x.ran === '18' ? 'This time it would have worked by luck. TypeScript turned the text into a number.' : 'Otherwise, this would be on the bill, without any error.'}` : way === 'json' ? `The inspector saw nothing, because the value only arrives when the program runs. ${crash ? 'And then it crashed, in front of the guests.' : x.ran === '18' ? 'It worked by luck. TypeScript turned the text into a number.' : x.ran === '22.5' ? 'Two and a half bowls. Nobody complained.' : 'And the wrong result came without any error at all.'}` : 'For TypeScript, two and a half is a number like any other. It has no type for whole numbers.'; };
  const ways = [['code', 'Written in the code'], ['json', 'Comes from outside']].map(([m, t]) => { const b = btn(t, () => { way = m; ways.forEach((q) => q.setAttribute('aria-pressed', String(q.m === way))); reset(); }); b.m = m; b.setAttribute('aria-pressed', String(m === way)); return b; }), go = btn('Inspect, then open the shop', start, 'go');
  const box1 = h('section', { class: 'kn-open' }, title('What types can do', 'An inspector reads your code before the guests come, and finds mistakes you’d never see. But some boxes stay closed for her.'), h('div', { class: 'kn-counter' }, h('div', { class: 'kn-office' }, bird, h('div', { class: 'kn-desk' }, h('div', { class: 'kn-bar-top' }, tabs()), pane), h('div', { class: 'kn-results' }, check, out)), h('div', { class: 'kn-controls' }, chips, h('div', { class: 'kn-modes' }, ways)), panel(says, h('div', { class: 'row' }, go)))); reset(); onLanguage(box1, reset); return box1;
}
