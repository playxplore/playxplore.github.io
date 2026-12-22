// Game 1: swap the words. Without position numbers, the last word can't notice.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

export const swap = ({ words, last, change }) => game({
  id: 'position-swap', title: 'Can the model tell?',
  how: 'The last word, “today”, looks back at the words before it. Tap two words to swap them. Does “today” notice?',
  start({ body, finish, right }) {
    const most = Math.max(...Object.values(change).map((v) => v[1]));
    let order = [0, 1, 2, 3], on = false, moves = 0, picked = null, top = 0;
    const hud = h('p', { class: 'hud' }), line = h('div', { class: 'swaps' }), say = h('p', { class: 'say', role: 'status' }), meter = h('div', { class: 'fill-bar' }, h('i')), value = h('b', { class: 'big' }), next = h('div', { class: 'row' });
    const need = () => (on ? 6 : 3);
    const tap = (i) => {
      if (moves >= need()) return;
      if (picked == null) { picked = i; draw(); return; }
      if (picked !== i) { [order[picked], order[i]] = [order[i], order[picked]]; moves++; const v = change[order.join('')][+on]; top = Math.max(top, on ? v : 0); if (on && v >= most) right(); }
      picked = null; draw(); line.children[i].focus({ preventScroll: true });
    };
    const draw = () => {
      const v = change[order.join('')][+on];
      hud.textContent = `Position numbers ${on ? 'on' : 'off'} · swap ${Math.min(moves, need())} of ${need()}`;
      line.replaceChildren(...order.map((w, i) => h('button', { type: 'button', class: `chip ${picked === i ? 'on' : ''}`, 'aria-pressed': String(picked === i), onclick: () => tap(i) }, on && h('small', { text: i + 1 }), words[w])), h('span', { class: 'chip end' }, on && h('small', { text: 5 }), last));
      meter.firstChild.style.width = `${v / most * 100}%`; value.textContent = `${v.toFixed(1)}%`;
      say.textContent = !moves ? (on ? 'Now find the order that surprises “today” the most.' : 'Swap any two words.') : v === 0 ? (on ? 'That’s the order we started with.' : 'Nothing. For “today”, it’s still the same bag of words.') : `It notices. Your strongest order so far: ${top.toFixed(1)}%.`;
      next.replaceChildren();
      if (moves >= need()) next.append(on ? btn('See how you did', () => finish(top >= most * 0.97 ? 3 : top >= most * 0.85 ? 2 : 1, `You moved it by ${top.toFixed(1)}%. The most possible is ${most.toFixed(1)}%.`, 'Attention alone sees a **bag of words**, without any order. [[position numbers|Position numbers]] put the order back in.'), 'go') : btn('Switch position numbers on', () => { on = true; moves = 0; order = [0, 1, 2, 3]; draw(); }, 'go'));
      if (next.firstChild) next.firstChild.focus({ preventScroll: true });
    };
    body.replaceChildren(hud, line, h('p', { class: 'small', style: 'margin:22px 0 4px' }, 'How much “today” notices: ', value), meter, say, next); draw();
  },
});
