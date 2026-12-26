// The game of Precision and recall: put answers into the four boxes, mark which boxes count, then hire a machine for three jobs.
import { h, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, cards } from '../kit.js';
import { flower } from '../flower.js';
import { drawn } from '../kit.js';
import { MACHINES, BOXES, boxOf, count, precision, recall, pc, confusion } from '../verdicts.js';

const JOBS = [
  ['A shop sells virginica only. Every wrong flower in a parcel means an angry customer.', 0, 'Wrong ones are expensive here, so the precision has to be high.'],
  ['A museum wants every virginica of the field. An expert looks at the picks again anyway.', 2, 'Missing one is the worst here, and false alarms get sorted out. So the recall has to be high.'],
  ['A student counts flowers for a report. Both mistakes are equally bad.', 1, 'Neither side is worse, so take the balanced one.'],
];
export const net = (test) => game({
  id: 'precision-net', title: 'Four boxes', how: 'Every answer of the machine belongs into one of four boxes. Sort them, then mark the boxes that count for precision and for recall. At last, choose the right machine for three jobs.',
  start(api) {
    const f = frame(api, 3), cut = MACHINES[1][1];
    const one = () => {
      const some = BOXES.flatMap(([k]) => shuffle(test.filter((t) => boxOf(t.p >= cut, t.yes) === k)).slice(0, 2)), list = shuffle(some), c = { tp: 0, fp: 0, fn: 0, tn: 0 }; let n = 0, bad = 0;
      f.part(1, 'Look at what the machine said and at what it really is. Which box?'); const face = h('div', { class: 'gh-verdict' }), m = confusion(c, (k) => { const t = list[n], want = boxOf(t.p >= cut, t.yes); if (k !== want) { bad++; play('bad'); return f.say(t.p >= cut ? 'It said “virginica”, so it’s a positive. True or false?' : 'It said “not a virginica”, so it’s a negative. True or false?'); } play('good'); c[k]++; m.cells[k].querySelector('b').textContent = c[k]; n++; next(); });
      const next = () => { f.tell(`${n} of ${list.length}`, 'sorted'); if (n === list.length) { face.replaceChildren(); m.querySelectorAll('button').forEach((b) => { b.disabled = true; }); f.right(); f.add(bad ? 0.5 : 1); f.say(`All in place${bad ? `, with ${bad} ${bad === 1 ? 'mistake' : 'mistakes'} on the way` : ''}. Together, the four boxes are called the confusion matrix. “Positive” only means: the machine said yes.`); return f.next('Which boxes count?', two); } const t = list[n]; face.replaceChildren(drawn('gh-strip', `<svg viewBox="-60 -56 120 104" aria-hidden="true">${flower(t.f, 6)}</svg>`), h('p', {}, h('span', { text: 'The machine said' }), h('b', { text: t.p >= cut ? 'virginica' : 'not a virginica' })), h('p', {}, h('span', { text: 'It really is' }), h('b', { text: t.yes ? 'a virginica' : 'a versicolor' }))); };
      f.show(face, m); next();
    };
    const two = () => {
      const c = count(test, cut); const ask = (name, want, text, done) => { const on = new Set(), m = confusion(c, (k) => { if (on.has(k)) on.delete(k); else on.add(k); m.cells[k].setAttribute('aria-pressed', String(on.has(k))); play('tap'); }); f.show(m); f.say(text); f.next('Check', () => { if (on.size !== 2 || !want.every((k) => on.has(k))) return f.lose(name === 'precision' ? 'Precision only looks at the flowers that the machine picked, right or wrong.' : 'Recall looks at all flowers that really are virginica: the found ones and the missed ones.'); f.win(name === 'precision' ? `Yes: ${c.tp} right ones of ${c.tp + c.fp} picked ones. The precision is ${pc(precision(c))}.` : `Yes: ${c.tp} found ones of ${c.tp + c.fn} that are there. The recall is ${pc(recall(c))}.`); f.add(-0.5); done(); }); };
      f.part(2, ''); ask('precision', ['tp', 'fp'], 'Mark the two boxes that you need for the precision: of all that it picked, how many are right?', () => f.next('And recall?', () => ask('recall', ['tp', 'fn'], 'Now the two boxes for the recall: of all real virginica, how many did it find?', () => f.next('Three jobs', () => three(0)))));
    };
    let hits = 0; const jobs = shuffle(JOBS);
    const three = (n) => {
      const [text, best, why] = jobs[n]; if (!n) f.part(3, ''); f.say(`Job ${n + 1} of 3. ${text} Which machine do you take?`); f.tell(hits, 'right so far');
      f.show(cards(MACHINES.map(([name, at]) => { const c = count(test, at); return [name, `<svg viewBox="0 0 300 96" aria-hidden="true">${[['Precision', precision(c)], ['Recall', recall(c)]].map(([t, v], i) => `<text class="gh-tick" x="6" y="${26 + i * 46}">${t} ${pc(v)}</text><rect class="gh-back" x="6" y="${32 + i * 46}" width="288" height="10" rx="2"/><rect class="gh-fill" x="6" y="${32 + i * 46}" width="${(288 * v).toFixed(0)}" height="10" rx="2"/>`).join('')}</svg>`]; }), (i, got) => { const ok = i === best; got(best, 'fits best', true); if (ok) { hits++; f.right(); } else f.wrong(); f.tell(hits, 'right so far'); f.say(`${ok ? 'Good choice' : `Better: ${MACHINES[best][0].toLowerCase()}`}. ${why}`); f.next(n < 2 ? 'Next job' : 'See the result', () => { if (n < 2) return three(n + 1); f.add(hits / 3); return f.end(3, `${hits} of 3 jobs right`, 'You know which mistake counts', 'Precision: of all that the machine picked, how many are right? Recall: of all that it should find, how many did it find? More of one usually means less of the other, so decide which mistake is worse.'); }); }));
    };
    one();
  },
});
