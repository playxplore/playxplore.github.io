// The game of Rare cases: be the inspector yourself, then turn weight and threshold until the day is cheap enough, then read four reports.
import { h, game, frame, picks, slide, facts, grid } from '../kit.js';
import { cy, cw, scores } from '../returns.js';
import { boxes } from '../ml.js';
import { four } from './page.js';
export const hunt = () => game({
  id: 'rarecases-hunt', title: 'Catch the faulty watches', how: 'First you’re the inspector. Then you train one that never gets tired. A returned watch costs 300, a check costs 10.',
  start(api) {
    const f = frame(api, 3);
    const one = () => {
      f.part(1, 'Ten watches on the table, and you have time to open three. Good watches are quiet (about 3), swing about 290 degrees, and gain about 3 seconds a day. Which three look faulty?'); const s = scores(5), bad = cy.map((v, i) => (v && s[i] > 0.5 ? i : -1)).filter((i) => i >= 0).slice(0, 3), good = cy.map((v, i) => (!v && s[i] < 0.12 ? i : -1)).filter((i) => i >= 0).slice(5, 12), at = [good[0], bad[0], good[1], good[2], good[3], bad[1], good[4], bad[2], good[5], good[6]], on = new Set();
      const all = at.map((i, k) => h('button', { type: 'button', class: 'wm-card', 'aria-pressed': 'false', onclick: () => { if (on.has(i)) on.delete(i); else if (on.size < 3) on.add(i); else return f.say('Only three. Put one back first.'); all[k].setAttribute('aria-pressed', String(on.has(i))); } }, h('b', { text: `Watch ${k + 1}` }), h('span', { text: `Noise ${cw[i].noise}` }), h('span', { text: `Swing ${cw[i].swing}°` }), h('span', { text: `${cw[i].rate > 0 ? '+' : ''}${cw[i].rate} s a day` }))); f.show(h('div', { class: 'wm-cards wm-ten' }, all));
      f.next('Open these three', () => { if (on.size < 3) return f.say('Choose three.'); const got = bad.filter((i) => on.has(i)).length; if (got < 3) return f.lose(`${got} of them ${got === 1 ? 'is' : 'are'} faulty. Look for several small signs at the same time: loud, a small swing, too fast.`); f.win('All three. You looked at several signs together. In real life, you’d have to do this for 400 watches, and only 14 are faulty.'); f.next('Train an inspector', two); });
    };
    const two = () => {
      f.part(2, 'Set the class weight and the threshold. A missed fault costs 300, each false alarm 10. Bring the day below 1,000.'); let w = 1, t = 0.5; const W = [1, 5, 24], box = four(), b = facts(), show = () => { const q = boxes(cy, scores(W[w]), t), c = q.fn * 300 + q.fp * 10; box.set(q); b.set([['Costs of the day', c.toLocaleString('en-US'), c < 1000 ? 'good' : 'bad'], ['Accuracy', `${(q.accuracy * 100).toFixed(1)}%`]]); return c; }; w = 0;
      f.show(picks('Class weight', W.map(String), (i) => { w = i; show(); }), slide('Threshold', 0.02, 0.95, 0.01, t, (v) => v.toFixed(2), (v) => { t = v; show(); }), b, box); show();
      f.next('Hire this inspector', () => { const c = show(); if (c >= 1000) return f.lose(boxes(cy, scores(W[w]), t).fn > 2 ? 'Too many faults get through, and each one costs 300. Lower the threshold, or raise the weight.' : 'You check nearly everything. Raise the threshold a little.'); f.win(`Only ${c}. Did you see it? The accuracy fell, and the day got cheaper. For rare cases, accuracy is the wrong goal.`); f.next('Read four reports', three); });
    };
    const three = () => { f.part(3, 'Four models for 1,000 watches, 40 of them faulty. Which one would you use, if a missed fault is very expensive?'); f.choose([['Model A', 'Accuracy 96.0%, recall 0%', false, 'That’s the model that always says “fine”.'], ['Model B', 'Accuracy 97.5%, recall 45%', false, 'The best accuracy, but it misses more than half of the faults.'], ['Model C', 'Accuracy 91.0%, recall 95%, 88 false alarms', true, 'It finds 38 of 40 faults, and 88 checks for nothing are cheap. The lower accuracy doesn’t matter here.'], ['Model D', 'Accuracy 4.0%, recall 100%', false, 'It says “faulty” to every single watch. Then you don’t need a model.']], () => f.next('See the result', () => f.end('You catch the rare ones', 'With imbalanced data, accuracy hides the failure. Look at recall and precision for the rare class, use class weights or another threshold, and count what the mistakes cost.'))); };
    one();
  },
});
