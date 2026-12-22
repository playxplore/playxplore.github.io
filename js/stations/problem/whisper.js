// Game 2: be the small memory. GPT-2 then guesses from only what you kept (every choice was worked out beforehand).
import { h, P, btn, percent } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

export const whisper = (rounds) => game({
  id: 'problem-whisper', title: 'Be the small memory',
  how: 'A sentence comes in, piece by piece. You can only keep **two** pieces. At the end, GPT-2 has to guess the next word from your memory and the last piece.',
  start({ body, finish, right, wrong }) {
    let round = 0, points = 0;
    const play = () => {
      const r = rounds[round], n = r.parts.length - 1, keep = [null, null];
      let at = 0;
      const hud = h('p', { class: 'hud' }), now = h('p', { class: 'incoming', role: 'status' });
      const slots = [0, 1].map((i) => h('button', { type: 'button', class: 'slot', onclick: () => { keep[i] = at; step(); } }));
      const pass = btn('Let it go', () => step());
      const show = () => {
        hud.textContent = `Sentence ${round + 1} of ${rounds.length} · piece ${at + 1} of ${r.parts.length}`;
        now.replaceChildren(h('small', { text: 'Coming in' }), h('span', { text: r.parts[at] }));
        slots.forEach((s, i) => { const full = keep[i] != null; s.classList.toggle('full', full); s.replaceChildren(h('span', { text: full ? r.parts[keep[i]] : 'Empty' }), h('small', { text: full ? 'Tap to swap it for the new piece' : 'Tap to keep the new piece here' })); });
      };
      const step = () => { at++; if (at < n) show(); else ready(); };
      const line = (ids, gap) => h('p', { class: 'line' }, ids.length ? `${ids.map((i) => r.parts[i]).join(' … ')} … ${r.parts[n]} ` : `… ${r.parts[n]} `, gap);
      const ready = () => {
        const ids = keep.filter((x) => x != null).sort((a, b) => a - b), gap = h('b', { class: 'gap', text: '?' });
        const go = btn('Let GPT-2 guess', () => reveal(ids), 'go');
        body.replaceChildren(h('p', { class: 'hud', text: `Sentence ${round + 1} of ${rounds.length} · the last piece` }), h('p', { class: 'small', text: 'This is all GPT-2 gets to see:' }), line(ids, gap), go); go.focus({ preventScroll: true });
      };
      const reveal = (ids) => {
        const mine = r.kept[ids.join('-')], first = mine.top[0], ok = first[0] === r.answer, near = !ok && mine.top.some(([w]) => w === r.answer);
        points += ok ? 2 : near ? 1 : 0; (ok ? right : wrong)(); round++;
        const say = ok ? `**You kept what mattered.** With your memory, “${r.answer}” is its number one.`
          : near ? `**Close.** “${r.answer}” is in its top three, but your memory made it unsure.`
          : `**The important piece is gone.** From your memory, “${r.answer}” isn’t even in its top three.`;
        const go = btn(round < rounds.length ? 'Next sentence' : 'See how you did', () => (round < rounds.length ? play() : done()), 'go');
        body.replaceChildren(h('p', { class: 'hud', text: `Sentence ${round} of ${rounds.length}` }),
          h('div', { class: 'compare', role: 'status' },
            h('div', {}, h('small', { text: 'From your memory' }), line(ids, h('b', { class: 'gap', text: first[0] })), h('p', { class: 'small', text: `${percent(first[1])} sure. “${r.answer}” gets ${percent(mine.answer)}.` })),
            h('div', {}, h('small', { text: 'From the whole text' }), h('p', { class: 'line' }, `${r.parts.join(' ')} `, h('b', { class: 'gap', text: r.all.top[0][0] })), h('p', { class: 'small', text: `${percent(r.all.top[0][1])} sure.` }))),
          P(say), go);
        go.focus({ preventScroll: true });
      };
      body.replaceChildren(hud, now, h('div', { class: 'slots' }, slots), pass); show();
    };
    const done = () => finish(points >= 5 ? 3 : points >= 3 ? 2 : 1, `Your memory scored ${points} out of ${rounds.length * 2}`,
      'You had to throw words away **before** you knew which ones would matter. Older models had the same problem. A [[transformer|Transformer]] keeps the whole text, so it can decide later.');
    play();
  },
});
