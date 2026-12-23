// How machines learn, level 9: fewer numbers, little lost. The machine is js/learn/shadow.js (PCA), and it works live.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { flower } from '../flower.js';
import { centred, total, widest, onto, along } from '../shadow.js';
import { tally } from '../near.js';
import { pic, at, arrow, flow, words, opening, sheet, key } from '../kit.js';
import { cloud } from './cloud.js';
import { shadows } from './shadows.js';

export async function build(root) {
  const { flowers } = await load('iris'), a = flowers[7], c = flowers[120], four = centred(flowers.map((f) => f.slice(0, 4))), dirs = widest(four, 2), two = onto(four, dirs).map((v, i) => [...v, 0, 0, flowers[i][4]]), kept = dirs.reduce((s, d) => s + along(four, d), 0) / total(four) * 100;
  const mug = '<path class="gh-mug" d="M-30 -34H30V34H-30Z"/><path class="gh-cut" d="M30 -18C62 -22 62 24 30 18"/>', round = '<circle class="gh-mug" r="32"/>', box = (x, t) => `<rect class="gh-tag" x="${x}" y="62" width="34" height="34" rx="4"/><text class="gh-tagged" x="${x + 17}" y="85" text-anchor="middle">${t}</text>`;
  const note = h('p', { class: 'gh-note', role: 'status' }), top = cloud(flowers, { start: [0.35, 0.15], turned: (v) => { note.replaceChildren('Your picture keeps ', h('b', { text: `${v.toFixed(0)}%` }), ` of the differences between the flowers. ${v > 97 ? 'Hardly anything is lost.' : v > 80 ? 'Better. Keep turning.' : 'A lot is hidden behind other flowers.'}`); } });
  root.append(
    opening('Four numbers become two', 'Each flower floats at a place given by three of its measurements. A screen is flat, so you always lose something. Turn the cloud until you lose as little as possible.', h('p', { class: 'gh-rule', text: 'Drag the cloud, or use the arrow keys.' }), [top.box, note, key()]),
    sheet(words('dimension', 'pca', 'unsupervised', 'feature'),
      block('A good shadow', 'Hold a mug in front of a lamp. From one side, its shadow is just a circle. From another, you see the handle, and you know it’s a mug. A machine can find the best side by itself: the one where the examples are spread out most. This is called [[pca|PCA]], and it needs no labels.',
        flow('Fewer numbers in three pictures', [['A poor shadow: just a circle', pic('A round shadow', at(160, 86, round))], ['A good one: it’s a mug', pic('The shadow of a mug', at(150, 86, mug))], ['Four numbers become two', pic('Four boxes become two', box(22, '6.9') + box(60, '3.2') + box(98, '5.7') + box(136, '2.3') + arrow(180, 79, 40) + `<rect class="gh-cover" x="234" y="62" width="34" height="34" rx="4"/><rect class="gh-cover" x="272" y="62" width="34" height="34" rx="4"/>`)]])),
      h('div', { class: 'block' }, shadows(flowers)),
      block('Does it really work?', `The machine squeezed all four measurements of every flower into two new numbers. They keep ${kept.toFixed(0)}% of the differences. We tested the neighbours from level 3: with the four old numbers they name ${tally(flowers, [0, 1, 2, 3])} of 150 flowers right, and with the two new ones ${tally(two, [0, 1])}. For maps of words, people squeeze hundreds of numbers into two in a similar way.`),
      block('Three quick questions', null, questions('squeeze', [
        { q: 'What makes a shadow a good one?', a: 1, pic: pic('Two shadows of a mug', at(92, 86, round) + at(212, 86, mug)), o: ['It’s as small as possible', 'You can still see the differences', 'It’s perfectly round'], why: 'The machine looks for the side where the examples are spread out most.' },
        { q: 'Why would you want fewer numbers?', a: 0, pic: pic('Four boxes become two', box(22, '6.9') + box(60, '3.2') + box(98, '5.7') + box(136, '2.3') + arrow(180, 79, 40) + `<rect class="gh-cover" x="234" y="62" width="34" height="34" rx="4"/><rect class="gh-cover" x="272" y="62" width="34" height="34" rx="4"/>`), o: ['To draw a map, save space, and work faster', 'Because big numbers are wrong', 'To hide something'], why: 'A person can look at two numbers on a map. Nobody can look at a hundred.' },
        { q: 'Does this machine need the name tags?', a: 2, pic: pic('Grey flowers', `<g class="gh-plain">${at(100, 86, flower(a, 9))}${at(214, 86, flower(c, 7))}</g>`), o: ['Yes, all of them', 'Only one of each kind', 'No, it only looks at how the numbers differ'], why: 'It’s unsupervised learning. The colours in our pictures are only for you.' },
      ])),
      P('Real flowers (Edgar Anderson and R. A. Fisher, 1936). The cloud uses sepal length, petal length and petal width. “Kept” is the share of the variance, which is the usual way to measure how much the examples differ.', 'source')));
}
