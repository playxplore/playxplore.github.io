// The 3D word map: 64 words as beads, placed by their GPT-2 embeddings (squeezed from 768 numbers to 3).
// Tap a bead, or pick a word from the list, to pull threads to its four closest words.
import { h, P } from '../../lib/ui.js';

const COLORS = [0xd42f4a, 0xf2b51d, 0x2b6fd6, 0x8543de, 0x1c7a5a, 0x282460, 0xe07a2e, 0x5b8fa8];
const CSS = ['#d42f4a', '#f2b51d', '#2b6fd6', '#8543de', '#1c7a5a', '#282460', '#e07a2e', '#5b8fa8'];

export function wordMap(map) {
  const { words, groups } = map;
  const box = h('div', { class: 'map3d', 'aria-hidden': 'true' }), read = h('p', { class: 'readout', role: 'status' });
  const pickList = h('select', { id: 'map-word' }, h('option', { value: '', text: 'Pick a word …' }), groups.map((g, gi) => h('optgroup', { label: g }, words.map((w, i) => (w.g === gi ? h('option', { value: i, text: w.w }) : null)))));
  const legend = h('ul', { class: 'legend' }, groups.map((g, i) => h('li', {}, h('i', { style: `background:${CSS[i]}` }), g)));
  let choose = () => {};
  const say = (i) => {
    if (i == null) { read.textContent = 'Tap a bead, or pick a word, to see its closest words on the map.'; return; }
    const w = words[i];
    read.replaceChildren(`Closest to “${w.w}” among the 64 words on this map: `, ...w.near.flatMap((j, k) => [k ? ', ' : '', h('b', { text: words[j].w })]), '. (Worked out from all 768 numbers. Among all of GPT-2’s words there can be closer ones; see below.)');
  };
  // "Pick a word …" again goes back to the overview
  pickList.addEventListener('change', () => { const i = pickList.value === '' ? null : +pickList.value; choose(i); say(i); });
  say(null);

  const near = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return; near.disconnect();
    make().catch((e) => { console.warn('3D map', e); box.replaceChildren(P('The 3D map didn’t load. You can still pick words from the list.', 'small')); });
  }, { rootMargin: '300px' });
  near.observe(box);

  async function make() {
    const [{ stage, THREE }] = await Promise.all([import('../../lib/stage.js'), document.fonts.load('600 48px Barlow')]);
    const s = stage(box, { wide: 8.4, height: 7, fov: 30 });
    const world = new THREE.Group(); world.rotation.set(0.25, -0.5, 0); s.scene.add(world);
    const beads = [], labels = [];
    // spread each of the 3 directions evenly (same shape, just stretched), so a few far-out words don't squash the rest
    const sd = [0, 1, 2].map((k) => Math.sqrt(words.reduce((a, w) => a + w.p[k] ** 2, 0) / words.length));
    const at = (p) => p.map((x, k) => Math.max(-2.4, Math.min(2.4, x / sd[k])) * 1.25);
    const label = (text, size = 0.32, ink = '#282460') => {
      const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = '600 48px Barlow';
      c.width = Math.ceil(g.measureText(text).width) + 24; c.height = 64;
      g.font = '600 48px Barlow'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = 'rgba(211,232,224,.95)'; g.strokeText(text, 12, 34); g.fillStyle = ink; g.fillText(text, 12, 34);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true }));
      sp.scale.set(c.width / 64 * size, size, 1); sp.center.set(-0.12, 0.5); return sp;
    };
    words.forEach((w, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), new THREE.MeshPhysicalMaterial({ color: COLORS[w.g], roughness: 0.35, clearcoat: 0.7, transparent: true }));
      m.position.set(...at(w.p)); m.userData.i = i; world.add(m); beads.push(m);
      const l = label(w.w); l.position.copy(m.position); l.visible = false; world.add(l); labels.push(l);
    });
    const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
    const threads = [0, 1, 2, 3].map(() => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), new THREE.MeshStandardMaterial({ color: 0xd42f4a })); r.visible = false; world.add(r); return r; });
    // Only the picked word gets a name on the map, so names never pile up; its neighbours are named beside the map.
    choose = (i) => {
      if (i == null) { beads.forEach((b, j) => { b.material.opacity = 1; b.scale.setScalar(1); labels[j].visible = false; }); threads.forEach((t) => { t.visible = false; }); return; }
      const w = words[i];
      beads.forEach((b, j) => { const on = j === i || w.near.includes(j); b.material.opacity = on ? 1 : 0.25; b.scale.setScalar(j === i ? 1.6 : on ? 1.3 : 1); labels[j].visible = j === i; });
      threads.forEach((t, k) => { const a = beads[i].position, b = beads[w.near[k]].position; d.subVectors(b, a); t.position.addVectors(a, b).multiplyScalar(0.5); t.scale.y = d.length(); t.quaternion.setFromUnitVectors(up, d.normalize()); t.visible = true; });
    };
    choose(pickList.value === '' ? null : +pickList.value);      // a word picked before the map was ready
    // drag to turn; a short tap on a bead picks it
    const c = s.canvas; c.style.touchAction = 'pan-y'; c.style.cursor = 'grab';
    let drag = null;
    c.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, ry: world.rotation.y, rx: world.rotation.x, moved: 0 }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => {
      if (!drag) return;
      drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y));
      world.rotation.y = drag.ry + (e.clientX - drag.x) * 0.008;
      world.rotation.x = Math.max(-1.2, Math.min(1.2, drag.rx + (e.clientY - drag.y) * 0.005));
    });
    c.addEventListener('pointerup', (e) => {
      if (drag && drag.moved < 6) { const hit = s.pick(e, beads); if (hit) { const i = hit.object.userData.i; choose(i); say(i); pickList.value = String(i); } }
      drag = null;
    });
    c.addEventListener('pointercancel', () => { drag = null; });
  }

  return h('div', { class: 'mapbox' }, box,
    h('div', { class: 'mapside' }, h('label', { for: 'map-word', text: 'Or pick a word' }), pickList, read, legend,
      P(`Drag to turn the map. Picture, simplified: GPT-2 gives each word 768 numbers, and squeezing them into 3 keeps only about ${Math.round(map.kept * 100)}% of the differences. We also stretched each direction to the same size and pulled the few furthest words in a little, so everything fits. The closest words listed are worked out from all 768.`, 'small')));
}
