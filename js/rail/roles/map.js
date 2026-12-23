// The map of level 8, seen from above: the app with its three clients on the left, a river, and three servers. Every client has its own track.
import { h } from '../../lib/ui.js';
import { track, measured, random, fade, layers, noise, clamp } from '../paint.js';
import { engine, glide, vista, field } from '../scene.js';

const n = noise(31);
// servers: [name, is it on your computer?]. tap(kind, i)
export function map(servers, tap) {
  const el = h('canvas', { 'aria-hidden': 'true' }), cart = h('div', { class: 'rw-cart', 'aria-hidden': 'true' }), load = h('span', { class: 'rw-load', 'aria-hidden': 'true' }), b = (cls, text, kind, i) => h('button', { type: 'button', class: `rw-stop ${cls}`, text, onclick: () => tap(kind, i) });
  const hostSign = b('host', 'Host: your AI app', 'host', 0), clients = servers.map((_, i) => b('client', `Client ${i + 1}`, 'client', i)), ends = servers.map(([t], i) => b('server', t, 'server', i)), near = h('i', { class: 'side near', text: 'Your computer' }), far = h('i', { class: 'side far', text: 'The internet' });
  const box = h('div', { class: 'rw-map' }, el, near, far, hostSign, clients, ends, cart, load); let q = null, going = 0;
  const point = (i, t) => { const { x0, x1, y0, y1 } = q, m = (x0 + x1) / 2, a = (1 - t) ** 3, b2 = 3 * t * (1 - t) ** 2, c = 3 * t * t * (1 - t), d = t ** 3; return [a * x0 + (b2 + c) * m + d * x1, (a + b2) * y0[i] + (c + d) * y1[i]]; };
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight; if (!W || !box.isConnected) return; const slim = W < 560, dpr = Math.min(2, devicePixelRatio || 1), g = el.getContext('2d'), k = slim ? 0.22 : 0.34; const full = document.documentElement.clientWidth, off = box.getBoundingClientRect().left, rise = slim ? 36 : 10; el.width = full * dpr; el.height = (H + rise + 20) * dpr; el.style.cssText = `left:${-off}px;top:${-rise}px;width:${full}px;height:${H + rise + 20}px`; g.scale(dpr, dpr); g.translate(off, rise);      // the picture is as wide as the page, so that the river doesn't end in the middle of the grass
    const hw = slim ? 104 : 268, top = slim ? 14 : 18, x0 = hw - 6, x1 = W - (slim ? 80 : 126), y0 = servers.map((_, i) => H * (slim ? [0.4, 0.62, 0.84] : [0.36, 0.6, 0.84])[i]), y1 = servers.map((_, i) => H * [0.17, 0.48, 0.84][i]); q = { x0, x1, y0, y1, slim };
    // the river between here and there: it leaves the lowest server on this side
    const mid = slim ? W * 0.52 : W * 0.56, bank = (y) => mid + 14 * Math.sin(y / 46) + 10 * (layers(n, y / 40, 2) - 0.5), edge = []; const turn = H * 0.66; for (let y = -rise - 8; y <= turn; y += 4) edge.push([bank(y) + clamp((y - turn + 50) / 50) ** 2 * 60, y]); const [ex, ey] = edge.at(-1); for (let x = ex; x <= full + 60; x += 6) edge.push([x, ey + 9 * Math.sin((x - ex) / 60) + clamp((x - ex) / 60) * 5]);
    const river = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); edge.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }; river(slim ? 30 : 48, '#2f5a4a'); river(slim ? 26 : 42, '#c9b184'); river(slim ? 20 : 34, '#4f8ba0'); river(slim ? 10 : 18, '#6aa6b6'); g.setLineDash([14, 26]); river(1.5, '#d7ecec99'); g.setLineDash([]);
    for (let i = 0; i < servers.length; i++) { const p = []; for (let j = 0; j <= 90; j++) { const [x, y] = point(i, j / 90); p.push([x, y, k]); } track(g, measured(p)); }
    // the station of the host, from above: a long roof, and a platform for every client
    const B = (x, y, w, d, c) => { g.fillStyle = c; g.fillRect(x, y, w, d); }; B(6, top + 6, hw - 6, H - top * 2, '#1d3b3277'); B(0, top, hw, H - top * 2, '#e8c496'); B(0, top, hw, 5, '#f6ddb3'); B(0, H - top - 7, hw, 7, '#b98457'); g.fillStyle = fade(g, top, H - top, [0, '#b4402f'], [1, '#8f2f23']); g.fillRect(0, top + 8, hw * (slim ? 0.16 : 0.42), H - top * 2 - 20); for (let y = top + 14; y < H - top - 14; y += 9) B(0, y, hw * (slim ? 0.16 : 0.42), 1.5, '#7d281e'); for (const y of y0) { B(hw * (slim ? 0.16 : 0.42), y - (slim ? 21 : 26), hw * (slim ? 0.84 : 0.58), slim ? 42 : 52, '#d9b17e'); B(hw * (slim ? 0.16 : 0.42), y - (slim ? 21 : 26), hw * (slim ? 0.84 : 0.58), 3, '#f3e2bd'); }
    hostSign.style.cssText = `left:${slim ? 4 : 20}px;top:${top + (slim ? 36 : 42)}px`; clients.forEach((c, i) => { c.style.cssText = `left:${hw - (slim ? 90 : 138)}px;top:${y0[i]}px`; }); ends.forEach((c, i) => { c.style.top = `${y1[i]}px`; }); far.style.cssText = `left:${mid + (slim ? 26 : 52)}px;top:${H * 0.31}px`; near.style.cssText = `left:${hw + (slim ? 8 : 22)}px;top:${H * 0.725}px`;
    const e = engine({ freight: slim ? 0 : 1, k: slim ? 0.42 : 0.7 }, dpr); cart.replaceChildren(e.el); cart.style.width = `${e.long}px`; q.long = e.long; q.tall = e.tall;
  };
  const watch = new ResizeObserver(draw); watch.observe(box);
  const put = (i, t, back) => { const [x, y] = point(i, t), w = load.offsetWidth; cart.style.transform = `translate(${(x - q.long / 2).toFixed(1)}px, ${(y - q.tall + 5).toFixed(1)}px) scaleX(${back ? 1 : -1})`; load.style.transform = `translate(${clamp(x - w / 2, 4, box.clientWidth - w - 4).toFixed(1)}px, ${(y - q.tall - 34).toFixed(1)}px)`; };
  return { el: box, draw,
    mark(kind, i) { box.querySelectorAll('.rw-stop').forEach((x) => x.classList.remove('on')); ({ host: [hostSign], client: clients, server: ends })[kind]?.[i]?.classList.add('on'); },
    go(i, text, back = false, cls = '') { if (!q) return Promise.resolve(false); const mine = ++going, [a, b2] = back ? [0.86, 0.12] : [0.12, 0.86]; box.classList.add('run'); load.textContent = text; load.className = `rw-load on ${cls}`; put(i, a, back); return glide(1050, (t) => put(i, a + (b2 - a) * t, back), () => mine === going && box.isConnected); },
    quiet() { box.classList.remove('run'); load.className = 'rw-load'; } };
}
// the map on the green in front of the mountains
export function mapScene(m) { const v = vista((c) => field(c, () => c.deck - 2), { sky: 'morning', cls: 'yard map', deckAt: [112, 80], peak: [0.6, 0.32] }); v.place.append(m.el); return v; }
