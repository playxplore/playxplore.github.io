// A wall of bikes: every column of signs is one bike, and it's as high as its number of kilometres. A gap is a bike without a number. Sorting the wall shows where the gaps are.
// wall(list) → { el, sort(key), set(fn), ask(i), line(…), free }. list: [{ id, km, gap, …groups }]. What is right is decided somewhere else (rules.js): this file only draws.
import { h, calm } from '../lib/ui.js';

const SIGNS = '0123456789€.,:;/=+-<>#%&*0123456789', C = 12, R = 15, INK = { data: '#2fd873', head: '#e6fff0', gap: '#ffb13d', filled: '#ffffff', truth: '#ffffff', dim: '#0f6a38' };
let sheets = null;
// the signs once in each colour, so that a picture is only a lot of small copies
function atlas() {
  if (sheets) return sheets; sheets = {}; const k = 2;
  for (const [name, color] of Object.entries(INK)) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = SIGNS.length * C * k; c.height = R * k; g.scale(k, k); g.fillStyle = color; g.font = '700 13.5px "Rain Mono", ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...SIGNS].forEach((s, i) => g.fillText(s, (i + 0.5) * C, R / 2 + 0.5)); sheets[name] = { c, k }; }
  return sheets;
}
const mix = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

export function wall(list, { height = 330, onpick = null, label = 'The wall of bikes', max = null } = {}) {
  const canvas = h('canvas', { class: 'rn-wall', role: 'img', tabindex: onpick ? null : 0 }), names = h('div', { class: 'rn-under', 'aria-hidden': 'true' }), el = h('div', { class: 'rn-wallbox no-voice' }, canvas, names), g = canvas.getContext('2d');
  let top = 0; const bars = list.map((b, i) => ({ b, i, x: null, to: 0, row: 0, km: b.gap ? 0 : b.km, now: b.gap ? 0 : b.km, state: b.gap ? 'gap' : 'data', seed: mix(b.id) * 97, gone: 0, lit: 0 })); let key = null, W = 0, H = 0, rows = 1, step = 8, raf = 0, dead = false, lines = [], seen = false, truth = 0;
  const groups = () => { if (!key) return [['', bars]]; const m = new Map(); for (const x of bars) { const v = x.b[key]; if (!m.has(v)) m.set(v, []); m.get(v).push(x); } return [...m.entries()].sort((a, b) => (list.order?.[key] ? list.order[key].indexOf(a[0]) - list.order[key].indexOf(b[0]) : String(a[0]).localeCompare(String(b[0])))); };
  const PAD = 30;      // room for the letters NaN below a column
  function place(jump) {
    const all = groups(), n = bars.length, wide = W >= 700; rows = wide ? 1 : 2; const gapW = key ? (wide ? 22 : 12) : 0, lay = rows === 1 ? [all] : key ? [all.slice(0, Math.ceil(all.length / 2)), all.slice(Math.ceil(all.length / 2))] : [[['', bars.slice(0, n / 2)]], [['', bars.slice(n / 2)]]]; const most = Math.max(...lay.map((r) => r.reduce((a, [, l]) => a + l.length, 0))); step = Math.min(13, (W - gapW * Math.max(0, lay[0].length - 1)) / most); names.replaceChildren();
    lay.forEach((r, k) => { const used = r.reduce((a, [, l]) => a + l.length, 0) * step + gapW * (r.length - 1); let x = (W - used) / 2; for (const [name, l] of r) { l.forEach((q) => { q.to = x; q.row = k; if (jump || q.x === null) q.x = x; x += step; }); if (name !== '') names.append(h('span', { style: `left:${((x - l.length * step / 2) / W * 100).toFixed(2)}%;top:${((k + 1) * (H + 26) - 24).toFixed(0)}px`, text: name })); x += gapW; } });
  }
  function size() { const w = el.clientWidth; if (!w || (w === W && canvas.width)) return; W = w; rows = W >= 700 ? 1 : 2; H = rows === 1 ? height : Math.round(height * 0.68); const d = Math.min(2, devicePixelRatio || 1); canvas.width = W * d; canvas.height = (H + 26) * rows * d; canvas.style.height = `${(H + 26) * rows}px`; g.setTransform(d, 0, 0, d, 0, 0); place(true); draw(0, true); }
  const Y = (row) => row * (H + 26) + H - PAD, S = (km) => (km / top) * (H - PAD - 26);
  function draw(t, still) {
    const A = atlas(), time = calm() ? 3 : t / 1000; g.clearRect(0, 0, W, (H + 26) * rows); let moving = false; { const want = (max || Math.max(...bars.map((q) => (q.state === 'gap' ? (truth ? q.b.km : 0) : Math.max(q.km, truth && q.b.gap ? q.b.km : 0))), ...lines.map((l) => l.km), 1)) * 1.06; top = !top || still || calm() ? want : top + (want - top) * 0.1; if (Math.abs(want - top) > 20) moving = true; } const cw = Math.min(C, step + 1.5), sc = cw / C, rh = R * Math.max(0.72, sc);
    for (let k = 0; k < rows; k++) { g.fillStyle = '#1d6b40'; g.fillRect(0, Y(k) + 1, W, 1); }
    for (const q of bars) {
      const f = still || calm() ? 1 : 0.14; q.x += (q.to - q.x) * f; q.now += (q.km - q.now) * f; if (Math.abs(q.to - q.x) > 0.3 || Math.abs(q.km - q.now) > 5) moving = true; if (q.gone) { q.fade = Math.min(1, (q.fade || 0) + (calm() ? 1 : 0.05)); if (q.fade < 1) moving = true; }
      const base = Y(q.row) + (q.fade ? q.fade * q.fade * 60 : 0), high = S(q.now), n = Math.max(q.state === 'gap' ? 0 : 1, Math.round(high / rh)); g.globalAlpha = q.gone ? 1 - q.fade : 1;
      if (q.state === 'gap') { g.strokeStyle = INK.gap; g.lineWidth = 1.2; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(q.x + step / 2, base - 4); g.lineTo(q.x + step / 2, base - (H - PAD) * 0.36); g.stroke(); g.setLineDash([]); g.fillStyle = INK.gap; g.font = `700 ${Math.min(13, step * 1.35)}px "Rain Mono", monospace`; g.textAlign = 'center'; if (step < 9) g.fillRect(q.x + 0.5, base - 12, Math.max(2, step - 1), 10); else [...'NaN'].forEach((c, i) => g.fillText(c, q.x + step / 2, base - 31 + i * 12)); }
      else for (let r = 0; r < n; r++) {
        const flow = (r + time * (1.6 + mix(q.i + 3) * 2.6) + q.seed) / 11, p = flow - Math.floor(flow), last = r === n - 1, sheet = q.state === 'filled' ? A.filled : last || p < 0.06 ? A.head : A.data, s = Math.floor(mix(q.seed + r * 3.7 + Math.floor(time * (0.4 + mix(r + q.i)))) * SIGNS.length); g.globalAlpha = (q.gone ? 1 - q.fade : 1) * (q.state === 'filled' ? 0.42 + (last ? 0.58 : 0) : last ? 1 : 0.38 + 0.62 * Math.pow(1 - p, 1.4)); g.drawImage(sheet.c, s * C * sheet.k, 0, C * sheet.k, R * sheet.k, q.x + (step - cw) / 2, base - (r + 1) * rh, cw, rh);
      }
      if (q.state === 'filled') { g.globalAlpha = q.gone ? 1 - q.fade : 1; g.strokeStyle = '#fff'; g.lineWidth = 1; g.strokeRect(q.x + 1, base - n * rh - 1, Math.max(3, step - 2), n * rh); }
      if (q.lit > 0) { g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(q.x - 1, base - Math.max(high, 40) - 6, step + 2, Math.max(high, 40) + 8); }
      if (truth > 0 && q.b.gap) { g.globalAlpha = truth; g.fillStyle = INK.gap; const y = Y(q.row) - S(q.b.km); g.fillRect(q.x - 0.5, y - 1.5, step + 1, 3); g.globalAlpha = truth * 0.28; g.fillRect(q.x + step / 2 - 0.5, y, 1, Y(q.row) - y); }
    }
    g.globalAlpha = 1;
    for (const l of lines) for (let k = 0; k < rows; k++) { l.now = still || calm() || l.now === undefined ? l.km : l.now + (l.km - l.now) * 0.05; if (Math.abs(l.now - l.km) > 5) moving = true; const y = Y(k) - S(l.now); g.strokeStyle = l.color; g.lineWidth = 2; g.setLineDash(l.dash || []); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.setLineDash([]); if (l.text && k === 0) { g.font = '700 15px "Rain Mono", monospace'; const w = g.measureText(l.text).width + 14, x = l.right ? W - w : 0, yy = l.below ? y + 3 : y - 25; g.fillStyle = '#00130aee'; g.fillRect(x, yy, w, 22); g.fillStyle = l.color; g.textAlign = 'left'; g.fillText(l.text, x + 7, yy + 12); } }
    return moving;
  }
  const loop = (t) => { raf = 0; if (dead) return; if (!canvas.isConnected) return; const m = draw(t); if (seen && (!calm() || m)) raf = requestAnimationFrame(loop); }, go = () => { if (!raf && seen && !dead) raf = requestAnimationFrame(loop); };
  const ro = new ResizeObserver(() => { size(); go(); }), io = new IntersectionObserver((e) => { seen = e.at(-1).isIntersecting; go(); }); g.textBaseline = 'middle'; ro.observe(el); io.observe(canvas);
  document.fonts.load('700 13px "Rain Mono"').then(() => { sheets = null; if (W) draw(0, true); go(); }).catch(() => {});
  const tell = () => { const gaps = bars.filter((q) => q.state === 'gap' && !q.gone); canvas.setAttribute('aria-label', `${label}: ${bars.filter((q) => !q.gone).length} bikes, ${gaps.length} without kilometres.${key ? ` ${groups().map(([n, l]) => `${n}: ${l.filter((q) => q.state === 'gap').length} of ${l.length} missing`).join('. ')}.` : ''}`); }; tell();
  if (onpick) { canvas.classList.add('pick'); canvas.addEventListener('click', (e) => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, k = Math.floor(y / (H + 26)), q = bars.filter((b) => b.row === k && b.state === 'gap' && !b.gone).map((b) => [Math.abs(b.x + step / 2 - x), b]).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < Math.max(14, step)) onpick(q[1].b); }); }
  const of = (b) => bars.find((q) => q.b === b);
  return {
    el, sort(k) { key = k; place(false); tell(); go(); },
    // a value arrives: from the seller, or filled in by us
    put(b, km, state = 'data') { const q = of(b); q.km = km; q.state = state; q.gone = 0; q.fade = 0; tell(); go(); },
    drop(b) { of(b).gone = 1; tell(); go(); }, hide(b) { const q = of(b); q.state = 'gap'; q.km = 0; q.now = 0; tell(); go(); }, back(b) { const q = of(b); q.state = 'data'; q.km = b.km; tell(); go(); },
    reset() { truth = 0; lines = []; for (const q of bars) { q.state = q.b.gap ? 'gap' : 'data'; q.km = q.b.gap ? 0 : q.b.km; q.gone = q.fade = q.lit = 0; if (q.b.gap) q.now = 0; } tell(); go(); },
    light(b) { bars.forEach((q) => { q.lit = q.b === b ? 1 : 0; }); go(); }, lines(l) { lines = l.map((x, i) => ({ ...x, now: lines[i]?.now })); go(); }, truth(on) { truth = on ? 1 : 0; go(); },
    free() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); },
  };
}
