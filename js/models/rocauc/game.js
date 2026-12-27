// The game of Thresholds, ROC and AUC: three jobs with three different costs, then find the better curve, and beat a model in a sorting contest.
import { h, game, frame, slide, facts, btn, bars } from '../kit.js';
import { cy, scores } from '../returns.js';
import { boxes } from '../ml.js';
import { line, LOG } from './page.js';
const JOBS = [
  { t: 'The shop window: a customer who gets a faulty watch costs 300, an extra check costs 10. Bring the total to its lowest.', miss: 300, alarm: 10 },
  { t: 'The factory abroad: sending a watch back for a check costs 100, a missed fault costs 150. Find the cheapest threshold.', miss: 150, alarm: 100 },
  { t: 'Only one mechanic is free. They can check 20 watches at most. Find as many faults as possible.', most: 20 },
];
export const limits = () => game({
  id: 'rocauc-limits', title: 'Set the threshold', how: 'The same model, three jobs. Each job has other costs, so each one needs its own threshold.',
  start(api) {
    const f = frame(api, 3), s = scores(1), all = Array.from({ length: 150 }, (_, i) => 10 ** (-3 + i * 0.02)), cost = (j, t) => { const q = boxes(cy, s, t); return j.most ? (q.tp + q.fp > j.most ? 1e9 : -q.tp) : q.fn * j.miss + q.fp * j.alarm; };
    const go = (k) => {
      const j = JOBS[k], best = Math.min(...all.map((t) => cost(j, t))); f.part(k + 1, j.t); let t = 0.5; const c = line(s, 210), b = facts(), show = () => { const q = boxes(cy, s, t); c.vline('t', LOG(t), 'k2', 'check from here'); b.set([['Checked', String(q.tp + q.fp), j.most && q.tp + q.fp > j.most ? 'bad' : ''], ['Faults found', `${q.tp} of ${q.tp + q.fn}`], ...(j.most ? [] : [['Costs', String(cost(j, t))]])]); };
      f.show(slide('Threshold', -3, -0.02, 0.02, Math.log10(0.5), (v) => (10 ** v).toFixed(10 ** v < 0.1 ? 3 : 2), (v) => { t = 10 ** v; show(); }), b, c.box); show();
      f.next('Use this threshold', () => { const now = cost(j, t), ok = j.most ? now === best : now <= best * 1.04 + 1; if (!ok) return f.lose(j.most ? (now > 0 ? 'That’s more than 20 watches. The mechanic can’t do it.' : `You find ${-now}. With 20 checks, ${-best} are possible.`) : `That costs ${now}. It works with about ${best}. ${boxes(cy, s, t).fn > 4 ? 'You miss many faults.' : 'Look at the false alarms.'}`); f.win(['A missed fault is so expensive that a low threshold pays off. You check many good watches, and that’s fine.', 'Now a false alarm is nearly as expensive as a missed fault. So the threshold is higher, and you let some faults go.', 'Here, no costs decide, but the time of one person. You take the 20 highest scores.'][k]); f.next(k < 2 ? 'Next job' : 'See the result', () => (k < 2 ? go(k + 1) : f.end('Yes begins where you say', 'A classifier gives a score, and the threshold turns it into a yes or no. It depends on what the mistakes cost, not on the model. The ROC curve shows all thresholds, and AUC says how well the model puts the cases in order.'))); });
    };
    go(0);
  },
});
