// The railway yard of level 7: apps on the left, tools on the right, and real tracks between them, drawn with the paint box of the course page.
import { h } from '../../lib/ui.js';
import { track, measured, random, grain, fade } from '../paint.js';
import { field } from '../scene.js';

export const APPS = ['Chat app', 'Code editor', 'Travel app', 'Browser', 'Mail app'], TOOLS = ['Trains', 'Messages', 'Calendar', 'Weather', 'Files', 'Maps'];
// tap(side, i): the names become buttons. ground: draws its own grass (in a game); otherwise it lies on the picture of the page
export function yard({ tap = null, ground = false } = {}) {
  const el = h('canvas', { 'aria-hidden': 'true' }), names = h('div', { class: 'names' }), hubSign = h('b', { class: 'hub', text: 'MCP' }), box = h('div', { class: `rw-yard ${ground ? 'ground' : ''}` }, el, names, hubSign); let now = null, old = '', grass = null;
  // s: { apps, tools: how many, hub: with the standard?, lines: [[app, tool]] or [['app', i], ['tool', i]], on: 'a0' or 't2' }
  const draw = (s = now, force = true) => {
    now = s; if (!s || !box.isConnected) return; const W = box.clientWidth, H = box.clientHeight, size = `${W},${H}`; if (!W || (!force && size === old)) return; old = size;
    const slim = W < 560, dpr = Math.min(2, devicePixelRatio || 1), g = el.getContext('2d'); el.width = W * dpr; el.height = H * dpr; g.scale(dpr, dpr); if (ground) { if (!grass || grass.width !== el.width || grass.height !== el.height) { grass = h('canvas'); grass.width = el.width; grass.height = el.height; const b = grass.getContext('2d'); b.scale(dpr, dpr); b.fillStyle = '#5f8a62'; b.fillRect(0, 0, W, H); field({ g: b, W, H, deck: -30, phone: slim, u: slim ? 0.6 : 1, Q: random(5) }, () => -20); grain(b, el.width, el.height); } g.drawImage(grass, 0, 0, W, H); }
    const k = slim ? 0.2 : 0.32, xl = slim ? 92 : 150, xr = W - xl, mid = W / 2, y = (i, n) => (n === 1 ? H / 2 : 34 + (H - 68) * i / (n - 1)), lay = (x0, y0, x1, y1) => { const p = [], n = 90, m = (x0 + x1) / 2; for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, c = 3 * t * t * (1 - t), d = t ** 3; p.push([a * x0 + (b + c) * m + d * x1, (a + b) * y0 + (c + d) * y1, k]); } track(g, measured(p)); };
    for (const [a, b] of s.lines) { if (!s.hub) lay(xl - 30, y(a, s.apps), xr + 30, y(b, s.tools)); else if (a === 'app') lay(xl - 30, y(b, s.apps), mid, H / 2); else lay(mid, H / 2, xr + 30, y(b, s.tools)); }
    hubSign.classList.toggle('show', !!s.hub); if (s.hub) { const r = slim ? 27 : 46, c = (q, f) => { g.fillStyle = f; g.beginPath(); g.arc(mid, H / 2, q, 0, 7); g.fill(); }; c(r + 7, '#1d3b3288'); c(r + 4, '#7c6048'); c(r, '#cdb08a'); c(r - 5, '#a78c6c'); g.fillStyle = fade(g, H / 2 - r, H / 2 + r, [0, '#c98f4a'], [1, '#8a5f38']); g.fillRect(mid - r + 5, H / 2 - r * 0.42, 2 * r - 10, r * 0.84); }
    names.replaceChildren(...[['a', APPS, s.apps], ['t', TOOLS, s.tools]].flatMap(([side, list, n]) => Array.from({ length: n }, (_, i) => h(tap ? 'button' : 'b', { type: tap ? 'button' : null, class: `rw-stop ${side}${s.on === side + i ? ' on' : ''}${s.lines.some(([a, b]) => (s.hub ? a[0] === side && b === i : (side === 'a' ? a : b) === i)) ? ' has' : ''}`, 'aria-pressed': tap ? String(s.on === side + i) : null, style: `top:${y(i, n)}px`, text: list[i], onclick: tap ? () => tap(side, i) : null }))));
  };
  const watch = new ResizeObserver(() => draw(now, false)); watch.observe(box); return { el: box, draw };
}
export const all = (apps, tools, hub) => (hub ? [...Array.from({ length: apps }, (_, i) => ['app', i]), ...Array.from({ length: tools }, (_, i) => ['tool', i])] : Array.from({ length: apps * tools }, (_, i) => [Math.floor(i / tools), i % tools]));
