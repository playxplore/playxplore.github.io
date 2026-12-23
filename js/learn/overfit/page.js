// How supervised and unsupervised learning work, level 6: learning by heart. Same machine as in level 3 (js/learn/near.js), tested on seen and on new flowers (js/learn/halves.js).
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { flower } from '../flower.js';
import { dice, mixed } from '../chance.js';
import { halves, areas } from '../halves.js';
import { pic, at, flow, words, opening, sheet, cinema, dial, map, key } from '../kit.js';
import { heart } from './heart.js';

export const KS = [1, 3, 5, 9, 15, 21, 31, 45, 60, 75], VIEW = [4, 8.2, 1.8, 4.6];
const dots = [[60, 60, 1], [96, 46, 1], [84, 92, 1], [130, 70, 1], [118, 116, 1], [196, 52, 2], [232, 74, 2], [206, 104, 2], [262, 112, 2], [250, 44, 2], [158, 98, 2], [180, 122, 1]].map(([x, y, k]) => `<circle class="gh-dot k${k}" cx="${x}" cy="${y}" r="7"/>`).join('');

export async function build(root) {
  const { flowers } = await load('iris'), a = flowers[7], b = flowers[60], c = flowers[120], [s1, n1] = halves(flowers, [0, 1], 1), [s15, n15] = halves(flowers, [0, 1], 15);
  root.append(start(flowers), sheet(
    cinema('overfit', 'Learning by heart', 35),
    words('overfitting', 'underfitting', 'example', 'neighbours'),
    block('Too much, too little, just right', 'With one neighbour, the machine remembers every single flower, also the strange ones. That’s [[overfitting]]. With 75 neighbours, it hardly looks at the flower at all. That’s [[underfitting]]. The best place is in between.',
      flow('Three ways to separate two kinds', [
        ['By heart: around every flower', pic('A line that winds around every dot', '<path class="gh-cut" d="M150 14C140 50 176 70 150 82C132 90 134 112 156 112C172 110 160 136 182 140C206 142 204 116 184 108C170 100 180 84 172 60C166 40 178 30 172 14"/>' + dots)],
        ['Just right: the general shape', pic('A smooth line between two groups', '<path class="gh-cut" d="M160 14C156 60 158 100 170 156"/>' + dots)],
        ['Too simple: it misses the point', pic('A flat line through both groups', '<path class="gh-cut" d="M30 86H290"/>' + dots)],
      ])),
    h('div', { class: 'block' }, heart(flowers)),
    block('Why does this matter so much?', `By heart, our machine gets ${s1.toFixed(0)}% on flowers it has seen, but only ${n1.toFixed(0)}% on new ones. With 15 neighbours, it’s ${s15.toFixed(0)}% and ${n15.toFixed(0)}%. Nobody needs a machine for flowers whose names we already know. Only the new ones count.`),
    block('Three quick questions', null, questions('overfit', [
      { q: 'How do you notice overfitting?', a: 2, pic: pic('A long bar and a short bar', '<rect class="gh-old-bar" x="60" y="54" width="200" height="24" rx="4"/><rect class="gh-cover" x="60" y="94" width="118" height="24" rx="4"/>'), o: ['The machine is slow', 'It’s bad on everything', 'It’s great on old examples, and clearly worse on new ones'], why: 'The gap between the two numbers is the sign.' },
      { q: 'A pupil learned the answers of the old exam by heart. What happens in the new exam?', a: 1, pic: pic('Two sheets of paper', '<rect class="gh-tag" x="76" y="34" width="74" height="100" rx="4"/><rect class="gh-tag" x="170" y="34" width="74" height="100" rx="4"/><path class="gh-pen" d="M90 58H136M90 78H136M90 98H120"/><text class="gh-you-ask gh-ink" x="207" y="99" text-anchor="middle">?</text>'), o: ['Top marks again', 'They struggle, because the questions are different', 'The exam is cancelled'], why: 'Machines have the same problem. Knowing the answers isn’t the same as understanding.' },
      { q: 'Which machine is best for new flowers?', a: 0, pic: pic('Three flowers', at(70, 86, flower(a, 8)) + at(160, 86, flower(b, 7)) + at(250, 86, flower(c, 7))), o: ['80% on seen, 78% on new', '100% on seen, 71% on new', '55% on seen, 54% on new'], why: '78 is the biggest number that counts. The 100% is only memory.' },
    ])),
    P('Real flowers (Edgar Anderson and R. A. Fisher, 1936). The machine sees only the two sepal measurements, because with the petals the task is too easy. For each percentage, we mix the 150 flowers and cut them into two halves, 40 times, and take the average.', 'source')));
}

function start(flowers) {
  const known = mixed(flowers, dice(1)).slice(0, 75), m = map({ view: VIEW, axes: ['sepal length', 'sepal width'], label: 'The 75 flowers the machine has seen, and the areas where it gives each name' }), pair = h('div', { class: 'gh-pair', role: 'status' }), note = h('p', { class: 'gh-note' }); m.put(known, [0, 1]);
  const bar = (name, v, cls) => h('div', {}, h('span', { text: name }), h('b', { text: `${v.toFixed(0)}% right` }), h('div', { class: 'gh-meter' }, h('i', { class: cls, style: `width:${v}%` })));
  const show = (i) => { const [s, n] = halves(flowers, [0, 1], KS[i]); m.under.innerHTML = areas(known, [0, 1], KS[i], VIEW, m.X, m.Y); pair.replaceChildren(bar('Flowers it has seen', s, 'pale'), bar('New flowers', n)); note.textContent = i < 2 ? 'Little islands everywhere: it remembers single flowers.' : i < 7 ? 'Smooth areas: it has found the general shape.' : 'The areas hardly fit the flowers any more. It’s too simple.'; };
  show(0); return opening('Learning by heart', 'The coloured areas show which name the machine would give at each place. Turn the dial and watch both results.', h('div', {}, h('div', { class: 'gh-dials' }, dial('How many neighbours vote', 0, KS.length - 1, 1, 0, (i) => String(KS[i]), show)), pair), [m.box, note, key()]);
}
