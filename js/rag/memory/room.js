// The reading room: eight pages, a desk, and a typewriter that reads and writes.
// room(box, { pages, onread(id), sound }) gives { set(), think(right, wrong or null for no page), back(), cheer() }.
import * as THREE from 'three';
import { bench } from '../../lib/bench.js';
import { soft } from '../../lib/glow.js';
import { FZ } from '../../lib/workbench.js';
import { calm } from '../../lib/ui.js';
import { DAY } from '../day.js';
import { paper, thinker } from '../props.js';

const GOLD = 0xffc21d, TEAL = 0x35e0b8, RED = 0xff2f50, BLUE = 0x4f9cff, PLUM = 0xb45cff;
export function room(box, { pages, onread, sound }) {
  const { w, arena, onTick } = bench(box, DAY), root = new THREE.Group(), quiet = calm(); root.position.z = FZ; arena.front.add(root); let small = false, t = 0, mood = 0, tone = BLUE, reading = null, busy = false, scan = -1, ok = null, done = null;
  const spot = () => (small ? { mind: 6.6, desk: 2.9, rows: 4, per: 2, top: -0.55, gap: 1.95, dx: 3.4, size: 1 } : { mind: 3.95, desk: 0.75, rows: 2, per: 4, top: -2.35, gap: 1.85, dx: 3.42, size: 1 });

  const mind = thinker(quiet); root.add(mind.group); mind.group.scale.setScalar(0.84);
  // the desk: light wood with an orange edge and a place for one page
  const desk = new THREE.Group(), brass = new THREE.MeshStandardMaterial({ color: 0xef6a22, roughness: 0.7 }), wood = new THREE.MeshStandardMaterial({ color: 0xe3bf82, roughness: 0.85 }); desk.add(new THREE.Mesh(soft(5.5, 2.95, 0.2, 0.08), brass), new THREE.Mesh(soft(5.3, 2.75, 0.26, 0.08), wood)); desk.children.forEach((m) => { m.position.z = -0.75; }); root.add(desk);

  const cards = pages.map((p, i) => w.add({ g: paper(p), id: p.id, i, drag: true, wait: i * 0.07, y: w.F.b, onLift() { sound('tap'); }, onDrop(c) { const s = spot(); if (busy || Math.abs(c.x) > 3.6 * w.S || Math.abs(c.y - s.desk * w.S) > 2.1 * w.S) return; if (reading && reading !== c) reading.on = false; reading = c; c.on = true; busy = true; cards.forEach((x) => { x.drag = false; }); sound('place'); arena.burst(c.x, c.y, 20, GOLD, 3); arena.jolt(0.25); setTimeout(() => box.isConnected && onread(c.id), 220); } }));
  const free = (v) => { busy = !v; cards.forEach((c) => { c.drag = v && !c.on; }); };

  onTick((dt) => {
    t += dt; small = w.F.w < w.F.h * 1.05; w.fit(small ? 7.6 : 14.2, small ? 18.2 : 11.6); const s = spot(), S = w.S; root.scale.setScalar(S); mind.group.position.y = s.mind; desk.position.y = s.desk; mood += ((busy ? 1 : 0.25) - mood) * Math.min(1, dt * 4);
    mind.tick(dt, t, tone, mood);
    cards.forEach((c) => { const r = Math.floor(c.i / s.per); c.to = c.on ? [0, s.desk * S] : [(c.i % s.per - (s.per - 1) / 2) * s.dx * S, (s.top - r * s.gap) * S]; c.size += ((c.on ? 1.62 : 1) - c.size) * Math.min(1, dt * 9); c.z = c.on ? -0.1 : 0; c.g.lit(c.on || c === w.held ? 0.8 : 0.58); });
    if (scan >= 0) { scan += dt / 1.5; const top = (s.desk + 1.25) * S, y = top - Math.min(1, scan) * 2.5 * S; if (reading?.on) { w.line(-2.45 * S, y, 2.45 * S, y, 0.09, GOLD, 2.4, 0.6); for (let k = -2; k <= 2; k++) w.thread([k * 1.05 * S, y], [k * 0.12 * S, (s.mind - 0.9) * S], 0.1 * k, 0.04 + 0.03 * Math.sin(t * 9 + k), GOLD, 1.5, 9); if (Math.random() < dt * 30) arena.burst((Math.random() - 0.5) * 4.6 * S, y, 2, GOLD, 1.6); } else if (Math.random() < dt * 26) arena.burst((Math.random() - 0.5) * 1.6 * S, (s.mind + (Math.random() - 0.5) * 1.6) * S, 3, PLUM, 3); if (scan >= 1) { scan = -1; tone = ok ? TEAL : ok === null ? PLUM : RED; arena.wave(0, s.mind * S, tone, 3.4); done?.(); } }
  });
  return {
    set() { cards.forEach((c) => { c.on = false; }); reading = null; tone = BLUE; free(true); },
    think: (result) => { ok = result; busy = true; if (result === null) { cards.forEach((c) => { c.drag = false; }); } tone = result === null ? PLUM : GOLD; sound('whoosh'); scan = 0; return new Promise((res) => { done = () => { done = null; if (result === null) free(true); setTimeout(res, 250); }; }); },
    back() { setTimeout(() => { if (!box.isConnected) return; if (reading) reading.on = false; reading = null; tone = BLUE; free(true); }, 1300); },
    cheer() { const s = spot(); arena.burst(0, s.mind * w.S, 90, TEAL, 6); arena.burst(0, s.desk * w.S, 60, GOLD, 5); arena.jolt(0.3); }, test: { w, arena, cards, spot, root },
  };
}
