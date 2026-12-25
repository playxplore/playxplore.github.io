// The game of level 10: be the bee, then choose the rewards for another one, and see how a bad reward goes wrong.
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { read, mind, step } from '../bee.js';
import { frame, dial } from '../kit.js';
import { board, MAPS } from './board.js';

export const nectar = () => game({
  id: 'reward-nectar', title: 'You get what you reward', how: 'First you are the bee, and you can’t see the way. Then you choose the rewards for another bee. It does exactly what brings the most points, which isn’t always what you want.',
  start(api) {
    const f = frame(api, 3);
    const one = () => {
      f.part(1, 'You’re the bee. You only see where you have been. Find the nectar, and keep away from the webs. A web ends your flight, but you remember it.'); const m = read(MAPS.plain), b = board(m, 'A clearing, mostly hidden in the mist'), seen = new Set([m.start]); let at = m.start, flight = 1, moves = 0, way = [at], over = false, pause = false;
      const tell = () => f.tell(moves, `${moves === 1 ? 'move' : 'moves'} in flight ${flight}`), go = (d) => {
        if (over || pause) return; const to = step(m, at, d); moves++; if (to === at) { tell(); return f.say('You can’t go there: a tree trunk or the edge.'); } at = to; way.push(at); seen.add(at); b.fog(seen); b.put(at); b.trace(way); tell(); const c = m.cells[at];
        if (c === 'W') { f.wrong(); f.say(`A web! Flight ${flight} is over. You start again, but now you know where it is.`); pause = true; setTimeout(() => { flight++; moves = 0; at = m.start; way = [at]; pause = false; b.put(at); b.trace(way); tell(); }, 700); } else if (c === 'N') { over = true; f.right(); f.add(flight <= 3 ? 1 : 0.5); f.say(`Nectar, in flight ${flight}! Nobody told you the way. You tried things, and you remembered what happened. A bee that starts from zero needs about 50 flights.`); f.next('Now you give the rewards', two); } else f.say('Keep going. The mist hides the places where you haven’t been.');
      };
      const pad = h('div', { class: 'gh-pad', role: 'group', 'aria-label': 'Fly' }, [['↑', 'Up'], ['→', 'Right'], ['↓', 'Down'], ['←', 'Left']].map(([t, n], d) => h('button', { type: 'button', class: `btn d${d}`, 'aria-label': n, text: t, onclick: () => go(d) })));
      pad.addEventListener('keydown', (e) => { const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key]; if (d == null) return; e.preventDefault(); go(d); }); b.fog(seen); tell(); f.show(h('div', { class: 'gh-side-by' }, b.box, pad));
    };
    const two = () => {
      const m = read(MAPS.drop), b = board(m, 'A clearing with a sweet drop on the way to the nectar'), pay = { N: 10, D: 3, W: -10, step: 0 }; let runs = 0, busy = false;
      f.part(2, 'Somebody wanted to help the bee and put a sweet drop on the way. It’s worth 3 points on every visit. Train the bee with these rewards, and see what happens.');
      const pts = (v) => (v > 0 ? `+${v}` : String(v)).replace('-', '−'), dials = h('div', { class: 'gh-dials' }, dial('Nectar', 0, 10, 1, 10, pts, (v) => { pay.N = v; }), dial('Sweet drop', 0, 3, 1, 3, pts, (v) => { pay.D = v; }), dial('Every move', -3, 0, 1, 0, pts, (v) => { pay.step = v; }));
      const go = btn('Train it for 300 flights', async () => {
        if (busy) return; busy = true; go.disabled = true; runs++; const q = mind(m, pay, 1 + Math.floor(Math.random() * 1e6)); q.learn(300); b.signs(q.q); const s = q.show(), sweet = s.way.filter((i) => m.cells[i] === 'D').length; await b.fly(s.way, 70); if (!b.box.isConnected) return; busy = false; go.disabled = false; f.tell(sweet, sweet === 1 ? 'visit to the drop' : 'visits to the drop');
        if (s.end === 'N') { f.right(); f.add(runs <= 3 ? 1 : 0.5); go.disabled = true; dials.querySelectorAll('input').forEach((x) => { x.disabled = true; }); f.say(`It flies to the nectar in ${s.moves} moves. ${pay.D ? 'The drop is still there, but flying in circles no longer pays off.' : 'Without points for the drop, there’s only one thing worth flying to.'}`); f.next('One last case', three); return; }
        f.wrong(); f.say(sweet > 3 ? `It visits the drop ${sweet} times and never gets to the nectar. It isn’t stupid: this brings more points. Now change the rewards.` : s.end === 'W' ? 'It flew into a web. Change the rewards.' : 'It doesn’t arrive. Is the nectar worth enough? Change the rewards.');
      }, 'go'); f.show(h('div', { class: 'gh-side-by' }, b.box, dials)); f.row(go);
    };
    const three = () => {
      const m = read(MAPS.plain), b = board(m, 'A clearing with two spider webs'); f.part(3, 'Now the bee should hurry: every move costs 3 points. A web costs only 1 point, and the nectar still gives 10. The shortest way takes 9 moves. What does the bee learn?'); f.show(b.box);
      f.ask([['It flies to the nectar even faster', 0], ['It flies straight into the nearest web', 1], ['It stays where it is', 0]], async (ok) => { let s, q; do { q = mind(m, { N: 10, W: -1, step: -3 }, 1 + Math.floor(Math.random() * 1e6)); q.learn(300); s = q.show(); } while (s.end !== 'W'); b.signs(q.q); await b.fly(s.way, 220); if (!b.box.isConnected) return; const web = -3 * s.moves - 1; f.say(`${ok ? 'Yes' : 'It chooses the web'}. After ${s.moves} moves the flight is over, and it has lost only ${-web} points. The way to the nectar would cost 27 and bring 10. The bee did the sums, but we chose the wrong numbers.`); f.next('See the result', () => f.end(3, 'You think like a trainer', 'Now you know the trap', 'Reinforcement learning means trying things and collecting rewards. The machine wants points, not what you had in mind. Getting them in a way you didn’t want is called reward hacking, so choose the reward carefully.')); });
    };
    one();
  },
});
