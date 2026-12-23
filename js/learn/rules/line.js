// The game of level 1: put a line between two kinds of iris. Then a machine learns its own line from examples, and you compare.
import { h, P, btn, calm, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { flower, KINDS } from '../flower.js';
import { START, learn, inCm, through, score, says } from '../line.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// the bed: flowers by petal length and petal width, and a line with two handles
function bed(flowers, [first, second], view, start, moved) {
  const slim = innerWidth < 640, W = slim ? 350 : 800, H = slim ? 360 : 440, m = slim ? { l: 34, r: 12, t: 14, b: 44 } : { l: 52, r: 20, t: 18, b: 50 }, cm = slim ? 1.05 : 1.7;
  const [x0, x1, y0, y1] = view, X = (v) => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = (v) => H - m.b - (v - y0) / (y1 - y0) * (H - m.t - m.b);
  const pts = flowers.filter((f) => f[4] === first || f[4] === second).map((f) => [f[2], f[3], f[4] === second ? 1 : 0, f]), seen = {};
  const step = (a, b, by) => { const out = []; for (let v = Math.ceil(a / by) * by; v <= b + 1e-9; v += by) out.push(+v.toFixed(1)); return out; };
  const box = h('div', { class: 'gh-plot gh-bed' });
  const nudge = (p) => { const k = p.slice(0, 2).join(), n = seen[k] = (seen[k] ?? -1) + 1; return n ? [Math.cos(n * 2.4) * 5, Math.sin(n * 2.4) * 5] : [0, 0]; };      // several flowers can have the same two numbers
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><defs><clipPath id="gh-in"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></clipPath></defs><g clip-path="url(#gh-in)"><path class="gh-field f0"/><path class="gh-field f1"/></g>${step(x0, x1, 1).map((v) => `<path class="gh-grid" d="M${X(v)} ${m.t}V${H - m.b}"/><text class="gh-tick" x="${X(v)}" y="${H - m.b + 20}" text-anchor="middle">${v}</text>`).join('')}${step(y0, y1, 0.5).map((v) => `<path class="gh-grid" d="M${m.l} ${Y(v)}H${W - m.r}"/><text class="gh-tick" x="${m.l - 8}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}<text class="gh-name" x="${W - m.r}" y="${H - 6}" text-anchor="end">petal length in cm</text><text class="gh-name" x="${m.l + 8}" y="${m.t + 16}">petal width in cm</text>${pts.map((p) => { const [a, b] = nudge(p); return `<g class="gh-spot" transform="translate(${(X(p[0]) + a).toFixed(1)} ${(Y(p[1]) + b).toFixed(1)})">${flower(p[3], cm)}</g>`; }).join('')}<g clip-path="url(#gh-in)"><path class="gh-cut gh-ghost" hidden=""/><path class="gh-cut gh-mine"/></g><g class="gh-ends"></g></svg>`;
  const svg = box.firstChild, spots = [...svg.querySelectorAll('.gh-spot')], fields = svg.querySelectorAll('.gh-field'), mine = svg.querySelector('.gh-mine'), ghost = svg.querySelector('.gh-ghost'), ends = svg.querySelector('.gh-ends');
  svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', `100 irises by petal length and width: ${KINDS[first]} and ${KINDS[second]}`);
  // two points of a line, far outside the plot on both sides
  const far = ([a, b, c]) => { const n = Math.hypot(a, b) || 1, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, q = (a * cx + b * cy + c) / (a * a + b * b || 1), px = cx - a * q, py = cy - b * q, dx = b / n * 60, dy = -a / n * 60; return [[px - dx, py - dy], [px + dx, py + dy]]; };
  const path = (l) => { const [a, b] = far(l); return `M${X(a[0]).toFixed(1)} ${Y(a[1]).toFixed(1)}L${X(b[0]).toFixed(1)} ${Y(b[1]).toFixed(1)}`; };
  const show = (l) => {
    const [a, b] = far(l), n = Math.hypot(l[0], l[1]) || 1, side = (k) => { const s = k ? 90 : -90, o = (p) => `${X(p[0] + l[0] / n * s).toFixed(1)} ${Y(p[1] + l[1] / n * s).toFixed(1)}`; return `${path(l)}L${o(b)}L${o(a)}Z`; };
    mine.setAttribute('d', path(l)); fields.forEach((f, k) => { f.setAttribute('d', side(k)); f.setAttribute('class', `gh-field k${k ? second : first}`); }); spots.forEach((s, i) => s.classList.toggle('off', says(l, pts[i]) !== pts[i][2]));
  };
  const api = { box, pts, show, dim: (on) => spots.forEach((s, i) => s.classList.toggle('dim', !on(i))), ghost: (l) => { ghost.toggleAttribute('hidden', !l); if (l) ghost.setAttribute('d', path(l)); }, hands: (on) => ends.toggleAttribute('hidden', !on) };
  if (!start) return api;

  /* ---------- the two handles: drag them, or use the arrow keys ---------- */
  const at = start.map((p) => [...p]), hands = at.map((_, i) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'gh-hand'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', `${i ? 'Second' : 'First'} end of your line. Move it with the arrow keys.`); g.innerHTML = '<circle r="26" class="gh-reach"/><circle r="11"/>'; ends.append(g); return g; });
  // the side with the bigger flowers belongs to the second kind, whichever way round the handles are
  const now = () => { const l = through(...at), o = l.map((v) => -v); return score(l, pts) >= score(o, pts) ? l : o; };
  const put = () => { hands.forEach((g, i) => g.setAttribute('transform', `translate(${X(at[i][0]).toFixed(1)} ${Y(at[i][1]).toFixed(1)})`)); show(now()); moved(score(now(), pts), now()); };
  const move = (i, x, y) => { const to = [clamp(x, x0, x1), clamp(y, y0, y1)], o = at[1 - i]; if (Math.hypot((to[0] - o[0]) / (x1 - x0), (to[1] - o[1]) / (y1 - y0)) < 0.08) return; at[i] = to; put(); };
  hands.forEach((g, i) => {
    g.addEventListener('pointerdown', (e) => { e.preventDefault(); g.focus({ preventScroll: true }); g.setPointerCapture(e.pointerId); g.classList.add('held'); });
    g.addEventListener('pointermove', (e) => { if (!g.hasPointerCapture(e.pointerId)) return; const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W, py = (e.clientY - r.top) / r.height * H; move(i, x0 + (px - m.l) / (W - m.l - m.r) * (x1 - x0), y0 + (H - m.b - py) / (H - m.t - m.b) * (y1 - y0)); });
    for (const n of ['pointerup', 'pointercancel']) g.addEventListener(n, () => g.classList.remove('held'));
    g.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return; e.preventDefault(); move(i, at[i][0] + d[0] * 0.05, at[i][1] + d[1] * 0.02); });
  });
  api.line = now; put(); return api;
}

export const line = (flowers) => game({
  id: 'rules-line', title: 'Beat the machine', how: 'Drag the two ends of the line until it separates the two kinds. After that, a machine learns its own line from examples. Can you beat it?',
  start({ body, right, wrong, finish }) {
    const count = h('p', { class: 'gh-score no-voice', role: 'status' }), say = P('', 'say'), row = h('div', { class: 'row' }), stage = h('div'), hud = h('p', { class: 'hud' });
    body.append(h('div', { class: 'gh-top' }, hud, count), say, stage, row);
    const tell = (n) => count.replaceChildren(h('b', { text: String(n) }), ' of 100 right');
    let mine = 0, my = null;

    const one = () => {
      hud.textContent = 'Part 1 of 3'; say.textContent = 'Setosa and versicolor. This one is easy: separate all 100 flowers.'; let n = 0;
      const b = bed(flowers, [0, 1], [0.5, 5.5, 0, 2], [[2.6, 0.2], [5.1, 1.7]], (s) => { n = s; tell(s); }); stage.replaceChildren(b.box);
      row.replaceChildren(btn('Check my line', () => { if (n === 100) { right(); say.textContent = 'All 100 right. A straight line is enough here, because setosa petals are so small.'; b.hands(false); row.replaceChildren(btn('Now the difficult pair', two, 'go')); } else { wrong(); say.textContent = `${100 - n} ${n === 99 ? 'flower is' : 'flowers are'} still on the wrong side. They have a red centre.`; } }, 'go'));
    };
    const two = () => {
      hud.textContent = 'Part 2 of 3'; say.textContent = 'Versicolor and virginica overlap, so no line gets all of them. How many can you get?'; let n = 0;
      const b = bed(flowers, [1, 2], [2.8, 7.2, 0.8, 2.7], [[3.4, 1.05], [6.4, 2.45]], (s) => { n = s; tell(s); }); stage.replaceChildren(b.box);
      row.replaceChildren(btn('This is my line', () => { if (n < 80) { wrong(); say.textContent = 'You can do better than that. Look for the place where the two colours meet.'; return; } right(); mine = n; my = b.line(); three(); }, 'go'));
    };
    const three = () => {
      hud.textContent = 'Part 3 of 3'; const b = bed(flowers, [1, 2], [2.8, 7.2, 0.8, 2.7]); stage.replaceChildren(b.box); b.ghost(my);
      // a new order every time, but the first five always have both kinds
      let order; do order = shuffle(b.pts.map((_, i) => i)); while (new Set(order.slice(0, 5).map((i) => b.pts[i][2])).size < 2);
      let w, given = 0, busy = false, got = 0; const known = new Set();
      say.textContent = `You got ${mine}. Now it’s the machine’s turn. It knows nothing yet, and its line lies anywhere. Give it some flowers with their names.`;
      const feed = async (k) => {
        if (busy) return; busy = true; order.slice(given, given + k).forEach((i) => known.add(i)); given = known.size; b.dim((i) => known.has(i)); play('good');
        const way = learn([...known].map((i) => b.pts[i]), w); w = way.at(-1);
        if (!calm()) for (let i = 0; i < way.length; i += 6) { b.show(inCm(way[i])); tell(score(inCm(way[i]), b.pts)); await new Promise((ok) => setTimeout(ok, 24)); if (!b.box.isConnected) return; }
        b.show(inCm(w)); got = score(inCm(w), b.pts); tell(got); busy = false;
        say.textContent = given === 5 ? `From only 5 flowers, it gets ${got} of all 100 right. Part of that is luck. Give it more.` : given < 100 ? `It has seen ${given} flowers, and gets ${got} of all 100 right.` : `It has seen all 100 flowers, and gets ${got} right. Your line, the dashed one, got ${mine}.`;
        row.replaceChildren(given < 100 ? btn(given < 20 ? 'Give it 15 more' : 'Give it all 100', () => feed(given < 20 ? 15 : 100), 'go') : btn('See the result', end, 'go'));
      };
      const end = () => finish(mine > got ? 3 : mine >= got - 2 ? 2 : 1, mine > got ? `You beat the machine, ${mine} to ${got}!` : mine === got ? `A draw: ${mine} each` : `The machine wins, ${got} to ${mine}`,
        `You looked at the picture and moved the line by hand. The machine never saw a picture: it only got examples, and every mistake pushed its line a little. That’s learning. ${mine > got ? 'You could win because there are only two measurements. With a thousand, nobody can draw the line by hand.' : 'The best possible line gets 97.'}`);
      b.show(inCm(START)); tell(score(inCm(START), b.pts)); b.dim(() => false);
      row.replaceChildren(btn('Give it 5 flowers', () => feed(5), 'go'));
    };
    one();
  },
});
