// Real weights of the tiny model on a line, and the levels that they're rounded to
export const levels = (top, bits) => { const q = 2 ** (bits - 1) - 1; return Array.from({ length: 2 * q + 1 }, (_, i) => (i - q) * top / q); };
export const nearest = (v, l) => l.reduce((a, x) => (Math.abs(x - v) < Math.abs(a - v) ? x : a), l[0]);
export const error = (w, l) => w.reduce((a, v) => a + (v - nearest(v, l)) ** 2, 0) / w.length;
// the best places for n levels above zero, found step by step (the same ones below zero)
export function best(w, n) { const a = w.map(Math.abs).sort((x, y) => x - y); let l = Array.from({ length: n }, (_, i) => a[Math.floor((i + 0.5) * a.length / n)]); for (let t = 0; t < 60; t++) l = l.map((x, i) => { const mine = a.filter((v) => nearest(v, l) === l[i]); return mine.length ? mine.reduce((s, v) => s + v, 0) / mine.length : x; }); return l; }
export function strip(w, l, top) {
  const X = (v) => 210 + 196 * v / top; return `<svg viewBox="0 0 420 118" class="ft-round" role="img" aria-label="${w.length} real weights, and the ${l.length} levels that they’re rounded to"><path d="M10 26H410M10 92H410" stroke="#b3aa91" stroke-width="1.5"/>${w.map((v) => { const n = nearest(v, l); return `<path d="M${X(v).toFixed(1)} 28L${X(n).toFixed(1)} 90" stroke="#b4471d" stroke-opacity=".35" stroke-width="1.3"/><circle cx="${X(v).toFixed(1)}" cy="26" r="3" fill="#26566f" fill-opacity=".75"/>`; }).join('')}${l.map((v) => `<rect x="${(X(v) - 2).toFixed(1)}" y="83" width="4" height="18" rx="1.5" fill="#26301f"/>`).join('')}<text x="10" y="14">before</text><text x="10" y="116">after rounding</text></svg>`;
}
