// Game 2: three copies of our tiny model race, each with a different learning rate. Predict, then watch the real curves.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

const NAMES = { slow: 'Slow (0.0001)', good: 'Medium (0.003)', fast: 'Fast (0.05)' };
const COLS = { slow: '#2b6fd6', good: '#1c7a5a', fast: '#d42f4a' };
const NS = 'http://www.w3.org/2000/svg';
const s = (tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };

// The loss curves, drawn up to a given step. Lower is better.
export function chart(runs, steps, upto = steps) {
  const W = 640, H = 320, L = 58, B = 46, F = 22, top = 5.2, X = (st) => L + (st / steps) * (W - L - 10), Y = (v) => 10 + (1 - v / top) * (H - B - 10);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': `Loss curves of the three runs up to step ${upto}` });
  for (const v of [1, 2, 3, 4, 5]) { svg.append(s('line', { x1: L, x2: W - 10, y1: Y(v), y2: Y(v), stroke: '#c9dcd6' })); const t = s('text', { x: L - 10, y: Y(v) + 7, 'text-anchor': 'end', 'font-size': F, fill: '#44645f' }); t.textContent = v; svg.append(t); }
  for (const st of [0, 500, 1000, 1500]) { const t = s('text', { x: X(st), y: H - 14, 'text-anchor': st === steps ? 'end' : st ? 'middle' : 'start', 'font-size': F, fill: '#44645f' }); t.textContent = st; svg.append(t); }
  const lab = s('text', { x: (L + W) / 2, y: H - 14, 'font-size': F, fill: '#44645f', 'text-anchor': 'middle' }); lab.textContent = 'step'; svg.append(lab);
  for (const [k, r] of Object.entries(runs)) {
    const pts = r.curve.filter(([st]) => st <= upto).map(([st, v]) => `${X(st).toFixed(1)},${Y(Math.min(v, top)).toFixed(1)}`).join(' ');
    svg.append(s('polyline', { points: pts, fill: 'none', stroke: COLS[k], 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  }
  return svg;
}
const legend = () => h('ul', { class: 'legend' }, Object.keys(NAMES).map((k) => h('li', {}, h('i', { style: `background:${COLS[k]}` }), NAMES[k])));

export const race = (d) => game({
  id: 'training-race', title: 'Race the learning rates',
  how: `Three copies of our tiny model start from exactly the same random numbers and learn from the same fables, ${d.steps.toLocaleString('en')} steps each. Only the [[learning rate]] differs. Predict, then watch what really happened.`,
  start({ body, right, wrong, finish }) {
    const loss = (k, step) => d.runs[k].curve.find(([st]) => st === step)[1];
    const end = Object.keys(d.runs).sort((a, b) => loss(a, d.steps) - loss(b, d.steps));
    const early = Object.keys(d.runs).sort((a, b) => loss(a, 25) - loss(b, 25));
    const worse = Object.keys(d.runs).find((k) => loss(k, d.steps) > loss(k, 300) + 0.05);
    const ASK = [
      { q: 'Who is ahead after the first 25 steps?', upto: 25, a: early[0], why: (k) => `${NAMES[k]} has the lowest loss after 25 steps: big steps get going quickly.` },
      { q: `Who has the lowest loss after all ${d.steps.toLocaleString('en')} steps?`, upto: d.steps, a: end[0], why: (k) => `${NAMES[k]} wins. Small steps were too slow; big steps kept jumping past the best numbers.` },
      { q: 'One runner got worse again near the end. Which?', upto: d.steps, a: worse, why: (k) => `${NAMES[k]}: its steps are so big it keeps overshooting the valley, so its loss wobbles up again.` },
    ];
    let at = 0, score = 0;
    const hud = h('p', { class: 'hud' }), q = h('p', { class: 'goal' }), opts = h('div', { class: 'picks three' }), pic = h('div', { class: 'chartbox' }), out = h('div', { class: 'after', role: 'status' });
    const ask = () => {
      const A = ASK[at];
      hud.textContent = `Question ${at + 1} of ${ASK.length} · ${score} right`; q.textContent = A.q;
      pic.replaceChildren(chart(d.runs, d.steps, at === 0 ? 0 : ASK[at - 1].upto), legend());
      const bs = Object.keys(NAMES).map((k) => h('button', { type: 'button', class: 'opt', onclick: () => pick(k) }, h('i', { class: 'dot', style: `background:${COLS[k]}` }), NAMES[k]));
      const pick = (k) => {
        const ok = k === A.a; if (ok) score++; (ok ? right : wrong)();
        bs.forEach((b, i) => { const key = Object.keys(NAMES)[i]; b.disabled = true; if (key === A.a) b.classList.add('right'); else if (key === k) b.classList.add('wrong'); });
        pic.replaceChildren(chart(d.runs, d.steps, A.upto), legend());
        at++;
        const go = btn(at < ASK.length ? 'Next question' : 'See how you did', () => (at < ASK.length ? ask() : done()), 'go');
        out.replaceChildren(P(`**${ok ? 'Yes.' : 'Not this one.'}** ${A.why(A.a)}`), go); go.focus({ preventScroll: true });
      };
      opts.replaceChildren(...bs); out.replaceChildren();
    };
    const done = () => finish(Math.max(1, score), `You called ${score} of ${ASK.length} right`,
      'The learning rate is one of the most important settings in training. Real teams try several, just like this, and keep the one that ends lowest.');
    body.replaceChildren(hud, q, pic, opts, out);
    ask();
  },
});
