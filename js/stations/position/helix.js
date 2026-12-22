// GPT-2's learned position lists as a curve in 3D. Drag to turn it.
import { h, calm } from '../../lib/ui.js';
import { lazy3d } from '../../lib/lazy.js';

export function helix({ helix: pts, share }) {
  const box = h('div', { class: 'stage3d', 'aria-hidden': 'true' }), read = h('b'), dot = h('input', { type: 'range', id: 'place', min: 0, max: pts.length - 1, value: 0 });
  const tell = () => { read.textContent = String(+dot.value * 4 + 1); }; tell();
  lazy3d(box, async () => {
    const { stage, turnable, THREE } = await import('../../lib/stage.js');
    const s = stage(box, { wide: 8.6, height: 7.6, fov: 28 }), g = new THREE.Group(), a = new THREE.Color(0xd42f4a), b = new THREE.Color(0xf2b51d), M = new THREE.Matrix4(), p = pts.map(([x, y, z]) => new THREE.Vector3(z * 3.4, x * 3.4, y * 3.4));
    const mid = p.reduce((m, v) => m.add(v), new THREE.Vector3()).divideScalar(p.length); p.forEach((v) => v.sub(mid)); s.scene.add(g); g.rotation.x = 0.35;
    const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.4 }), p.length);
    p.forEach((v, i) => { balls.setMatrixAt(i, M.makeTranslation(v.x, v.y, v.z)); balls.setColorAt(i, a.clone().lerp(b, i / p.length)); }); g.add(balls);
    const mark = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), new THREE.MeshStandardMaterial({ color: 0x0f3b36, roughness: 0.3 })); g.add(mark);
    const move = () => mark.position.copy(p[dot.value]); move(); dot.addEventListener('input', move); s.onTick(turnable(s.canvas, g, { spin: calm() ? 0 : 0.25 }));
  });
  dot.addEventListener('input', tell);
  return h('div', { class: 'panel' }, box, h('label', { for: 'place' }, 'Place in the text: ', read), h('div', {}, dot), h('p', { class: 'small', text: `Each place really has 768 numbers. We squeezed them into three, which keeps ${share}% of the differences.` }));
}
