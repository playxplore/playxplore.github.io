// The islands of the 3D map: terraces, crags, trees and bridges. Every chapter has a colour of land of its own.
import * as THREE from 'three';
import { kit, outline, seed } from './kit.js';

export const LAND = [
  { sand: 0xf3dfa6, side: 0xc98f5a, top: 0x9dbd7a, high: 0x86aa6b, crag: 0xb9a184, cragTop: 0xa8c088, trees: [0x3f8f62, 0x5aa56a, 0xef7f45], trunk: 0x7a4a2e },      // An open book: green pastures
  { sand: 0xe6e2cf, side: 0x4467a8, top: 0x9db9dd, high: 0x7f9fce, crag: 0x365492, cragTop: 0x6f92c8, trees: [0x1f8791, 0x2f9f9f, 0xb8428a], trunk: 0x2c3a6b },      // Finding the right page: blue slate
  { sand: 0xf8e6b4, side: 0xd9713e, top: 0xf5cb7c, high: 0xeab05c, crag: 0xc9603a, cragTop: 0xf0b765, trees: [0xe0a01f, 0xc98a1c, 0x5a9a63], trunk: 0x7a3f28 },      // A good answer: warm stone
  { sand: 0x8e9cc4, side: 0x24376e, top: 0x4a6298, high: 0x3b5088, crag: 0x1d2d5e, cragTop: 0x3b5088, trees: [0x2b6a72, 0x24555f, 0x2b6a72], trunk: 0x14203f },      // the final boss: at dusk
];
export const tree = (k, L, n, x, y, z, s = 1) => {
  const c = L.trees[Math.floor(seed(n) * 3)];
  if (seed(n + 5) > 0.55) { k.cyl(0.05 * s, 0.07 * s, 0.4 * s, 5, L.trunk, x, y, z); for (let i = 0; i < 3; i++) k.cyl(0, (0.36 - i * 0.08) * s, 0.46 * s, 6, L.trees[n % 2], x, y + (0.26 + i * 0.27) * s, z, [0, i, 0], 0.1); }      // a pine
  else { const lean = (seed(n + 2) - 0.5) * 0.5; k.cyl(0.05 * s, 0.09 * s, 0.75 * s, 5, L.trunk, x, y, z, [0, 0, -lean]); k.ball(0.5 * s, c, x + lean * 0.7 * s, y + 0.88 * s, z, [1.15, 0.42, 0.95], 1, 0.12).ball(0.32 * s, c, x + (lean * 0.7 - 0.3) * s, y + 0.72 * s, z + 0.12 * s, [1.1, 0.42, 1], 1, 0.12).ball(0.28 * s, c, x + (lean * 0.7 + 0.34) * s, y + 1.06 * s, z - 0.1 * s, [1.1, 0.45, 1], 1, 0.12); }      // an umbrella tree
};
export const TOP = 0.95, RX = 2.4, RZ = 1.75;      // how high the ground is where a landmark stands, and how big an island is
// one island: a beach, a cliff with a flat top, a higher terrace behind, crags and trees. Returns its kit, and its coast for the sea
export function island(n, L, { tall = 1, back = true } = {}) {
  const k = kit(n), coast = outline(n, RX, RZ, 17, 0.2);
  k.rock(coast.map(([x, z]) => [x * 1.1, z * 1.12 + 0.05]), -0.5, 0.1, L.sand, L.sand, { flare: 1.06, rough: 0.03 });
  k.rock(coast, 0, TOP, L.side, L.top, { flare: 1.03 });
  k.rock(outline(n + 40, RX * 0.3, RZ * 0.24, 8, 0.3), 0, 0.5, L.side, L.top, { at: [(seed(n) > 0.5 ? 1 : -1) * 1.75, 1.35] });      // a step in front
  if (back) {
    k.rock(outline(n + 50, RX * 0.8, RZ * 0.4, 12, 0.25), TOP - 0.1, TOP + 0.55, L.side, L.high, { at: [0, -1.1] });
    for (let i = 0; i < 6; i++) { const x = -1.9 + i * 0.76 + (seed(n * 7 + i) - 0.5) * 0.4, edge = Math.abs(x) / 1.9, h = (0.5 + seed(n * 11 + i) * 0.9 + edge * 0.6) * tall; k.rock(outline(n * 3 + i, 0.42 + seed(n + i) * 0.2, 0.4, 6, 0.3), TOP - 0.2, TOP + 0.35 + h, L.crag, L.cragTop, { at: [x, -1.35 - seed(n * 5 + i) * 0.25], flare: 1.25 }); }
  }
  for (let i = 0; i < 5; i++) { const left = i % 2 ? 1 : -1; tree(k, L, n * 13 + i, left * (1.62 + seed(n * 9 + i) * 0.35), TOP, -0.7 + i * 0.36, 0.62 + seed(n * 19 + i) * 0.35); }
  for (let i = 0; i < 5; i++) k.ball(0.1 + seed(n * 23 + i) * 0.13, L.crag, Math.cos(i * 1.9 + n) * 1.5, TOP, 0.75 + seed(n * 29 + i) * 0.35, [1.2, 0.8, 1], 0);
  return { k, coast };
}
// a rock in the sea, with a tree if there is room
export function islet(n, L, r) { const k = kit(n + 200), line = outline(n + 90, r, r * 0.75, 9, 0.35), h = 0.3 + seed(n) * 0.6 * r; k.rock(line.map(([x, z]) => [x * 1.18, z * 1.2]), -0.4, 0.06, L.sand, L.sand, { flare: 1.05, rough: 0.02 }); k.rock(line, 0, h, L.side, L.top); if (r > 0.55) { tree(k, L, n * 3, -r * 0.25, h, 0, 0.7); if (r > 0.8) { tree(k, L, n * 3 + 1, r * 0.4, h, -0.1, 0.55); k.rock(outline(n + 7, r * 0.35, r * 0.3, 6, 0.3), h - 0.1, h + 0.8 * r, L.crag, L.cragTop, { at: [r * 0.1, -r * 0.4], flare: 1.25 }); } } return { k, coast: line }; }
// a stone arch out in the water
export function arch(L) { const k = kit(77); for (let i = 0; i < 15; i++) { const a = Math.PI * (i + 0.5) / 15, x = Math.cos(a) * 1.75, y = Math.sin(a) * 2.05; k.box(0.62, 0.5, 0.72, i % 4 === 1 ? 0xf2efe0 : L.crag, x, y - 0.1, 0, [0, 0, a - Math.PI / 2], 0.1); } for (const s of [-1, 1]) k.rock(outline(60 + s, 0.72, 0.6, 9, 0.3), -0.4, 0.55, L.side, L.top, { at: [s * 1.8, 0] }); return { k, coast: outline(3, 2.4, 0.7, 10, 0.1) }; }
// a stone bridge between two places on land, with arches below
export function bridge(a, b, color = 0xf2e8cf) {
  const k = kit(5), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), long = A.distanceTo(B), turn = Math.atan2(-(B.z - A.z), B.x - A.x), n = Math.max(6, Math.round(long / 0.32));
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = A.clone().lerp(B, u), up = Math.sin(u * Math.PI) * 0.28; k.box(long / n * 1.02, 0.14, 0.62, color, p.x, p.y + up - 0.12, p.z, [0, turn, 0], 0.05); for (const s of [-1, 1]) if (i % 2 === 0) k.box(0.09, 0.24, 0.07, color, p.x + Math.sin(turn) * s * 0.27, p.y + up, p.z + Math.cos(turn) * s * 0.27, [0, turn, 0]); const leg = Math.abs(((u * 2) % 1) - 0.5) * 2; k.box(long / n * 1.02, (p.y + up) * leg ** 3 + 0.12, 0.46, color, p.x, (p.y + up - 0.12) - ((p.y + up) * leg ** 3 + 0.12), p.z, [0, turn, 0], 0.08); }
  return k;
}
