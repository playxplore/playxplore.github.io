// A machine that names a flower by asking the most similar ones it knows (nearest neighbours). cols: which measurements it may see.
const apart = (f, g, cols) => cols.reduce((s, c) => s + (f[c] - g[c]) ** 2, 0);

// the k most similar flowers. When several are equally far away, a lot decides: always the same one for the same flowers, so results don't jump
const lot = (f, i) => { const s = Math.sin(((f[0] || 0) * 7.3 + (f[1] || 0) * 13.7 + (f[2] || 0) * 3.1 + (f[3] || 0) * 29.9 + i) * 127.1) * 43758.5453; return s - Math.floor(s); };
export const near = (known, f, cols, k = 5) => known.map((g, i) => ({ g, d: Math.round(apart(f, g, cols) * 1e6), l: lot(f, i) })).sort((a, b) => a.d - b.d || a.l - b.l).slice(0, k).map((x) => x.g);
export function name(known, f, cols, k) { const votes = [0, 0, 0]; for (const g of near(known, f, cols, k)) votes[g[4]]++; return votes.indexOf(Math.max(...votes)); }
// every flower is named by the others, never by itself
export const tally = (flowers, cols, k) => flowers.filter((f) => name(flowers.filter((g) => g !== f), f, cols, k) === f[4]).length;
