// The poster of the course "How AWS, Azure and Google Cloud work": a harbour in the evening. A crane lowers a box out of a cloud, and the box is full of servers. Its open doors are the way in.
import * as THREE from 'three';
import { ink, flatInk, draw, plate, flat, lens, ease, clamp, mix, seed } from './ink.js';
export const LOOK = { sheet: '#a774e6', ink: '#ffffff', soft: '#ffdcae' };
const LONG = 12, DARK = '#1a1230', V = (l) => l.map(([x, y]) => new THREE.Vector2(x, y));
// what you see through the doors: a corridor between racks of servers, with small lights that blink
const DEEP = 'vec2 q=p/vec2(.93,.60);float m=max(abs(q.x),abs(q.y));if(m<.17)return vec3(1.,.80,.46);float z=1./m,k=clamp((z-1.)/4.6,0.,1.);if(abs(q.x)>abs(q.y)){float h=q.y/abs(q.x),u=z*1.9,r=floor(u),f=fract(u),row=(h+1.)*5.,l=fract(row);vec3 c=mix(vec3(.13,.17,.36),vec3(.98,.62,.36),k*.72);if(f<.10||abs(h)>.93)c*=.45;else if(l<.16)c*=.62;else{float n=fract(sin(r*41.3+floor(row)*17.7+sign(q.x)*5.1)*917.3);if(f>.62&&f<.84&&l>.42&&l<.72)c=sin(time*(1.+n*3.)+n*40.)>-.35?(n>.8?vec3(1.,.69,.30):vec3(.45,.95,.70)):c*.7;}return c;}vec3 c=q.y>0.?mix(vec3(.07,.09,.21),vec3(.80,.48,.32),k*.7):mix(vec3(.23,.17,.34),vec3(1.,.70,.42),k*.8);if(q.y>0.&&abs(q.x)/abs(q.y)<.16&&fract(z*1.4)<.6)c=vec3(1.,.93,.78);return c;';

