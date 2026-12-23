// Game 1: turn a 3D arrow and watch the dot product, then read scores from the arrows alone.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

const rad = (d) => (d * Math.PI) / 180;
export const dir = (az, el) => [Math.cos(rad(el)) * Math.sin(rad(az)), Math.sin(rad(el)), Math.cos(rad(el)) * Math.cos(rad(az))];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const num = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');

// Part 1: the score is shown. [gold, blue start] as [turn, tilt] in degrees.
const LEARN = [
  { hit: (d) => d > 0.97, gold: [40, 25], blue: [-110, 15], goal: 'Turn the blue arrow until it points the same way as the gold one. Get the score above 0.97.', done: 'Same way: the highest score there is, 1.' },
  { hit: (d) => d < -0.97, gold: [40, 25], blue: [10, 0], goal: 'Now make the score as low as it goes, below −0.97.', done: 'Pointing exactly apart gives the lowest score, −1.' },
  { hit: (d) => Math.abs(d) < 0.03, gold: [0, 70], blue: [0, 40], goal: 'Last one: make the score 0, between −0.03 and 0.03. How must the arrows stand?', done: 'At a right angle the arrows have nothing in common, so the score is 0.' },
];
// Part 2: no numbers. Each pair is chosen so its real score sits close to one answer.
const TEST = [[[20, 0], [80, 0]], [[-30, 20], [-30, -70]], [[100, 10], [-80, -10]], [[-150, 30], [-140, 40]]];
const CHOICES = [['about 1', 1], ['about ½', 0.5], ['about 0', 0], ['about −1', -1]];
const WHY = { 1: 'They point nearly the same way.', 0.5: 'They’re a bit apart, about 60°.', 0: 'They stand at a right angle.', '-1': 'They point opposite ways.' };

// The 3D picture: two threads tied at one knot, each ending in a bead. Drag sideways to walk round it.
function arrows3d(box) {
  let put = null, want = null;
  (async () => {
    const { stage, THREE } = await import('../../lib/stage.js');
    const s = stage(box, { wide: 2.6, height: 2.5, fov: 30 });
    const world = new THREE.Group(); world.rotation.set(0.38, -0.55, 0); s.scene.add(world);
    const up = new THREE.Vector3(0, 1, 0), o = new THREE.Vector3(), d = new THREE.Vector3();
    const rod = (r, color) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14), new THREE.MeshStandardMaterial({ color, roughness: 0.55 })); world.add(m); return m; };
    const join = (m, a, b) => { d.subVectors(b, a); m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.y = Math.max(0.001, d.length()); m.quaternion.setFromUnitVectors(up, d.normalize()); };

    const floor = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshBasicMaterial({ color: 0xa9a2ff, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; world.add(floor);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.01, 6, 96), new THREE.MeshBasicMaterial({ color: 0x8b8fdd }));
    ring.rotation.x = Math.PI / 2; world.add(ring);
    for (const a of [[1.25, 0, 0], [0, 1.15, 0], [0, 0, 1.25]]) join(rod(0.008, 0x6d71c9), new THREE.Vector3(...a).negate(), new THREE.Vector3(...a));
    world.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), new THREE.MeshStandardMaterial({ color: 0xffffff })));

    const arrow = (color) => {
      const thread = rod(0.035, color), bead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 20), new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.7 }));
      const drop = rod(0.006, color); drop.material.transparent = true; drop.material.opacity = 0.45;
      world.add(bead);
      return (v) => { const tip = new THREE.Vector3(...v); join(thread, o, tip); bead.position.copy(tip); join(drop, tip, new THREE.Vector3(v[0], 0, v[2])); };
    };
    const gold = arrow(0xffb52e), blue = arrow(0x2fd3ff);
    put = ({ g, r }) => { gold(g); blue(r); };
    if (want) put(want);

    const c = s.canvas; c.style.touchAction = 'pan-y'; c.style.cursor = 'grab';
    let drag = null;
    c.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, ry: world.rotation.y, rx: world.rotation.x }; c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; });
    c.addEventListener('pointermove', (e) => {
      if (!drag) return;
      world.rotation.y = drag.ry + (e.clientX - drag.x) * 0.01;
      world.rotation.x = Math.max(-1.2, Math.min(1.2, drag.rx + (e.clientY - drag.y) * 0.006));
    });
    for (const ev of ['pointerup', 'pointercancel']) c.addEventListener(ev, () => { drag = null; c.style.cursor = 'grab'; });
  })().catch((e) => { console.warn('3D arrows', e); box.replaceChildren(P('The 3D picture didn’t load. The numbers still work.', 'small')); });
  return (v) => { want = v; put?.(v); };
}

