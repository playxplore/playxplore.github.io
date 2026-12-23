// Attention as a 3D board: every row is a word that looks, every column a word it looks at, and the height says how much.
import { h, calm } from './ui.js';
import { lazy3d } from './lazy.js';

// layers: [{ grid: rows of percentages, color }]. Returns a box with .show(layers).
export function towers(words, layers, { ontap } = {}) {
  const box = h('div', { class: 'stage3d', 'aria-hidden': 'true' }); let now = layers, redraw = () => {};
  box.show = (l) => { now = l; redraw(); };
  lazy3d(box, async () => {
    const { stage, turnable, sign, THREE } = await import('./stage.js');
    const n = words.length, k = 9 / n, s = stage(box, { wide: 16.5, height: 14.2, fov: 24 }), tilt = new THREE.Group(), g = new THREE.Group(), at = (i) => (i - (n - 1) / 2) * k; s.scene.add(tilt); tilt.add(g); tilt.rotation.x = 0.72; tilt.position.y = 1.1; g.rotation.y = -0.5;
    const base = new THREE.Mesh(new THREE.BoxGeometry(9.3, 0.2, 9.3), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })); base.position.y = -0.1; g.add(base);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), z = new THREE.Vector3(), empty = new THREE.InstancedMesh(new THREE.BoxGeometry(k * 0.9, 0.02, k * 0.9), new THREE.MeshStandardMaterial({ color: 0xd9d8f6, roughness: 0.9 }), n * n); for (let i = 0; i < n * n; i++) empty.setMatrixAt(i, M.makeTranslation(at(i % n), 0.01, at(Math.floor(i / n)))); g.add(empty);
    words.forEach((w, i) => { const a = sign(w, 2, 0.62, { ink: '#171942' }), b = sign(w, 2, 0.62, { ink: '#171942' }); a.rotation.set(-Math.PI / 2, 0, 0); a.position.set(-5.8, 0, at(i)); b.rotation.set(-Math.PI / 2, 0, Math.PI / 2); b.position.set(at(i), 0, 5.8); g.add(a, b); });
    let sets = [];
    const place = (o) => { const w = k * (now.length > 1 ? 0.42 : 0.8); o.high.forEach((v, i) => { const r = Math.floor(i / n), c = i % n, [dx, dz] = o.off; o.mesh.setMatrixAt(i, M.compose(p.set(at(c) + dx, v / 2, at(r) + dz), q, z.set(v < 0.02 ? 0.0001 : w, Math.max(0.0001, v), v < 0.02 ? 0.0001 : w))); }); o.mesh.instanceMatrix.needsUpdate = true; o.mesh.boundingSphere = null; };
    redraw = () => {
      const old = sets; old.forEach((o) => { g.remove(o.mesh); o.mesh.geometry.dispose(); o.mesh.material.dispose(); });
      sets = now.map((l, i) => { const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: l.color, roughness: 0.45 }), n * n), want = l.grid.flat().map((v) => (v < 1 ? 0 : v * 0.03)), o = { mesh, want, high: calm() ? [...want] : old[i]?.high || want.map(() => 0), off: now.length > 1 ? [(i % 2 ? 0.23 : -0.23) * k, (i > 1 ? 0.23 : -0.23) * k] : [0, 0] }; g.add(mesh); place(o); return o; });
    };
    redraw(); s.onTick(turnable(s.canvas, g));
    s.onTick((dt) => sets.forEach((o) => { if (o.high.every((v, i) => Math.abs(v - o.want[i]) < 0.002)) return; const f = 1 - Math.exp(-dt * 7); o.high = o.high.map((v, i) => v + (o.want[i] - v) * f); place(o); }));
    if (ontap) s.canvas.addEventListener('click', (e) => { const hit = s.pick(e, sets.map((o) => o.mesh)); if (hit) { const i = hit.instanceId, l = sets.findIndex((o) => o.mesh === hit.object); ontap(Math.floor(i / n), i % n, l); } });
  });
  return box;
}
// the same board, flat and small
export function heat(grid, color = '#6b4ce0') {
  const n = grid.length, d = document.createElement('div'); d.className = 'heat';
  d.innerHTML = `<svg viewBox="0 0 ${n} ${n}" aria-hidden="true"><rect width="${n}" height="${n}" fill="#e9e7fb"/>${grid.flatMap((r, y) => r.map((v, x) => (v < 1 ? '' : `<rect x="${x + 0.04}" y="${y + 0.04}" width=".92" height=".92" rx=".14" fill="${color}" opacity="${Math.min(1, 0.12 + v / 70).toFixed(2)}"/>`))).join('')}</svg>`;      // numbers only
  return d;
}
