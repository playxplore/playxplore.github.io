// Game 1: which of four words does GPT-2 find likeliest?
import { h, P, btn, shuffle, percent } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

export const guess = (rounds) => game({
  id: 'problem-guess', title: 'Guess GPT-2’s favourite',
  how: 'GPT-2 reads the start of a sentence. Which of these four words does it find likeliest? Careful: it isn’t always the word **you** would pick.',
  start({ body, finish, right, wrong }) {
    let at = 0, score = 0;
    const next = () => {
      const r = rounds[at], fav = r.options[0][0];
      const hud = h('p', { class: 'hud', text: `Sentence ${at + 1} of ${rounds.length} · ${score} right` });
      const out = h('div', { class: 'after', role: 'status' }), gap = h('b', { class: 'gap', text: '?' });
      const list = shuffle(r.options).map(([w, v]) => ({ w, v, b: h('button', { type: 'button', class: 'opt pick', onclick: () => choose(w) }, h('span', { text: w })) }));
      const choose = (w) => {
        const ok = w === fav; if (ok) score++;
        (ok ? right : wrong)(); gap.textContent = fav;
        hud.textContent = `Sentence ${at + 1} of ${rounds.length} · ${score} right`;
        list.forEach((o) => { o.b.disabled = true; o.b.style.setProperty('--w', o.v / r.options[0][1]); o.b.append(h('b', { text: percent(o.v) })); o.b.classList.add('shown'); if (o.w === fav) o.b.classList.add('right'); else if (o.w === w) o.b.classList.add('wrong'); });
        at++;
        const go = btn(at < rounds.length ? 'Next sentence' : 'See how you did', () => (at < rounds.length ? next() : done()), 'go');
        out.replaceChildren(P(`**${ok ? 'Yes.' : `It was “${fav}”.`}** ${r.why}`), go); go.focus({ preventScroll: true });
      };
      body.replaceChildren(hud, h('p', { class: 'line' }, `${r.text.replaceAll("'", '’')} `, gap), h('div', { class: 'picks' }, list.map((o) => o.b)), out);
    };
    const done = () => finish(score >= 6 ? 3 : score >= 4 ? 2 : 1, `You read its mind ${score} out of ${rounds.length} times`,
      'A [[language model]] doesn’t know one answer. It gives **every** possible next word a [[chance]]. High means “this often comes next in text”, and not “this is true”.');
    next();
  },
});
