// Game 2: work out attention by hand, with lists of only two numbers.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

export function sums() {      // new small numbers each time; "animal" always fits better
  for (;;) {
    const r = () => 1 + Math.floor(Math.random() * 3), q = [r(), r()], keys = [['animal', [r(), r()]], ['street', [r(), r()]]], s = keys.map(([, k]) => q[0] * k[0] + q[1] * k[1]);
    if (s[0] - s[1] >= 1 && s[0] - s[1] <= 4 && q[0] !== q[1]) return { q, keys, s };
  }
}
export const list = (v, c) => h('span', { class: `nums ${c}` }, v.map((n) => h('span', { text: n })));
export const score = () => game({
  id: 'attention-score', title: 'Be the machine',
  how: 'Work out one bit of attention by hand. We made up these small numbers. In GPT-2 each of these lists has 64 numbers, but the sum works the same way.',
  start({ body, finish, right, wrong }) {
    const { q, keys, s } = sums(); let step = 0, slips = 0;
    const done = h('div'), now = h('div');
    const ask = (title, show, answer, hint, next) => {
      const input = h('input', { type: 'text', inputmode: 'numeric', id: 'by-hand', maxlength: 3, autocomplete: 'off' }), out = h('div', { role: 'status' });
      now.replaceChildren(h('p', { class: 'hud', text: `Step ${step + 1} of 3` }), P(title), show, h('form', { class: 'ask', onsubmit: (e) => {
        e.preventDefault(); const v = input.value.trim(); if (!v) { out.replaceChildren(P('Type a number first.')); return; }
        if (Number(v) === answer) { right(); step++; next(); } else { wrong(); slips++; out.replaceChildren(P(hint)); input.select(); }
      } }, h('label', { for: 'by-hand', text: 'Your answer' }), input, h('button', { type: 'submit', class: 'btn go', text: 'Check' })), out);
      if (step) input.focus({ preventScroll: true });
    };
    const pair = (k, c) => h('div', { class: 'pair' }, h('span', {}, 'Query of “it” ', list(q, 'q')), h('span', {}, `Key of “${c}” `, list(k, 'k')));
    const one = (i, title, next) => { const [w, k] = keys[i]; ask(title, pair(k, w), s[i], `Not yet. First times first is ${q[0]} × ${k[0]} = ${q[0] * k[0]}. Second times second is ${q[1]} × ${k[1]} = ${q[1] * k[1]}. Now add them.`, () => { done.append(P(`“${w}”: ${q[0]} × ${k[0]} + ${q[1]} × ${k[1]} = **${s[i]}**`)); next(); }); };
    const last = () => {
      const e = s.map(Math.exp), p = e.map((x) => Math.round(x / (e[0] + e[1]) * 100)); p[1] = 100 - p[0];
      const big = Math.max(...p), out = h('div', { role: 'status' }), opts = shuffle([big, 50, 100 - big]);
      const row = h('div', { class: 'row' }, opts.map((o) => btn(`${o}%`, () => { row.remove(); (o === big ? right : wrong)(); if (o !== big) slips++; const w = keys[p.indexOf(big)][0], b = btn('See how you did', () => finish(slips ? (slips < 3 ? 2 : 1) : 3, slips ? `Done, with ${slips} slip${slips > 1 ? 's' : ''}` : 'Done, without a slip', 'You just did what GPT-2 does: compare [[query]] and [[key]], turn the scores into shares, and take in that much of each [[value]]. GPT-2 does this for every pair of words, 144 times over.'), 'go');
        out.replaceChildren(P(`**“${w}” gets ${big}%**, and the other word ${100 - big}%. Softmax makes sure the shares add up to 100%, and it gives the highest score much more. (Real models first divide the scores by a fixed number, so they don’t get too big. We skipped that.)`), P(`So “it” takes in ${big}% of the value of “${w}”, and ${100 - big}% of the other one.`), b); b.focus({ preventScroll: true }); })));
      now.replaceChildren(h('p', { class: 'hud', text: 'Step 3 of 3' }), P(`The scores are ${s[0]} and ${s[1]}. Now softmax turns them into shares of 100%. How much does the winner get?`), row, out); row.firstChild.focus({ preventScroll: true });
    };
    body.replaceChildren(done, now);
    one(0, 'How well does “animal” fit what “it” is looking for? Multiply first by first and second by second, then add.', () => one(1, 'Now the same for “street”.', last));
  },
});
