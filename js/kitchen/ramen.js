// The painted things of the ramen stall: a bowl of ramen seen from above, and the word ラーメン (ramen), stroke by stroke, so it needs no Japanese font.
import { seed } from './film.js';

const INK = '#3b1c1a', TAU = Math.PI * 2;
const oval = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); };
// draws a line through points, softly bent. close: back to the start
const bend = (g, p, close) => { g.beginPath(); if (close) { const n = p.length, m = (i) => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2]; g.moveTo(...m(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(...p[i % n], ...m(i)); g.closePath(); } else { g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p.at(-1)); } };

// a full bowl from above: middle at 0, 0 and radius 1 (scale g before). flatten: how strongly we look at it from the side
export function soup(g, { line = 0.011, plain = false } = {}) {      // plain: only broth and noodles, for the pots
  g.save(); g.lineJoin = g.lineCap = 'round'; const edge = (w = line) => { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
  // the inside of the bowl, with a shadow on one side
  oval(g, 0, 0, 1, 1); g.fillStyle = '#f3e4c8'; g.fill(); g.save(); g.clip(); oval(g, -0.16, 0.05, 1.02, 1.02); g.rect(1.3, -1.3, -2.6, 2.6); g.fillStyle = '#c9a98f'; g.fill('evenodd'); g.restore(); oval(g, 0, 0, 1, 1); edge();
  if (plain) { oval(g, 0, 0, 1, 1); g.fillStyle = '#dba860'; g.fill(); } oval(g, 0, 0.02, plain ? 1 : 0.89, plain ? 1 : 0.89); g.fillStyle = plain ? '#d19a55' : '#c9805c'; g.fill(); if (!plain) edge(line * 0.8); g.save(); g.clip();
  // the noodles: short curls, each with its own ink line, one over the other
  for (let i = 0; i < 250; i++) { const a = seed(i * 3) * TAU, r = Math.sqrt(seed(i * 5 + 1)) * 0.88; let x = Math.cos(a) * r, y = Math.sin(a) * r, d = seed(i * 7) * TAU, turn = (seed(i * 11) - 0.5) * 1.5; const p = [[x, y]]; for (let k = 0; k < 7; k++) { d += turn; if (k % 3 === 2) turn = -turn * (0.7 + seed(i + k)); x += Math.cos(d) * 0.05; y += Math.sin(d) * 0.05; p.push([x, y]); } bend(g, p); g.lineWidth = 0.05; g.strokeStyle = '#6d3a24'; g.stroke(); g.lineWidth = 0.034; g.strokeStyle = i % 3 ? '#e6b273' : '#d99c5e'; g.stroke(); g.lineWidth = 0.009; g.strokeStyle = '#f7d9a3'; g.save(); g.translate(-0.005, -0.008); bend(g, p.slice(1, 5)); g.stroke(); g.restore(); }
  // drops of fat, shining
  const drop = (x, y, s, i) => { oval(g, x, y, s * 1.15, s * 0.92); g.fillStyle = '#f0c869'; g.fill(); edge(line * 0.7); oval(g, x - s * 0.2, y - s * 0.2, s * 0.68, s * 0.46); g.fillStyle = '#fbe9a9'; g.fill(); if (s > 0.05) { g.beginPath(); g.moveTo(x + s * 0.1, y + s * 0.5); g.quadraticCurveTo(x + s * 0.5, y + s * 0.4, x + s * 0.7, y); g.lineWidth = line * 0.6; g.strokeStyle = '#a9672e'; g.stroke(); } };
  for (let i = 0; i < (plain ? 16 : 46); i++) { const a = seed(i * 13 + 2) * TAU, r = i < 30 ? 0.74 + seed(i * 17) * 0.13 : seed(i * 19) * 0.7; drop(Math.cos(a) * r, Math.sin(a) * r, 0.018 + seed(i * 23) * 0.06, i); } g.restore(); if (plain) return g.restore();
  // two slices of ham
  const slice = (x, y, k, rot, tone) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); const rim = [[-0.42, -0.14], [-0.3, -0.36], [0.02, -0.42], [0.33, -0.33], [0.44, -0.06], [0.36, 0.22], [0.08, 0.38], [-0.26, 0.32], [-0.43, 0.1]]; bend(g, rim.map(([a, b]) => [a + 0.012, b + 0.075]), true); g.fillStyle = '#c98a78'; g.fill(); edge(line / k); bend(g, rim, true); g.fillStyle = '#f6d8c6'; g.fill(); edge(line / k);
    for (const [q, light1] of [[[[-0.33, -0.1], [-0.24, -0.29], [0.0, -0.33], [0.05, -0.12], [-0.08, 0.02], [-0.3, 0.05]], [-0.19, -0.2]], [[[0.1, -0.33], [0.29, -0.25], [0.36, -0.05], [0.24, 0.02], [0.1, -0.06]], [0.24, -0.17]], [[[-0.33, 0.13], [-0.06, 0.08], [0.12, 0.02], [0.3, 0.1], [0.22, 0.24], [0.02, 0.31], [-0.22, 0.26]], [0.13, 0.19]]]) { bend(g, q, true); g.fillStyle = tone; g.fill(); g.save(); g.clip(); bend(g, q.map(([a, b]) => [a - 0.05, b - 0.05]), true); g.fillStyle = '#ee9696'; g.fill(); g.restore(); bend(g, q, true); edge(line * 0.75 / k); oval(g, light1[0], light1[1], 0.045, 0.018, -0.7); g.fillStyle = '#fde3d9'; g.fill(); } g.restore();
  };
  slice(-0.4, -0.24, 0.98, -0.25, '#d8606f'); slice(-0.26, 0.26, 0.98, 0.35, '#d0525f');
  // half an egg
  g.save(); g.translate(0.4, -0.33); g.rotate(0.35); oval(g, 0.015, 0.075, 0.31, 0.25); g.fillStyle = '#cdbfa9'; g.fill(); edge(); oval(g, 0, 0, 0.31, 0.25); g.fillStyle = '#fdf6e4'; g.fill(); edge(); oval(g, -0.01, 0, 0.17, 0.14); g.fillStyle = '#e99a2c'; g.fill(); edge(line * 0.8); oval(g, -0.025, 0.02, 0.145, 0.112); g.fillStyle = '#f7c648'; g.fill(); oval(g, -0.08, -0.05, 0.035, 0.018, -0.5); g.fillStyle = '#fff3c4'; g.fill(); g.restore();
  // rings of spring onion
  [[0.34, 0.2, 0.3], [0.52, 0.12, -0.4], [0.6, 0.31, 1.1], [0.42, 0.37, -0.1], [0.24, 0.44, 0.8], [0.51, 0.51, 0.2], [0.33, 0.6, -0.7]].forEach(([x, y, r], i) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.moveTo(-0.082, 0); g.lineTo(-0.078, 0.085); g.quadraticCurveTo(0, 0.145, 0.078, 0.085); g.lineTo(0.082, 0); g.closePath(); g.fillStyle = i % 2 ? '#5f9e55' : '#75b265'; g.fill(); edge(line * 0.85); oval(g, 0, 0, 0.083, 0.058); g.fillStyle = '#e4efc0'; g.fill(); edge(line * 0.85); for (const q of [0.62, 0.3]) { oval(g, 0.004, 0.003, 0.083 * q, 0.058 * q); g.lineWidth = line * 0.6; g.strokeStyle = '#4f7f42'; g.stroke(); } g.fillStyle = '#d4eec0'; g.fillRect(-0.056, 0.05, 0.014, 0.045); g.restore(); });
  // a fish cake with its pink swirl
  g.save(); g.translate(0.03, -0.62); g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = i % 2 ? 0.135 : 0.158; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.86); } g.closePath(); g.fillStyle = '#fbf3ea'; g.fill(); edge(); g.beginPath(); for (let a = 0; a < 9; a += 0.2) g.lineTo(Math.cos(a) * a * 0.0105, Math.sin(a) * a * 0.009); g.lineWidth = 0.026; g.strokeStyle = '#e2708d'; g.stroke(); g.restore(); g.restore();
}
// the outside of the bowl as a band to wrap round it: turquoise, with red and blue petals at the foot
export function glaze(g, w, h) { g.fillStyle = '#6cc0cf'; g.fillRect(0, 0, w, h); const n = 26; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * w, big = i % 2 === 0; g.beginPath(); g.ellipse(x, h * (big ? 0.77 : 0.8), w / n * (big ? 0.34 : 0.22), h * (big ? 0.17 : 0.13), 0, 0, TAU); g.fillStyle = big ? '#cf2f38' : '#2d62a0'; g.fill(); g.lineWidth = h * 0.012; g.strokeStyle = INK; g.stroke(); } g.fillStyle = '#4a9cb2'; g.fillRect(0, 0, w, h * 0.09); g.fillStyle = '#c4ecee'; g.fillRect(w * 0.06, h * 0.2, w * 0.05, h * 0.035); }

