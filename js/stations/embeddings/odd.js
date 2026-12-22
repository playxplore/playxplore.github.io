// Game: which word doesn't belong? The answer comes from GPT-2's own lists of numbers.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

export const odd = (rounds) => game({
  id: 'embeddings-odd', title: 'Odd one out',
  how: 'Four words. Which one does GPT-2 think doesn’t belong? It decides only from the [[embedding|lists of numbers]] it gives each word.',
  start({ body, right, wrong, finish }) {
    const order = shuffle(rounds); let at = 0, score = 0;
    const next = () => {
      const r = order[at], items = shuffle(r.words.map((w, i) => ({ w, t: r.together[i] }))), most = Math.max(...r.together);
      const hud = h('p', { class: 'hud', text: `Round ${at + 1} of ${order.length} · ${score} right` }), out = h('div', { class: 'after', role: 'status' });
      const opts = items.map((x) => h('button', { type: 'button', class: 'opt pick', onclick: () => pick(x) }, h('span', { text: x.w })));
      const pick = (x) => {
        const ok = x.w === r.odd; if (ok) score++; (ok ? right : wrong)();
        opts.forEach((b, i) => { const y = items[i]; b.disabled = true; b.style.setProperty('--w', Math.max(0.04, y.t / most)); b.append(h('b', { text: y.t.toFixed(2) })); b.classList.add('shown'); if (y.w === r.odd) b.classList.add('right'); else if (y === x) b.classList.add('wrong'); });
        hud.textContent = `Round ${at + 1} of ${order.length} · ${score} right`; at++;
        const surprise = r.odd === 'one' ? ' Surprised? “one” is used in many ways that have nothing to do with counting (“no one”, “one of them”, “the right one”), which is likely why its list sits away from the other numbers.' : '';
        const go = btn(at < order.length ? 'Next round' : 'See how you did', () => (at < order.length ? next() : done()), 'go');
        out.replaceChildren(P(`**${ok ? 'Yes.' : `GPT-2 picks “${r.odd}”.`}** The bars show how close each word’s list is to the other three, on average (1 would be identical).${surprise}`), go);
        go.focus({ preventScroll: true });
      };
      body.replaceChildren(hud, h('div', { class: 'picks' }, opts), out);
    };
    const done = () => finish(score >= 5 ? 3 : score >= 3 ? 2 : 1, `You agreed with GPT-2 ${score} out of ${order.length} times`,
      'Nobody told GPT-2 that cats and dogs are animals. Words that turn up in similar places in text simply ended up with similar lists of numbers.');
    next();
  },
});
