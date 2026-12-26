// The poster of the course "Python, part 2": an old Indian stepwell. The python comes down the stairs, and one lamp after another is lit. The arch in the middle is the way in.
import * as THREE from 'three';
import { ink, flatInk, draw, skin, plate, flat, lens, ease, clamp, mix } from './ink.js';
import { serpent } from './serpent.js';
export const LOOK = { sheet: '#ff8f7a', ink: '#ffffff', soft: '#c9f1ea' };
const LONG = 12, DARK = '#26101f', FIRST = 0.7, NEXT = 0.55, OUT = 10.4, V = (l) => l.map(([x, y]) => new THREE.Vector2(x, y));      // when the first lamp is lit, how long until the next one, and when they go out
// the arch, 1 high and with its foot at 0: two bows on each side and a point
const ARCH = (w, h) => { const l = [[-w, 0], [w, 0], [w, h * 0.5]], bow = (a, b, d) => { for (let i = 1; i <= 7; i++) { const k = i / 7, s = Math.sin(k * Math.PI) * d; l.push([mix(a[0], b[0], k) + s * 0.8, mix(a[1], b[1], k) + s * 0.6]); } }; bow([w, h * 0.5], [w * 0.8, h * 0.7], 0.05); bow([w * 0.8, h * 0.7], [w * 0.44, h * 0.86], 0.06); bow([w * 0.44, h * 0.86], [0, h], 0.035); return [...l, ...l.slice(3, -1).reverse().map(([x, y]) => [-x, y]), [-w, h * 0.5]]; };
// what you see through the arch: one arch behind the other, and a light at the end
const DEEP = 'vec3 c=vec3(.17,.06,.15);for(int i=1;i<6;i++){float s=pow(.735,float(i));vec2 q=vec2(p.x,p.y+.30*(1.-s))/s;float top=.16+.30*sqrt(max(0.,1.-pow(abs(q.x)/.40,1.7)));if(abs(q.x)<.40&&q.y<top&&q.y>-.56){float k=float(i)/5.;c=mix(vec3(.32,.10,.19),vec3(1.,.74,.32),pow(k,1.35));if(q.y<-.44)c*=.72;if(abs(q.x)>.355)c*=.80;}}float f=.5+.5*sin(time*2.3);c+=vec3(.10,.06,.0)*f*smoothstep(.42,.0,length(p+vec2(0.,.2)));return c;';

