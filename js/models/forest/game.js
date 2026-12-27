// The game of Random forests: draw a bootstrap sample, make trees different enough, then vote against a clock of nine watches.
import { h, game, frame, facts, slide, btn, bars } from '../kit.js';
import { X, tr, te, ya, yb } from '../hours.js';
import { forest, take, mae, mean } from '../ml.js';
import { dice } from '../watches.js';
export const grow = () => game({
  id: 'forest-grow', title: 'Grow a forest', how: 'Draw the rows for a tree, choose how different the trees should be, and find the right moment to stop planting.',
  start(api) {
    const f = frame(api, 3);
    const one = () => {
      f.part(1, 'Draw a bootstrap sample: ten rows out of ten, and each one goes back into the hat. Then tap the rows that were never drawn.'); const u = dice(17), got = [], rows = Array.from({ length: 10 }, (_, i) => h('button', { type: 'button', class: 'wm-foldb wm-row', disabled: true, text: String(i + 1), 'aria-pressed': 'false', onclick: (e) => { const b = e.currentTarget, on = b.classList.toggle('test'); b.setAttribute('aria-pressed', String(on)); } })), hat = h('p', { class: 'wm-hat', role: 'status', text: 'Drawn: ' }); f.show(h('div', { class: 'wm-ten10' }, rows), hat);
      const check = () => { const free = rows.map((_, i) => i).filter((i) => !got.includes(i)), mine = rows.map((b, i) => (b.classList.contains('test') ? i : -1)).filter((i) => i >= 0); if (String(free) !== String(mine)) return f.lose('Compare with the list: which numbers never appear in it?'); rows.forEach((b) => { b.disabled = true; }); f.win(`${free.length} of 10 rows are missing, and others are in it twice. The missing ones are out of bag: this tree can be tested with them.`); f.next('Make them different', two); };
      f.next('Draw ten rows', async (e) => { const b = f.stage.parentElement.querySelector('.row .btn'); b.disabled = true; while (got.length < 10) { got.push(Math.floor(u() * 10)); hat.textContent = `Drawn: ${got.map((v) => v + 1).join(', ')}`; api.pop?.(); await new Promise((ok) => setTimeout(ok, 160)); } rows.forEach((q) => { q.disabled = false; }); f.say('Now tap the rows that were never drawn.'); f.next('Check', check); });
    };
    const xt = take(X(), te), made = {}, wood = (cols) => made[cols] ||= forest(take(X(), tr), ya, { trees: 60, cols, seed: 1 });
    const two = () => {
      f.part(2, 'How many of the four features may each split look at? Try them, and choose the best forest.'); let c = 4; const tried = {}, b = bars(), show = () => b.set([1, 2, 3, 4].map((k) => [`${k} of 4 features`, tried[k] ? tried[k] / 2.5 : 0, tried[k] ? tried[k].toFixed(2) : '…', k === c ? 'now' : ''])); show();
      const s = slide('Features at each split', 1, 4, 1, 4, String, (v) => { c = v; show(); }); f.show(s, b);
      f.buttons(btn('Plant 60 trees', () => { const w = wood(c); tried[c] = mae(yb, xt.map(w.predict)); show(); f.say('Lower is better.'); }, 'go'), btn('Take this forest', () => { if (Object.keys(tried).length < 3) return f.say('Plant at least three different forests before you choose.'); const best = +Object.keys(tried).sort((a, z) => tried[a] - tried[z])[0]; if (c !== best) return f.lose(`The forest with ${best} ${best === 1 ? 'feature' : 'features'} at each split has the lowest error so far.`); if (c === 4) return f.lose('With all four, the trees are too similar. Try the others too.'); f.win('Each tree alone is a little worse now. But they’re more different, so the average is better.'); f.next('When is it enough?', three); }));
    };
    const three = () => {
      f.part(3, 'Trees are being planted. Every tree costs time later. Stop as soon as the error hardly falls any more.'); const w = forest(take(X(), tr), ya, { trees: 100 }), e = Array.from({ length: 100 }, (_, i) => mae(yb, xt.map((r) => w.upTo(r, i + 1)))), t = facts([['Trees', '0'], ['Error', '…']]), b = bars(); let k = 0, id = 0; f.show(t, b);
      const step = () => { k++; t.set([['Trees', String(k)], ['Error', `${e[k - 1].toFixed(2)} h`]]); b.set([['Error', e[k - 1] / 2.6, e[k - 1].toFixed(2), 'now']]); if (k >= 100) stop(); }, stop = () => { clearInterval(id); if (k < 8) { f.lose(`Only ${k} trees. The error is still jumping up and down. Let it grow a little longer.`); return f.next('Plant again', run); } if (k > 60) { f.lose(`${k} trees. The last ones hardly changed anything.`); return f.next('Plant again', run); } f.win(`${k} trees, and an error of ${e[k - 1].toFixed(2)} hours. The full hundred gets ${e[99].toFixed(2)}. In real projects, people often take 100 to 500, because computers are fast.`); f.next('See the result', () => f.end('Your forest is standing', 'A random forest trains many trees on bootstrap samples, and each split sees only some features. So the trees make different mistakes, and the average is better than a single tree. More trees don’t cause overfitting.')); };
      const run = () => { k = 0; f.say(''); f.next('Stop here', stop); clearInterval(id); id = setInterval(() => { if (!b.isConnected) return clearInterval(id); step(); }, 260); }; f.next('Start planting', run);
    };
    one();
  },
});
