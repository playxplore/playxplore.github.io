// Game: fact or made up? GPT-2 finishes eight sentences, always taking its favourite piece. Is what it says true?
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

export const facts = (rounds) => game({
  id: 'machine-facts', title: 'Fact or made up?',
  how: 'GPT-2 finishes each sentence, always picking its favourite next piece. It sounds sure every time. Is it right?',
  start({ body, right, wrong, finish }) {
    const order = shuffle(rounds); let at = 0, score = 0;
    const ask = () => {
      const r = order[at], hud = h('p', { class: 'hud', text: `Sentence ${at + 1} of ${order.length} · ${score} right` }), out = h('div', { class: 'after', role: 'status' });
      const said = r.said.trim().endsWith('.') ? r.said : `${r.said} …`;
      const bs = [['It’s true', true], ['It’s made up', false]].map(([t, v]) => h('button', { type: 'button', class: 'opt', text: t, onclick: () => pick(v) }));
      const pick = (v) => {
        const ok = v === r.true; if (ok) score++; (ok ? right : wrong)();
        bs.forEach((b, i) => { b.disabled = true; if ((i === 0) === r.true) b.classList.add('right'); else if ((i === 0) === v) b.classList.add('wrong'); });
        hud.textContent = `Sentence ${at + 1} of ${order.length} · ${score} right`; at++;
        const go = btn(at < order.length ? 'Next sentence' : 'See how you did', () => (at < order.length ? ask() : done()), 'go');
        out.replaceChildren(P(`**${ok ? 'Yes.' : 'Not this one.'}** ${r.note}`),
          h('p', { class: 'small', text: `GPT-2’s favourite first pieces: ${r.first.map(([w, p]) => `“${w}” ${p}%`).join(', ')}. Even its top pick had a small chance.` }), go);
        go.focus({ preventScroll: true });
      };
      body.replaceChildren(hud, h('p', { class: 'line' }, `${r.prompt} `, h('b', { class: 'said', text: said.trim() })), h('div', { class: 'opts two' }, bs), out);
    };
    const done = () => finish(score === order.length ? 3 : score >= order.length - 2 ? 2 : 1, `You caught ${score} of ${order.length}`,
      'GPT-2 never checks facts. It writes what is likely to come next in text, and a made-up answer can be just as likely as a true one. Chatbots made since then are trained much more, and can look things up, but they can still make things up.');
    ask();
  },
});
