// How supervised and unsupervised learning work, level 10: learning from rewards. The machine is js/learn/bee.js (Q-learning), and it learns live.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { flower } from '../flower.js';
import { read, mind, shortest } from '../bee.js';
import { pic, at, flow, words, opening, sheet, cinema } from '../kit.js';
import { board, bee, MAPS } from './board.js';
import { nectar } from './nectar.js';

export async function build(root) {
  const { flowers } = await load('iris'), c = flowers[120], big = (x, y) => `<g transform="translate(${x} ${y}) scale(1.35)">${bee}</g>`;
  root.append(start(), sheet(
    cinema('reward', 'Nectar', 33),
    words('reinforcement', 'reward', 'exploration'),
    block('Nobody shows the way', 'The bee gets no examples and no right answers. It only tries things, and sometimes something good or bad happens. That’s [[reinforcement|reinforcement learning]]. For every cell and every direction, it keeps one number: how good did it turn out to go there?',
      flow('Learning from rewards in three pictures', [
        ['Try something', pic('A bee with four arrows', big(160, 86) + '<path class="gh-cut" d="M160 46V20M152 30L160 20L168 30M160 126V152M152 142L160 152L168 142M112 86H72M82 78L72 86L82 94M208 86H248M238 78L248 86L238 94"/>')],
        ['Get a reward', pic('A bee at a flower, plus ten', at(196, 86, flower(c, 8)) + big(110, 86) + '<text class="gh-you-ask" x="46" y="98" text-anchor="middle">+10</text>')],
        ['Remember it, and do better', pic('A straight way to the flower', '<path class="gh-way" d="M66 92H214"/>' + big(60, 86) + at(258, 86, flower(c, 7)))],
      ])),
    h('div', { class: 'block' }, nectar()),
    block('Curious, but not too curious', 'In one of four moves, our bee tries a random direction. Without that, it could miss a better way. With too much of it, it never uses what it knows. Programs that play chess and Go learned from rewards, and so did robots that walk. Chatbots get a last lesson like this, too: people say which of two answers is better, and that becomes the reward.'),
    block('Three quick questions', null, questions('reward', [
      { q: 'What does the bee get while it learns?', a: 1, pic: pic('A bee and a question mark', big(116, 86) + '<text class="gh-you-ask" x="206" y="100" text-anchor="middle">?</text>'), o: ['A map with the right way', 'Points for what it does', 'Examples from other bees'], why: 'Only points, often much later. It has to find out by itself what they were for.' },
      { q: 'A cleaning robot gets a point for every bit of dirt it picks up. How could it cheat?', a: 2, pic: pic('A round robot with dust', '<circle class="gh-mug" cx="150" cy="86" r="40"/><circle class="gh-you" cx="150" cy="70" r="8"/><circle class="gh-pip" cx="216" cy="110" r="4"/><circle class="gh-pip" cx="232" cy="96" r="3"/><circle class="gh-pip" cx="238" cy="118" r="5"/>'), o: ['It works faster', 'It turns itself off', 'It drops the dirt, and picks it up again'], why: 'That brings points without end. The reward said “pick up dirt”, not “make the room clean”.' },
      { q: 'Why does the bee sometimes fly somewhere at random?', a: 0, pic: pic('A bee with a winding path', '<path class="gh-way" d="M60 120C100 40 140 150 180 80S240 60 262 90"/>' + big(60, 120)), o: ['It could find something better', 'It’s tired', 'To annoy the spider'], why: 'Whoever always does the same never finds out if there’s a better way. This is called exploration.' },
    ])),
    P('The bee and its clearing are our own small example. The method is real and is called Q-learning. The bee starts from zero in your browser, so every bee learns a little differently.', 'source')));
}

function start() {
  const m = read(MAPS.plain), short = shortest(m), pay = { N: 10, W: -10, step: -1 }, b = board(m, 'A clearing with tree trunks, two spider webs and a flower with nectar'), says = h('p', { class: 'gh-rule', role: 'status', text: 'The bee knows nothing yet.' }), note = h('p', { class: 'gh-note', text: `Nectar gives 10 points, a web takes 10 away, and every move costs 1. The shortest way takes ${short} moves.` }); let mindOf = mind(m, pay, 1 + Math.floor(Math.random() * 1e6)), busy = false;
  const tell = (end, moves) => `${mindOf.flights === 1 ? 'First flight' : `After ${mindOf.flights} flights`}: ${end === 'N' ? `nectar after ${moves} moves${moves === short ? ', the shortest way' : ''}.` : end === 'W' ? 'caught in a web.' : 'lost, no nectar.'}`;
  const run = (fn) => async () => { if (busy) return; busy = true; play('good'); all.forEach((x) => { x.disabled = true; }); await fn(); busy = false; all.forEach((x) => { x.disabled = false; }); };
  const all = [btn('Let it fly once', run(async () => { const f = mindOf.fly(0.25); await b.fly(f.way, 90); b.signs(mindOf.q); says.textContent = tell(f.end, f.way.length - 1); }), 'go'), btn('Let it fly 50 times', run(async () => { mindOf.learn(50); b.signs(mindOf.q); const f = mindOf.show(); await b.fly(f.way, 90); says.textContent = tell(f.end, f.moves); })), btn('New bee', run(async () => { mindOf = mind(m, pay, 1 + Math.floor(Math.random() * 1e6)); b.signs(mindOf.q); b.trace([]); b.put(m.start); says.textContent = 'The bee knows nothing yet.'; }))];
  return opening('Nectar', 'A bee looks for nectar. Nobody tells it the way. Let it fly, and watch the arrows: they show what it has learned.', h('div', {}, says, h('div', { class: 'row' }, all)), [b.box, note]);
}
