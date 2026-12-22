// Game 1: build one block, part by part.
import { h, P, btn, calm } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { lazy3d } from '../../lib/lazy.js';

export const PARTS = { norm: ['Normalise', 0x4fb59c], attention: ['Attention', 0xd42f4a], add: ['Join the shortcut', 0xf2b51d], feed: ['Small network', 0x2b6fd6] };
export const ORDER = ['norm', 'attention', 'add', 'norm', 'feed', 'add'];
const WHY = ['The numbers are brought to a good size first.', 'Now each word looks back and collects information.', 'What attention found is added to what was already there.', 'Again, back to a good size before the next part.', 'The network works on each word by itself.', 'And its result is added too. The block is complete!'];
const HINT = ['Before a part starts, the numbers need the right size.', 'The words should exchange information first.', 'Now the result has to come together with the original word.', 'Another part is coming. What does it need first?', 'The words have collected information. Who works with it?', 'The network’s result shouldn’t replace the word, but join it.'];
export const stack = () => game({
  id: 'block-stack', title: 'Build a block',
  how: 'Build one floor of GPT-2 from the bottom up. It has six layers, and two of the four parts are used twice. Which comes next?',
  start({ body, finish, right, wrong }) {
    let at = 0, slips = 0, put = () => {}; const box = h('div', { class: 'stage3d low', 'aria-hidden': 'true' }), say = h('p', { class: 'say', role: 'status', text: 'The word comes in at the bottom. What happens first?' }), hud = h('p', { class: 'hud', text: '0 of 6 layers' }), row = h('div', { class: 'row' }), built = [];
    lazy3d(box, async () => {
      const { stage, turnable, sign, THREE } = await import('../../lib/stage.js');
      const s = stage(box, { wide: 7, height: 6.6, fov: 24 }), g = new THREE.Group(), mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 }), y = (i) => -2.35 + i * 0.86; s.scene.add(g); g.rotation.set(0.2, -0.42, 0);
      const cord = (h0, h1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, h1 - h0, 12), mat(0xf2b51d)); m.position.y = (h0 + h1) / 2; return m; };
      const main = cord(-2.95, 2.95); g.add(main); const drops = [];
      put = (i, now) => {
        const [name, c] = PARTS[ORDER[i]], f = new THREE.Group(), slab = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.6, 1.7), mat(c)), n = sign(name, 3.1, 0.56, { ink: c === 0xf2b51d || c === 0x4fb59c ? '#0f3b36' : '#fff' }); n.position.z = 0.86; f.add(slab, n);
        if (ORDER[i] === 'add') { const a = y(i - 2) - 0.43, b = y(i), side = cord(a, b), lo = cord(0, 2.3), hi = cord(0, 0.7); side.position.x = -2.25; lo.rotation.z = hi.rotation.z = Math.PI / 2; lo.position.set(-1.12, a, 0); hi.position.set(-1.95, b, 0); f.add(side, lo, hi); [side, lo, hi].forEach((m) => { m.position.y -= y(i); }); }
        f.position.y = now || calm() ? y(i) : y(i) + 4; g.add(f); drops.push({ f, to: y(i) });
      };
      built.forEach((i) => put(i, true)); s.onTick(turnable(s.canvas, g)); s.onTick((dt) => drops.forEach((d) => { d.f.position.y += (d.to - d.f.position.y) * (1 - Math.exp(-dt * 9)); }));
    });
    const parts = Object.entries(PARTS).map(([k, [name]]) => btn(name, () => {
      if (k !== ORDER[at]) { wrong(); slips++; say.textContent = `Not “${name.toLowerCase()}” yet. ${HINT[at]}`; return; }
      right(); built.push(at); put(at); say.textContent = WHY[at]; at++; hud.textContent = `${at} of 6 layers`;
      if (at === 6) { const b = btn('See how you did', () => finish(slips <= 1 ? 3 : slips <= 4 ? 2 : 1, slips ? `Built, with ${slips} wrong part${slips > 1 ? 's' : ''}` : 'Built without a mistake', 'That’s one [[block]]. GPT-2 small stacks twelve of them. Some models put the parts in a slightly different order, but nearly all use the same four.'), 'go'); row.replaceChildren(b); b.focus({ preventScroll: true }); }
    }));
    row.append(...parts); body.replaceChildren(hud, box, say, row);
  },
});
