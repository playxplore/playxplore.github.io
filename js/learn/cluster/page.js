// How supervised and unsupervised learning work, level 8: groups without names. The machine is js/learn/groups.js (k-means), and it works live.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { flower } from '../flower.js';
import { settle, join, spread } from '../groups.js';
import { shuffle } from '../../lib/ui.js';
import { pic, at, flow, words, opening, sheet, cinema, dial, map, wait, key } from '../kit.js';
import { flags } from './flags.js';

export const VIEW = [0.5, 7.2, 0, 2.7];
export const flag = (n) => `<path class="gh-pole" d="M0 0V-34"/><path class="gh-flag" d="M0 -36H30L23 -25L30 -14H0Z"/><text class="gh-flagged" x="11" y="-20" text-anchor="middle">${n}</text><circle class="gh-foot" r="5"/>`;
// a thread from every flower to its flag
export const threads = (m, pts, now) => { const of = join(pts, now); return `<path class="gh-thread thin" d="${m.at.map((p, i) => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${m.X(now[of[i]][0]).toFixed(1)} ${m.Y(now[of[i]][1]).toFixed(1)}`).join('')}"/>`; };
export const plant = (m, now) => now.map((p, i) => `<g transform="translate(${m.X(p[0]).toFixed(1)} ${m.Y(p[1]).toFixed(1)})">${flag(i + 1)}</g>`).join('');

export async function build(root) {
  const { flowers } = await load('iris'), a = flowers[7], b = flowers[60], c = flowers[120], plain = (s) => `<g class="gh-plain">${s}</g>`, spots = [[56, 60], [84, 88], [48, 104], [98, 52], [222, 74], [250, 104], [214, 116], [272, 70]];
  const bunch = plain(spots.map(([x, y], i) => at(x, y, flower(i < 4 ? a : c, 3.4))).join('')), lines = (p, q) => `<path class="gh-thread" d="${spots.map(([x, y], i) => `M${x} ${y}L${(i < 4 ? p : q).join(' ')}`).join('')}"/>`;
  root.append(start(flowers), sheet(
    cinema('cluster', 'No name tags', 40),
    words('unsupervised', 'clustering', 'label', 'supervised'),
    block('Learning without answers', 'Now the name tags are gone. Nobody tells the machine what’s right, so it can’t learn names. But it can still see which flowers are alike. That’s [[unsupervised|unsupervised learning]], and finding groups is called [[clustering]].',
      flow('How the machine finds groups in three pictures', [
        ['Put flags anywhere', pic('Two flags among grey flowers', bunch + at(140, 140, flag(1)) + at(176, 70, flag(2)))],
        ['Flowers join the nearest flag', pic('Threads from flowers to flags', lines([140, 140], [176, 70]) + bunch + at(140, 140, flag(1)) + at(176, 70, flag(2)))],
        ['Flags move to the middle, repeat', pic('Each flag stands in the middle of its group', lines([72, 76], [240, 92]) + bunch + at(72, 76, flag(1)) + at(240, 92, flag(2)))],
      ])),
    h('div', { class: 'block' }, flags(flowers)),
    block('What is it good for?', 'Nobody has to write labels, and that’s the big advantage: labels cost time and money. Shops find groups of customers this way, and biologists find groups of genes. But the machine only says “these belong together”. What a group means, a person has to find out.'),
    block('Three quick questions', null, questions('cluster', [
      { q: 'What’s missing in unsupervised learning?', a: 0, pic: pic('A flower with an empty name tag', at(160, 70, plain(flower(c, 9))) + '<rect class="gh-tag" x="114" y="131" width="92" height="30" rx="4"/>'), o: ['The right answers', 'The examples', 'The computer'], why: 'There are examples, but nobody says what they are.' },
      { q: 'Which task is clustering?', a: 2, pic: pic('Two rings around groups', '<circle class="gh-group" cx="102" cy="86" r="52"/><circle class="gh-group" cx="220" cy="86" r="52"/>' + plain(at(84, 72, flower(a, 4)) + at(120, 100, flower(a, 4)) + at(204, 74, flower(c, 4)) + at(236, 104, flower(c, 4)))), o: ['Guess tomorrow’s temperature', 'Find out if an e-mail is spam', 'Sort 1,000 holiday photos into piles that look alike'], why: 'Nobody names the piles beforehand. The machine only looks at what’s similar.' },
      { q: 'The machine made three groups. What does it know about them?', a: 1, pic: pic('Three flags', at(80, 120, flag(1)) + at(154, 120, flag(2)) + at(228, 120, flag(3))), o: ['Their Latin names', 'Only which flowers are in which group', 'Which group is the most beautiful'], why: 'Its groups are called 1, 2 and 3. The names come from us.' },
    ])),
    P('Real flowers (Edgar Anderson and R. A. Fisher, 1936), by petal length and petal width. The method is called k-means. It can get stuck in a poor place, so people let it start several times and keep the best result.', 'source')));
}

function start(flowers) {
  const pts = flowers.map((f) => [f[2], f[3]]), m = map({ view: VIEW, axes: ['petal length', 'petal width'], label: 'All 150 flowers without their name tags' }), note = h('p', { class: 'gh-note', role: 'status', text: 'All flowers look the same colour, because the machine doesn’t know their names.' }), k0 = key(); let k = 3, busy = false, named = false; k0.hidden = true;
  m.put(flowers, [2, 3], { plain: true }); const show = (now) => { m.under.innerHTML = threads(m, pts, now); m.top.innerHTML = plant(m, now); };
  const names = btn('Show the name tags', () => { named = !named; m.spots.classList.toggle('gh-plain', !named); names.textContent = named ? 'Hide the name tags' : 'Show the name tags'; k0.hidden = !named; });
  const go = btn('Find the groups', async () => {
    if (busy) return; busy = true; go.disabled = true; play('good'); const way = settle(pts, shuffle(pts).slice(0, k)); for (const now of way) { show(now); await wait(320); if (!m.box.isConnected) return; } note.textContent = `Done after ${way.length - 1} ${way.length === 2 ? 'move' : 'moves'}. On average, a flower is ${spread(pts, way.at(-1)).toFixed(2)} cm away from its flag.`; busy = false; go.disabled = false;
  }, 'go');
  return opening('No name tags', 'Somebody took all the name tags away. Can a machine still see which flowers belong together?', h('div', {}, h('div', { class: 'gh-dials' }, dial('How many groups it should find', 1, 6, 1, k, String, (v) => { k = v; })), h('div', { class: 'row' }, go, names)), [m.box, note, k0]);
}
