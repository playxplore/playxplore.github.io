// A workbench for 3D games: beads with words on them, threads, and one hand to drag, tap and hold with.
// All positions are [x, y] on one flat plane. S is the size of one "unit" on this screen, so everything fits a phone too.
import * as THREE from 'three';

export const FZ = 4;      // where the bench stands, in front of what is behind it
export const RED = 0xff2f50, GOLD = 0xffc21d, TEAL = 0x35e0b8, BLUE = 0x3f8cff, PLUM = 0xb45cff, DARK = 0x15323a, NIGHT = 0x2c2d72;
const near = (v, a, b) => Math.max(a, Math.min(b, v)), lit = (c, k = 1.8) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
const slab = (w, hh, r) => { const s = new THREE.Shape(), x = w / 2, y = hh / 2; r = Math.min(r, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };

// look: another style than beads in the dark, such as DAY in js/rag/day.js
export function world(arena, box, look = null) {
  const sign = (w, hh, c) => { const s = new THREE.Shape(), x = w / 2, y = hh / 2; s.moveTo(-x + c, -y); s.lineTo(x - c, -y); s.lineTo(x, -y + c); s.lineTo(x, y - c); s.lineTo(x - c, y); s.lineTo(-x + c, y); s.lineTo(-x, y - c); s.lineTo(-x, -y + c); s.closePath(); return s; };
  const root = new THREE.Group(), things = new Set(), measure = document.createElement('canvas').getContext('2d'), lamp = new THREE.DirectionalLight(0xffffff, 0.7); root.position.z = FZ; lamp.position.set(2, 6, 14); arena.front.add(root); if (!look) arena.front.add(lamp);
  let F = arena.field(), S = 1, across = 13.4, up = 15.8;

  // a bead with a word. wide / high in units; flat: a square tile instead of a round bead
  const bead = (text, { color = look ? DARK : NIGHT, ink = '#fff', glow = 0.25, high = 1, wide = 0, exact = 0, flat = false, size = 0.62 } = {}) => {
    const g = new THREE.Group(); const FONT = look ? `${look.head}, sans-serif` : 'Orbit, sans-serif', heavy = look ? 400 : 600; if (look) { size *= 0.94; color = look.paint(color); } measure.font = `${heavy} 100px ${FONT}`; const tw = measure.measureText(text).width / 100 * size, w = exact || Math.max(wide, high, tw + 0.55), bevel = flat ? 0.04 : 0.07, geo = new THREE.ExtrudeGeometry(look ? sign(w - bevel * 2, high * 0.9 - bevel * 2, text ? Math.min(0.2, high * 0.2) : 0.03) : slab(w - bevel * 2, high * 0.9 - bevel * 2, flat ? 0.12 : 9), { depth: 0.16, bevelThickness: 0.07, bevelSize: bevel, bevelSegments: 4, curveSegments: 12 }).translate(0, 0, -0.16);
    const mat = look ? new THREE.MeshStandardMaterial({ color, metalness: 0, roughness: 0.78 }) : new THREE.MeshStandardMaterial({ color, metalness: 0.35, roughness: 0.22, emissive: color, emissiveIntensity: 0.22 + glow }); g.add(new THREE.Mesh(geo, mat)); g.w = w; g.high = high * 0.9; let t = null, face = null;
    g.write = (s, ink2 = ink) => { if (face) { g.remove(face); t.dispose(); face.geometry.dispose(); face.material.dispose(); } const c = document.createElement('canvas'), px = Math.min(110, 900 / w); c.width = Math.ceil(w * px); c.height = Math.ceil(high * px); const k = c.getContext('2d'); k.font = `${heavy} ${px * size}px ${FONT}`; if (look && !flat && s) { const q = px * 0.13; k.strokeStyle = ink2; k.globalAlpha = 0.75; k.lineWidth = Math.max(2, px * 0.028); k.strokeRect(q, q + px * 0.04, c.width - q * 2, c.height - q * 2 - px * 0.08); k.globalAlpha = 1; } if (look) k.letterSpacing = `${px * size * 0.03}px`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = ink2; k.fillText(s, c.width / 2, c.height * 0.53, c.width - px * 0.16); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; face = new THREE.Mesh(new THREE.PlaneGeometry(w, high), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); face.position.z = 0.1; g.add(face); };
    g.write(text); g.tint = (c2, e = 0.6) => { if (look) { mat.color.set(look.paint(c2)); return; } mat.color.set(c2); mat.emissive.set(c2); mat.emissiveIntensity = e; }; g.free = () => { geo.dispose(); mat.dispose(); t.dispose(); face.geometry.dispose(); face.material.dispose(); }; return g;
  };
  const orb = (color, r = 0.3, k = 2) => { const g = new THREE.Group(), geo = new THREE.SphereGeometry(r, 24, 16), mat = look ? new THREE.MeshStandardMaterial({ roughness: 0.6 }) : lit(color, k); if (look) look.tone(mat.color, color, k); g.add(new THREE.Mesh(geo, mat)); g.w = g.high = r * 2; g.free = () => { geo.dispose(); mat.dispose(); }; g.tint = (c, k2 = k) => (look ? look.tone(mat.color, c, k2) : mat.color.set(c).multiplyScalar(k2)); return g; };

  // a thing: { g: its shape, x, y, to: [x, y] it glides to, drag, tap, onDrop, size }
  const add = (o) => { const t = { x: 0, y: 0, z: 0, vx: 0, vy: 0, a: 0, turn: 0, size: 1, now: 0, age: 0, ...o }; root.add(t.g); things.add(t); place(t); return t; };
  const place = (t) => { t.g.position.set(t.x, t.y, t.z + (t === held ? 0.9 : 0)); t.sway = (t.sway || 0) * 0.86 + (t.x - (t.lx ?? t.x)) / S * 0.5; t.lx = t.x; t.g.rotation.set(0, near(t.sway * 1.6, -0.6, 0.6), t.a - near(t.sway * 0.35, -0.22, 0.22)); t.g.scale.setScalar(Math.max(0.0001, S * t.now)); };
  const drop = (t) => { if (!things.delete(t)) return; if (held === t) held = null; root.remove(t.g); t.g.free?.(); };

  // lines that last one frame
  const rays = Array.from({ length: 420 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, blending: look ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false })); m.visible = false; m.frustumCulled = false; root.add(m); return m; }); let used = 0;
  const line = (x1, y1, x2, y2, wide, color, k = 1.6, z = -0.12) => { const m = rays[used++]; if (!m) return; m.visible = true; m.position.set(x1, y1, z); m.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; m.scale.set(Math.max(0.001, wide * S), Math.hypot(x2 - x1, y2 - y1), 1); if (look) { m.material.color.set((look.line || look.paint)(color)); m.material.opacity = look.strong(k); } else m.material.color.set(color).multiplyScalar(k); };
  const rope = (pts, wide, color, k, z) => { for (let i = 1; i < pts.length; i++) line(...pts[i - 1], ...pts[i], wide, color, k, z); };
  // a thread that hangs or arches between two points. bow: how far it bends, in units
  const thread = (a, b, bow, wide, color, k, n = 9) => rope(Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * bow * S]; }), wide, color, k);

  // the workbench: a pane of dark glass behind the parts
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { size: { value: new THREE.Vector2(1, 1) }, k: { value: 0 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;uniform vec2 size;uniform float k;void main(){vec2 p=abs(vUv-.5)*size-size*.5+.7;float d=length(max(p,0.))+min(max(p.x,p.y),0.)-.7;float a=smoothstep(.03,-.03,d);float e=smoothstep(.09,.0,abs(d+.05));vec3 c=mix(vec3(.007,.008,.035),vec3(.025,.027,.095),vUv.y);gl_FragColor=vec4(c+vec3(.35,.45,1.)*e*.8,(a*.8+e*.2)*k);}' })); pane.position.z = -0.9; root.add(pane);
  const bench = (b, show, dt) => { const u = pane.material.uniforms; u.k.value += ((show ? 1 : 0) - u.k.value) * Math.min(1, dt * 7); pane.visible = u.k.value > 0.01; const wide = Math.min(b.w + 0.3 * S, 15.5 * S), high = b.t - b.b + 0.35 * S; pane.position.set(0, (b.t + b.b) / 2, -0.9); pane.scale.set(wide * 1.055, high * 1.055, 1); u.size.value.set(wide * 1.055 / S, high * 1.055 / S); };

  /* ---------- one hand: mouse, finger, or arrow keys with space ---------- */
  // the arrow keys also take the focus away from buttons, so that space grabs a part
  const hand = { x: 0, y: F.b * 0.5, down: false }, keys = new Set(), hear = { down: [], up: [] }; let held = null, over = null, byKey = false, sx = 0, sy = 0, moved = false, on = true;
  const inside = (t, pad = 0.18) => { const k = S * t.size, c = Math.cos(-t.a), s = Math.sin(-t.a), dx = hand.x - t.x, dy = hand.y - t.y; return Math.abs(dx * c - dy * s) < (t.g.w / 2) * k + pad * S && Math.abs(dx * s + dy * c) < (t.g.high / 2) * k + pad * S; };
  const find = () => { let best = null, bd = 1e9; for (const t of things) { if (!(t.drag || t.tap) || t.off || !inside(t)) continue; const d = Math.hypot(hand.x - t.x, hand.y - t.y) - (t.drag ? 0.01 : 0); if (d < bd) { bd = d; best = t; } } return best; };
  const point = (e) => { const r = box.getBoundingClientRect(); [hand.x, hand.y] = arena.under(e.clientX - r.left, e.clientY - r.top); byKey = false; };
  const press = () => { if (!on) return; hand.down = true; moved = false; [sx, sy] = [hand.x, hand.y]; const t = find(); if (t?.drag) { held = t; t.home = t.to ? [...t.to] : [t.x, t.y]; t.onLift?.(t); } else if (t) over = t; hear.down.forEach((f) => f(t)); };
  const release = () => { if (!hand.down) return; hand.down = false; const t = held, o = over; held = over = null; if (t) { t.onDrop?.(t, !moved); } else if (o && things.has(o) && inside(o, 0.4)) o.tap(o); hear.up.forEach((f) => f()); };
  const name = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key), listen = [['pointermove', point], ['pointerdown', (e) => { if (e.target.closest('button, a, summary, .b-panel')) return; point(e); press(); }], ['pointerup', (e) => { if (hand.down) point(e); release(); }], ['pointercancel', () => { if (held) { held.to = held.home; } held = over = null; hand.down = false; }],
    ['keydown', (e) => { if (e.target.closest('.b-panel') && e.key === ' ') return; const k = name(e); if (/^Arrow/.test(k)) { if (e.target.closest('.b-panel')) return; e.preventDefault(); keys.add(k); byKey = true; if (e.target !== box) box.focus({ preventScroll: true }); } if (k === ' ' && byKey && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) press(); } }], ['keyup', (e) => { keys.delete(name(e)); if (e.key === ' ' && byKey) release(); }]];
  // a finger on something you can grab doesn't scroll the page; anywhere else it does
  const touch = (e) => { const p = e.touches[0], r = box.getBoundingClientRect(); if (e.target.closest('button, a')) return; [hand.x, hand.y] = arena.under(p.clientX - r.left, p.clientY - r.top); if (on && find()) e.preventDefault(); }; box.addEventListener('touchstart', touch, { passive: false });
  listen.forEach(([n, f]) => box.addEventListener(n, f)); const blur = () => keys.clear(); addEventListener('blur', blur);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.44, 32), lit(GOLD, 2)); ring.visible = false; if (look) ring.material.color.set((look.line || look.paint)(GOLD)); root.add(ring);

  const tick = (dt) => {
    used = 0; F = arena.field(); S = near(Math.min(F.w / across, F.h / up), 0.3, 1.5); root.position.x = arena.shift;
    if (byKey) { const v = 9 * S * dt; hand.x = near(hand.x + ((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)) * v, F.l, F.r); hand.y = near(hand.y + ((keys.has('ArrowUp') ? 1 : 0) - (keys.has('ArrowDown') ? 1 : 0)) * v, F.b, F.t); } ring.visible = byKey && on; ring.position.set(hand.x, hand.y, 1.2); ring.scale.setScalar(S * (hand.down ? 0.8 : 1));
    if (Math.hypot(hand.x - sx, hand.y - sy) > 0.25 * S) moved = true; const hover = !hand.down && on ? find() : null; if (!byKey) box.style.cursor = held ? 'grabbing' : hover ? (hover.drag ? 'grab' : 'pointer') : '';
    for (const t of [...things]) { t.age += dt; if (t.wait > 0) { t.wait -= dt; t.now = 0; place(t); continue; } if (t === held) { t.x += (hand.x - t.x) * Math.min(1, dt * 26); t.y += (hand.y - t.y) * Math.min(1, dt * 26); } else if (t.to) { const k = Math.min(1, dt * (t.ease || 11)); t.x += (t.to[0] - t.x) * k; t.y += (t.to[1] - t.y) * k; } else { t.vy -= (t.fall || 0) * S * dt; t.x += t.vx * dt; t.y += t.vy * dt; } t.a += t.turn * dt;
      t.now += (t.size * (t === held ? 1.14 : t === hover ? 1.07 : 1) - t.now) * Math.min(1, dt * 14); t.tick?.(dt, t); if (things.has(t)) place(t); if (t.y < F.b - 4 * S) drop(t); }
  };
  return { get F() { return F; }, get S() { return S; }, get held() { return held; }, hand, hear, things, bead, orb, group: () => new THREE.Group(), bench, side: (v) => { up = v ? 12.6 : 15.8; }, fit: (wide, high) => { across = wide; up = high; },      // how many units have to fit
    add, drop, line, rope, thread, inside, tick, paint: () => { for (let i = used; i < rays.length; i++) rays[i].visible = false; }, active: (v) => { on = v; if (!v) { held = over = null; hand.down = false; } },
    clear: () => { [...things].forEach(drop); hear.down.length = hear.up.length = 0; held = over = null; }, free: () => { listen.forEach(([n, f]) => box.removeEventListener(n, f)); removeEventListener('blur', blur); box.removeEventListener('touchstart', touch); } };
}
