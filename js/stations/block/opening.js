// Twelve floors in 3D. Pick one, and see what GPT-2 would answer there.
import { h, calm } from '../../lib/ui.js';
import { lazy3d } from '../../lib/lazy.js';
import { bars } from '../../transformer/charts.js';
import { lab } from '../../transformer/parts.js';

export function opening({ floors }) {
  const box = h('div', { class: 'stage3d', 'aria-hidden': 'true' }), pick = h('input', { type: 'range', id: 'floor', min: 0, max: 12, value: 0 }), name = h('b'), out = h('div', { role: 'status' });
  const tell = () => { const f = +pick.value; name.textContent = f ? `after floor ${f}` : 'before floor 1'; pick.setAttribute('aria-valuetext', name.textContent); out.replaceChildren(bars(floors[f].filter((r) => r[1] >= 0.05).map(([w, v]) => [w.replace(/�/g, '') || '(space)', v]), { most: 100 })); }; tell(); pick.addEventListener('input', tell);
  lazy3d(box, async () => {
    const { stage, turnable, sign, THREE } = await import('../../lib/stage.js');
    const s = stage(box, { wide: 7.6, height: 9.6, fov: 24 }), g = new THREE.Group(), y = (f) => -4.05 + f * 0.62, mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 }); s.scene.add(g); g.rotation.set(0.16, -0.5, 0);
    const slabs = Array.from({ length: 12 }, (_, i) => { const f = new THREE.Group(), a = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.24, 2), mat(0xff5f9e)), b = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.24, 2), mat(0x35bfee)); a.position.y = -0.13; b.position.y = 0.13; f.add(a, b); f.position.y = y(i + 0.5); const n = sign(String(i + 1), 0.5, 0.42, { ink: '#fff' }); n.position.set(1, 0, 1.012); f.add(n); g.add(f); return f; });
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 12).translate(0, 0.5, 0), mat(0xffb52e)); cord.position.set(-1.75, y(0) - 0.35, 0.6); g.add(cord);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 20), mat(0xffb52e)); ball.position.set(-1.75, y(0), 0.6); g.add(ball);
    const word = sign('', 3, 0.66, { back: '#5a3fc4' }); s.scene.add(word); let was = ''; const p = new THREE.Vector3();
    s.onTick(turnable(s.canvas, g)); s.onTick((dt) => {
      const f = +pick.value, to = y(f); ball.position.y += (to - ball.position.y) * (calm() ? 1 : 1 - Math.exp(-dt * 7)); cord.scale.y = Math.max(0.01, ball.position.y - cord.position.y); slabs.forEach((x, i) => { x.scale.x = x.scale.z = i < f ? 1 : 0.82; x.children.slice(0, 2).forEach((m) => { m.material.transparent = i >= f; m.material.opacity = i < f ? 1 : 0.4; }); });
      const w = floors[f][0][0]; if (w !== was) word.write(was = w); ball.getWorldPosition(p); word.position.set(Math.max(-1.65, Math.min(1.65, p.x - 0.2)), Math.min(3.75, p.y + 0.72), 3);
    });
  });
  return lab({ title: 'Climb twelve floors', text: 'What would GPT-2 say if it had to answer after floor 3? Or floor 9? We stopped on every floor and asked.', cls: 'climbing', tools: [h('label', { for: 'floor' }, 'Its best guesses ', name), pick, out], plot: box });
}
