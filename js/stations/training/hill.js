// Game 1: roll a ball down a 3D landscape of mistakes. You choose the step size (learning rate) and take the steps.
// The landscape is made up, with only two numbers to adjust, so it can be drawn. GPT-2's has 124 million.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

// height = loss for the two numbers (x, y): a long, narrow valley with gentle bumps
const loss = (x, y) => 0.12 * x * x + 1.1 * y * y + 0.18 * Math.sin(1.6 * x + 0.4) * Math.cos(1.2 * y) + 0.6;
const slope = (x, y, e = 1e-4) => [(loss(x + e, y) - loss(x - e, y)) / (2 * e), (loss(x, y + e) - loss(x, y - e)) / (2 * e)];
// the lowest point, found once by a careful search
const LOW = (() => { let best = [0, 0, Infinity]; for (let x = -4; x <= 4; x += 0.01) for (let y = -2; y <= 2; y += 0.01) { const l = loss(x, y); if (l < best[2]) best = [x, y, l]; } return best; })();
const STARTS = [[-3.6, 1.6], [3.5, -1.7], [-0.5, 1.9]];
const EDGE = 4.2, NEAR = 0.25;

export const hill = () => game({
  id: 'training-hill', title: 'Roll down to the lowest point',
  how: 'The height is the [[loss]]: how wrong the model is. Each step goes downhill, by the [[gradient]]. You pick the [[learning rate|step size]]. Reach the gold ring in as few steps as you can.',
  start({ body, right, wrong, finish }) {
    const box = h('div', { class: 'hill3d', 'aria-hidden': 'true' }), read = h('p', { class: 'readout', role: 'status' }), hud = h('p', { class: 'hud' });
    const rate = h('input', { type: 'range', id: 'lr', min: 0.1, max: 2.4, step: 0.1, value: 0.5 }), shown = h('output', { for: 'lr' });
    let round = 0, steps = 0, total = 0, p = [...STARTS[0]], path = [], api = null;
    const draw = () => api?.(p, path);
    const status = () => {
      hud.textContent = `Landscape start ${round + 1} of ${STARTS.length} · ${steps} ${steps === 1 ? 'step' : 'steps'} · ${total} in all`;
      read.textContent = `Loss here: ${loss(...p).toFixed(3)}. Lowest possible: ${LOW[2].toFixed(3)}.`;
      shown.value = (+rate.value).toFixed(1);
    };
    const reset = () => { p = [...STARTS[round]]; path = [[...p]]; steps = 0; out.replaceChildren(); stepBtn.disabled = tenBtn.disabled = false; status(); draw(); };
    const out = h('div', { class: 'after', role: 'status' });
    const step = (n) => {
      for (let k = 0; k < n; k++) {
        const g = slope(...p), lr = +rate.value;
        p = [p[0] - lr * g[0], p[1] - lr * g[1]]; path.push([...p]); steps++; total++;
        if (Math.abs(p[0]) > EDGE || Math.abs(p[1]) > EDGE / 2) {
          wrong(); stepBtn.disabled = tenBtn.disabled = true; status(); draw();
          out.replaceChildren(P('**Overshot!** The step was so big the ball flew out of the valley. That’s a learning rate that’s too high: the loss blows up.'), btn('Try this start again', reset, 'go'));
          return;
        }
        if (Math.hypot(p[0] - LOW[0], p[1] - LOW[1]) < NEAR) {
          right(); stepBtn.disabled = tenBtn.disabled = true; status(); draw();
          // the count moves on only when you press the button, so it never says "start 4 of 3"
          const more = round + 1 < STARTS.length;
          const go = btn(more ? 'Next start' : 'See how you did', () => { if (more) { round++; reset(); } else done(); }, 'go');
          out.replaceChildren(P(`**Down in ${steps} ${steps === 1 ? 'step' : 'steps'}.** ${steps > 30 ? 'Small, careful steps get there, but slowly.' : 'A good step size: big enough to move, small enough not to bounce out.'}`), go);
          go.focus({ preventScroll: true });
          return;
        }
      }
      status(); draw();
      const zig = path.length > 3 && Math.sign(path.at(-1)[1] - LOW[1]) !== Math.sign(path.at(-2)[1] - LOW[1]);
      out.replaceChildren(P(zig ? 'The ball is bouncing from side to side across the valley: a sign the steps are a bit big.' : 'Keep going, or change the step size.'));
    };
    const stepBtn = btn('Take 1 step', () => step(1), 'go'), tenBtn = btn('Take 10 steps', () => step(10));
    rate.addEventListener('input', status);
    const done = () => finish(total <= 45 ? 3 : total <= 90 ? 2 : 1, `You reached the bottom three times in ${total} steps`,
      'That’s training: measure the slope, step downhill, repeat. Real training does exactly this for every one of a model’s parameters at once, in millions of directions.');
    body.replaceChildren(hud, h('div', { class: 'hillplay' }, box, h('div', {}, h('div', { class: 'knob' }, h('label', { for: 'lr' }, 'Step size (learning rate): ', shown), rate), h('div', { class: 'btns' }, stepBtn, tenBtn), read,
      P('Drag the picture sideways to look around. A made-up landscape: only two numbers to adjust, so we can draw it.', 'small'))), out);
    reset();

    (async () => {
      const { stage, THREE } = await import('../../lib/stage.js');
      const s = stage(box, { wide: 10.6, height: 6, fov: 30 });
      const world = new THREE.Group(); world.rotation.set(0.75, -0.3, 0); world.position.y = -0.6; s.scene.add(world);
      const H = (x, y) => Math.min((loss(x, y) - 0.5) * 0.42, 2);      // height on screen, flattened so the valley shows
      const geo = new THREE.PlaneGeometry(8.4, 4.2, 84, 42); geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position, col = [];
      const c1 = new THREE.Color(0x3f7df0), c2 = new THREE.Color(0xa58cff), c3 = new THREE.Color(0xff6fb0), c = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getZ(i), hgt = H(x, y); pos.setY(i, hgt);
        const t = Math.min(1, hgt / 2); c.copy(c1).lerp(t < 0.5 ? c2 : c3, t < 0.5 ? t * 2 : (t - 0.5) * 2); if (t >= 0.5) c.copy(c2).lerp(c3, (t - 0.5) * 2); col.push(c.r, c.g, c.b);
      }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
      world.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide })));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(NEAR * 1.1, 0.04, 8, 40), new THREE.MeshStandardMaterial({ color: 0xffcf53 })); ring.rotation.x = Math.PI / 2;
      ring.position.set(LOW[0], H(LOW[0], LOW[1]) + 0.05, LOW[1]); world.add(ring);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xffffff, clearcoat: 0.8, roughness: 0.3 })); world.add(ball);
      const trail = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff })); trail.renderOrder = 1; world.add(trail);
      const place = (x, y) => new THREE.Vector3(x, H(x, y) + 0.16, y);
      api = (q, ps) => { ball.position.copy(place(...q)); const old = trail.geometry; trail.geometry = new THREE.BufferGeometry().setFromPoints(ps.map((r) => place(...r))); old.dispose(); };      // a new line each time: a line can't grow past its first size
      draw();
      const cv = s.canvas; cv.style.touchAction = 'pan-y'; cv.style.cursor = 'grab'; let drag = null;
      cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, r: world.rotation.y }; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', (e) => { if (drag) world.rotation.y = drag.r + (e.clientX - drag.x) * 0.008; });
      for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { drag = null; });
    })().catch((e) => { console.warn('3D hill', e); box.replaceChildren(P('The 3D landscape didn’t load. The numbers still work.', 'small')); });
  },
});
