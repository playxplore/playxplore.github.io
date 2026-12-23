// How machines learn, level 1: rules or examples? The flowers are real (data/iris.json), and the machines learn in the visitor's browser.
import '../words.js';
import { h, P, block, btn, term, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { flower } from '../flower.js';
import { cuts } from '../line.js';
import { line } from './line.js';
import { canopy } from '../jungle.js';

const PARTS = [['Sepal length', 'If the sepal is longer than', 4.6, 8.2], ['Sepal width', 'If the sepal is wider than', 1.8, 4.1], ['Petal length', 'If the petal is longer than', 2.7, 7.2], ['Petal width', 'If the petal is wider than', 0.8, 2.7]];
const pic = (label, inside) => `<svg viewBox="0 0 320 170" role="img" aria-label="${label}">${inside}</svg>`;
const at = (x, y, inside) => `<g transform="translate(${x} ${y})">${inside}</g>`;
const tag = (x, y, text, w = 88) => `<g transform="translate(${x} ${y})"><rect class="gh-tag" x="${-w / 2}" y="-15" width="${w}" height="30" rx="4"/><text class="gh-tagged" y="6" text-anchor="middle">${text}</text></g>`;

export async function build(root) {
  const { flowers } = await load('iris'), hard = flowers.filter((f) => f[4]), [set, ver, vir] = [flowers[7], flowers[62], flowers[120]];
  root.append(opening(hard), h('div', { class: 'gh-sheet' },
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['iris', 'machine learning', 'example', 'label', 'learned rule'].map((w) => term(w))),
    block('Why not just write the rule?', 'For a door that opens at 8 o’clock, you write a rule and you’re done. But how do you write down what makes a face look like your sister’s? You know it when you see it, and still you can’t say how. [[machine learning|Machine learning]] is for exactly those problems: you collect examples, and the machine looks for the rule.',
      h('ol', { class: 'flow', 'aria-label': 'Machine learning in three pictures' }, [
        ['Examples: flowers with names', pic('Three flowers with name tags', at(62, 66, flower(set, 7.4)) + at(160, 66, flower(ver, 7.4)) + at(258, 66, flower(vir, 7.4)) + tag(62, 140, 'setosa') + tag(160, 140, 'versicolor') + tag(258, 140, 'virginica'))],
        ['Learning: the machine moves its line', pic('A line between two groups of dots', [[60, 118], [88, 96], [102, 126], [126, 104]].map(([x, y]) => at(x, y, flower(ver, 2.6))).join('') + [[196, 62], [222, 40], [240, 74], [266, 50]].map(([x, y]) => at(x, y, flower(vir, 2.6))).join('') + '<path class="gh-old" d="M58 24L216 152"/><path class="gh-cut" d="M108 18L226 150"/>')],
        ['A new flower gets its name', pic('A flower without a name, and the answer', at(84, 82, flower(vir, 8.6)) + '<path class="gh-cut" d="M158 82H196M186 72l11 10-11 10"/>' + tag(256, 82, 'virginica', 96))],
      ].map(([label, art]) => { const a = h('div', { class: 'art' }); a.innerHTML = art; return h('li', {}, a, h('b', { text: label })); }))),      // our own drawings
    h('div', { class: 'block' }, line(flowers)),
    block('Four ways to learn', 'You just used the first way. The course shows you all four, with the same flowers.', ways(ver, vir)),
    block('Three quick questions', null, questions('rules', [
      { q: 'What does the machine get in machine learning?', a: 1, pic: pic('Two flowers with name tags', at(100, 66, flower(ver, 7.6)) + at(220, 66, flower(vir, 7.6)) + tag(100, 142, 'versicolor') + tag(220, 142, 'virginica')), o: ['A finished rule', 'Examples, and it looks for the rule itself', 'Nothing at all'], why: 'That’s the turn: people collect the examples, and the machine finds a rule that fits them.' },
      { q: 'Which job needs no machine learning?', a: 0, pic: pic('A clock', '<circle class="gh-dial" cx="160" cy="85" r="58"/><path class="gh-cut" d="M160 85V46M160 85l-26 15"/>'), o: ['Turning on a lamp at 8 o’clock', 'Recognising a voice', 'Finding spam'], why: 'You can write down “at 8 o’clock, turn it on”. If a rule is that easy, just write it.' },
      { q: 'No straight line got all 100 flowers right. Why not?', a: 2, pic: pic('Two kinds of flowers that overlap', [[92, 104, ver], [124, 88, ver], [150, 100, ver], [170, 76, ver], [146, 68, vir], [184, 92, vir], [204, 62, vir], [236, 70, vir]].map(([x, y, f]) => at(x, y, flower(f, 3.4))).join('') + '<path class="gh-cut" d="M128 26L200 148"/>'), o: ['The machine was too slow', 'Somebody measured badly', 'The two kinds overlap: some flowers look like the other kind'], why: 'Some virginicas are as small as a versicolor. No line can separate them with these two measurements, and that’s normal for real data.' },
    ])),
    P('The flowers are real. The botanist Edgar Anderson measured them, and R. A. Fisher published the list in 1936. We draw every flower from its four measurements. The colours are ours, so that you can tell the kinds apart. The machines here are tested on the same flowers they learned from. That’s a bit too kind to them, and level 7 shows a fairer way.', 'source')));
}

