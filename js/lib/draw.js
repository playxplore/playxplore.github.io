// Small drawings for the picture questions and the three pictures: beads, threads, words.
export const C = { ink: '#0f3b36', red: '#d42f4a', gold: '#f2b51d', blue: '#2b6fd6', plum: '#8a3fa0', pale: '#a9c9c0', white: '#fff' };
export const svg = (alt, ...parts) => `<svg viewBox="0 0 320 170" role="img" aria-label="${alt}" font-family="Barlow, sans-serif" font-weight="600" font-size="16" text-anchor="middle">${parts.flat(9).join('')}</svg>`;
export const text = (x, y, t, { f = C.ink, s = 16, a = 'middle' } = {}) => `<text x="${x}" y="${y}" fill="${f}" font-size="${s}" text-anchor="${a}">${t}</text>`;
export const bead = (x, y, t, { f = C.ink, i = f === C.gold || f === C.white ? C.ink : C.white, w = t.length * 9 + 26, o = 1 } = {}) => `<g opacity="${o}"><rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="17" fill="${f}"/>${text(x, y + 5.5, t, { f: i })}</g>`;
export const thread = (d, w = 4, c = C.red, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
export const arrow = (x1, y1, x2, y2, c = C.ink) => { const t = Math.atan2(y2 - y1, x2 - x1), p = (a) => `${x2 - 11 * Math.cos(t + a)},${y2 - 11 * Math.sin(t + a)}`; return thread(`M${x1},${y1}L${x2},${y2}M${p(0.5)}L${x2},${y2}L${p(-0.5)}`, 3.5, c); };
export const slab = (x, y, w, t, f = C.ink) => `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="7" fill="${f}"/>${text(x, y + 5.5, t, { f: f === C.gold || f === C.white ? C.ink : C.white, s: 15 })}`;