// ラ ー メ ン, in a box of 1 × 1. The long mark stands upright when the word is written from top to bottom
const KANA = { ra: [[[0.2, 0.12], [0.8, 0.12]], [[0.12, 0.4], [0.86, 0.4], [0.8, 0.66], [0.62, 0.84], [0.36, 0.96]]], long: [[[0.08, 0.5], [0.92, 0.47]]], down: [[[0.5, 0.06], [0.48, 0.94]]], me: [[[0.76, 0.08], [0.66, 0.44], [0.46, 0.72], [0.18, 0.92]], [[0.26, 0.34], [0.52, 0.5], [0.76, 0.72]]], n: [[[0.16, 0.16], [0.4, 0.33]], [[0.14, 0.88], [0.5, 0.76], [0.74, 0.52], [0.9, 0.24]]] };
export const RAMEN = ['ra', 'long', 'me', 'n'], RAMEN_DOWN = ['ra', 'down', 'me', 'n'];
export function kana(g, sign, x, y, s, color, fat = 0.15) { g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color; g.lineWidth = s * fat; for (const line of KANA[sign]) { g.beginPath(); line.forEach(([a, b], i) => (i ? g.lineTo(x + a * s, y + b * s) : g.moveTo(x + a * s, y + b * s))); g.stroke(); } g.restore(); }