// a rule with one measurement: versicolor stands above the line, virginica hangs below it, and the cut goes through both
function opening(hard) {
  const slim = innerWidth < 640, W = slim ? 360 : 620, H = slim ? 330 : 440, L = 16, R = 16, mid = H / 2 - 4, cm = slim ? 1.05 : 1.6;
  let j = 0, cut = 7.2, turn = 0;
  const plot = h('div', { class: 'gh-plot' }), said = h('p', { class: 'gh-rule' }), count = h('p', { class: 'gh-score no-voice', role: 'status' }), note = h('p', { class: 'gh-note', role: 'status' });
  const range = h('input', { type: 'range', step: 0.1, 'aria-label': 'Where your rule cuts, in centimetres', oninput: () => { turn++; cut = +range.value; note.textContent = ''; draw(); } });
  const chips = PARTS.map(([name], i) => h('button', { type: 'button', class: 'gh-chip', text: name, onclick: () => { turn++; note.textContent = ''; pick(i); } }));
  const X = (v) => L + 8 + (v - PARTS[j][2]) / (PARTS[j][3] - PARTS[j][2]) * (W - L - R - 16);
  const right = (f) => (f[j] > cut ? 2 : 1) === f[4];
  let spots = [], bar;
  // the flowers of one measurement: those with the same value stand on top of each other
  const plant = () => {
    const seen = {}, pile = (f) => { const k = `${f[4]}|${f[j]}`; seen[k] = (seen[k] || 0) + 1; return seen[k]; };
    const all = hard.map((f) => [f, pile(f)]), top = Math.max(...Object.values(seen)), step = Math.min(slim ? 15 : 21, (mid - 50) / top);
    const [lo, hi] = PARTS[j].slice(2), ticks = []; for (let v = Math.ceil(lo * 2) / 2; v <= hi; v += 0.5) if (!slim || Number.isInteger(v)) ticks.push(v);
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="100 irises, sorted by ${PARTS[j][0].toLowerCase()}. Versicolor above the line, virginica below it."><text class="gh-kind k1" x="${L}" y="26">versicolor</text><text class="gh-kind k2" x="${L}" y="${H - 14}">virginica</text><g class="gh-side"><rect class="s1" y="0" height="${H}" x="0"/><rect class="s2" y="0" height="${H}"/></g><path class="gh-axis" d="M${L} ${mid}H${W - R}"/>${ticks.map((v) => `<text class="gh-tick" x="${X(v)}" y="${mid + 5}" text-anchor="middle">${v}</text>`).join('')}${all.map(([f, n]) => `<g class="gh-spot" transform="translate(${X(f[j]).toFixed(1)} ${(f[4] === 1 ? mid - 4 - n * step : mid + 4 + n * step).toFixed(1)})">${flower(f, cm)}</g>`).join('')}<g class="gh-bar"><path class="gh-cut" d="M0 8V${H - 8}"/></g></svg>`;
    spots = [...plot.querySelectorAll('.gh-spot')].map((el, i) => ({ el, f: all[i][0] })); bar = plot.querySelector('.gh-bar');
  };
  const draw = () => {
    const x = X(cut), n = hard.filter(right).length; bar.setAttribute('transform', `translate(${x} 0)`);
    const [a, b] = plot.querySelectorAll('.gh-side rect'); a.setAttribute('width', Math.max(0, x)); b.setAttribute('x', x); b.setAttribute('width', Math.max(0, W - x));
    for (const s of spots) s.el.classList.toggle('off', !right(s.f));
    said.replaceChildren(`${PARTS[j][1]} `, h('b', { text: `${cut.toFixed(2).replace(/0$/, '')} cm` }), ', it’s a virginica.'); count.replaceChildren(h('b', { text: String(n) }), ' of 100 right');
  };
  const pick = (i, to) => { j = i; const [, , lo, hi] = PARTS[i]; range.min = lo; range.max = hi; cut = to ?? Math.round((lo + (hi - lo) * 0.8) * 10) / 10; range.value = cut; chips.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i))); plant(); draw(); };

  // the machine's way: try every cut of every measurement, keep the best
  const search = async () => {
    const mine = ++turn, tried = PARTS.map((_, i) => cuts(hard.map((f) => [f[i], f[4] - 1]))), n = tried.flat().length; let best = { right: 0 };
    note.textContent = 'The machine tries every rule …';
    for (const [i, list] of tried.entries()) {
      if (!calm()) pick(i, list[0].at);
      for (const c of list) { if (c.right > best.right) best = { ...c, i }; if (calm()) continue; cut = c.at; draw(); await new Promise((ok) => setTimeout(ok, 38)); if (mine !== turn || !plot.isConnected) return; }
    }
    pick(best.i, best.at); range.value = best.at; play('good'); note.textContent = `It tried ${n} rules and kept the best one: ${best.right} of 100 right. Nobody told it which measurement to use.`;
  };
  pick(0);
  return h('section', { class: 'gh-open' }, canopy(),
    h('div', {}, h('h1', { text: 'Rules or examples?' }), P('Here are 100 real irises of two kinds that look almost the same. Write one rule that tells them apart: choose a measurement, then move the line.', 'lede'),
      h('div', { class: 'gh-chips', role: 'group', 'aria-label': 'Measurement' }, chips), said, range, count, btn('Let the machine look', search, 'go')), h('div', {}, plot, note));
}

// the four ways of learning, one card each
const ways = (ver, vir) => h('ul', { class: 'gh-ways' }, [
  ['Supervised', 'Flowers with name tags. The machine learns to give the right name.', 'Levels 3 to 7', at(100, 62, flower(ver, 6.4)) + at(220, 62, flower(vir, 6.4)) + tag(100, 136, 'versicolor') + tag(220, 136, 'virginica')],
  ['Unsupervised', 'No name tags at all. The machine finds out which flowers belong together.', 'Levels 8 and 9', '<circle class="gh-group" cx="98" cy="88" r="62"/><circle class="gh-group" cx="226" cy="82" r="62"/>' + [[76, 66], [118, 82], [88, 118], [204, 58], [250, 76], [216, 112]].map(([x, y]) => at(x, y, `<g class="gh-plain">${flower(x < 150 ? ver : vir, 3.4)}</g>`)).join('')],
  ['Reinforcement', 'Nobody shows how. A bee tries something, and nectar tells it when it did well.', 'Level 10', '<path class="gh-way" d="M52 128C90 40 130 150 168 92S226 60 244 66"/>' + at(262, 62, flower(vir, 5.6)) + '<g transform="translate(52 126) rotate(-24)"><ellipse class="gh-wing" cx="-3" cy="-13" rx="8" ry="13"/><ellipse class="gh-wing" cx="9" cy="-12" rx="7" ry="11"/><ellipse class="gh-bee" rx="17" ry="10"/><path class="gh-stripe" d="M-6 -9V9M2 -10V10M10 -8V8"/></g>'],
  ['Self-supervised', 'A part is covered, and the machine guesses it. The data itself knows the answer.', 'Level 11', at(112, 84, flower(vir, 8)) + '<rect class="gh-cover" x="176" y="58" width="104" height="52" rx="6"/><text class="gh-ask" x="228" y="93" text-anchor="middle">? cm</text>'],
].map(([name, text, where, art]) => { const a = h('div', { class: 'art' }); a.innerHTML = pic(name, art); return h('li', {}, a, h('h3', { text: name }), h('p', { text }), h('small', { text: where })); }));
