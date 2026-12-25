// Python & TypeScript basics, level 9: look at every delivery before it goes into the soup. Pydantic and Zod really decided about every box and every set of rules (data/kitchen-labs.json, tools/kitchen_labs.py).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { race, language, onLanguage, tabs, code } from '../code.js';
import { title, newWords, flow, sheet, panel, spot, movie } from '../level.js';
import { pic, at, words, arrow, pot } from '../draw.js';
import { crate } from '../figures.js';
import { figure, actor } from '../cast.js';
import { number, schema, slip, stamp, switches } from './form.js';
import { rules } from './rules.js';

const card = (x, y, w, t, c = '#fffaf0') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="5" fill="${c}" stroke="#24121a" stroke-width="3"/>${words(0, 6, t, { s: 17 })}</g>`;
export async function build(root) {
  const [data, labs] = await Promise.all([load('kitchen'), load('kitchen-labs')]);
  root.append(...film(['store', 'stall', 'cork']), entrance(labs.door), sheet(
    newWords('validation', 'pydantic', 'zod', 'schema', 'json', 'runtime'),
    movie('kitchen-door', 'Validate your data', 41),
    block('Validation looks at the real data', 'A type checker only reads code. But where data comes in from outside, something has to look at the real values while the program runs. That’s called [[validation]]. In Python, most people use [[pydantic|Pydantic]], in TypeScript [[zod|Zod]]. You write a [[schema]] once, and it checks everything that comes in.',
      flow('Validation in three pictures', [
        ['Data arrives from outside', pic('A closed crate and the doorman', at(84, 92, figure('dog', 'calm'), 0.66), at(224, 96, crate(), 2))],
        ['It doesn’t fit? It stays outside', pic('The doorman says stop', at(84, 92, figure('dog', 'stop'), 0.66), card(238, 60, 128, 'bowls: "two"', '#ff9c86'), card(236, 112, 148, 'a whole number!'))],
        ['It fits? Then you can rely on it', pic('The doorman lets a delivery in', at(84, 92, figure('dog', 'happy'), 0.66), card(238, 60, 128, 'bowls: 2', '#9be08a'), at(238, 122, pot({ done: 1 }), 0.8))],
      ])),
    h('div', { class: 'block' }, rules(labs.door)),
    block('Validation in code', 'The rules are the same in both languages, and both tell you exactly which part doesn’t fit, and why. But look at the second delivery, where the 2 stands in quotes.', race(data, [['Four deliveries', 'door-check', /class Order|z\.object|model_validate_json|safeParse/]])),
    block('In Python and in TypeScript', 'Pydantic is friendly: it turns the text "2" into the number 2, if you don’t forbid it with strict. Zod wants a real number, unless you write z.coerce.number(). One gives you an error to catch, the other can hand you a result with success or an error. And from a Zod schema, you get the type for free: z.infer.', spot(pic('', at(92, 92, figure('dog', 'happy'), 0.66), card(236, 56, 132, '"2" → 2'), card(236, 108, 132, '"2" → no')))),
    block('Where to validate', 'Check at every place where something comes in: answers of an API, files, forms, settings, and above all the answers of an AI. After that, you don’t need to check again: the types are true.', spot(pic('', at(70, 92, crate(), 1.5), arrow(116, 92, 50), at(236, 92, figure('dog', 'calm'), 0.66)))),
    block('Three quick questions', null, questions('door', [
      { q: 'When does Pydantic or Zod look at your data?', a: 1, pic: pic('The doorman at work', at(160, 92, figure('dog', 'calm'), 0.68)), o: ['Before the program starts', 'While it runs, when the data arrives', 'Only when something has crashed'], why: 'A type checker reads the code before. Validation looks at the real data.' },
      { q: 'Somebody orders 500 bowls. The rule only says: a whole number. What happens?', a: 0, pic: pic('A slip with 500 bowls', card(160, 60, 200, '"dish": "ramen"'), card(160, 112, 200, '"bowls": 500')), o: ['It goes through', 'It gets turned away', 'It gets cut down to 20'], why: '500 is a whole number. The schema only knows the rules you give it.' },
      { q: 'Where do you put the check?', a: 2, pic: pic('A crate on its way to the doorman', at(70, 92, crate(), 1.5), arrow(116, 92, 50), at(236, 92, figure('dog', 'stop'), 0.66)), o: ['In every function', 'At the end, before you print', 'Where the data comes in'], why: 'Once is enough, right where it comes in. After that, everybody can rely on it.' },
    ])),
    P(`The deliveries are made up, but the decisions are real: Pydantic ${labs.with.pydantic} and Zod ${labs.with.zod} looked at all twelve boxes with all 64 sets of rules, and the messages are theirs. When a box has several mistakes, you see the first one. The programs ran with Python ${data.with.python} and Node ${data.with.node}. The doorman was painted with an AI, Nano Banana 3.`, 'source')));
}

const BAD = [3, 4, 5, 6, 7, 8], ODD = [9, 11];
// twelve boxes come to the door, and you decide which rules the doorman follows
function entrance(door) {
  const on = new Set(), dog = actor('dog'), hand = h('div', { class: 'kn-hand', 'aria-hidden': 'true' }), pane = h('div'), says = h('p', { class: 'kn-says', role: 'status' }), soup = h('b'), lost = h('b'); let run = 0;
  const all = door.boxes.map((b) => slip(b, 'li')), rack = h('ol', { class: 'kn-rack no-voice', 'aria-label': 'Twelve deliveries' }, all), marks = h('div', { class: 'kn-marks no-voice' }, h('div', { class: 'on' }, h('span', { text: 'Nonsense in the soup' }), soup), h('div', { class: 'on' }, h('span', { text: 'Good ones sent away' }), lost));
  const draw = () => pane.replaceChildren(code(schema(on, language()), language(), on.size ? undefined : /./)), clear = () => { run++; go.disabled = false; rack.classList.remove('busy'); all.forEach((x) => stamp(x, '', '')); hand.replaceChildren(); dog.mood('calm'); soup.textContent = lost.textContent = '–'; draw(); };
  const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 20 : ms));
  const start = async () => {
    clear(); const mine = run, l = language(), row = door[l][number(on)]; let a = 0, b = 0; go.disabled = true; says.textContent = 'The doorman opens one box after the other.'; soup.textContent = lost.textContent = '0';
    for (const [i, x] of all.entries()) {
      const why = row[i], bad = BAD.includes(i); hand.replaceChildren(slip(door.boxes[i])); x.dataset.s = 'now'; dog.mood('calm'); await wait(420); if (mine !== run || !box.isConnected) return;
      if (why) { dog.mood('stop'); stamp(x, bad ? 'out' : 'lost', 'Stays outside', door.words[why]); stamp(hand.firstChild, 'out', 'Stop!'); if (!bad) lost.textContent = ++b; play('tap'); } else { dog.mood('happy'); stamp(x, bad ? 'soup' : 'in', bad ? 'In the soup!' : 'Comes in', !bad && ODD.includes(i) && on.has('whole') ? 'The extra part is dropped' : i === 10 && on.has('whole') ? 'Now it’s the number 3' : ''); stamp(hand.firstChild, 'in', 'Come in!'); if (bad) soup.textContent = ++a; play(bad ? 'bad' : 'tap'); }
      await wait(430); if (mine !== run || !box.isConnected) return;
    }
    go.disabled = false; hand.replaceChildren(); dog.mood(a ? 'calm' : 'happy'); if (!a) play('win', b ? 2 : 3);
    says.textContent = !on.size ? 'Everything came in: pizza, minus zero bowls, 500 bowls, and a text instead of a number. Without rules, a doorman is no use.' : a ? `${a} of 6 bad deliveries ended up in the soup. Look for the orange stamps, and find a rule that keeps them out.` : on.has('only') ? `No nonsense gets in any more. But “no extra parts” is strict: it also sends away a friendly note about onions. Try it without.` : `Perfect! All the nonsense stays outside, and nobody was sent away without a reason${l === 'ts' ? '. Only the "3" in quotes: for Zod, that’s a text and no number' : '. Even the "3" in quotes became a real 3'}.`;
  };
  const change = () => { clear(); says.textContent = on.size ? `${on.size} ${on.size === 1 ? 'rule' : 'rules'} for the door. The code changes with them. Open the door!` : 'No rules at all. What will get into the soup?'; }, pick = switches(on, change), go = btn('Open the door', start, 'go');
  const box = h('section', { class: 'kn-open' }, title('Check it at the door', 'Twelve deliveries, and half of them are nonsense. Choose the rules for the doorman, and see what gets into the soup.'), h('div', { class: 'kn-counter kn-entrance' }, h('div', { class: 'kn-porch' }, dog, hand), h('div', { class: 'kn-code-side' }, h('div', { class: 'kn-bar-top' }, tabs()), pane, pick), h('div', { class: 'kn-controls' }, h('div', { class: 'kn-modes' }, go), marks), panel(says, rack))); clear(); onLanguage(box, change); says.textContent = 'The doorman has no rules yet. Open the door and see what happens.'; return box;
}
