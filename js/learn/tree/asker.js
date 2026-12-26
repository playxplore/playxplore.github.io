// The game of level 5: build a tree with two questions, then compare it with the one the machine finds.
import { h } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { KINDS } from '../flower.js';
import { split, counts, grow, rightIn, leavesOf } from '../branch.js';
import { frame, chips, dial, strip, drawn, key, PARTS } from '../kit.js';
import { draw, asks } from './page.js';

export const asker = (flowers) => game({
  id: 'tree-ask', title: 'Two questions, 150 flowers', how: 'Build your own tree. Choose a measurement, then move the cut until both sides are as clean as possible. You may ask only two questions.',
  start(api) {
    const f = frame(api, 4), tree = { g: flowers }; let mine = 0;
    // choose a question for one group
    const chooser = (g, moved) => {
      let c = 0, cut; const pic = drawn('gh-plot gh-split', ''), sides = h('div', { class: 'gh-sides' }), slot = h('div'), range = () => { const v = g.map((x) => x[c]); return [Math.min(...v), Math.max(...v)]; };
      const show = () => { const s = split(g, c, cut); pic.innerHTML = strip(g, c, cut); sides.replaceChildren(...s.map((x, i) => h('div', {}, h('b', { text: i ? 'Yes' : 'No' }), h('span', { class: 'gh-bar', 'aria-hidden': 'true' }, counts(x).map((n, k) => (n ? h('i', { class: `k${k}`, style: `flex:${n}` }) : null))), h('span', { text: x.length ? counts(x).map((n, k) => (n ? `${n} ${KINDS[k]}` : '')).filter(Boolean).join(', ') : 'nobody' })))); moved({ c, at: cut, sides: s, ok: s.reduce((n, x) => n + Math.max(...counts(x)), 0) }); };
      const pick = (i) => { c = i; const [a, b] = range(); cut = +((a + b) / 2).toFixed(1) + 0.05; slot.replaceChildren(dial('Where to cut', +(a + 0.05).toFixed(2), +(b - 0.05).toFixed(2), 0.1, cut, (v) => `${v.toFixed(2)} cm`, (v) => { cut = +v.toFixed(2); show(); })); show(); };
      const el = h('div', {}, chips('Measurement', PARTS, 0, pick), pic, h('div', { class: 'gh-dials' }, slot), sides, key()); pick(0); return el;
    };
    const one = () => {
      f.part(1, 'First question. One of the three kinds can be separated completely. Find the measurement and the cut that do it.'); let q;
      f.show(chooser(flowers, (x) => { q = x; f.tell(x.ok, 'of 150 right with this question'); }));
      f.next('Ask this question', () => { if (!q.sides.some((s) => s.length === 50 && counts(s).includes(50))) return f.lose(`Not yet: ${q.ok} right. One side should have only one colour, and all 50 flowers of it.`); Object.assign(tree, { c: q.c, at: q.at, no: { g: q.sides[0] }, yes: { g: q.sides[1] } }); f.win(`Perfect. “${asks(q.c, q.at)}” finds every setosa. Now only the two difficult kinds are left.`); f.next('Second question', two); });
    };
    const two = () => {
      f.part(2, 'Second question, for the 100 flowers that are left. They overlap, so it won’t be perfect. Get at least 90 of the 100 right.'); let q; const rest = tree.no.g.length === 100 ? tree.no : tree.yes;
      f.show(chooser(rest.g, (x) => { q = x; f.tell(x.ok, 'of these 100 right'); }));
      f.next('Ask this question', () => { if (q.ok < 90) return f.lose(`${q.ok} of 100. ${q.c < 2 ? 'The sepals of these two kinds look alike. Try the petals.' : 'Right measurement. Now move the cut a little.'}`); Object.assign(rest, { c: q.c, at: q.at, no: { g: q.sides[0] }, yes: { g: q.sides[1] } }); mine = 50 + q.ok; f.win(`${mine} of all 150 right, with only two questions.`); f.next('See what the machine finds', three); });
    };
    const three = () => {
      const t = grow(flowers, 2), it = rightIn(t); f.part(3, `The machine tried every possible cut. Its tree gets ${it}, and yours gets ${mine}. ${mine >= it ? 'You found one of the best trees there are.' : 'The difference is just a few flowers.'} Why did it start with the petals?`); f.tell(mine, `for you, ${it} for the machine`);
      f.show(draw(t)); f.ask([['That split leaves the least mixture', 1], ['Petals come first in the list', 0], ['A person told it to', 0]], (ok) => { f.say(`${ok ? 'Right' : 'No'}. It tried every cut of every measurement, and this one leaves the cleanest groups.`); f.next('One last question', four); });
    };
    const four = () => {
      const t = grow(flowers, 8), least = leavesOf(t).filter((l) => l.g.length < 4).length; f.part(4, `With 8 questions, the machine’s tree gets ${rightIn(t)} of 150. But ${least} of its ${leavesOf(t).length} groups have fewer than four flowers. What do you think of that?`);
      f.ask([['Great: more questions are always better', 0], ['Careful: it may have learned single flowers by heart', 1], ['The tree is broken', 0]], (ok) => { f.say(`${ok ? 'Good instinct' : 'Be careful here'}. A question that’s only about one or two flowers says little about new ones. Level 9, Overfitting, is about exactly that.`); f.next('See the result', () => f.end(4, `${mine} of 150 with two questions`, 'Your tree stands', 'A decision tree learns which questions to ask. The best question is the one that leaves the least mixture. And you can read a small tree from top to bottom.')); });
    };
    one();
  },
});
