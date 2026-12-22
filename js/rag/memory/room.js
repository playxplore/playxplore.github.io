// The reading room: eight pages, a lit desk, and a mind of glass that reads.
// room(box, { pages, onread(id), sound }) gives { set(), think(right, wrong or null for no page), back(), cheer() }.
import * as THREE from 'three';
import { bench } from '../../lib/bench.js';
import { soft } from '../../lib/glow.js';
import { FZ } from '../../lib/workbench.js';
import { calm } from '../../lib/ui.js';

const GOLD = 0xffc21d, TEAL = 0x35e0b8, RED = 0xff2f50, BLUE = 0x4f9cff, PLUM = 0xb45cff, W = 3.1, H = 1.62;
// a sheet of paper with a title and the first lines of its text
function paper({ title, text }) {
  const g = new THREE.Group(), geo = soft(W, H, 0.12, 0.05), mat = new THREE.MeshStandardMaterial({ color: 0xf2e9d4, roughness: 0.85, envMapIntensity: 0.35 }), c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 620; c.height = 324;
  k.fillStyle = '#eadfc4'; k.fillRect(0, 0, 620, 324); k.fillStyle = '#c22a44'; k.fillRect(0, 0, 14, 324); k.fillStyle = '#14262c'; let s = 74; do k.font = `800 ${s}px Barlow, sans-serif`; while (k.measureText(title).width > 560 && (s -= 3)); k.fillText(title, 38, 84); k.font = '500 31px Barlow, sans-serif'; k.fillStyle = '#2f2a20'; let line = '', y = 142; for (const w of text.replaceAll("'", '’').split(' ')) { if (k.measureText(line + w).width > 540) { k.fillText(line, 38, y); line = ''; y += 43; if (y > 300) break; } line += `${w} `; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const face = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, H - 0.08), new THREE.MeshBasicMaterial({ map: t, color: 0xd8d8d8, toneMapped: false })); face.position.z = 0.068; g.add(new THREE.Mesh(geo, mat), face); g.w = W; g.high = H; g.lit = (v) => face.material.color.setScalar(v); g.free = () => { geo.dispose(); mat.dispose(); t.dispose(); face.geometry.dispose(); face.material.dispose(); }; return g;
}
export function room(box, { pages, onread, sound }) {
  const { w, arena, onTick } = bench(box), root = new THREE.Group(), quiet = calm(); root.position.z = FZ; arena.front.add(root); let small = false, t = 0, mood = 0, tone = BLUE, reading = null, busy = false, scan = -1, ok = null, done = null;
  const spot = () => (small ? { mind: 7.1, desk: 2.9, rows: 4, per: 2, top: -0.55, gap: 1.95, dx: 3.4, size: 1 } : { mind: 4.15, desk: 0.75, rows: 2, per: 4, top: -2.35, gap: 1.85, dx: 3.42, size: 1 });

  // the mind: points on a ball, joined by thin threads, round a warm core
  const N = 90, pts = Array.from({ length: N }, (_, i) => { const y = 1 - (i + 0.5) / N * 2, a = i * 2.39996, r = Math.sqrt(1 - y * y); return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); }), mind = new THREE.Group(), dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.052, 12, 8), new THREE.MeshBasicMaterial(), N), d = new THREE.Object3D(), col = new THREE.Color(), seg = [];
  pts.forEach((p, i) => pts.map((q, j) => [p.distanceTo(q), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, j]) => { if (j > i) seg.push(p, pts[j]); })); const net = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5 })), core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), new THREE.MeshBasicMaterial()), shell = new THREE.Mesh(new THREE.SphereGeometry(1.12, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0x9fe8f4, transparent: true, opacity: 0.1, roughness: 0.03, clearcoat: 1, envMapIntensity: 1.4, depthWrite: false }));
  mind.add(dots, net, core, shell); root.add(mind);
  // the desk: dark wood with a brass edge and a lamp-lit place for one page
  const desk = new THREE.Group(), brass = new THREE.MeshStandardMaterial({ color: 0xc98a2c, metalness: 1, roughness: 0.4, envMapIntensity: 0.8 }), wood = new THREE.MeshStandardMaterial({ color: 0x2b1a10, roughness: 0.6, metalness: 0.1, envMapIntensity: 0.4 }); desk.add(new THREE.Mesh(soft(5.5, 2.95, 0.2, 0.08), brass), new THREE.Mesh(soft(5.3, 2.75, 0.26, 0.08), wood)); desk.children.forEach((m) => { m.position.z = -0.75; }); root.add(desk);

  const cards = pages.map((p, i) => w.add({ g: paper(p), id: p.id, i, drag: true, wait: i * 0.07, y: w.F.b, onLift() { sound('tap'); }, onDrop(c) { const s = spot(); if (busy || Math.abs(c.x) > 3.6 * w.S || Math.abs(c.y - s.desk * w.S) > 2.1 * w.S) return; if (reading && reading !== c) reading.on = false; reading = c; c.on = true; busy = true; cards.forEach((x) => { x.drag = false; }); sound('place'); arena.burst(c.x, c.y, 20, GOLD, 3); arena.jolt(0.25); setTimeout(() => box.isConnected && onread(c.id), 220); } }));
  const free = (v) => { busy = !v; cards.forEach((c) => { c.drag = v && !c.on; }); };

  onTick((dt) => {
    t += dt; small = w.F.w < w.F.h * 1.05; w.fit(small ? 7.6 : 14.2, small ? 18.2 : 11.6); const s = spot(), S = w.S; root.scale.setScalar(S); mind.position.y = s.mind; desk.position.y = s.desk; mood += ((busy ? 1 : 0.25) - mood) * Math.min(1, dt * 4); mind.rotation.y += dt * (quiet ? 0.1 : 0.25 + mood * 0.7); mind.rotation.x = Math.sin(t * 0.5) * 0.12;
    col.set(tone); net.material.color.copy(col).multiplyScalar(0.7 + mood * 0.8); core.material.color.copy(col).multiplyScalar(0.9 + mood * 1.6 + Math.sin(t * (2 + mood * 6)) * 0.25); core.scale.setScalar(1 + mood * 0.35 + Math.sin(t * 3) * 0.04); for (let i = 0; i < N; i++) { const k = Math.max(0, Math.sin(t * (1.4 + mood * 5) + i * 1.7)) ** 6; d.position.copy(pts[i]).multiplyScalar(1 + k * 0.1 * mood); d.scale.setScalar(0.8 + k * (0.5 + mood)); d.updateMatrix(); dots.setMatrixAt(i, d.matrix); dots.setColorAt(i, col.set(tone).multiplyScalar(0.6 + k * 3 * (0.4 + mood))); } dots.instanceMatrix.needsUpdate = dots.instanceColor.needsUpdate = true;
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
