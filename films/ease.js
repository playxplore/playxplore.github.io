// Small sums for movement, for films/anime.js and its scenes.
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); }, out = (k) => 1 - (1 - clamp(k)) ** 3, into = (k) => clamp(k) ** 3;
export const back = (k, s = 1.9) => { k = clamp(k) - 1; return 1 + (s + 1) * k ** 3 + s * k * k; }, twos = (t) => Math.floor(t * 12 + 1e-6) / 12, hash = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
// a push that swings out: 0 at the start, then around 0 again
export const ring = (t, amp = 1, speed = 9, calm = 5) => (t < 0 ? 0 : amp * Math.exp(-t * calm) * Math.sin(t * speed * 2));
