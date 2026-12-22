// Game 1: hand out ten threads, then compare with GPT-2.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { loom } from '../../lib/loom.js';

export const share = (looks) => game({
  id: 'attention-share', title: 'Pull the threads',
  how: 'You have ten threads, 10% each. Tap the words that the yellow word should listen to. Tap a word again to give it more. Then compare with GPT-2.',
  start({ body, finish, right, wrong }) {
    let at = 0, sum = 0;
    const play = () => {
      const r = looks[at], words = r.text.replace("'", '’').split(' '), f = r.from, real = r.grid[f], mine = words.map(() => 0); let left = 10;
      const say = h('p', { class: 'say', role: 'status' }), row = h('div', { class: 'row' }), out = h('div', { class: 'after', role: 'status' });
      const l = loom(words, { onpick: (i) => { if (!left) return; mine[i] += 10; left--; draw(); }, label: (w) => `Give a thread to ${w}` });
      const done = btn('Compare with GPT-2', () => reveal(), 'go'), back = btn('Start over', () => { mine.fill(0); left = 10; draw(); });
      const draw = () => { l.show(f, mine, (v, i) => (i > f ? '' : `${v}%`)); say.textContent = left ? `${left} thread${left > 1 ? 's' : ''} left for “${words[f]}”.` : 'All ten threads are out.'; done.disabled = left > 0; l.beads.forEach((b, i) => { b.disabled = i > f || !left; }); if (!left) done.focus({ preventScroll: true }); };
      const reveal = () => {
        const same = Math.round(mine.reduce((a, v, i) => a + Math.min(v, real[i]), 0)); sum += same; (same >= 50 ? right : wrong)(); at++;
        l.show(f, real, (v, i) => (i > f ? '' : `${Math.round(v)}%`)); l.beads.forEach((b) => { b.disabled = true; }); row.remove(); say.textContent = `These are GPT-2’s threads for “${words[f]}”.`;
        const top = real.indexOf(Math.max(...real)), next = btn(at < looks.length ? 'Next sentence' : 'See how you did', () => (at < looks.length ? play() : end()), 'go');
        out.replaceChildren(P(`**${same}% the same as GPT-2.** Its strongest thread goes to “${words[top]}” (${Math.round(real[top])}%). ${mine[top] ? `You gave that word ${mine[top]}%.` : 'You didn’t give that word a thread.'}`), next); next.focus({ preventScroll: true });
      };
      row.append(done, back); body.replaceChildren(h('p', { class: 'hud', text: `Sentence ${at + 1} of ${looks.length}` }), l, say, row, out); draw();
    };
    const end = () => { const a = Math.round(sum / looks.length); finish(a >= 60 ? 3 : a >= 35 ? 2 : 1, `On average, ${a}% the same as GPT-2`, 'This is one of GPT-2’s 144 [[attention]] heads. It often looks from “it”, “she” or “they” to who that could be. But it isn’t a person: some threads go to words like “my” or “the” next to the name.'); };
    play();
  },
});
