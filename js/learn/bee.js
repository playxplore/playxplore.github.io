// A bee that learns from rewards (Q-learning). For every cell and every direction it keeps one number: how good did it turn out to go there?
import { dice } from './chance.js';
export const WAYS = [[0, -1], [1, 0], [0, 1], [-1, 0]];      // up, right, down, left
// a map in letters: B start, N nectar, W web, D a sweet drop, # a tree trunk in the way, . free
export const read = (rows) => { const cells = rows.join('').split(''), w = rows[0].length; return { w, h: rows.length, cells, start: cells.indexOf('B') }; };
export function step(m, at, way) { const x = at % m.w + WAYS[way][0], y = Math.floor(at / m.w) + WAYS[way][1]; if (x < 0 || y < 0 || x >= m.w || y >= m.h) return at; const to = y * m.w + x; return m.cells[to] === '#' ? at : to; }
// pay: what a cell is worth. A flight ends at the nectar, in a web, or after 40 moves
export const ends = (c) => c === 'N' || c === 'W';
export function mind(m, pay, seed = 3) {
  const q = m.cells.map(() => [0, 0, 0, 0]), rnd = dice(seed); let flights = 0;
  const top = (at) => { const b = Math.max(...q[at]), all = [0, 1, 2, 3].filter((i) => q[at][i] > b - 1e-9); return all[Math.floor(rnd() * all.length)]; };
  const fly = (curious) => { let at = m.start, got = 0; const way = [at]; for (let i = 0; i < 40; i++) { const d = rnd() < curious ? Math.floor(rnd() * 4) : top(at), to = step(m, at, d), c = m.cells[to], r = (pay[c] || 0) + (pay.step || 0), next = ends(c) ? 0 : Math.max(...q[to]); q[at][d] += 0.4 * (r + 0.9 * next - q[at][d]); got += r; at = to; way.push(at); if (ends(c)) break; } flights++; return { way, got, end: m.cells[at] }; };
  // what it would do now, without trying anything new and without learning
  const show = () => { let at = m.start; const way = [at]; for (let i = 0; i < 40; i++) { const b = Math.max(...q[at]), d = q[at].indexOf(b); at = step(m, at, d); way.push(at); if (ends(m.cells[at])) break; } return { way, end: m.cells[at], moves: way.length - 1 }; };
  return { q, fly, show, learn: (n, curious = 0.25) => { for (let i = 0; i < n; i++) fly(curious); }, get flights() { return flights; } };
}
export function shortest(m) { const seen = { [m.start]: 0 }, todo = [m.start]; while (todo.length) { const at = todo.shift(); if (m.cells[at] === 'N') return seen[at]; for (let d = 0; d < 4; d++) { const to = step(m, at, d); if (!(to in seen) && m.cells[to] !== 'W') { seen[to] = seen[at] + 1; todo.push(to); } } } return null; }
