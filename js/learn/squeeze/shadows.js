// The game of level 9: find the best shadow on a line, then the best picture of a cloud, then a trap with millimetres.
import { h } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { centred, total, along, widest, onto } from '../shadow.js';
import { tally } from '../near.js';
import { frame, dial, drawn, key } from '../kit.js';
import { cloud } from './cloud.js';

export const shadows = (flowers) => game({
  id: 'squeeze-shadow', title: 'The best shadow', how: 'First squeeze two numbers into one, by turning a line. Then turn a whole cloud until its picture shows nearly everything.',
  start(api) {
    const f = frame(api, 3), pts = centred(flowers.map((x) => [x[0], x[2]])), all = total(pts), best = widest(pts, 1)[0], top = along(pts, best) / all * 100, deg = Math.atan2(best[1], best[0]) * 180 / Math.PI;
    const one = () => {
      f.part(1, 'Every flower throws its shadow onto the line, straight across. Turn the line until the shadows are spread out most. Keep at least 95%.'); let a = 160, v = 0; const S = 44, W = innerWidth < 640 ? 350 : 640, box = drawn('gh-plot', '');
      const draw = () => { const d = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], foot = pts.map((p) => { const t = p[0] * d[0] + p[1] * d[1]; return [t * d[0], t * d[1]]; }); v = along(pts, d) / all * 100; box.innerHTML = `<svg viewBox="${-W / 2} -172 ${W} 344" role="img" aria-label="Flowers by sepal length and petal length, with a line through the middle"><path class="gh-thread thin" d="${pts.map((p, i) => `M${(p[0] * S).toFixed(1)} ${(-p[1] * S).toFixed(1)}L${(foot[i][0] * S).toFixed(1)} ${(-foot[i][1] * S).toFixed(1)}`).join('')}"/><path class="gh-cut" d="M${(-d[0] * 400).toFixed(1)} ${(d[1] * 400).toFixed(1)}L${(d[0] * 400).toFixed(1)} ${(-d[1] * 400).toFixed(1)}"/>${pts.map((p, i) => `<circle class="gh-dot k${flowers[i][4]}" cx="${(p[0] * S).toFixed(1)}" cy="${(-p[1] * S).toFixed(1)}" r="5"/>`).join('')}${foot.map((p) => `<circle class="gh-shade" cx="${(p[0] * S).toFixed(1)}" cy="${(-p[1] * S).toFixed(1)}" r="4"/>`).join('')}<text class="gh-name" x="${-W / 2 + 14}" y="-148">petal length ↑</text><text class="gh-name" x="${W / 2 - 14}" y="160" text-anchor="end">sepal length →</text></svg>`; f.tell(`${v.toFixed(0)}%`, 'of the differences kept'); };
      const d = dial('Turn the line', 0, 179, 1, a, (x) => `${x}°`, (x) => { a = x; draw(); }); draw(); f.show(box, key(), h('div', { class: 'gh-dials' }, d));
      f.next('This is my line', () => { if (v < 95) return f.lose(`Only ${v.toFixed(0)}%. The shadows are too close together. Turn the line along the long side of the cloud.`); d.input.disabled = true; f.win(`${v.toFixed(1)}% kept, with one number instead of two. The machine’s best line keeps ${top.toFixed(1)}%, at ${deg.toFixed(0)}°.`); f.next('Now a cloud', two); });
    };
    const two = () => {
      f.part(2, 'Three measurements now, and your screen has room for two. Drag the cloud, or use the arrow keys. Keep at least 98%.'); const c = cloud(flowers, { start: [0.1, 0.1], wide: true, turned: (v) => f.tell(`${v.toFixed(0)}%`, 'of the differences kept') }); f.show(c.box, key());
      f.next('Take this picture', () => { if (c.kept < 97.95) return f.lose(`${c.kept.toFixed(0)}% so far. Turn the cloud until it’s as long as possible on your screen.`); c.stop(); f.win(`${c.kept.toFixed(1)}% kept. You turned the cloud until you saw its long side. The machine calculates that side directly.`); f.next('One last case', three); });
    };
    const three = () => {
      const mm = centred(flowers.map((x) => [x[0] * 10, x[2]])), d = widest(mm, 1)[0], got = (p, dir) => tally(onto(p, [dir]).map((v, i) => [v[0], 0, 0, 0, flowers[i][4]]), [0]); f.part(3, 'Somebody writes the sepal length in millimetres, and leaves the petals in centimetres. The flowers are the same. What does the machine think now?');
      f.show(h('div', { class: 'gh-table' }, h('table', {}, h('thead', {}, h('tr', {}, ['', 'Sepal length', 'Petal length'].map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, [['before', '6.9 cm', '5.7 cm'], ['now', '69 mm', '5.7 cm']].map((r) => h('tr', {}, r.map((t, i) => h(i ? 'td' : 'th', { text: t }))))))));
      f.ask([['Nothing changes, it knows about units', 0], ['The sepal length seems ten times more important', 1], ['The petals seem more important', 0]], (ok) => { f.say(`${ok ? 'Exactly' : 'It only sees numbers, so bigger ones look more important'}. Its line now follows the sepals almost alone. With that one number, the neighbours name ${got(mm, d)} of 150 flowers right. Before, it was ${got(pts, best)}. So bring all numbers to the same scale first.`); f.next('See the result', () => f.end(3, 'You kept what matters', 'Good shadows', 'Fewer numbers are easier to draw, to store and to compare. That’s called dimensionality reduction. PCA keeps the directions in which the examples differ most. It needs no labels for that.')); });
    };
    one();
  },
});
