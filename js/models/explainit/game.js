// The game of Explain a prediction: a model with a wonderful score fails in real use. Find out why, repair it, and explain one case to a customer.
import { h, game, frame, facts, btn, bars, checks, picks } from '../kit.js';
import { NAMES, model, score, recall, weigh, parts, xb, yb, fresh } from '../reasons.js';
export const detect = () => game({
  id: 'explainit-detect', title: 'The wrong reason', how: 'This model has an AUC of 1.00 in the test, and misses most faults in the workshop. Find out what it really looks at.',
  start(api) {
    const f = frame(api, 3), m = model(), w = weigh(m), pc = (v) => `${Math.round(v * 100)}%`;
    const one = () => {
      f.part(1, `In the test, it finds ${pc(recall(m))} of the faults. In the workshop, only ${pc(recall(m, fresh))}. Mix up columns, and then point at the one that’s to blame.`); const seen = new Set(), b = bars(), show = () => b.set(NAMES.map((n, i) => [n, seen.has(i) ? Math.max(0, w[i]) / 0.08 : 0, seen.has(i) ? `−${Math.max(0, w[i]).toFixed(3)}` : '?', 'now'])); show();
      f.show(h('div', { class: 'wm-picks' }, h('span', { class: 'wm-name', text: 'Mix up a column. What’s lost?' }), NAMES.map((n, i) => h('button', { type: 'button', class: 'wm-pick', text: n, onclick: () => { seen.add(i); show(); } }))), b); let done = false; const p = picks('This one is to blame', NAMES, (i) => { if (done) return; if (seen.size < 4) { p.set(-1); return f.say('Mix up all four first. Then you can compare.'); } if (i !== 3) { p.set(-1); return f.lose('This column isn’t the one it depends on most.'); } done = true; p.lock(true); f.win('The red note. In the old data, the service wrote it on the card after a watch had come back. A new watch never has one. The model learned to read notes, not watches.'); f.next('Repair the model', two); }, -1); f.stage.append(p);
    };
    const two = () => {
      f.part(2, 'Choose the columns for a new model. It has to find more than 80% of the faults in the workshop, where nobody has written notes yet.'); const pick = checks('Columns', NAMES, [0, 1, 2, 3], () => {}), t = facts([['Test', pc(recall(m))], ['Workshop', pc(recall(m, fresh)), 'bad']]); f.show(pick, t);
      f.next('Train again', () => { const k = [...pick.have].sort(); if (!k.length) return f.say('Choose at least one column.'); const q = model(k), r = recall(q, fresh); t.set([['Test', pc(recall(q))], ['Workshop', pc(r), r > 0.7 ? 'good' : 'bad']]); if (k.includes(3)) return f.lose('It still looks at the notes, and a new watch doesn’t have any.'); if (r < 0.7) return f.lose('No notes, that’s right. But you also took away something that it needs.'); pick.lock(true); f.win(`The test score is lower now, and in the workshop it finds ${pc(r)} instead of ${pc(recall(m, fresh))}. The honest model is the better one.`); f.next('A customer asks', three); });
    };
    const three = () => {
      const q = model([0, 1, 2]), s = xb.map(q.ask), i = xb.findIndex((r, k) => { const p = parts(q, r); return s[k] > 0.6 && p[1] > p[0] && p[1] > p[2] && p[1] > 1.5; }), r = xb[i], p = parts(q, r), top = p.indexOf(Math.max(...p)); f.part(3, `“Why do you want to check my watch again?” The model says ${s[i].toFixed(2)}. Look at the pushes, and choose the answer that’s true.`); f.show(h('div', { class: 'wm-pushes' }, p.map((v, k) => h('div', { class: v > 0 ? 'up' : 'down' }, h('span', { text: `${NAMES[k]}: ${r[k]}` }), h('i', {}, h('u', { style: `width:${Math.min(50, Math.abs(v) * 13).toFixed(1)}%` })), h('b', { text: `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}` })))));
      const T = ['It’s mainly because it gains or loses too much time.', 'It’s mainly because of its small swing.', 'It’s mainly because it’s loud.']; f.choose([...T.map((t, k) => [`“${t}”`, '', k === top, k === top ? 'That’s the biggest push towards “faulty”. The customer gets a reason, and the mechanic knows where to look.' : 'Look at the longest red bar.']), ['“The computer says so.”', '', false, 'That’s no reason. The pushes tell you more.']], () => f.next('See the result', () => f.end('You know why', 'Permutation importance shows which columns a model needs: mix one up, and measure what’s lost. For one case, look at the push of each feature, for example with SHAP. A column that’s far too important may be a leak.')));
    };
    one();
  },
});
