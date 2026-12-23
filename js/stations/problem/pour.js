// The marble table: five glass tubes, your 20 gold marbles on a shelf, and 20 blue ones for GPT-2.
// pour(box, { all, onchange(left), sound }) gives { set(words), counts(), reveal(numbers, labels), cheer() }.
import * as THREE from 'three';
import { bench } from '../../lib/bench.js';
import { soft } from '../../lib/glow.js';
import { FZ } from '../../lib/workbench.js';
import { calm } from '../../lib/ui.js';

const R = 0.2, HIGH = 4.35, GAP = 2.58, GOLD = 0xf09a06, BLUE = 0x0fa8f0;
export function pour(box, { all, onchange, sound }) {
  const { w, arena, pop, onTick } = bench(box), root = new THREE.Group(), N = all * 2, X = (i) => (i - 2) * GAP, BASE = -2.75, SHELF = 2.95, slow = calm() ? 0.55 : 1; root.position.set(0, 0, FZ); arena.front.add(root); w.fit(13.3, 8.9);

  // tubes: glass with a wall down the middle, on a brass foot. Yours is the left half
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x8fa2ff, transparent: true, opacity: 0.12, roughness: 0.05, clearcoat: 1, envMapIntensity: 0.9, depthWrite: false }), brass = new THREE.MeshStandardMaterial({ color: 0xc98a2c, metalness: 1, roughness: 0.42, envMapIntensity: 0.7 }), wall = new THREE.MeshBasicMaterial({ color: 0x6886ee, transparent: true, opacity: 0.55 });
  const put = (geo, mat, x, y, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); root.add(m); return m; }, body = soft(2.02, HIGH, 0.62, 0.09), foot = soft(2.24, 0.2, 0.86, 0.06), rim = soft(2.16, 0.1, 0.76, 0.04), mid = new THREE.BoxGeometry(0.035, HIGH - 0.2, 0.3);
  const halo = Array.from({ length: 5 }, (_, i) => { put(body, glass, X(i), BASE + HIGH / 2, 0.05); put(foot, brass, X(i), BASE - 0.12); put(rim, brass, X(i), BASE + HIGH); put(mid, wall, X(i), BASE + HIGH / 2); return put(new THREE.PlaneGeometry(1.95, HIGH), new THREE.MeshBasicMaterial({ color: 0x66eaff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), X(i), BASE + HIGH / 2, -0.4); });
  put(soft(8.9, 0.14, 0.7, 0.05), brass, 0, SHELF);

  // marbles: first yours, then GPT-2's
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(R, 26, 18), new THREE.MeshPhysicalMaterial({ roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.35 }), N), d = new THREE.Object3D(), col = new THREE.Color(); balls.frustumCulled = false; root.add(balls); for (let i = 0; i < N; i++) balls.setColorAt(i, col.set(i < all ? GOLD : BLUE));
  const M = Array.from({ length: N }, (_, i) => ({ x: 0, y: 9, a: [0, 9], b: [0, 9], t: 1, wait: 0, spin: Math.random() * 6 })), rest = (n) => [(n - (all - 1) / 2) * 0.43, SHELF + 0.27], spot = (i, half, n) => [X(i) + (half ? 0.47 : -0.47) + (n % 2 - 0.5) * 0.42, BASE + 0.22 + (n >> 1) * 0.395 + (n % 2) * 0.12];
  const send = (k, to, wait = 0) => { const m = M[k]; m.a = [m.x, m.y]; m.b = to; m.t = 0; m.wait = wait; m.quiet = false; };
  let mine = [[], [], [], [], []], free = [], locked = true, flowing = -1, clock = 0, fast = 0, labels = [], tags = [], theirs = [];
  const left = () => free.length, tag = (t, text, ink) => { if (t.text !== text) { t.text = text; t.g.write(text, ink); } };
  const give = (i) => { if (!free.length) return false; const k = free.pop(); send(k, spot(i, 0, mine[i].length)); mine[i].push(k); onchange(left()); return true; };
  const take = (i) => { if (locked || !mine[i].length) return; mine[i].reverse().forEach((k, j) => { send(k, rest(free.length), j * 0.02); free.push(k); }); mine[i] = []; sound('tap'); onchange(left()); };
  // the tubes themselves can be held; the words below them take marbles back
  const holds = Array.from({ length: 5 }, (_, i) => { const g = w.group(); g.w = 2.4; g.high = HIGH + 0.6; return w.add({ g, i, tube: true, tap() {} }); });
  w.hear.down.push((t) => { if (locked || !t?.tube) return; flowing = t.i; clock = fast = 0; if (!give(t.i)) pop('No marbles left. Tap a word to take some back.', 0, 2 * w.S, ''); }); w.hear.up.push(() => { flowing = -1; });

  onTick((dt) => {
    root.scale.setScalar(w.S); root.rotation.set(0.13, Math.sin(arena.time.value * 0.5) * (calm() ? 0 : 0.045), 0); const S = w.S;
    if (flowing >= 0 && w.hand.down) { fast += dt; clock += dt * Math.min(16, 5 + fast * 9); while (clock > 1) { clock--; if (!give(flowing)) break; } } else flowing = -1;
    holds.forEach((t) => { t.to = [X(t.i) * S, (BASE + HIGH / 2) * S]; const on = !locked && w.hand.down === false && w.inside(t) ? 0.05 : t.i === flowing ? 0.13 : 0, m = halo[t.i].material; m.opacity += (on - m.opacity) * Math.min(1, dt * 10); });
    labels.forEach((t) => { t.to = [X(t.i) * S, (BASE - 0.85) * S]; }); tags.forEach((t) => { if (!t.real) tag(t, `${mine[t.i].length * 100 / all}%`, '#ffdf8a'); t.to = [(X(t.i) + (t.real ? 0.6 : theirs.length ? -0.6 : 0)) * S, (BASE + HIGH + 0.5) * S]; });
    M.forEach((m, k) => { if (m.wait > 0) m.wait -= dt; else if (m.t < 1) { m.t = Math.min(1, m.t + dt * 2.5 * slow); const u = m.t, top = Math.max(m.a[1], BASE + HIGH + 0.55), v = Math.min(1, u / 0.42), q = Math.max(0, (u - 0.42) / 0.58); m.x = m.a[0] + (m.b[0] - m.a[0]) * (v * v * (3 - 2 * v)); m.y = q ? top + (m.b[1] - top) * q * q : m.a[1] + (top - m.a[1]) * Math.sin(v * Math.PI / 2); if (m.t === 1) { m.hop = 1; if (m.b[1] < 2) { const n = Math.round((m.b[1] - BASE) / 0.395); sound('floor', 1 + n); arena.burst(m.b[0] * S, m.b[1] * S, 3, k < all ? GOLD : BLUE, 1.6); } } } else { m.x = m.b[0]; m.hop = Math.max(0, (m.hop || 0) - dt * 4); m.y = m.b[1] + Math.abs(Math.sin(m.hop * Math.PI)) * m.hop * 0.13; } d.position.set(m.x, m.y, 0); d.updateMatrix(); balls.setMatrixAt(k, d.matrix); }); balls.instanceMatrix.needsUpdate = true;
  });
  return {
    set(words) { [...labels, ...tags].forEach(w.drop); theirs = []; labels = words.map((x, i) => w.add({ g: w.bead(x, { color: i === 4 ? 0x44477a : 0x4a3bb0, size: 0.6 }), i, size: 0.84, tap: () => take(i) })); tags = words.map((_, i) => w.add({ g: w.bead('0%', { color: 0x14163f, ink: '#ffdf8a', wide: 1.55 }), i, size: 0.72, text: '0%' })); mine = [[], [], [], [], []]; free = []; for (let k = 0; k < all; k++) { send(k, rest(k), k * 0.025); free.push(k); } for (let k = all; k < N; k++) send(k, [(k - all - 9.5) * 0.4, 8.5]); locked = false; },
    counts: () => mine.map((a) => a.length),
    async reveal(numbers, texts) { locked = true; flowing = -1; let k = all; theirs = numbers; numbers.forEach((n, i) => { for (let j = 0; j < n; j++) { M[k].x = X(i) + 0.47; M[k].y = 6.5; send(k++, spot(i, 1, j), 0.25 + i * 0.12 + j * 0.055); } }); await new Promise((ok) => setTimeout(ok, 1900 / slow)); if (!box.isConnected) return; tags.push(...texts.map((x, i) => w.add({ g: w.bead(x, { color: 0x0a4468, ink: '#c9f2ff', wide: 1.55 }), i, real: true, size: 0.72 }))); const best = numbers.slice(0, 4).indexOf(Math.max(...numbers.slice(0, 4))); labels[best].g.tint(0x0d8fd6, 0.7); await new Promise((ok) => setTimeout(ok, 500)); },
    cheer() { for (let i = 0; i < 5; i++) arena.burst(X(i) * w.S, (BASE + HIGH) * w.S, 40, i % 2 ? GOLD : BLUE, 5); arena.wave(0, 0, GOLD, 6); },
    test: { w, arena, X, BASE, HIGH, left },
  };
}
