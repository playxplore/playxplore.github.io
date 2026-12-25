// The answering line in 3D: a belt with three places, a finder with a big lens, a packer with a press, and the writer.
// belt(box, { sound, ontap(machine), onflag(machine), title(id) }) gives { line, run(steps, fast), lock, inspect, dial, pages, cheer }.
import * as THREE from 'three';
import { bench } from '../../lib/bench.js';
import { soft, flow } from '../../lib/glow.js';
import { FZ } from '../../lib/workbench.js';
import { calm } from '../../lib/ui.js';
import { DAY } from '../day.js';
import { paper } from '../props.js';
import { machines } from '../machines.js';

const GOLD = 0xffc21d, TEAL = 0x35e0b8, RED = 0xff2f50, BLUE = 0x4f9cff, PLUM = 0xb45cff, INK = '#14262c', SX = [-3.75, 0, 3.75], wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
export function belt(box, { sound, ontap, onflag, title }) {
  const { w, arena, onTick } = bench(box, DAY), root = new THREE.Group(), quiet = calm(), time = arena.time; root.position.z = FZ; arena.front.add(root); w.fit(14, 11.4); let t = 0, locked = false, busy = false, dialing = false, count = 1, flag = null;
  const std = (color, roughness = 0.72) => new THREE.MeshStandardMaterial({ color: DAY.paint(color), roughness }), brass = std(0xef6a22), steel = std(0x22407f), dark = std(0x14275a), mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
  const BY = -0.55;      // the height of the belt

  // the belt: a dark band on rollers, with light running along it
  root.add(mesh(soft(13.4, 0.22, 1.2, 0.06), dark, 0, BY - 0.42, 0)); const rolls = Array.from({ length: 15 }, (_, i) => { const m = mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.24, 18).rotateX(Math.PI / 2), std(0xfdfcf5), -6.3 + i * 0.9, BY - 0.68, 0); root.add(m); return m; }), run = new THREE.CatmullRomCurve3([new THREE.Vector3(-6.7, 0, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(6.7, 0, 0)]); for (const z of [-0.52, 0.52]) { const m = new THREE.Mesh(new THREE.TubeGeometry(run, 40, 0.03, 6), steel); m.position.set(0, BY - 0.28, z); root.add(m); }

  const make = machines({ now: () => t, quiet });
  const NAME = { finder: 'Retriever', packer: 'Prompt', writer: 'Model' }, slots = [null, null, null], kit = ['writer', 'finder', 'packer'].map((id, i) => { const m = make[id](), g = m.g; g.w = 2.8; g.high = 3; g.free = () => {}; const o = w.add({ g, id, m, i, work: 0, want: 0, drag: true, wait: i * 0.12, size: 0.74, y: w.F.b, onLift() { const j = slots.indexOf(o); if (j >= 0) slots[j] = null; sound('tap'); }, onDrop() { if (locked) return; const S = w.S, j = o.y > -2.7 * S ? SX.reduce((b, x, n) => (Math.abs(o.x - x * S) < Math.abs(o.x - SX[b] * S) ? n : b), 0) : -1; if (j < 0) return; slots[j] = o; sound('drop'); arena.jolt(0.35); arena.burst(SX[j] * S, BY * S, 24, GOLD, 4); }, tap() { ontap(id); } }); o.sign = w.add({ g: w.bead(NAME[id], { color: { finder: 0x1d56b0, packer: 0xa87410, writer: 0xb01f3a }[id], wide: 2 }), size: 0.62 }); return o; });
  const dial = w.add({ g: w.bead('1 page', { color: 0x12403c, ink: '#b8ffe4', wide: 2.3 }), size: 0, tap() { ontap('finder'); }, off: true });

  /* ---------- what travels on the belt ---------- */
  let cargo = []; const clear = () => { cargo.forEach(w.drop); cargo = []; }, put = (o) => { const c = w.add(o); cargo.push(c); return c; };
  const load = (s, x) => { clear(); const S = w.S, at = { x: x * S, y: (BY + 0.35) * S, z: 1, ease: 7 }; if (s.kind === 'question') put({ ...at, g: w.bead('?', { color: 0xe0a010, ink: INK, glow: 0.3 }), size: 0.85, dx: 0, dy: 0 }); else if (s.kind === 'answer') put({ ...at, g: w.bead(s.ok ? 'answer ✓' : 'answer ?', { color: s.ok ? 0x14805e : s.why === 'memory' ? 0x6a2fa8 : 0xa81f3a }), size: 0.85, dx: 0, dy: 0 }); else { (s.ids || []).forEach((id, i, a) => put({ ...at, g: paper(title(id)), size: 0.62, dx: (i - (a.length - 1) / 2) * 0.32, dy: (i - (a.length - 1) / 2) * 0.24, z: 1 + i * 0.12 })); if (s.kind === 'packet' || s.kind === 'empty') put({ ...at, g: w.bead('?', { color: 0xe0a010, ink: INK, glow: 0.3 }), size: 0.62, z: 1.7, dx: s.ids ? 0.85 : 0, dy: s.ids ? -0.42 : 0 }); } go(x); };
  let gx = 0; const go = (x) => { gx = x; };

  onTick((dt) => {
    t += dt; const S = w.S; root.scale.setScalar(S); rolls.forEach((r) => { r.rotation.z -= dt * (busy ? 5 : 0.8); });
    kit.forEach((o) => { const j = slots.indexOf(o); o.to = j >= 0 ? [SX[j] * S, (BY + 0.12) * S] : [(o.i - 1) * 4.1 * S, -4.05 * S]; o.size += ((j >= 0 || o === w.held ? 1 : 0.74) - o.size) * Math.min(1, dt * 8); o.work += (o.want - o.work) * Math.min(1, dt * 7); o.m.tick(dt, o.work); o.sign.to = [o.x, o.y + (j >= 0 ? 2.52 : 1.72) * S]; o.sign.z = o === w.held ? 1 : 0.2; if (o.want && Math.random() < dt * 14) arena.burst(o.x + (Math.random() - 0.5) * S, o.y + 0.4 * S, 2, GOLD, 2.4); });
    SX.forEach((x, j) => { if (slots[j]) return; const k = 0.7 + 0.35 * Math.sin(t * 3 + j), y0 = BY - 0.2, y1 = BY + 2; for (const [a, b, c, d] of [[-1.4, y0, 1.4, y0], [-1.4, y1, 1.4, y1], [-1.4, y0, -1.4, y1], [1.4, y0, 1.4, y1]]) w.line((x + a) * S, b * S, (x + c) * S, d * S, 0.06, GOLD, k, -0.2); });
    cargo.forEach((c) => { c.to = [(gx + c.dx) * S, (BY + 0.35 + c.dy) * S]; }); if (flag && flag !== w.held) flag.to = [0, -3.9 * S]; const f = kit.find((o) => o.id === 'finder'); dial.to = [f.x, f.y + 3.3 * S]; dial.size += ((dialing ? 0.72 : 0) - dial.size) * Math.min(1, dt * 8);
    if (dialing) w.rope(Array.from({ length: 25 }, (_, i) => [f.x + Math.cos(i / 24 * 6.283) * 1.75 * S, f.y + 0.7 * S + Math.sin(i / 24 * 6.283) * 1.75 * S]), 0.06, TEAL, 1 + Math.sin(t * 4) * 0.5, 0.4);
  });
  const free = () => { kit.forEach((o) => { o.drag = !locked && !busy; }); };
  return {
    line: () => slots.map((o) => o?.id),
    async run(steps, fast) { busy = true; free(); const k = fast ? 0.45 : 1, alive = () => box.isConnected, writer = kit.find((o) => o.id === 'writer'); writer.m.tone(BLUE); load({ kind: 'question' }, -6.2); sound('tap'); await wait(500 * k); for (const s of steps) { if (!alive()) return; const o = kit.find((x) => x.id === s.m), x = SX[slots.indexOf(o)]; go(x); await wait(620 * k); if (!alive()) return; o.want = 1; if (!fast) sound({ finder: 'whoosh', packer: 'place', writer: 'whoosh' }[s.m]); await wait(950 * k); if (!alive()) return; o.want = 0; load(s, x); if (s.m === 'writer') writer.m.tone(s.ok ? TEAL : s.why === 'memory' ? PLUM : RED); arena.wave(x * w.S, (BY + 0.4) * w.S, s.kind === 'answer' ? (s.ok ? TEAL : RED) : GOLD, 2.2); await wait(330 * k); } go(6.1); await wait(620 * k); busy = false; free(); },
    lock() { locked = true; free(); },
    inspect(v) { if (v && !flag) { const g = w.group(), pole = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 12), steel, -0.4, 0), cloth = mesh(soft(0.95, 0.6, 0.08, 0.03), std(0xc9301f), 0.12, 0.42); g.add(pole, cloth, mesh(new THREE.SphereGeometry(0.1, 16, 12), brass, -0.4, 0.78)); g.w = 1.6; g.high = 1.8; flag = w.add({ g, drag: true, size: 1.05, y: w.F.b, onDrop(o) { const m = kit.find((x) => Math.abs(x.x - o.x) < 1.6 * w.S && o.y > -1.6 * w.S); if (m) onflag(m.id); } }); } else if (!v && flag) { arena.burst(flag.x, flag.y, 40, RED, 5); w.drop(flag); flag = null; } },
    dial(v) { dialing = v; dial.off = !v; }, pages(n) { count = n; dial.g.write(`${n} ${n === 1 ? 'page' : 'pages'}`, '#b8ffe4'); },
    cheer() { kit.forEach((o, i) => arena.burst(o.x, o.y + w.S, 50, [RED, BLUE, GOLD][i], 6)); arena.wave(0, 0, TEAL, 8); arena.jolt(0.4); },
    test: { w, arena, kit, SX, BY, slots, flag: () => flag, count: () => count },
  };
}
