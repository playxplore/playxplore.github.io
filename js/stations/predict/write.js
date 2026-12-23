// Game 2: write on from our sentence, one piece at a time. Each time, guess which piece GPT-2 likes best.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

const show = (t) => t.replace(/\n/g, ' ↵ ');
const pct = (v) => `${v.toFixed(1)}%`;

export const write = ({ sentence, tree, own }) => game({
  id: 'predict-write', title: 'Write it piece by piece',
  how: 'Four times, GPT-2 offers its five likeliest next pieces, shuffled (bits of a letter are left out). Pick the one you think is its favourite. Your pick joins the sentence, and GPT-2 runs again.',
  start({ body, right, wrong, finish }) {
    let node = tree, step = 0, score = 0; const mine = [];
    const line = h('p', { class: 'line' }), hud = h('p', { class: 'hud' }), opts = h('div', { class: 'picks' }), out = h('div', { class: 'after', role: 'status' });
    const render = () => { line.replaceChildren(sentence.replace("'", '’'), h('b', { class: 'mine', text: show(mine.join('')) }), ' ', h('b', { class: 'gap', text: '?' })); };
    const ask = () => {
      hud.textContent = `Piece ${step + 1} of 4 · ${score} favourites found`; render();
      const list = shuffle(node.o.map(([t, v], i) => ({ t, v, i })));
      const bs = list.map((o) => h('button', { type: 'button', class: 'opt pick', onclick: () => pick(o) }, h('span', { text: show(o.t).trim() || '␣' })));
      const pick = (o) => {
        const ok = o.i === 0; if (ok) score++; (ok ? right : wrong)();
        bs.forEach((b, k) => { const x = list[k]; b.disabled = true; b.style.setProperty('--w', x.v / node.o[0][1]); b.append(h('b', { text: pct(x.v) })); b.classList.add('shown'); if (x.i === 0) b.classList.add('right'); else if (x === o) b.classList.add('wrong'); });
        mine.push(o.t); const next = node.n?.[o.i]; step++;
        const go = btn(step < 4 ? 'Next piece' : 'See how you did', () => { if (step < 4) { node = next; ask(); } else done(); }, 'go');
        out.replaceChildren(P(ok ? `**Yes, GPT-2’s favourite.** It gave “${show(o.t).trim()}” ${pct(o.v)}.` : `**GPT-2 liked “${show(node.o[0][0]).trim()}” best (${pct(node.o[0][1])}).** Your “${show(o.t).trim()}” still joins the sentence: a writer can pick any piece.`), go);
        render(); line.lastChild.remove(); go.focus({ preventScroll: true });
      };
      opts.replaceChildren(...bs); out.replaceChildren();
    };
    const done = () => finish(score >= 4 ? 3 : score >= 2 ? 2 : 1, `You found GPT-2’s favourite ${score} out of 4 times`,
      `Your ending: “…too${show(mine.join(''))}”. Always taking the favourite, GPT-2 itself writes “…too${own.map(([t]) => t).join('').split('\n')[0].replace(/\.$/, '')}”. Picking the favourite every time is safe but repetitive, which is why chatbots sample.`);
    body.replaceChildren(hud, line, opts, out);
    ask();
  },
});
