// Soft random numbers for the desert. The same tables are used by tools/make_desert.mjs (the wide picture) and by js/python/gl.js (the sand below it), so that one runs into the other.
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function noise(seed) {
  const r = rng(seed), p = new Uint8Array(512), g = new Float32Array(256); for (let i = 0; i < 256; i++) { p[i] = i; g[i] = r(); } for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  const at = (a, b) => g[p[(a & 255) + p[b & 255]]], f = (x, y = 0) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10); return (at(X, Y) * (1 - u) + at(X + 1, Y) * u) * (1 - v) + (at(X, Y + 1) * (1 - u) + at(X + 1, Y + 1) * u) * v; };
  f.at = at; return f;
}
export const fbm = (n, x, y, o = 5) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * n(x, y); t += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= 0.5; } return s / t; };
export const ramp = (stops) => { const S = stops.map(([t, c]) => [t, hex(c)]); return (t) => { if (t <= S[0][0]) return S[0][1]; for (let i = 1; i < S.length; i++) if (t <= S[i][0]) return mix(S[i - 1][1], S[i][1], (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0])); return S.at(-1)[1]; }; };
export const n1 = noise(5), n2 = noise(31), n3 = noise(77);

/* the sand: dunes with a gentle side and a steep side. x and z are distances on the ground, 1 is 500 px right in front of us */
export const EYE = 500;      // how far away the picture is seen from
export const dune = (x, z) => { const w = (fbm(n1, x * 0.3 + 2, z * 0.3, 3) - 0.5) * 2.6, p = z * 0.5 + x * 0.24 + w, k = Math.floor(p), f = p - k, a = f < 0.76 ? (f / 0.76) ** 1.55 : 1 - smooth(0.76, 1, f); return a * (0.1 + 0.016 * Math.max(1, z)) * (0.55 + 0.9 * n2(k * 0.37 + x * 0.16, z * 0.09)); };
