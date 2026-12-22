// The sentence as real beads on a thread. Grab one, let the old model's memory fade, or let the last word look back.
import { h, calm } from '../../lib/ui.js';

const DARK = 0x0f3b36, RED = 0xd42f4a, GOLD = 0xf2b51d;
export function string(sentence) {
  const words = sentence.replace("'", '’').split(' '), last = words.length - 1;
  let mode = 'old', keep = 0.75;
  const box = h('div', { class: 'stage3d', 'aria-hidden': 'true' }), read = h('p', { class: 'readout', role: 'status' });
  const slider = h('input', { type: 'range', id: 'keep', min: 50, max: 95, step: 5, value: 75, oninput: () => { keep = slider.value / 100; tell(); } });
  const shown = h('b', {}), knob = h('div', { class: 'knob' }, h('label', { for: 'keep' }, 'Memory left after each new word: ', shown), slider);
  const modes = [['old', 'Older model'], ['new', 'Transformer']].map(([m, t]) => h('button', { type: 'button', class: 'btn', text: t, onclick: () => { mode = m; tell(); } }));
  const left = (i) => (mode === 'new' ? 1 : keep ** (last - i));
  const tell = () => {
    modes.forEach((b, i) => b.setAttribute('aria-pressed', String((mode === 'old') === !i)));
    knob.hidden = mode === 'new'; shown.textContent = `${Math.round(keep * 100)}%`;
    const a = left(1) * 100;
    read.textContent = mode === 'new' ? '“too” has a thread to every earlier word. “animal” is as easy to reach as “was”.' : `When the model reaches “too”, only ${a < 1 ? 'about 1%' : `${Math.round(a)}%`} of “animal” is left.`;

  };
  tell();
  // the 3D part loads only when you get near it
  const near = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return; near.disconnect();
    make().catch((e) => { console.warn('3D string', e); box.remove(); });
  }, { rootMargin: '300px' }); near.observe(box);

  async function make() {
    const [{ stage, THREE }] = await Promise.all([import('../../lib/stage.js'), document.fonts.load('600 60px Barlow')]);
    const phone = box.clientWidth < 600, rows = phone ? [3, 3, 3, 1] : [6, 4], gapY = phone ? 2 : 3.2;
    const size = (w) => w.length * 0.27 + 0.85, rowWidth = (ws) => ws.reduce((a, w) => a + size(w) + 0.45, -0.45);
    let from = 0; const wide = Math.max(...rows.map((c) => rowWidth(words.slice(from, from += c)))) + 1;
    const s = stage(box, { wide, height: rows.length * gapY + 0.6, fov: 14 });
    const V = (x, y, z) => new THREE.Vector3(x, y, z), still = calm();
    const group = new THREE.Group(); s.scene.add(group);
    const rod = (r, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, transparent: true })); group.add(m); return m; };
    const up = V(0, 1, 0), d = V(0, 0, 0), join = (m, a, b) => { d.subVectors(b, a); m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.y = Math.max(0.001, d.length()); m.quaternion.setFromUnitVectors(up, d.normalize()); };
    const face = (w, len, ink) => { const c = document.createElement('canvas'); c.width = len * 128; c.height = 128; const g = c.getContext('2d'); g.font = '600 66px Barlow'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink; g.fillText(w, c.width / 2, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(len, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); };

    const beads = [], threads = []; let n = 0;
    rows.forEach((count, r) => {
      const mine = words.slice(n, n + count), len = mine.map(size), sum = rowWidth(mine), y = ((rows.length - 1) / 2 - r) * gapY;
      let x = -sum / 2; const row = [];
      mine.forEach((w, i) => {
        const g = new THREE.Group(), body = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, len[i] - 1, 10, 28).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: n === last ? RED : DARK, roughness: 0.35, clearcoat: 0.7, transparent: true })), f = face(w, len[i], '#fff'), dim = face(w, len[i], '#0f3b36');      // dim: a soft dark label that stays when the bead has faded
        f.position.z = dim.position.z = 0.52; f.renderOrder = dim.renderOrder = 2; g.add(body, f, dim); group.add(g);
        const home = V(x + len[i] / 2, y - Math.sin((x + len[i] / 2 + sum / 2) / sum * Math.PI) * 0.35, 0);
        const b = { i: n, g, body, f, dim, home, p: home.clone(), v: V(0, 0, 0), k: 1 }; body.userData.bead = b; beads.push(b); row.push(b); x += len[i] + 0.45; n++;
      });
      const ends = [V(-wide / 2 - 3, y + 0.35, 0), V(wide / 2 + 3, y + 0.35, 0)];
      for (let i = 0; i <= row.length; i++) threads.push({ m: rod(0.045, RED), a: row[i - 1]?.p || ends[0], b: row[i]?.p || ends[1] });
      row.forEach((b, i) => { b.near = [row[i - 1], row[i + 1]].filter(Boolean); });
    });
    const links = beads.slice(0, last).map((b) => ({ b, m: rod(0.05, GOLD), k: 0 })), end = beads[last], behind = [V(0, 0, 0), V(0, 0, 0)];

    let held = null, target = null, time = 0;
    const settle = (dt, now) => {
      time += dt;
      for (const b of beads) {
        const f = V(0, 0, 0).addScaledVector(d.subVectors(b.home, b.p), 46);
        for (const o of b.near) f.x += ((o.p.x - o.home.x) - (b.p.x - b.home.x)) * 26, f.y += ((o.p.y - o.home.y) - (b.p.y - b.home.y)) * 26;
        if (!still) f.y += Math.sin(time * 1.3 + b.i * 0.8) * 1.6;
        if (b === held && target) { b.v.subVectors(target, b.p).multiplyScalar(14); } else { b.v.addScaledVector(f, dt).multiplyScalar(Math.exp(-3.2 * dt)); }
        b.p.addScaledVector(b.v, dt); b.g.position.copy(b.p); b.g.rotation.z = Math.max(-0.5, Math.min(0.5, -b.v.x * 0.03 + b.v.y * 0.03));
        b.k += (left(b.i) - b.k) * (now ? 1 : Math.min(1, dt * 7)); const o = 0.06 + 0.94 * b.k;
        const lit = Math.max(0, Math.min(1, (o - 0.561) / 0.015)); b.body.material.opacity = o; b.f.material.opacity = lit; b.dim.material.opacity = (0.55 + 0.8 * o) * (1 - lit); b.g.scale.setScalar(0.72 + 0.28 * b.k);
      }
      threads.forEach((t) => join(t.m, t.a, t.b));
      links.forEach((l, j) => { l.k += ((mode === 'new' ? 1 : 0) - l.k) * (now ? 1 : Math.min(1, dt * (6 - j * 0.35))); l.m.visible = l.k > 0.01; if (!l.m.visible) return; behind[0].copy(end.p).setZ(-0.65); behind[1].lerpVectors(end.p, l.b.p, l.k).setZ(-0.65); join(l.m, behind[0], behind[1]); });
    };
    settle(0, true); s.onTick((dt) => { const n = Math.ceil(dt / 0.02); for (let i = 0; i < n; i++) settle(dt / n, still); });      // small steps keep the springs calm on slow devices
    const bodies = beads.map((b) => b.body), c = s.canvas; c.style.touchAction = 'pan-y';
    c.addEventListener('pointerdown', (e) => { const hit = s.pick(e, bodies); if (!hit) return; held = hit.object.userData.bead; target = s.point(e); c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; });
    c.addEventListener('pointermove', (e) => { if (held) target = s.point(e); else if (e.pointerType === 'mouse') c.style.cursor = s.pick(e, bodies) ? 'grab' : ''; });
    // on a phone, a finger on a bead moves the bead; anywhere else it scrolls the page
    c.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (s.pick(t, bodies)) e.preventDefault(); }, { passive: false });
    for (const ev of ['pointerup', 'pointercancel']) c.addEventListener(ev, () => { held = target = null; c.style.cursor = ''; });
  }
  return h('div', { class: 'panel' }, h('div', { class: 'modes', role: 'group', 'aria-label': 'Which kind of model' }, modes), box, read, knob,
    h('p', { class: 'small', text: 'Grab a bead and pull it. This picture is simplified: real older models don’t lose exactly the same share at every word, but the longer ago a word was, the harder it was to keep.' }));
}
