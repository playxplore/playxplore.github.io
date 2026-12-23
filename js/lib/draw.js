// Small drawings for the Transformer course: the three pictures at the top of a level, and the picture questions.
// Everything glows on the night sky that css/transformer.css puts behind a .pic. All of them are 320 × 170.
export const C = { night: '#171942', text: '#f0f1ff', line: '#9397e6', word: '#eef0ff', gold: '#ffcf53', cyan: '#70efff', pink: '#ff8fc4', violet: '#b09aff', pale: '#4d50a0' };
const EDGE = { [C.word]: '#9da3e3', [C.gold]: '#df8c38', [C.cyan]: '#369dd0', [C.pink]: '#c2458b', [C.violet]: '#6a4fd0', [C.pale]: '#30336f' }, inkOn = (f) => (f === C.pale ? C.text : C.night);
const wide = (t, s = 16) => Math.max(38, t.length * 8.5 * s / 16 + 26);

export const svg = (alt, ...parts) => `<svg viewBox="0 0 320 170" role="img" aria-label="${alt}" font-family="Orbit, sans-serif" font-weight="600" font-size="16" text-anchor="middle">${parts.flat(9).join('')}</svg>`;
export const text = (x, y, t, { f = C.text, s = 16, a = 'middle', o = 1 } = {}) => `<text x="${x}" y="${y}" fill="${f}" font-size="${s}" text-anchor="${a}" opacity="${o}">${t}</text>`;
const plate = (x, y, w, hh, r, f) => `<rect x="${x - w / 2}" y="${y - hh / 2 + 4}" width="${w}" height="${hh}" rx="${r}" fill="${EDGE[f] || C.line}"/><rect x="${x - w / 2}" y="${y - hh / 2}" width="${w}" height="${hh}" rx="${r}" fill="${f}"/>`;
// a word
export const bead = (x, y, t, { f = C.word, i = inkOn(f), w = wide(t), o = 1, s = 16 } = {}) => `<g opacity="${o}">${plate(x, y, w, 32, 11, f)}${text(x, y + 5.5, t, { f: i, s })}</g>`;
// a part of the machine
export const slab = (x, y, w, t, f = C.word, { h: hh = 30 } = {}) => `<g>${plate(x, y, w, hh, 6, f)}${text(x, y + 5.5, t, { f: inkOn(f), s: 15 })}</g>`;
// a thread of light. Sparks run along it, from its first point to its last
export const thread = (d, w = 4, c = C.violet, { o = 1, run = true } = {}) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"><path d="${d}" stroke="${c}" stroke-width="${w * 2.6}" opacity=".16"/><path d="${d}" stroke="${c}" stroke-width="${w}"/>${run ? `<path class="spark" d="${d}" stroke="#fff" stroke-width="${Math.max(2.4, w * 0.55)}" stroke-dasharray="0 30"/>` : ''}</g>`;
export const arrow = (x1, y1, x2, y2, c = C.line, w = 3.5) => { const t = Math.atan2(y2 - y1, x2 - x1), p = (a) => `${(x2 - 11 * Math.cos(t + a)).toFixed(1)},${(y2 - 11 * Math.sin(t + a)).toFixed(1)}`; return `<path d="M${x1},${y1}L${x2},${y2}M${p(0.5)}L${x2},${y2}L${p(-0.5)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
// a small planet
export const orb = (x, y, r = 9, c = C.cyan) => `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="${c}" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x + r * 0.3}" cy="${y + r * 0.3}" r="${r * 0.68}" fill="${C.night}" opacity=".12"/><circle cx="${x - r * 0.36}" cy="${y - r * 0.38}" r="${r * 0.26}" fill="#fff" opacity=".85"/>`;
// a list of numbers, one card under the other
export const column = (x, y, nums, { w = 72, c = C.line } = {}) => nums.map((n, i) => `<rect x="${x - w / 2}" y="${y + i * 22}" width="${w}" height="19" rx="5" fill="#ffffff14" stroke="${c}" stroke-opacity=".7"/>${text(x, y + 14.5 + i * 22, n, { s: 13 })}`).join('');
// a chart: rows of [label, value, what it says], with the bars side by side
export const chart = (rows, { x = 100, y = 30, w = 150, step = 30, most = Math.max(...rows.map((r) => r[1])), f = (i) => (i ? C.violet : C.cyan) } = {}) => rows.map(([t, v, says], i) => { const len = Math.max(3, v / most * w), Y = y + i * step; return `${text(x - 10, Y + 13, t, { a: 'end', s: 15 })}<path d="M${x},${Y}h${len - 3}q3,0 3,3v10q0,3 -3,3h${3 - len}z" fill="${f(i)}"/>${says ? text(x + len + 8, Y + 13, says, { a: 'start', s: 14 }) : ''}`; }).join('');
// the twelve floors, from below: y is where the lowest one stands
export const tower = (x, y, { n = 12, w = 46, step = 10, lit = -1 } = {}) => Array.from({ length: n }, (_, i) => { const Y = y - i * step, d = w * 0.3, t = step * 0.72, on = i === lit, [a, b, c] = on ? ['#fff3b8', C.gold, '#df8c38'] : i % 2 ? ['#a9f4ff', '#4bbfe6', '#2c7fc0'] : ['#c9b9ff', '#8468ee', '#5a3fc4']; return `<path d="M${x - w},${Y - t}V${Y}L${x},${Y + d}V${Y + d - t}Z" fill="${b}"/><path d="M${x + w},${Y - t}V${Y}L${x},${Y + d}V${Y + d - t}Z" fill="${c}"/><path d="M${x - w},${Y - t}L${x},${Y - d - t}L${x + w},${Y - t}L${x},${Y + d - t}Z" fill="${a}"/>`; }).join('');
