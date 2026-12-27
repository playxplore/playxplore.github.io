// Machine learning, part 2: Finding unusual cases. Each value alone is normal, but not both of them together.
import '../words.js';
import { h, level, play, bench, picks, slide, facts, note, chart, block, flow, notes, table, pic, slab, label, dot, path, C, NOTRUN, legend } from '../kit.js';
import { readings } from '../watches.js';
import { calmDay, alone, both, ODD, M, rel } from '../lathe.js';
import { watchLathe } from './game.js';

const CODE = `from sklearn.ensemble import IsolationForest

model = IsolationForest(
    contamination=0.02,
    random_state=1,
)
model.fit(normal_readings)

unusual = model.predict(new_readings) == -1
print(new_readings[unusual])`;
export const plane = (hh = 330) => chart({ x: [28, 92], y: [32, 80], xt: [40, 60, 80], yt: [40, 50, 60, 70], xn: 'power', yn: 'temperature', w: 480, h: hh, label: 'Each point is one reading: power across, temperature upwards' });
// the border of what counts as normal: a box around each value, or an ellipse around both
export function border(c, way, t) { if (!way) return c.put('b', `<rect class="ln k2" x="${c.X(M.px - t * M.ps)}" y="${c.Y(M.tx + t * M.ts)}" width="${c.X(M.px + t * M.ps) - c.X(M.px - t * M.ps)}" height="${c.Y(M.tx - t * M.ts) - c.Y(M.tx + t * M.ts)}"/>`); const pts = Array.from({ length: 73 }, (_, i) => { const a = i * Math.PI / 36, u = Math.cos(a) * t, v = Math.sin(a) * t; return [M.px + M.ps * u, M.tx + M.ts * (rel * u + Math.sqrt(1 - rel * rel) * v)]; }); return c.line('b', pts, 'k2'); }
function desk() {
  const day = readings(120, 9, ODD), c = plane(), f = facts(), n = note(); let way = 0, t = 2; const show = () => { const s = way ? both : alone, hit = day.filter((r) => s(r) > t), real = hit.filter((r) => r.odd).length; border(c, way, t); c.dots('d', day.map((r) => [r.power, r.temp, r.odd ? 'k1' : 'k3', r.odd ? 7 : 4])); f.set([['Faults found', `${real} of 4`, real === 4 ? 'good' : 'bad'], ['False alarms', String(hit.length - real), hit.length - real > 5 ? 'bad' : '']]); n.say(way ? 'The border lies along the normal line. High power with low temperature is unusual now, although each value alone is fine.' : 'Each value has its own limits. The red points have normal power and a normal temperature. They just don’t fit together.'); };
  const p = picks('Look at', ['Each value alone', 'Both together'], (i) => { way = i; t = i ? 4 : 2; s.set(t); show(); }), s = slide('Limit (steps from normal)', 0.5, 10, 0.25, t, (v) => v.toFixed(2), (v) => { t = v; show(); }); show(); return bench('Two hours at the lathe', 'More power makes it warmer. Red: something was wrong. Find all four without many false alarms.', p, s, f, h('div', { class: 'wm-mid' }, c.box), n);
}
export function build(root) {
  const cloud = [[60, 130], [84, 120], [100, 112], [120, 108], [138, 98], [160, 90], [178, 84], [196, 76], [214, 68], [236, 60], [150, 100], [110, 104]].map(([x, y]) => dot(x, y, C.steel, 6)).join('');
  level(root, { id: 'anomaly', title: 'Finding unusual cases', lede: 'The lathe has broken only twice in ten years, and each time in another way. You can’t train a classifier with two examples. But you know very well what’s normal.', desk: desk(), words: ['anomaly', 'zscore'], film: ['What doesn’t fit?', 33],
    quick: [
      ['Why not simply train a classifier?', ['There are hardly any examples of faults', 'Classifiers can’t use numbers', 'It would be too exact'], 0, 'And the next fault may look different from all others. So you learn what’s normal.', 'Many normal dots, one red one', cloud + dot(90, 60, C.ruby, 9)],
      ['20 degrees is normal, and so is snow. What about both together?', ['Normal', 'Unusual', 'Impossible to say'], 1, 'Each value is fine, and the pair isn’t. So look at the features together.', 'A point far away from a slanted cloud', cloud + dot(210, 130, C.ruby, 9)],
      ['Your system raises 300 alarms a day, and three are real. What happens?', ['People stop looking', 'Everything is very safe', 'The three disappear'], 0, 'Raise the limit, or sort the alarms by how unusual they are.', 'Many bells', Array.from({ length: 24 }, (_, i) => dot(44 + (i % 8) * 33, 50 + Math.floor(i / 8) * 40, i === 13 ? C.ruby : C.gold, 9)).join('')],
    ], source: `The limits are really calculated from 200 normal readings. For both values together, it’s the Mahalanobis distance. ${NOTRUN}` },
    block('Learn what’s normal', 'You only need normal data. Then you ask: how far away is the new case? For one value, that’s the [[ml zscore|z-score]].', flow('How to find an anomaly', [['Collect normal readings', pic('A slanted cloud of dots', cloud)], ['Draw a border around them', pic('An ellipse around the cloud', cloud + `<ellipse cx="148" cy="96" rx="116" ry="24" transform="rotate(-22 148 96)" fill="none" stroke="${C.gold}" stroke-width="4"/>`)], ['Outside? Raise an alarm', pic('One dot outside', cloud + `<ellipse cx="148" cy="96" rx="116" ry="24" transform="rotate(-22 148 96)" fill="none" stroke="${C.gold}" stroke-width="4"/>` + dot(90, 56, C.ruby, 10))]])),
    block('Which method?', null, table('Methods to find anomalies', ['Method', 'Good for'], [['Z-score', 'One value, about bell-shaped'], ['Mahalanobis distance', 'A few related values, one normal state'], ['Isolation forest', 'Many features, no idea about their shape'], ['Autoencoder (a neural network)', 'Images, sound, long signals']])),
    block('In a real project', 'An isolation forest cuts the data at random places. Unusual points stand alone after very few cuts.', notes(CODE, [[4, 'About 2 in 100 may be reported. This is your limit.'], [7, 'Only normal readings, and no labels.'], [9, '−1 means unusual, 1 means normal.']])),
    play(watchLathe()),
    block('And then?', 'An alarm is only the beginning. Somebody has to look, and write down what it was. After some months, you have real labels, and maybe enough of them for a classifier.'));
}