export function make(u) {
  const root = new THREE.Group(), at = (to, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g; }, D = (to, geo, mat, o) => draw(to, u, geo, mat, { stroke: DARK, ...o }), disc = (r, n = 28, f = 1) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r * f]);
  const put = (to, geo, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, flatInk(u, color)); m.position.set(x, y, z); to.add(m); return m; }, all = (to, lines, color, z = 0) => put(to, new THREE.ShapeGeometry(lines.map((l) => new THREE.Shape(V(l)))), color, 0, 0, z), box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const stone = ink(u, ['#c5573f', '#ffb765', '#fff0c6'], { a: 0.42, b: 0.9 }), dome = ink(u, ['#0b5f66', '#1fb0a6', '#a9f3df'], { a: 0.42, b: 0.86, smooth: 0.9 }), gold = ink(u, ['#c96a10', '#ffbd2e', '#fff0a8'], { a: 0.4, b: 0.86, smooth: 0.8 });

  /* the evening sky */
  put(root, flat(disc(0.86, 44)), '#ffb27f', 1.02, 2.12, -1.58); put(root, flat(disc(0.6, 44)), '#fff0bd', 1.02, 2.12, -1.565);      // the paper lies at -1.6: anything at the same depth flickers
  for (const [x, y, s] of [[-1.62, 2.52, 0.9], [-0.92, 2.32, 0.55], [2.0, 2.62, 0.7]]) put(root, flat([[-0.7, 0], [0.75, 0], [0.5, 0.06], [0.2, 0.07], [0.05, 0.12], [-0.25, 0.12], [-0.35, 0.05]].map(([a, b]) => [a * s, b * s])), '#ffd6bd', x, y, -1.55);

  /* the stairs: pyramids of steps in three rows, each row stands a little further back */
  const N = 5, WIDE = 0.86, HIGH = 0.72, stairs = (cx, y, side) => { const l = [], w = WIDE / 2, st = (i) => mix(w, w * 0.16, i / (N - 1)); for (let i = 0; i < N; i++) l.push([st(i), i / N * HIGH], [st(i), (i + 1) / N * HIGH]); return side === 0 ? [[-w, 0], ...l, ...l.slice().reverse().map(([p, q]) => [-p, q])].map(([p, q]) => [cx + p, y + q]) : [[0, 0], ...l, [0, HIGH]].map(([p, q]) => [cx + p * side, y + q]); };
  const bigger = (cx, y, e) => { const w = WIDE / 2, st = (i) => mix(w, w * 0.16, i / (N - 1)) + e, l = []; for (let i = 0; i < N; i++) l.push([st(i), i / N * HIGH + (i ? e : 0)], [st(i), (i + 1) / N * HIGH + e]); return [...l, ...l.slice().reverse().map(([p, q]) => [-p, q])].map(([p, q]) => [cx + p, y + q]); };
  const ROWS = [[-0.52, 0, ['#8c2f45', '#ffc06a', '#e2743f', '#fff0c6']], [0.32, -0.42, ['#9c3a48', '#ffb562', '#d96a3f', '#ffe9b8']], [1.16, -0.84, ['#ad4a4c', '#ffab5e', '#d26544', '#ffdfa8']]], spots = [];
  ROWS.forEach(([y, z, [wall, light, shade, edge]], n) => {
    const g = at(root, 0, 0, z), xs = Array.from({ length: 6 }, (_, i) => (i - 2.5) * WIDE * 1.03 + (n % 2 ? 0 : WIDE * 0.515)), far = 3.2; if (!(n % 2)) xs.unshift(xs[0] - WIDE * 1.03);
    all(g, [box(-far, y - 0.6, far, y + HIGH + 0.02)], wall, 0); all(g, xs.map((x) => bigger(x, y, 0.03)), DARK, 0.01); all(g, xs.map((x) => stairs(x, y, 0)), light, 0.02); all(g, xs.map((x) => stairs(x, y, 1)), shade, 0.03);
    all(g, xs.flatMap((x) => Array.from({ length: N }, (_, i) => { const a = mix(WIDE / 2, WIDE / 2 * 0.16, i / (N - 1)), b = i < N - 1 ? mix(WIDE / 2, WIDE / 2 * 0.16, (i + 1) / (N - 1)) : 0, t = y + (i + 1) / N * HIGH; return [box(x - a, t - 0.026, x - b, t), box(x + b, t - 0.026, x + a, t)]; }).flat()), edge, 0.04);
    // the ledge above the row
    all(g, [box(-far, y + HIGH - 0.012, far, y + HIGH + 0.135)], DARK, 0.05); all(g, [box(-far, y + HIGH + 0.012, far, y + HIGH + 0.11)], light, 0.06); all(g, [box(-far, y + HIGH + 0.082, far, y + HIGH + 0.11)], edge, 0.07); all(g, Array.from({ length: 24 }, (_, i) => box(-far + i * 0.27 + n * 0.09, y + HIGH + 0.012, -far + i * 0.27 + n * 0.09 + 0.016, y + HIGH + 0.082)), shade, 0.08);
  });

  /* the tower in the middle, with its domes and the arch */
  const tower = at(root, -0.72, 0, 0.12); D(tower, plate([[-0.82, -0.7], [0.82, -0.7], [0.82, 1.62], [-0.82, 1.62]], 0.5, 0.05), stone, { fat: 1.3 }); D(tower, plate([[-0.94, 1.58], [0.94, 1.58], [0.99, 1.74], [-0.99, 1.74]], 0.66, 0.04), stone, { fat: 1.1 });
  const turned = (list, sides = 14) => skin(list.map(([r, y]) => Array.from({ length: sides }, (_, j) => { const a = -j / sides * 6.2832; return [Math.cos(a) * r, y, Math.sin(a) * r]; })));
  for (const [x, s] of [[-0.7, 0.52], [0.7, 0.52], [0, 0.94]]) { const g = at(tower, x, 1.74, 0); g.scale.setScalar(s); if (!x) { D(g, turned([[0.44, 0], [0.44, 0.1], [0.37, 0.1], [0.37, 0.2]]), stone, { fat: 1 }); } const y = x ? 0 : 0.2; D(g, turned([[0.34, y], [0.42, y + 0.1], [0.43, y + 0.2], [0.37, y + 0.32], [0.24, y + 0.43], [0.1, y + 0.5], [0.05, y + 0.56]]), dome, { fat: 1.1 }); D(g, turned([[0.05, y + 0.55], [0.075, y + 0.6], [0.045, y + 0.65], [0.02, y + 0.7], [0.012, y + 0.8]], 8), gold, { fat: 0.8 }); }
  const AW = 0.53, AH = 1.4, gate = at(tower, 0, 0.02, 0.27); put(gate, flat(ARCH(AW + 0.17, AH + 0.17)), DARK, 0, -0.02, 0); put(gate, flat(ARCH(AW + 0.14, AH + 0.14)), '#1fb0a6', 0, 0, 0.006); put(gate, flat(ARCH(AW + 0.055, AH + 0.055)), '#ffe3a1', 0, 0, 0.012); put(gate, flat(ARCH(AW + 0.028, AH + 0.028)), DARK, 0, 0, 0.018);
  const hole = ARCH(AW, AH).map(([x, y]) => [x, y - 0.62]), view = new THREE.Mesh(flat(hole), lens(u, DEEP)), glass = at(gate, 0, 0.62, 0.03); view.renderOrder = 3; glass.add(view);
  for (const s of [-1, 1]) { put(tower, flat(disc(0.07, 20)), DARK, s * 0.64, 1.36, 0.262); put(tower, flat(disc(0.05, 20)), '#1fb0a6', s * 0.64, 1.36, 0.27); }

  /* the lamps: a bowl of clay with a flame. They stand on the ledges, and three float on the water */
  for (const [x, n] of [[-1.94, 1], [0.44, 1], [0.86, 1], [0.72, 0], [-1.9, 0]]) spots.push([x, ROWS[n][0] + HIGH + 0.115, ROWS[n][1] + 0.12, 1]); spots.push([-1.72, -1.06, 0.97, 1.3], [0.42, -1.0, 0.95, 1.15], [1.68, -1.12, 0.98, 1.35]);
  const lamps = spots.map(([x, y, z, s]) => { const g = at(root, x, y, z); g.scale.setScalar(s); const halo = at(g, 0, 0.17, -0.02); put(halo, flat(disc(0.17, 24)), '#ffcf7a'); put(halo, flat(disc(0.125, 24)), '#ffe9a8', 0, 0, 0.004);
    put(g, flat([[-0.15, 0.075], [-0.1, -0.012], [0.1, -0.012], [0.15, 0.075]]), DARK, 0, 0, 0.01); put(g, flat([[-0.115, 0.058], [-0.08, 0.008], [0.08, 0.008], [0.115, 0.058]]), '#e2552f', 0, 0, 0.014); put(g, flat([[-0.115, 0.058], [-0.107, 0.045], [0.107, 0.045], [0.115, 0.058]]), '#ffb07a', 0, 0, 0.016);
    const drop = (w, h) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.2832, k = Math.cos(a); return [Math.sin(a) * w * (k > 0 ? (1 - k) ** 0.8 * 1.15 + 0.0 : 1), -k * -h * (k > 0 ? 1 : 0.32)]; }), fire = at(g, 0, 0.09, 0.02); put(fire, flat(drop(0.062, 0.2)), DARK, 0, 0.012, 0); put(fire, flat(drop(0.047, 0.165)), '#ff7a1f', 0, 0.014, 0.004); put(fire, flat(drop(0.026, 0.09)), '#fff2b0', 0, 0.008, 0.008); return { halo, fire }; });

  /* the python on its way down */
  const python = serpent(u, root, [[-0.5, -0.24, 0.62], [-0.2, -0.27, 0.66], [0.2, -0.36, 0.7], [0.72, -0.38, 0.66], [1.22, -0.2, 0.52], [1.62, 0.1, 0.36], [1.72, 0.48, 0.22], [1.45, 0.78, 0.06], [1.12, 1.02, -0.06], [1.08, 1.34, -0.14], [1.38, 1.56, -0.24], [1.72, 1.74, -0.3], [1.86, 2.04, -0.34]], 4), { bands } = python;

  /* the water in front. The name of the course stands on it */
  const shore = Array.from({ length: 33 }, (_, i) => { const x = -3 + i * 6 / 32; return [x, -0.82 + 0.03 * Math.sin(x * 4.6 + 0.6) + 0.018 * Math.sin(x * 9.3)]; }); put(root, flat([...shore.map(([x, y]) => [x, y + 0.035]), [3, -3.6], [-3, -3.6]]), DARK, 0, 0, 0.9); put(root, flat([...shore, [3, -3.6], [-3, -3.6]]), '#0a5560', 0, 0, 0.91); put(root, flat([...shore, ...shore.map(([x, y], i) => [x, y - 0.07 - 0.03 * Math.sin(i * 1.1)]).reverse()]), '#27b5ae', 0, 0, 0.92);
  const glow = [[-1.72, -1.17, 0.36], [0.42, -1.1, 0.32], [1.68, -1.24, 0.38]].map(([x, y, w], k) => { const g = at(root, x, y, 0.93); for (const [dy, f] of [[0, 1], [-0.09, 0.66], [-0.18, 0.4]]) put(g, flat(disc(w * f * 0.62, 18, 0.1)), '#ffb13b', 0, dy); return Object.assign(g, { lamp: 5 + k }); });
  const waves = [[-0.7, -1.2, 0.42], [0.9, -1.5, 0.5], [-1.62, -2.36, 0.46], [1.5, -2.5, 0.6], [0.2, -2.7, 0.4]].map(([x, y, w]) => put(root, flat([[-w, 0], [-w * 0.2, 0.026], [w, 0.006], [w * 0.1, -0.024]]), '#12727a', x, y, 0.925));

  const pop = (v) => { v = clamp(v); return 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2; };
  return { root, extra: [], glass, hole, fit: 0.98, eyes: [],
    tick(t, eye, go) {
      const c = Math.max(0, t) % LONG, w = 1 - go;
      const lit = lamps.map(({ halo, fire }, k) => { const on = pop((c - FIRST - k * NEXT) / 0.35) * (1 - ease((c - OUT - k * 0.09) / 0.2)), v = Math.max(0.001, on), f = 1 + 0.09 * Math.sin(t * 9 + k * 2.1) + 0.05 * Math.sin(t * 17 + k); fire.visible = halo.visible = on > 0.02; fire.scale.set(v * (2 - f), v * f, 1); fire.rotation.z = 0.07 * Math.sin(t * 5 + k * 1.7); halo.scale.setScalar(v * (0.94 + 0.08 * f)); return on; });
      glow.forEach((g, k) => { const v = lit[g.lamp]; g.visible = v > 0.05; g.scale.set(Math.max(0.01, v) * (1 + 0.07 * Math.sin(t * 6 + k * 2)), 1, 1); }); waves.forEach((m, k) => { m.position.x += (Math.sin(t * 0.5 + k * 1.9) * 0.06 - (m.userData.dx || 0)); m.userData.dx = Math.sin(t * 0.5 + k * 1.9) * 0.06; });
      // with every new lamp a small wave runs down its body, from the tail to the head
      const n = (c - FIRST) / NEXT, beat = c > FIRST && n < lamps.length ? n % 1 : -1; bands.forEach((g, k) => { const q = beat < 0 ? 0 : clamp(1 - Math.abs(beat * 1.5 - (3 - k) / 3 - 0.2) * 2.4); g.scale.setScalar(1 + 0.1 * q); }); python.move(t, c, eye, w, beat < 0 ? 0 : Math.sin(beat * 3.1416) * 0.6);
    } };
}
