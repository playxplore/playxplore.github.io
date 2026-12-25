// The game of level 6: spot the machine that learned by heart, then find the best place on the dial.
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { dice, mixed } from '../chance.js';
import { halves, areas } from '../halves.js';
import { frame, cards, dial, drawn } from '../kit.js';
import { KS, VIEW } from './page.js';

export const heart = (flowers) => game({
  id: 'overfit-dial', title: 'Between by heart and too simple', how: 'First find the machine that learned by heart. Then turn the dial yourself. You see how it does on old flowers, but new ones are what counts, and you can test only four times.',
  start(api) {
    const f = frame(api, 3), known = mixed(flowers, dice(1)).slice(0, 75), all = KS.map((k) => halves(flowers, [0, 1], k)), top = Math.max(...all.map((x) => x[1]));
    const mini = (k) => `<svg viewBox="0 0 300 170" aria-hidden="true">${areas(known, [0, 1], k, VIEW, (v) => (v - VIEW[0]) / (VIEW[1] - VIEW[0]) * 300, (v) => 170 - (v - VIEW[2]) / (VIEW[3] - VIEW[2]) * 170, 50, 28)}${known.map((x) => `<circle class="gh-dot k${x[4]}" cx="${((x[0] - VIEW[0]) / (VIEW[1] - VIEW[0]) * 300).toFixed(1)}" cy="${(170 - (x[1] - VIEW[2]) / (VIEW[3] - VIEW[2]) * 170).toFixed(1)}" r="3.6"/>`).join('')}</svg>`;
    const one = () => {
      f.part(1, 'Three machines looked at the same 75 flowers. The areas show which name each one would give. Which one learned the flowers by heart?'); const list = [2, 0, 1].map((i) => [15, 1, 60][i]);      // too simple, just right, by heart
      f.show(cards(list.map((k, i) => [`Machine ${'ABC'[i]}`, mini(k)]), (i, tell) => { list.forEach((k, j) => { const [s, n] = all[KS.indexOf(k)]; tell(j, `${s.toFixed(0)}% on old, ${n.toFixed(0)}% on new`, k === 1); }); const text = 'It drew little islands around single flowers. That gives the best result on old flowers, but not on new ones.'; if (list[i] === 1) f.win(`Yes, machine C. ${text}`); else { f.wrong(); f.say(`It was machine C. ${text}`); } f.next('Now turn the dial', two); }));
    };
    const two = () => {
      let at = KS.length - 1, left = 4; const tried = new Map(); f.part(2, 'Find the number of neighbours that’s best on new flowers. The dotted line shows old flowers. You have four tests.');
      const box = drawn('gh-plot', ''), draw = (end) => {
        const W = innerWidth < 640 ? 350 : 700, H = 270, X = (i) => 46 + i * (W - 90) / (KS.length - 1), Y = (v) => 232 - (v - 25) / 75 * 206, seen = all.map((x, i) => `${X(i).toFixed(1)} ${Y(x[0]).toFixed(1)}`), pts = [...tried].sort((a, b) => a[0] - b[0]);
        box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Results on old and new flowers for each setting of the dial"><path class="gh-grid" d="${[40, 60, 80, 100].map((v) => `M40 ${Y(v)}H${W - 20}`).join('')}"/>${[40, 60, 80, 100].map((v) => `<text class="gh-tick" x="34" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}<path class="gh-pick" d="M${X(at)} 26V232"/><path class="gh-seen" d="M${seen.join('L')}"/>${end ? `<path class="gh-fresh" d="M${all.map((x, i) => `${X(i).toFixed(1)} ${Y(x[1]).toFixed(1)}`).join('L')}"/>` : ''}${pts.map(([i, v]) => `<circle class="gh-fresh-dot" cx="${X(i)}" cy="${Y(v)}" r="7"/><text class="gh-name gh-tick" x="${X(i)}" y="${Y(v) + 25}" text-anchor="middle">${v.toFixed(0)}</text>`).join('')}${KS.map((k, i) => `<text class="gh-tick" x="${X(i)}" y="252" text-anchor="middle">${k}</text>`).join('')}<text class="gh-name" x="46" y="17">% right</text></svg>`; };
      draw(); f.show(box, h('p', { class: 'gh-key' }, h('span', {}, h('i', { class: 'old' }), 'on old flowers'), h('span', {}, h('i', { class: 'new' }), 'on new flowers')), h('div', { class: 'gh-dials' }, dial('How many neighbours vote', 0, KS.length - 1, 1, at, (i) => String(KS[i]), (v) => { at = v; draw(); })));
      const row = () => f.row(btn(`Test on new flowers (${left} left)`, () => {
        if (tried.has(at)) return f.say('You already tested that one. Turn the dial first.'); left--; tried.set(at, all[at][1]); draw(); const got = Math.max(...tried.values()), v = all[at][1];
        if (top - v < 1.2) { f.right(); f.add(1); return done(`Found it: ${KS[at]} neighbours get ${v.toFixed(0)}% on new flowers.`); }
        if (!left) { f.wrong(); f.add(top - got < 3 ? 0.5 : 0); return done(`Your best was ${got.toFixed(0)}%. ${KS[all.findIndex((x) => x[1] === top)]} neighbours get ${top.toFixed(0)}%.`); }
        f.wrong(); f.say(`${v.toFixed(0)}% on new flowers. ${at < 4 ? 'It still remembers single flowers. Let more neighbours vote.' : 'Too simple. Let fewer neighbours vote.'}`); row();
      }, 'go'));
      const done = (text) => { draw(true); f.say(`${text} See how the two lines come together: on the left, the machine only seems good.`); f.next('One last question', three); }; row();
    };
    const three = () => {
      f.part(3, 'A friend shows you a new machine and says: “It gets 100% of my examples right!” What do you ask?');
      f.ask([['“Can I buy it?”', 0], ['“How does it do on examples it has never seen?”', 1], ['“How many neighbours does it have?”', 0]], (ok) => { f.say(`${ok ? 'The perfect question' : 'Ask about new examples'}. 100% on old examples can simply mean that it learned them by heart. How to test this in a fair way is the next level.`); f.next('See the result', () => f.end(3, 'You found the right balance', 'Now you know the trap', 'Learning by heart is called overfitting: great on the training data, bad on new data. Too simple is called underfitting. A good model generalises: it finds the general shape and leaves out the accidents.')); });
    };
    one();
  },
});
