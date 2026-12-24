// Stop motion for the newspaper house. Everything in this course moves on one beat, twelve pictures a second, as if somebody moved the paper by hand between two photos:
// pieces are lifted, moved and set down, a little crooked each time. Pictures that are glued together while you watch are in glue.js.
import { calm } from '../lib/ui.js';

export const BEAT = 1000 / 12;
export const tempo = { k: 1 };      // 0.34 while somebody is in a hurry
// one clock for all. f(n) is called with every new picture until it returns false
const busy = new Set(); let raf = 0, shown = 0, last = 0;      // every picture stays equally long, or it looks jerky
const clock = (t) => { raf = busy.size ? requestAnimationFrame(clock) : 0; if (t - last < BEAT - 6) return; last = t; const n = ++shown; for (const f of [...busy]) if (f(n) === false) busy.delete(f); };
export const beat = (f) => { busy.add(f); if (!raf) raf = requestAnimationFrame(clock); return () => busy.delete(f); };
// wait for a number of pictures
export const hold = (n) => new Promise((ok) => { if (calm()) return setTimeout(ok, 20); let k = 0; beat(() => (++k > n * tempo.k ? (ok(), false) : true)); });

const R = (k) => (Math.random() - 0.5) * 2 * k, soft = (q) => (q < 0.5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2);
// draws n pictures from 0 to 1. draw(q, shaky): shaky(k) is the trembling of the hand, and it's gone in the last picture
export const act = (n, draw, alive = () => true) => new Promise((ok) => { if (calm()) { draw(1, () => 0); return ok(); } let k = 0; beat(() => { if (!alive()) { ok(); return false; } k += 1 / tempo.k; const q = Math.min(1, k / n); draw(q, q < 1 ? R : () => 0); if (q < 1) return true; ok(); return false; }); });

// Somebody lifts a piece of paper, carries it over, and sets it down. from and to: [x, y, angle] in pixels and degrees, counted from its place
export async function carry(el, from, to = [0, 0, 0], { pictures = 7, high = 16, stay = false } = {}) {
  const at = (x, y, a, z) => { el.style.transform = `translate(${x.toFixed(1)}px, ${(y - z).toFixed(1)}px) rotate(${a.toFixed(1)}deg) scale(${(1 + z / 260).toFixed(3)})`; el.style.filter = z > 1 ? `drop-shadow(${(z * 0.35).toFixed(0)}px ${(z * 0.95).toFixed(0)}px ${(z * 0.3).toFixed(0)}px #0009)` : ''; };
  if (calm()) { if (stay) at(...to, 0); return; } el.style.zIndex = 5; await act(pictures, (q, shake) => { const e = soft(q), z = Math.sin(Math.min(1, q * 1.05) * Math.PI) * high; at(from[0] + (to[0] - from[0]) * e + shake(1.6), from[1] + (to[1] - from[1]) * e + shake(1.6), from[2] + (to[2] - from[2]) * e + shake(3), Math.max(0, z)); });
  // it slips a little when the hand lets go
  await act(2, (q) => at(to[0] + (1 - q) * 2, to[1], to[2] + (1 - q) * 1.6, 0)); el.style.zIndex = ''; if (!stay) { el.style.transform = ''; el.style.filter = ''; }
}
// a piece falls down from above and is pressed on
export const press = (el, a = 0) => (calm() ? Promise.resolve() : carry(el, [R(14), -46, a + R(16)], [0, 0, a], { pictures: 4, high: 26 }));
// carry an element from the place of another one to its own place
export const from = (el, other, opts = {}) => { const a = el.getBoundingClientRect(), b = other.getBoundingClientRect(); return carry(el, [b.left + b.width / 2 - a.left - a.width / 2, b.top + b.height / 2 - a.top - a.height / 2, R(9)], [0, 0, 0], { pictures: 9, ...opts }); };
// it trembles for a moment
export const tremble = (el, n = 5, k = 4) => act(n, (q, shake) => { el.style.translate = q < 1 ? `${shake(k).toFixed(1)}px ${shake(k * 0.6).toFixed(1)}px` : ''; el.style.rotate = q < 1 ? `${shake(k * 0.5).toFixed(1)}deg` : ''; });
