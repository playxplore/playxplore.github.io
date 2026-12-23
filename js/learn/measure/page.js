// How machines learn, level 2: a machine only sees measurements. The flowers are real (data/iris.json), and all results are worked out in the visitor's browser.
import '../words.js';
import { h, P, block, btn, term } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { flower, KINDS } from '../flower.js';
import { near, tally } from '../near.js';
import { choose } from './choose.js';
import { canopy } from '../jungle.js';

const PARTS = [['Sepal length', 4.3, 7.9], ['Sepal width', 2, 4.4], ['Petal length', 1, 6.9], ['Petal width', 0.1, 2.5]];
const pic = (label, inside) => `<svg viewBox="0 0 320 170" role="img" aria-label="${label}">${inside}</svg>`;
const at = (x, y, inside) => `<g transform="translate(${x} ${y})">${inside}</g>`;
const nums = (x, y, f) => f.slice(0, 4).map((v, i) => `<g transform="translate(${x + i * 47} ${y})"><rect class="gh-tag" x="-21" y="-18" width="42" height="36" rx="4"/><text class="gh-tagged" y="6" text-anchor="middle">${v.toFixed(1)}</text></g>`).join('');

export async function build(root) {
  const { flowers } = await load('iris'), a = flowers[120], b = flowers[7], four = tally(flowers, [0, 1, 2, 3]), one = tally(flowers, [3]);
  const X = (v) => 46 + (v - 1) / 6 * 250, Y = (v) => 146 - v / 2.6 * 128, map = `<path class="gh-axis-line" d="M34 14V150H306"/>`;
  root.append(opening(flowers), h('div', { class: 'gh-sheet' },
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['feature', 'data', 'example', 'label'].map((w) => term(w))),
    block('What does a machine see?', 'Not a flower. It sees a row of numbers. Each number is a [[feature]]: something we chose to measure. Colour, smell, or the place where the flower grew aren’t in our list, so for the machine they don’t exist.',
      h('ol', { class: 'flow', 'aria-label': 'From a flower to numbers in three pictures' }, [
        ['A flower', pic('A flower', at(160, 88, flower(a, 11, { fine: true })))],
        ['Four numbers', pic('The flower as four numbers', at(48, 88, flower(a, 6)) + nums(132, 88, a))],
        ['A place on a map', pic('Two flowers on a map', map + at(X(a[2]), Y(a[3]), flower(a, 4)) + at(X(b[2]), Y(b[3]), flower(b, 4)))],
      ].map(([label, art]) => { const d = h('div', { class: 'art' }); d.innerHTML = art; return h('li', {}, d, h('b', { text: label })); }))),      // our own drawings
    block('The whole table', 'This is what the machine gets: one row for every flower. Here are six of the 150.', table([3, 14, 62, 77, 108, 120].map((i) => flowers[i]))),
    h('div', { class: 'block' }, choose(flowers)),
    block('More isn’t always better', `With all four measurements, our machine names ${four} of the 150 flowers right. With petal width alone, it’s ${one}. One good measurement does nearly all the work. In real projects, people spend a lot of time on exactly this question: what should we measure?`),
    block('Three quick questions', null, questions('measure', [
      { q: 'Two irises differ only in their smell. What does our machine see?', a: 1, pic: pic('Two flowers with the same shape', at(100, 86, flower(a, 8)) + at(220, 86, flower(a, 8))), o: ['A small difference', 'No difference at all', 'It asks us about the smell'], why: 'Smell isn’t one of our four measurements. What nobody measures, the machine can’t know.' },
      { q: 'You want to guess how long a train ride takes. Which feature helps most?', a: 2, pic: pic('A line between two stations', '<path class="gh-cut" d="M58 86H262"/><circle class="gh-stopper" cx="58" cy="86" r="12"/><circle class="gh-stopper" cx="262" cy="86" r="12"/>'), o: ['The colour of the train', 'The name of the driver', 'The distance'], why: 'A good feature has something to do with the answer. The colour of a train doesn’t make it faster.' },
      { q: 'Why did a dice roll name about one flower in three?', a: 0, pic: pic('A dice', '<rect class="gh-dice" x="118" y="43" width="84" height="84" rx="14"/>' + [[140, 65], [180, 65], [160, 85], [140, 105], [180, 105]].map(([x, y]) => `<circle class="gh-pip" cx="${x}" cy="${y}" r="8"/>`).join('')), o: ['There are three kinds, so blind guessing gets about a third', 'A dice knows a little about flowers', 'The dice was broken'], why: 'The dice has nothing to do with the flower. With three kinds of 50 flowers each, pure luck gets about 50 of 150.' },
    ])),
    P('The flowers are real. Edgar Anderson measured them, and R. A. Fisher published the list in 1936. The machine on this page names each flower by looking at the most similar ones among the other 149. How that works is what level 3 is about. The dice is thrown by your browser, new every time.', 'source')));
}

const table = (rows) => h('div', { class: 'gh-table' }, h('table', {}, h('thead', {}, h('tr', {}, ['', ...PARTS.map((p) => p[0]), 'Kind'].map((t) => h('th', { scope: 'col', text: t })))),
  h('tbody', {}, rows.map((f) => { const d = h('td', {}); d.innerHTML = `<svg viewBox="-26 -26 52 52" width="44" height="44" aria-hidden="true">${flower(f, 3)}</svg>`; return h('tr', {}, d, f.slice(0, 4).map((v) => h('td', { text: v.toFixed(1) })), h('td', { text: KINDS[f[4]] })); }))));

// four sliders grow a flower, and the most similar real one gives it its name
function opening(flowers) {
  const now = flowers[120].slice(0, 4), draw = h('div', { class: 'gh-plot gh-grow' }), says = h('p', { class: 'gh-note', role: 'status' });
  const rows = PARTS.map(([name, lo, hi], i) => { const v = h('b'), r = h('input', { type: 'range', min: lo, max: hi, step: 0.1, 'aria-label': `${name} in centimetres`, oninput: () => { now[i] = +r.value; show(); } }); return { v, r, el: h('label', { class: 'gh-dialrow' }, h('span', { text: name }), v, r) }; });
  const show = () => {
    const kin = near(flowers, now, [0, 1, 2, 3], 1)[0], same = [0, 1, 2, 3].every((i) => Math.abs(kin[i] - now[i]) < 0.01);
    rows.forEach((x, i) => { x.v.textContent = `${now[i].toFixed(1)} cm`; x.r.value = now[i]; });
    draw.innerHTML = `<svg viewBox="-230 -215 460 400" role="img" aria-label="An iris drawn from your four numbers">${flower([...now, kin[4]], 25, { fine: true })}</svg>`;
    says.replaceChildren(same ? 'This is a real flower from our list, a ' : 'The most similar of our 150 real flowers is a ', h('b', { text: KINDS[kin[4]] }), '.');
  };
  show();
  return h('section', { class: 'gh-open' }, canopy(),
    h('div', {}, h('h1', { text: 'Flowers become numbers' }), P('A machine can’t look at a flower. It gets four numbers. Change them and watch the flower they describe.', 'lede'), h('div', { class: 'gh-dials' }, rows.map((x) => x.el)),
      btn('Show me a real flower', () => { const f = flowers[Math.floor(Math.random() * 150)]; f.slice(0, 4).forEach((v, i) => { now[i] = v; }); show(); }, 'go')), h('div', {}, draw, says));
}