export const arrows = () => game({
  id: 'basics-arrows', title: 'Point the arrows',
  how: 'Each arrow is a [[vector|list of three numbers]]. Turn the blue one and watch its [[dot product]] with the gold one. Then read scores from the arrows alone.',
  start({ body, right, wrong, finish }) {
    const box = h('div', { class: 'arrows3d', 'aria-hidden': 'true' }), draw = arrows3d(box);
    const hud = h('p', { class: 'hud' }), goal = h('p', { class: 'goal' }), out = h('div', { class: 'after', role: 'status' }), picks = h('div', { class: 'choices' });
    const az = h('input', { type: 'range', id: 'bx-az', min: -180, max: 180, step: 1 }), el = h('input', { type: 'range', id: 'bx-el', min: -85, max: 85, step: 1 });
    const azOut = h('output', { for: 'bx-az' }), elOut = h('output', { for: 'bx-el' }), sum = h('table', { class: 'sum', 'aria-label': 'The dot product, worked out' }), knob = h('i');
    const controls = h('div', { class: 'turn' },
      h('label', { class: 'row', for: 'bx-az' }, h('span', { text: 'Turn around' }), az, azOut),
      h('label', { class: 'row', for: 'bx-el' }, h('span', { text: 'Tilt up or down' }), el, elOut),
      sum, h('div', { class: 'meter', 'aria-hidden': 'true' }, knob),
      h('div', { class: 'ends', 'aria-hidden': 'true' }, h('span', { text: '−1 apart' }), h('span', { text: '0' }), h('span', { text: '1 same way' })));
    body.replaceChildren(hud, goal, h('div', { class: 'arrows-play' }, h('div', {}, box, h('p', { class: 'small', text: 'Drag the picture sideways to walk round it.' })), controls), picks, out);

    let step = 0, won = false, gold = [0, 0, 1];
    const update = () => {
      const r = dir(+az.value, +el.value), d = dot(r, gold);
      azOut.value = `${az.value}°`; elOut.value = `${el.value}°`; draw({ g: gold, r });
      sum.replaceChildren(
        h('tr', {}, h('td'), h('td', { class: 'r', text: 'blue' }), h('td'), h('td', { class: 'g', text: 'gold' }), h('td'), h('td')),
        ...['across', 'up', 'towards you'].map((n, k) => h('tr', {}, h('td', { text: n }), h('td', { text: num(r[k]) }), h('td', { text: '×' }), h('td', { text: num(gold[k]) }), h('td', { text: '=' }), h('td', { text: num(r[k] * gold[k]) }))),
        h('tr', { class: 'total' }, h('td', { colspan: 5, text: 'Score: add them up' }), h('td', { text: num(d) })));
      knob.style.left = `${((d + 1) / 2) * 100}%`;
      const L = LEARN[step];
      if (!won && L.hit(d)) {
        won = true; right();
        const last = step === LEARN.length - 1, go = btn(last ? 'Now without numbers' : 'Next', () => { step++; if (last) test(); else learn(); }, 'go');
        out.replaceChildren(P(`**${L.done}**`), go);
      }
    };
    const learn = () => {
      const L = LEARN[step]; won = false; gold = dir(...L.gold);
      hud.textContent = `Part 1 of 2 · step ${step + 1} of ${LEARN.length}`; goal.textContent = L.goal;
      az.value = L.blue[0]; el.value = L.blue[1]; out.replaceChildren(); update();
    };
    az.addEventListener('input', update); el.addEventListener('input', update);

    const test = () => {
      controls.hidden = true;
      const rounds = shuffle(TEST); let at = 0, score = 0;
      const ask = () => {
        const [g, r] = rounds[at].map((a) => dir(...a)), d = dot(g, r);
        const [best, val] = CHOICES.reduce((a, c) => (Math.abs(c[1] - d) < Math.abs(a[1] - d) ? c : a));
        draw({ g, r });
        hud.textContent = `Part 2 of 2 · pair ${at + 1} of ${rounds.length} · ${score} right`;
        goal.textContent = 'No numbers now. Walk round the arrows if it helps. What is their score?';
        const opts = CHOICES.map(([t, v]) => h('button', { type: 'button', class: 'opt', text: t, onclick: () => pick(t, v) }));
        const pick = (t, v) => {
          const ok = v === val; if (ok) score++;
          (ok ? right : wrong)();
          opts.forEach((b) => { b.disabled = true; if (b.textContent === best) b.classList.add('right'); else if (b.textContent === t) b.classList.add('wrong'); });
          hud.textContent = `Part 2 of 2 · pair ${at + 1} of ${rounds.length} · ${score} right`;
          at++;
          const go = btn(at < rounds.length ? 'Next pair' : 'See how you did', () => (at < rounds.length ? ask() : done()), 'go');
          out.replaceChildren(P(`**${ok ? 'Yes.' : `It’s ${best}.`}** ${WHY[val]} The exact score is ${num(d)}.`), go);
          go.focus({ preventScroll: true });
        };
        picks.replaceChildren(...opts); out.replaceChildren();
      };
      const done = () => finish(score === 4 ? 3 : score === 3 ? 2 : 1, `You read ${score} of ${rounds.length} pairs right`,
        'Same way scores 1, a right angle 0, opposite ways −1, and anything in between lands in between. The [[dot product]] measures how much two lists agree. Attention, station 6, runs on it.');
      ask();
    };
    learn();
  },
});
