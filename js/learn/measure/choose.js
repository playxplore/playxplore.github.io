// The game of level 2: measure two flowers with a ruler, then choose which measurement the machine may see.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { flower, KINDS } from '../flower.js';
import { tally } from '../near.js';

const NAMES = ['Sepal length', 'Sepal width', 'Petal length', 'Petal width', 'A dice roll'], DICE = 5;
const RAD = Math.PI / 180;

// a flower and a ruler that starts in its middle. The free end can be dragged, or moved with the arrow keys
function ruler(f, moved) {
  const cm = 27, R = 9 * cm, box = h('div', { class: 'gh-plot gh-ruler' }); let end = [-3.1 * cm, 5.2 * cm];
  box.innerHTML = `<svg viewBox="${-R} ${-R * 0.92} ${R * 2} ${R * 1.72}">${flower(f, cm, { fine: true })}<path class="gh-rule-line"/><g class="gh-marks"></g><g class="gh-hand" tabindex="0" role="button" aria-label="The end of the ruler. Move it with the arrow keys."><circle r="30" class="gh-reach"/><circle r="12"/></g><g class="gh-reads"><rect x="-44" y="-19" width="88" height="38" rx="6"/><text y="7" text-anchor="middle"></text></g></svg>`;
  const svg = box.firstChild, hand = svg.querySelector('.gh-hand'), read = svg.querySelector('.gh-reads'); svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'A flower and a ruler');
  const put = (x, y) => {
    const far = Math.hypot(x, y), k = far > R * 0.86 ? R * 0.86 / far : 1; end = [x * k, Math.min(y * k, R * 0.72)]; const l = Math.hypot(...end) || 1, [dx, dy] = [end[0] / l, end[1] / l], long = +(l / cm).toFixed(1);
    svg.querySelector('.gh-rule-line').setAttribute('d', `M0 0L${end[0].toFixed(1)} ${end[1].toFixed(1)}`); hand.setAttribute('transform', `translate(${end[0].toFixed(1)} ${end[1].toFixed(1)})`);
    svg.querySelector('.gh-marks').innerHTML = Array.from({ length: Math.floor(l / cm) }, (_, i) => { const a = (i + 1) * cm, w = 6; return `<path d="M${(dx * a - dy * w).toFixed(1)} ${(dy * a + dx * w).toFixed(1)}L${(dx * a + dy * w).toFixed(1)} ${(dy * a - dx * w).toFixed(1)}"/>`; }).join('');
    const out = end[0] > R * 0.45 ? -68 : 68; read.setAttribute('transform', `translate(${(end[0] + out).toFixed(1)} ${end[1].toFixed(1)})`); read.querySelector('text').textContent = `${long.toFixed(1)} cm`; moved(long, (Math.atan2(end[0], -end[1]) / RAD + 360) % 360);
  };
  hand.addEventListener('pointerdown', (e) => { e.preventDefault(); hand.focus({ preventScroll: true }); hand.setPointerCapture(e.pointerId); hand.classList.add('held'); });
  hand.addEventListener('pointermove', (e) => { if (!hand.hasPointerCapture(e.pointerId)) return; const r = svg.getBoundingClientRect(), k = R * 2 / r.width; put((e.clientX - r.left) * k - R, (e.clientY - r.top) * k - R * 0.92); });
  for (const n of ['pointerup', 'pointercancel']) hand.addEventListener(n, () => hand.classList.remove('held'));
  hand.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); put(end[0] + d[0] * cm * 0.1, end[1] + d[1] * cm * 0.1); });
  put(...end); return { box, stop: () => hand.setAttribute('hidden', '') };
}

// all flowers along one measurement, one row for each kind
function strip(flowers, c) {
  const all = flowers.map((f) => f[c]), lo = Math.min(...all), hi = Math.max(...all), seen = {};
  return `<svg viewBox="0 0 300 96" aria-hidden="true">${flowers.map((f) => { const k = `${f[4]}|${f[c]}`, n = seen[k] = (seen[k] ?? -1) + 1; return `<circle class="gh-dot k${f[4]}" cx="${(14 + (f[c] - lo) / (hi - lo) * 272).toFixed(1)}" cy="${20 + f[4] * 28 + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * (c === DICE ? 1.4 : 2)}" r="4"/>`; }).join('')}</svg>`;
}

