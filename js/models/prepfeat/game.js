// The game of Prepare the features: scale the right columns, fill in the one-hot columns, then place a new watch on the scale.
import { h, game } from '../kit.js';
import { frame, checks, facts, slide, chart } from '../kit.js';
import { X, tr, ya, test } from '../hours.js';
import { neighbours, scaler, take } from '../ml.js';
import { LINES } from '../watches.js';
const NAMES = ['Spring (280 to 500 mm)', 'Oil (1 to 3.6 drops)', 'Play (8 to 55)', 'Friction (2.5 to 8)'];
export const prepare = () => game({
  id: 'prepfeat-table', title: 'Repair the table', how: 'Bring the columns to the same scale, turn names into columns, and put a new watch in the right place.',
  start(api) {
    const f = frame(api, 3), raw = X(), s = scaler(take(raw, tr)), err = (on) => test(raw.map((r) => r.map((v, j) => (on.has(j) ? (v - s.m[j]) / s.s[j] : v))), (a, b) => neighbours(a, b, 5));
    const one = () => {
      f.part(1, 'The nearest neighbours are off by 2.04 hours. Choose which columns to scale, and bring the error below 1.80.'); const t = facts([['Error now', '2.04 h', 'bad']]), pick = checks('Scale these columns', NAMES, [], () => {}); f.show(pick, t);
      f.next('Train again', () => { const e = err(pick.have); t.set([['Error now', `${e.toFixed(2)} h`, e < 1.8 ? 'good' : 'bad']]); if (e >= 1.8) return f.lose(pick.have.size ? 'A column without scaling still has its own size, and pulls the distance in its direction.' : 'Nothing is scaled yet.'); pick.lock(true); f.win('All four columns are on the same scale, and the error falls to 1.77 hours. The model is the same. Only the preparation is better.'); f.next('Now the names', two); });
    };
    const two = () => {
      f.part(2, 'Turn the kind into three columns. Tap a cell to change it.'); const want = [1, 0, 2, 1], cells = want.map(() => [0, 0, 0]);
      const rows = want.map((k, i) => h('tr', {}, h('th', { scope: 'row', text: LINES[k] }), [0, 1, 2].map((c) => h('td', {}, h('button', { type: 'button', class: 'wm-cell', 'aria-label': `${LINES[k]}, column ${LINES[c]}`, text: '0', onclick: (e) => { cells[i][c] ^= 1; e.currentTarget.textContent = String(cells[i][c]); e.currentTarget.classList.toggle('on', !!cells[i][c]); } })))));
      f.show(h('div', { class: 'wm-table wm-grid' }, h('table', {}, h('thead', {}, h('tr', {}, ['Kind', ...LINES].map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, rows))));
      f.next('Check the table', () => { const bad = cells.findIndex((r, i) => r.some((v, c) => v !== +(c === want[i]))); if (bad >= 0) return f.lose(`Look at row ${bad + 1}, ${LINES[want[bad]]}. It needs a 1 in its own column, and 0 in the others.`); f.win('That’s one-hot encoding. The model sees three separate kinds, and no order between them.'); f.next('A new watch arrives', three); });
    };
    const three = () => {
      f.part(3, 'A new watch has a spring of 462 millimetres. The training data has a mean of 402 and a standard deviation of 40. Put it on the scaled axis.'); let v = 0; const c = chart({ x: [-3, 3], y: [0, 1], xt: [-3, -2, -1, 0, 1, 2, 3], xn: 'scaled spring', h: 170, label: 'The scaled axis from minus 3 to 3' }), show = () => { c.vline('v', v, '', v.toFixed(1)); }; c.dots('d', take(raw, tr).map((r, i) => [(r[0] - s.m[0]) / s.s[0], 0.2 + (i * 37 % 60) / 100]), 'k3', 3.5);
      f.show(slide('Its place', -3, 3, 0.1, 0, (x) => x.toFixed(1), (x) => { v = x; show(); }), c.box); show();
      f.next('Put it there', () => { if (Math.abs(v - 1.5) > 0.051) return f.lose(v > 5 ? '' : 'First subtract: 462 − 402 = 60. Then divide by 40.'); f.win('(462 − 402) / 40 = 1.5. The new watch uses the mean and the spread of the training data, not its own.'); f.next('See the result', () => f.end('Your features are ready', 'Scaling brings numbers to the same range, and one-hot encoding turns names into columns. Both learn from the training data only. Trees don’t need scaling, but distances and penalties do.')); });
    };
    one();
  },
});
