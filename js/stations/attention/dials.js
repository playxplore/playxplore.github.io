// The score machine: two brass dials, blocks that show every multiplication as a rectangle, and threads for the shares.
// dials(box, { onchange(q, words, scores, shares), onsolved, sound }) gives { set(level), uncover(), cover(), lock(), cheer() }.
import * as THREE from 'three';
import { bench } from '../../lib/bench.js';
import { soft } from '../../lib/glow.js';
import { FZ } from '../../lib/workbench.js';
import { calm } from '../../lib/ui.js';

const TOP = 3, GOLD = 0xf0a010, BLUE = 0x2a72e8, RED = 0xff2f50, INK = '#14262c', C = 0.47, MAX = 3 * 2 * 9;
const share = (s) => { const m = Math.max(...s), e = s.map((x) => Math.exp(x - m)), t = e.reduce((a, b) => a + b, 0); return e.map((x) => x / t); };
// softmax never gives everything away, so 99.8% isn't shown as 100%
export const pct = (v) => (v > 0.995 && v < 1 ? 'over 99%' : v < 0.005 ? 'under 1%' : `${Math.round(v * 100)}%`);
export function dials(box, { onchange, onsolved, sound }) {
  const { w, arena, onTick } = bench(box), root = new THREE.Group(), quiet = calm(); root.position.z = FZ; arena.front.add(root); w.fit(13, 11.5);
  const Y = { it: 5, tag: 3.4, score: 2.15, blocks: -0.1, word: -0.85, key: -1.6, dial: -3.95 }, brass = new THREE.MeshStandardMaterial({ color: 0xc98a2c, metalness: 1, roughness: 0.4, envMapIntensity: 0.8 }), dark = new THREE.MeshStandardMaterial({ color: 0x12242b, metalness: 0.7, roughness: 0.4 });

  // the dials: a knurled brass knob, a lit pointer, and the numbers 0 to 3 round it
  const knobs = [0, 1].map((i) => { const g = new THREE.Group(), x = i ? 2.6 : -2.6, c = i ? BLUE : GOLD, plate = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.08, 0.16, 48).rotateX(Math.PI / 2), dark), cap = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.5, 40).rotateX(Math.PI / 2), brass), ring = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.06, 12, 56), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.6) })), hand = new THREE.Mesh(soft(0.13, 0.56, 0.12, 0.04), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.6) })), ridge = new THREE.BoxGeometry(0.07, 0.1, 0.42), turn = new THREE.Group();
    for (let k = 0; k < 28; k++) { const m = new THREE.Mesh(ridge, brass), a = k / 28 * 6.283; m.position.set(Math.cos(a) * 0.77, Math.sin(a) * 0.77, 0.14); m.rotation.z = a; turn.add(m); } cap.position.z = 0.15; hand.position.set(0, 0.36, 0.42); turn.add(cap, hand); g.add(plate, ring, turn); g.position.set(x, Y.dial, 0); root.add(g);
    const angle = (v) => (1.5 - v) * 0.8, nums = [0, 1, 2, 3].map((v) => w.add({ g: w.bead(String(v), { color: 0x0c2026, ink: i ? '#9cc4ff' : '#ffdf8a' }), size: 0.62, v })), area = w.group(); area.w = area.high = 2.3; const hit = w.add({ g: area, dial: i, tap() {} }); return { g, x, turn, angle, nums, hit, ring, now: 0 }; });

  // the blocks: every word can have 3 x 3 gold and 3 x 3 blue ones
  const cubes = new THREE.InstancedMesh(soft(C * 0.9, C * 0.9, C * 0.9, 0.06), new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.8, envMapIntensity: 0.35 }), MAX), d = new THREE.Object3D(), col = new THREE.Color(), size = new Float32Array(MAX); cubes.frustumCulled = false; root.add(cubes); for (let i = 0; i < MAX; i++) cubes.setColorAt(i, col.set(Math.floor(i / 9) % 2 ? BLUE : GOLD));
  const lid = new THREE.Mesh(soft(3.7, 1.85, 0.7, 0.1), new THREE.MeshPhysicalMaterial({ color: 0x5a1626, roughness: 0.75, metalness: 0.1, envMapIntensity: 0.5 })); lid.visible = false; root.add(lid);

  knobs.forEach((k) => k.g.scale.setScalar(1.08));
  let L = null, val = [0, 0], q = [0, 0], words = [], S = [], Sh = [], things = [], locked = true, held = 0, grab = null, lidUp = 0, covered = false, t = 0; const n = () => words.length, X = (i) => (i - (n() - 1) / 2) * 4.2, it = w.add({ g: w.bead('it', { color: 0xd89a10, ink: INK, glow: 0.1 }), size: 1.05 });
  const work = () => { if (L.turn === 'q') q = [...val]; else words[0][1] = [...val]; S = words.map(([, k]) => q[0] * k[0] + q[1] * k[1]); Sh = share(S); things.forEach((o) => { const [, k] = words[o.i]; const put = (g, text, ink) => { if (g.text !== text) { g.text = text; g.g.write(text, ink); } }; put(o.a, String(k[0]), '#ffdf8a'); put(o.b, String(k[1]), '#a9ccff'); put(o.score, covered ? '?' : String(S[o.i]), '#fff'); put(o.tag, covered ? '?' : pct(Sh[o.i]), '#ffd5dc'); }); onchange(q, words, S, Sh); };
  const turn = (i, v) => { v = Math.max(0, Math.min(TOP, v)); if (locked || v === val[i]) return; val[i] = v; held = 0; sound('floor', 1 + v * 3 + i); arena.burst(knobs[i].x * w.S, Y.dial * w.S, 6, i ? BLUE : GOLD, 2.5); work(); };
  w.hear.down.push((o) => { if (locked || o?.dial == null) return; grab = { i: o.dial, y: w.hand.y, v: val[o.dial], moved: false }; }); w.hear.up.push(() => { if (grab && !grab.moved) turn(grab.i, (val[grab.i] + 1) % (TOP + 1)); grab = null; });

  onTick((dt) => {
    t += dt; const s = w.S; root.scale.setScalar(s); if (grab && w.hand.down) { const v = grab.v + Math.round((w.hand.y - grab.y) / (0.85 * s)); if (Math.abs(w.hand.y - grab.y) > 0.4 * s) grab.moved = true; if (grab.moved) turn(grab.i, v); }
    knobs.forEach((k, i) => { k.now += (val[i] - k.now) * Math.min(1, dt * 14); k.turn.rotation.z = k.angle(k.now); k.hit.to = [k.x * s, Y.dial * s]; k.nums.forEach((o) => { const a = k.angle(o.v) + Math.PI / 2; o.to = [(k.x + Math.cos(a) * 1.5) * s, (Y.dial + Math.sin(a) * 1.5) * s]; const on = val[i] === o.v; if (o.on !== on) { o.on = on; o.g.tint(on ? (i ? BLUE : 0xb87a08) : 0x0c2026, on ? 0.45 : 0.3); o.g.write(String(o.v), on ? '#04101a' : i ? '#9cc4ff' : '#ffdf8a'); } }); });
    it.to = [0, Y.it * s]; if (!L) return;
    things.forEach((o) => { const x = X(o.i); o.name.to = [x * s, Y.word * s]; o.a.to = [(x - 0.95) * s, Y.key * s]; o.b.to = [(x + 0.95) * s, Y.key * s]; o.score.to = [x * s, Y.score * s]; o.tag.to = [x * 0.62 * s, Y.tag * s]; const p = covered ? 0.15 : n() > 1 ? Sh[o.i] : Math.min(1, S[o.i] / 12), a = [x * s, (Y.score + 0.5) * s], b = [0, (Y.it - 0.5) * s], wide = 0.03 + p * 0.42; w.line(...a, ...b, wide, RED, 0.7 + p * 1.3, -0.4); if (!covered && p > 0.04) for (let k = 0; k < 2; k++) { const u = (t * 0.7 + k / 2) % 1, v = Math.min(1, u + 0.09); w.line(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, wide * 0.8, 0xffe0c0, 1.6, -0.38); } o.tag.size = 0.62 + p * 0.25; });
    for (let i = 0; i < MAX; i++) { const wi = Math.floor(i / 18), c = Math.floor(i / 9) % 2, col2 = i % 3, row = Math.floor(i % 9 / 3), on = wi < n() && col2 < words[wi][1][c] && row < q[c]; size[i] += ((on ? 1 : 0) - size[i]) * Math.min(1, dt * (9 + row * 2 + col2)); const kw = wi < n() ? words[wi][1][c] : 1; d.position.set(X(wi) + (c ? 0.95 : -0.95) + (col2 - (kw - 1) / 2) * C, Y.blocks + row * C + 0.25 + (1 - size[i]) * 0.5, 0); d.rotation.set(0.18, quiet ? 0.3 : 0.3 + Math.sin(t * 0.8 + wi) * 0.1, 0); d.scale.setScalar(Math.max(0.0001, size[i])); d.updateMatrix(); cubes.setMatrixAt(i, d.matrix); } cubes.instanceMatrix.needsUpdate = true;
    lidUp += ((covered ? 0 : 1) - lidUp) * Math.min(1, dt * 5); lid.visible = !!L.blind && lidUp < 0.97; lid.position.set(0, Y.blocks + 0.68 + lidUp * 5, 0.75); lid.rotation.x = lidUp * -0.9;
    if (!locked && !L.blind) { held = L.ok(S, Sh) && !grab ? held + dt : 0; if (held > 0.8) { held = 0; onsolved(); } }
  });
  return {
    set(l) { L = l; things.forEach((o) => [o.name, o.a, o.b, o.score, o.tag].forEach(w.drop)); words = l.words.map(([x, k]) => [x, [...k]]); q = [...l.q]; val = l.turn === 'q' ? [...l.q] : [...words[0][1]]; covered = !!l.blind; locked = false; held = 0;
      things = words.map(([x], i) => ({ i, name: w.add({ g: w.bead(x, { color: i ? 0x1c4a48 : 0x8a1c33 }), size: 0.9 }), a: w.add({ g: w.bead('', { color: 0x4a3206, wide: 1.5 }), size: 0.66 }), b: w.add({ g: w.bead('', { color: 0x0c2a66, wide: 1.5 }), size: 0.66 }), score: w.add({ g: w.bead('', { color: 0x17353c, wide: 1.7 }), size: 0.95 }), tag: w.add({ g: w.bead('', { color: 0x5a1626, wide: 1.8 }), size: 0.7, wait: words.length > 1 ? 0 : 1e9 }) })); work(); },
    uncover: async () => { locked = true; covered = false; work(); sound('drop'); await new Promise((ok) => setTimeout(ok, 1300)); return S[0]; }, cover: () => new Promise((ok) => setTimeout(() => { covered = true; locked = false; work(); ok(); }, 1700)), lock: () => { locked = true; },
    cheer: () => { arena.wave(0, Y.score * w.S, GOLD, 6); things.forEach((o) => arena.burst(o.score.x, o.score.y, 50, o.i ? BLUE : GOLD, 5)); arena.jolt(0.4); },
    pct, test: { w, arena, knobs, Y, state: () => ({ q, words, S, Sh, val, covered, locked }) },
  };
}