export const choose = (flowers) => game({
  id: 'measure-choose', title: 'What should we measure?', how: 'First use the ruler on two flowers. Then choose the measurement that tells a machine most about the kind of flower.',
  start({ body, right, wrong, finish }) {
    const hud = h('p', { class: 'hud' }), say = P('', 'say'), stage = h('div'), row = h('div', { class: 'row' }); body.append(hud, say, stage, row);
    const [first, second] = shuffle(flowers.filter((f) => f[4])), jobs = [[first, 'petal', 2, [60, 180, 300]], [second, 'sepal', 0, [0, 120, 240]]];
    const rolled = flowers.map((f) => [...f, 1 + Math.floor(Math.random() * 6)]);      // the dice: one roll for every flower
    let points = 0;

    const measure = (n) => {
      const [f, part, c, ways] = jobs[n], other = part === 'petal' ? 'sepal' : 'petal'; let long = 0, turn = 0, tries = 0;
      hud.textContent = `Part ${n + 1} of 4`; say.textContent = part === 'petal' ? 'How long is a petal? Petals are the three lighter leaves. Drag the end of the ruler to the tip of one.' : 'New flower. How long is a sepal? Sepals are the three darker leaves.';
      const r = ruler(f, (l, a) => { long = l; turn = a; }); stage.replaceChildren(r.box);
      row.replaceChildren(btn('Write it down', () => {
        tries++; const off = (list) => Math.min(...list.map((w) => Math.abs((turn - w + 540) % 360 - 180))), on = off(ways) <= 14, there = f[c];
        if (on && Math.abs(long - there) <= 0.25) { right(); points += tries === 1 ? 0.5 : 0; r.stop(); say.textContent = `Yes. You read ${long.toFixed(1)} cm, and the list from 1936 says ${there.toFixed(1)} cm.`; row.replaceChildren(btn(n ? 'Now choose a measurement' : 'Next flower', n ? one : () => measure(1), 'go')); return; }
        wrong(); say.textContent = !on ? (off(ways.map((w) => w + 60)) <= 14 ? `That’s a ${other}. The ${part}s are the ${part === 'petal' ? 'lighter' : 'darker'} leaves.` : `The ruler should lie along the middle of a ${part}, up to its tip.`) : long > there ? 'A little too long. Stop exactly at the tip.' : 'Not quite at the tip yet.';
      }, 'go'));
    };

    const one = () => {
      hud.textContent = 'Part 3 of 4'; say.textContent = 'The machine may see only one measurement. Each picture shows all 150 flowers. Choose the one that keeps the three colours apart best.';
      const cols = [0, 1, 2, 3, DICE], got = cols.map((c) => tally(rolled, [c]));
      const cards = cols.map((c, i) => { const a = h('span', { class: 'gh-strip' }); a.innerHTML = strip(rolled, c); return h('button', { type: 'button', class: 'gh-card', onclick: () => pick(i) }, h('b', { text: NAMES[i] }), a, h('span', { class: 'gh-got' })); });
      const pick = (i) => {
        const best = Math.max(...got), good = i === 2 || i === 3; good ? right() : wrong(); points += good ? 1 : 0;
        cards.forEach((el, k) => { el.disabled = true; el.classList.toggle('mine', k === i); el.classList.toggle('best', got[k] === best); el.querySelector('.gh-got').textContent = `${got[k]} of 150 right`; });
        say.textContent = good ? `Good choice. ${NAMES[i]} alone names ${got[i]} of 150 flowers right.` : `${NAMES[i]} gets ${got[i]} of 150. Look at the petals: their colours hardly mix, and petal width gets ${got[3]}.${i === 4 ? ' A dice knows nothing about flowers, so that’s pure luck.' : ''}`;
        row.replaceChildren(btn('One last question', () => two(got[0], got[1]), 'go'));
      };
      stage.replaceChildren(h('p', { class: 'gh-key' }, KINDS.map((k, i) => h('span', { class: `k${i}` }, h('i'), k))), h('div', { class: 'gh-cards' }, cards)); row.replaceChildren();
    };

    const two = (len, wid) => {
      const both = tally(flowers, [0, 1]); hud.textContent = 'Part 4 of 4'; say.textContent = `Imagine snails ate all the petals. Sepal length alone gets ${len} of 150, and sepal width alone gets ${wid}. What if the machine sees both?`;
      const opts = [[`Fewer than ${len}: the two get in each other’s way`, 0], [`More than ${len}, but far from perfect`, 1], ['All 150', 0]].map(([text, ok]) => h('button', { type: 'button', class: 'opt', text, onclick: (e) => {
        opts.forEach((o, k) => { o.disabled = true; if (k === 1) o.classList.add('right'); }); if (ok) { right(); points += 1; } else { wrong(); e.currentTarget.classList.add('wrong'); }
        say.textContent = `Together they get ${both} of 150. Two weak measurements help each other, but they don’t replace a strong one.`;
        row.replaceChildren(btn('See the result', () => finish(points >= 3 ? 3 : points >= 1.5 ? 2 : 1, points >= 3 ? 'Measured and chosen perfectly' : 'Now you know what a machine sees', 'A machine can only learn from what we measure. These measurements are called features, and choosing the right ones is often more important than choosing the model.'), 'go'));
      } }));
      stage.replaceChildren(h('div', { class: 'opts' }, opts)); row.replaceChildren();
    };
    measure(0);
  },
});
