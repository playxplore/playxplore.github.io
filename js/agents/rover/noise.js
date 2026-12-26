// Numbers for ice and snow: noise that is the same every time, and the shape of a crack. No picture in here, so the calm version can use it without the 3D library.
let seed = 7; export const reseed = (n) => { seed = n; }; export const rnd = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (seed / 2147483647) * (a - b); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
export const fb = (x, y, n = 5) => { let a = 0.5, s = 0; for (let i = 0; i < n; i++) { s += a * vn(x, y); x = x * 2.03 + 17; y = y * 2.03 + 17; a *= 0.5; } return s; };
export const ridge = (x, y, n = 6) => { let a = 0.5, s = 0, w = 1; for (let i = 0; i < n; i++) { let r = 1 - Math.abs(2 * vn(x, y) - 1); r *= r * w; w = Math.min(1, r * 2); s += a * r; x = x * 2.07 + 11.3; y = y * 2.07 + 5.1; a *= 0.5; } return s; };
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const bend = (it, x) => it.tilt * (x - it.x) + 2.4 * (fb(x * 0.16 + it.look, it.look * 3.1, 4) - fb(it.x * 0.16 + it.look, it.look * 3.1, 4)) + 0.7 * (vn(x * 0.9 + it.look, it.look) - 0.5);