export function make(u) {
  const root = new THREE.Group(), at = (to, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g; }, D = (to, geo, mat, o) => draw(to, u, geo, mat, { stroke: DARK, ...o }), disc = (r, n = 40, f = 1) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r * f]);
  const put = (to, geo, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, flatInk(u, color)); m.position.set(x, y, z); to.add(m); return m; }, box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], all = (to, lines, color, z = 0) => put(to, new THREE.ShapeGeometry(lines.map((l) => new THREE.Shape(V(l)))), color, 0, 0, z);
  const bar = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w / 2, ny = dx / l * w / 2; return [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]]; }, slab = (w, h, d, b = 0.03) => plate([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, b);
  const orange = ink(u, ['#a83a1c', '#ff7a2e', '#ffc07a'], { a: 0.42, b: 0.88 }), steel = ink(u, ['#2b2350', '#6a5fa0', '#cfc4f2'], { a: 0.42, b: 0.86 }), teal = ink(u, ['#0c5a68', '#17a3a0', '#9beedd'], { a: 0.42, b: 0.9 });

  /* the evening sky: the sun stands low over the sea, and a big cloud above */
  put(root, flat(disc(0.98)), '#ffb487', 1.32, 0.12, -1.59); put(root, flat(disc(0.72)), '#ffe6b0', 1.32, 0.12, -1.58);
  const puff = (list, more) => list.map(([x, y, r]) => disc(r + more).map(([a, b]) => [x + a, Math.max(-0.02 - more, y + b)])), CLOUD = [[-1.5, 0.16, 0.36], [-0.86, 0.36, 0.56], [-0.02, 0.5, 0.74], [0.86, 0.32, 0.55], [1.46, 0.14, 0.33]], cloud = at(root, -0.12, 1.42, -1.25);
  puff(CLOUD, 0.045).forEach((l, i) => put(cloud, flat(l), DARK, 0, 0, i * 0.0005)); puff(CLOUD, 0).forEach((l, i) => put(cloud, flat(l), '#ffd9c2', 0, 0, 0.01 + i * 0.0005)); CLOUD.forEach(([x, y, r], i) => put(cloud, flat(disc(r * 0.8)), '#fff6ea', x - r * 0.1, y + r * 0.13, 0.02 + i * 0.0005));
  const small = [[-1.75, 0.62, 0.62], [1.86, 1.02, 0.5]].map(([x, y, s]) => put(root, flat([[-0.7, 0], [0.75, 0], [0.5, 0.06], [0.2, 0.07], [0.05, 0.12], [-0.25, 0.12], [-0.35, 0.05]].map(([a, b]) => [a * s, b * s])), '#d9b2ff', x, y, -1.5));

  /* the other shore, dark, with lit windows and two cranes far away */
  const far = at(root, 0, -0.86, -1.4); all(far, [box(-3.2, -0.3, 3.2, 0.12), box(-2.5, 0, -1.9, 0.34), box(-1.86, 0, -1.3, 0.24), box(0.1, 0, 0.7, 0.2), box(1.9, 0, 2.9, 0.3)], '#5f3a92'); for (const x of [-1.62, 2.24]) all(far, [bar([x - 0.16, 0], [x - 0.1, 0.92], 0.045), bar([x + 0.2, 0], [x + 0.14, 0.92], 0.045), bar([x - 0.52, 0.86], [x + 0.36, 0.86], 0.05), bar([x, 1.16], [x - 0.5, 0.88], 0.022), bar([x, 1.16], [x + 0.34, 0.88], 0.022), bar([x, 0.86], [x, 1.17], 0.04)], '#5f3a92', 0.01);
  all(far, Array.from({ length: 16 }, (_, i) => { const x = -2.4 + i * 0.32 + seed(i) * 0.1; return box(x, 0.02 + seed(i + 9) * 0.05, x + 0.045, 0.065 + seed(i + 9) * 0.05); }), '#ffd27d', 0.02);

  /* the crane: a beam across the top, a leg on the left, struts that meet the beam at its corners */
  const crane = at(root, 0, 0, -0.62), Y0 = 2.18, Y1 = 2.52, struts = []; D(crane, slab(6.2, 0.1, 0.14), orange, { x: 0, y: Y0 }); D(crane, slab(6.2, 0.1, 0.14), orange, { x: 0, y: Y1 }); for (let i = 0; i < 13; i++) { const x = -2.7 + i * 0.44; struts.push([[x, Y0 + 0.04], [x + 0.22, Y1 - 0.04]], [[x + 0.22, Y1 - 0.04], [x + 0.44, Y0 + 0.04]]); }
  all(crane, struts.map(([a, b]) => bar(a, b, 0.085)), DARK, -0.03); all(crane, struts.map(([a, b]) => bar(a, b, 0.045)), '#ff7a2e', -0.02);
  const L = -2.02; for (const x of [L - 0.17, L + 0.17]) D(crane, slab(0.11, 3.3, 0.14), orange, { x, y: Y0 - 1.67 }); const steps = Array.from({ length: 7 }, (_, i) => { const y = Y0 - 0.1 - i * 0.5; return [[[L - 0.17, y], [L + 0.17, y - 0.5]], [[L + 0.17, y - 0.5], [L - 0.17, y - 0.5]]]; }).flat(); all(crane, steps.map(([a, b]) => bar(a, b, 0.08)), DARK, -0.03); all(crane, steps.map(([a, b]) => bar(a, b, 0.042)), '#ff7a2e', -0.02);

  D(root, slab(1.5, 0.5, 0.5), steel, { x: -2.35, y: -1.2, z: -0.5 }); all(root, [box(-3.1, -1.02, -1.62, -0.97)], '#ffb52e', -0.235);      // the quay under its leg

  /* the box on its ropes. It swings a little, together with the trolley on the beam */
  const swing = at(root, 0.2, Y0, 0), W = 1.06, H = 0.72, trolley = D(swing, slab(0.96, 0.2, 0.34), steel, { y: -0.08, z: -0.36 }), ropes = at(swing), load = at(swing); void trolley;
  const lines = [-0.36, 0.36].map((x) => { const g = at(ropes, x, -0.16, -0.3); return [put(g, flat(box(-0.026, -1, 0.026, 0)), DARK), put(g, flat(box(-0.009, -1, 0.009, 0)), '#cfc4f2', 0, 0, 0.004)]; });
  D(load, slab(1.7, 0.13, 0.3), orange, { y: H + 0.3, z: -0.3 }); all(load, [bar([-0.8, H + 0.26], [-0.94, H + 0.02], 0.07), bar([0.8, H + 0.26], [0.94, H + 0.02], 0.07)], DARK, -0.2); all(load, [bar([-0.8, H + 0.26], [-0.94, H + 0.02], 0.03), bar([0.8, H + 0.26], [0.94, H + 0.02], 0.03)], '#cfc4f2', -0.19);
  D(load, slab(2 * W, 2 * H, 0.9), teal, { z: -0.46, fat: 1.4 }); const frame = at(load, 0, 0, 0.0); put(frame, flat(box(-W + 0.05, -H + 0.05, W - 0.05, H - 0.05)), '#ffc07a', 0, 0, 0.002); put(frame, flat(box(-W + 0.09, -H + 0.09, W - 0.09, H - 0.09)), DARK, 0, 0, 0.005);
  const hole = box(-0.93, -0.6, 0.93, 0.6), glass = at(load, 0, 0, 0.012), view = new THREE.Mesh(flat(hole), lens(u, DEEP)); view.renderOrder = 3; glass.add(view);
  const doors = [-1, 1].map((s) => { const g = at(load, s * W, 0, 0.02); D(g, slab(0.98, 2 * H - 0.04, 0.05, 0.015), teal, { x: -s * 0.49, z: 0.03, fat: 1.2 }); for (const x of [0.3, 0.68]) D(g, slab(0.045, 2 * H - 0.2, 0.05, 0.012), steel, { x: -s * x, z: 0.075, fat: 0.8 }); for (const y of [-0.24, 0.24]) D(g, slab(0.2, 0.05, 0.05, 0.012), orange, { x: -s * 0.76, y, z: 0.1, fat: 0.8 }); return g; });

  /* the ship on the right, with its load, and the water in front. The name of the course stands on the water */
  const ship = at(root, 1.36, -1.02, 0.5), hue = { r: '#e2483b', y: '#ffb52e', b: '#3f74e0', g: '#17a3a0' }, stack = [[0, 0, 'b'], [1, 0, 'y'], [2, 0, 'r'], [0, 1, 'r'], [1, 1, 'g']];
  stack.forEach(([i, j, c]) => { const x = -0.34 + i * 0.52, y = 0.25 + j * 0.27; put(ship, flat(box(x - 0.265, y - 0.02, x + 0.265, y + 0.275)), DARK, 0, 0, -0.03); put(ship, flat(box(x - 0.24, y + 0.005, x + 0.24, y + 0.25)), hue[c], 0, 0, -0.02); all(ship, Array.from({ length: 5 }, (_, k) => box(x - 0.18 + k * 0.085, y + 0.045, x - 0.16 + k * 0.085, y + 0.21)), '#1a123055'.slice(0, 7), -0.015); });
  const HULL = [[-0.98, 0.34], [-0.78, 0.24], [2, 0.24], [2, -0.4], [-0.62, -0.4]]; put(ship, flat([[-1.05, 0.39], [-0.8, 0.27], [2, 0.27], [2, -0.45], [-0.66, -0.45]]), DARK); put(ship, flat(HULL), '#3b2a78', 0, 0, 0.005); put(ship, flat([[-0.98, 0.34], [-0.78, 0.24], [2, 0.24], [2, 0.17], [-0.77, 0.17], [-0.93, 0.25]]), '#ffc07a', 0, 0, 0.01);
  const shore = Array.from({ length: 33 }, (_, i) => { const x = -3 + i * 6 / 32; return [x, -1.13 + 0.025 * Math.sin(x * 4.6 + 0.6) + 0.015 * Math.sin(x * 9.3)]; }); put(root, flat([...shore.map(([x, y]) => [x, y + 0.035]), [3, -3.6], [-3, -3.6]]), DARK, 0, 0, 0.9); put(root, flat([...shore, [3, -3.6], [-3, -3.6]]), '#2a1f63', 0, 0, 0.91); put(root, flat([...shore, ...shore.map(([x, y], i) => [x, y - 0.06 - 0.025 * Math.sin(i * 1.1)]).reverse()]), '#7a56c9', 0, 0, 0.92);
  const waves = [[1.7, -1.72, 0.4], [-1.4, -2.68, 0.46], [1.5, -2.66, 0.5]].map(([x, y, w]) => put(root, flat([[-w, 0], [-w * 0.2, 0.026], [w, 0.006], [w * 0.1, -0.024]]), '#43338c', x, y, 0.925));

  return { root, extra: [], glass, hole, fit: 0.98, eyes: [],
    tick(t, eye, go) {
      // the box comes down out of the cloud, its doors open, and later they close and it goes up again
      const c = Math.max(0, t) % LONG, w = 1 - go, down = Math.max(go, ease(c / 2.2) * (1 - ease((c - 10.4) / 1.5))), open = Math.max(go, ease((c - 1.7) / 1.3) * (1 - ease((c - 9.5) / 1)));
      const y = mix(-1.32, -2.0, down); load.position.set(0, y, 0); lines.forEach((l) => l.forEach((m) => { m.scale.y = -y - H - 0.2; })); swing.rotation.z = w * 0.018 * Math.sin(t * 0.9); swing.position.x = 0.2 + w * 0.05 * Math.sin(t * 0.45);
      doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * mix(0.02, 1.92, open); }); ship.position.y = -1.02 + 0.018 * Math.sin(t * 0.8); ship.rotation.z = 0.006 * Math.sin(t * 0.7 + 1);
      cloud.position.x = -0.12 + 0.05 * Math.sin(t * 0.25); small.forEach((m, k) => { m.position.x += Math.sin(t * 0.3 + k * 2) * 0.05 - (m.userData.dx || 0); m.userData.dx = Math.sin(t * 0.3 + k * 2) * 0.05; }); waves.forEach((m, k) => { const d = Math.sin(t * 0.5 + k * 1.9) * 0.06; m.position.x += d - (m.userData.dx || 0); m.userData.dx = d; });
    } };
}
