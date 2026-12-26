// The poster of the course "Machine learning, part 2": a watchmaker's bench. Two big gears wait, and tweezers bring the one that is missing between them. When it sits, everything turns and the
// watch on the bench runs. The magnifying glass on its brass stand is the way in: through it you see the inside of the watch.
import * as THREE from 'three';
import { ink, flatInk, draw, skin, limb, plate, cut, flat, lens, ease, clamp, mix } from './ink.js';
export const LOOK = { sheet: '#24489f', ink: '#fff4dc', soft: '#cfdaf2' };
const LONG = 12, R = 0.98, DECK = -0.72, M = 0.03, INK = '#0b1328', TAU = Math.PI * 2;      // M: half the size of a tooth, the same for all gears, or they would not fit into each other
// what you see through the glass: gears that turn into each other, a ruby in the middle of each one
const INSIDE = `float cog(vec2 q,float n,float r,float a){float l=length(q),t=atan(q.y,q.x)+a;float e=r+.045*smoothstep(-.35,.35,cos(t*n));float w=step(l,e);float sp=abs(fract(t*5./6.2832)-.5)*l*6.2832/5.;w*=1.-step(r*.36,l)*step(l,r*.76)*step(sp,l*.42);return w;}
vec3 metal(vec2 q,float r,vec3 a,vec3 b){float l=length(q);vec3 c=mix(a,b,smoothstep(-.6,.6,(q.x*-.5+q.y)/r));c=mix(c,b,.35*step(.5,fract(l*34.))*step(r*.76,l));if(l<r*.17)c=vec3(.93,.80,.52);if(l<r*.115)c=vec3(.72,.06,.22);if(length(q-vec2(-.03,.03)*r*1.4)<r*.03)c=vec3(1.,.75,.8);return c;}`;
const VIEW = 'vec3 c=mix(vec3(.05,.09,.2),vec3(.13,.22,.46),smoothstep(-1.,1.,p.y));c+=.03*step(.5,fract((p.x+p.y)*9.));float a=time*.5;vec2 q=p-vec2(.52,.46);if(cog(q,24.,.56,-a*.7917+.13)>.5)c=metal(q,.56,vec3(.45,.53,.68),vec3(.87,.92,.98));q=p-vec2(-.36,-.12);if(cog(q,19.,.44,a)>.5)c=metal(q,.44,vec3(.70,.44,.12),vec3(1.,.84,.48));q=p-vec2(.38,-.66);if(cog(q,20.,.46,-a*.95+.08)>.5)c=metal(q,.46,vec3(.58,.33,.10),vec3(.96,.72,.36));return c;';

export function make(u) {
  const root = new THREE.Group(), D = (to, geo, mat, o) => draw(to, u, geo, mat, { stroke: INK, ...o }), put = (to, geo, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, flatInk(u, color)); m.position.set(x, y, z); m.frustumCulled = false; to.add(m); return m; };
  const at = (to, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g; }, rect = (w, h) => [[-w, -h], [w, -h], [w, h], [-w, h]], disc = (r, n = 26) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r]);
  const ring = (r0, r1, d, n = 56) => skin(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU; return [[r0, -d], [r1, -d], [r1, d], [r0, d]].map(([r, z]) => [Math.cos(a) * r, Math.sin(a) * r, z]); }), { ends: false });
  const gold = ink(u, ['#7a4a12', '#d59a35', '#ffe3a0'], { a: 0.44, b: 0.82 }), brass = ink(u, ['#6a3d10', '#c17f2a', '#f7cf80'], { a: 0.46, b: 0.86 }), steel = ink(u, ['#3c4d74', '#93a6c9', '#eef4ff'], { a: 0.44, b: 0.8 }), wood = ink(u, ['#2b1420', '#5b2a2f', '#a0573f'], { a: 0.46, b: 0.88, lines: 4 }), front = ink(u, ['#1a0e1c', '#35192a', '#5b2a2f'], { a: 0.5, b: 0.95 }), ruby = ink(u, ['#6d0a28', '#c4163f', '#ff8fa6'], { a: 0.42, b: 0.8 });

  /* a gear with n teeth: its spokes, its hub and its ruby. All gears have teeth of the same size */
  const WALL = '#1a3680', gear = (to, n, mat, x, y, z, arms = 5) => {
    const g = at(to, x, y, z), r = n * M, line = Array.from({ length: n * 4 }, (_, i) => { const k = i % 4, a = (Math.floor(i / 4) + [-0.29, -0.14, 0.14, 0.29][k]) / n * TAU, q = k === 1 || k === 2 ? r + M * 0.92 : r - M * 1.05; return [Math.cos(a) * q, Math.sin(a) * q]; });
    D(g, plate(line, 0.13, 0.018), mat, { fat: 0.95 });
    for (let i = 0; i < arms; i++) { const a0 = i / arms * TAU + 0.17, a1 = (i + 1) / arms * TAU - 0.17, arc = (q, p, s, e) => Array.from({ length: 9 }, (_, j) => { const a = mix(s, e, j / 8); return [Math.cos(a) * q * p, Math.sin(a) * q * p]; }), hole = (f) => [...arc(r, 0.77 + f, a0 - f * 0.6, a1 + f * 0.6), ...arc(r, 0.36 - f, a1 + f * 1.4, a0 - f * 1.4)]; put(g, flat(hole(0.022)), INK, 0, 0, 0.067); put(g, flat(hole(0)), WALL, 0, 0, 0.069); }
    D(g, plate(disc(r * 0.2 + 0.02, 16), 0.1, 0.02), brass, { z: 0.08, fat: 0.6 }); D(g, plate(disc(r * 0.09 + 0.022, 10), 0.06, 0.018), ruby, { z: 0.14, fat: 0.5 }); return g;
  };
  put(root, flat(rect(3, 2.2)), WALL, 0, 1.45, -1.2);
  const A = [-1.24, 1.73], B = [-0.07, 1.997], C = [1.03, 2.297], NA = 26, NB = 14, NC = 24, one = gear(root, NA, gold, ...A, -0.78, 6), two = gear(root, NB, steel, ...B, -0.78, 4), three = gear(root, NC, brass, ...C, -0.78);
  D(root, limb([[-2.6, 1.2, -1.02, 0.07], [A[0], A[1], -1.02, 0.085], [B[0], B[1], -1.02, 0.085], [C[0], C[1], -1.02, 0.085], [2.6, 2.9, -1.02, 0.07]], 6, 0), steel, { fat: 0.8 });
  // the angle at which a gear fits into its neighbour: a tooth of the one stands in a gap of the other
  const meets = (a, na, nb, from, to) => { const w = Math.atan2(to[1] - from[1], to[0] - from[0]); return w + Math.PI + Math.PI / nb - (a - w) * na / nb; };

  /* the tweezers that bring the missing gear */
  const pin = at(root, 0, 0, -0.55); for (const k of [-1, 1]) D(pin, limb([[k * 0.035, 0.03, 0, 0.022], [k * 0.1, 0.42, 0, 0.045, 0.6], [k * 0.14, 1.0, 0, 0.06, 0.6], [k * 0.05, 1.75, 0, 0.055, 0.7], [0, 2.1, 0, 0.05]], 6, 0), steel, { fat: 0.8 }); pin.rotation.z = -0.42;

  /* the bench. The name of the course stands on its front */
  D(root, plate(cut(4.4, 1.3, 0.01), 0.5, 0.02), front, { y: DECK - 1.46, z: 0.5, fat: 1 }); D(root, plate(cut(4.4, 0.085, 0.01), 1.8, 0.02), wood, { y: DECK - 0.085, z: 0, fat: 1.1 }); D(root, plate(cut(1.5, 0.02, 0.005), 1.2, 0.005), ink(u, ['#8fa3cf', '#dfe7f7', '#ffffff'], { a: 0.3, b: 0.8 }), { x: -0.5, y: DECK + 0.015, z: 0.12, fat: 0.7 });

  /* the watch on the bench: it stands still until the gear is in its place */
  const watch = at(root, -1.27, 0.0, 0.16); D(watch, ring(0.53, 0.64, 0.09, 40), gold, { fat: 1.1 }); put(watch, flat(disc(0.575, 40)), INK, 0, 0, 0.015); put(watch, flat(disc(0.545, 40)), '#fff8e6', 0, 0, 0.02); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, m = put(watch, flat(rect(i % 3 ? 0.009 : 0.017, i % 3 ? 0.03 : 0.052)), INK, Math.sin(a) * 0.44, Math.cos(a) * 0.44, 0.03); m.rotation.z = -a; }
  D(watch, limb([[0, 0.6, 0, 0.055], [0, 0.72, 0, 0.055]], 8, 0), brass, { fat: 0.7 }); D(watch, plate(cut(0.09, 0.06, 0.02), 0.16, 0.02), gold, { y: 0.77, fat: 0.8 });
  const hand = (w, l, color, z) => { const g = at(watch, 0, 0, z); put(g, flat([[-w, -0.06], [w, -0.06], [w * 0.5, l], [-w * 0.5, l]]), color); return g; }, hour = hand(0.024, 0.25, INK, 0.035), minute = hand(0.017, 0.38, INK, 0.04), second = hand(0.008, 0.4, '#c4163f', 0.045); put(watch, flat(disc(0.032, 12)), '#c4163f', 0, 0, 0.05); D(watch, plate(cut(0.3, 0.05, 0.015), 0.34, 0.015), wood, { y: -0.67, fat: 0.8 });

  /* the magnifying glass on its stand, the way in */
  const glas = at(root, 0.7, 0.62, 0.42); D(root, plate(disc(0.4, 24).map(([x, y]) => [x, y * 0.2]), 0.4, 0.03), brass, { x: 1.62, y: DECK + 0.07, z: 0.1, fat: 1 });
  D(root, limb([[1.62, DECK + 0.1, 0.1, 0.06], [1.86, -0.2, 0.12, 0.052], [1.92, 0.3, 0.2, 0.05], [1.66, 0.62, 0.4, 0.05]], 8, 0), brass, { fat: 1 });
  D(glas, ring(R - 0.02, R + 0.1, 0.09), gold, { fat: 1.25 }); D(glas, ring(R - 0.035, R + 0.02, 0.11), brass, { fat: 0.7 }); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; put(glas, flat(disc(0.012, 6)), INK, Math.cos(a) * (R + 0.062), Math.sin(a) * (R + 0.062), 0.092); }
  const rim = put(glas, flat(disc(R + 0.005, 56)), INK, 0, 0, 0); rim.renderOrder = 2; const glass = at(glas, 0, 0, 0.012), view = new THREE.Mesh(flat(disc(R, 56)), lens(u, VIEW, INSIDE)); view.renderOrder = 3; view.frustumCulled = false; glass.add(view); D(root, plate(disc(0.1, 14), 0.16, 0.03), brass, { x: 1.72, y: 0.62, z: 0.46, fat: 0.7 });

  /* small parts on the cloth */
  const lying = [[-0.42, 9, gold, 0.55], [0.02, 7, steel, 0.68]].map(([x, n, mat, z]) => { const g = gear(root, n, mat, x, DECK + 0.07, z, 0); g.rotation.x = -1.2; return g; }); D(root, plate(disc(0.055, 8), 0.05, 0.02), ruby, { x: -0.2, y: DECK + 0.07, z: 0.8, r: [-0.9, 0, 0], fat: 0.6 }); lying[1].rotation.z = 0.4;

  return { root, extra: [], glass, hole: disc(R - 0.01, 40), round: (R - 0.01) * 0.95, eyes: [],
    tick(t, look, go) {
      const n = Math.floor(Math.max(0, t) / LONG), c = Math.max(0, t) - n * LONG, down = ease((c - 0.4) / 1.6) * (1 - ease((c - 10.2) / 1.3)), away = ease((c - 2.4) / 0.9) * (1 - ease((c - 9.2) / 0.8));
      const run = (x) => { const e = clamp(x - 2.8, 0, 6.2); return e < 1 ? e * e / 2 : e < 5.2 ? e - 0.5 : 4.7 + (e - 5.2) - (e - 5.2) ** 2 / 2; }, s = run(c), turn = (n * run(LONG) + s) * 0.42 + (go > 0 ? go * 1.2 : 0);      // how far the first gear has turned: it speeds up and slows down softly
      const a = turn, b = meets(a, NA, NB, A, B); one.rotation.z = a; two.rotation.z = b; three.rotation.z = meets(b, NB, NC, B, C);
      const lift = 1 - down, x = B[0] + lift * 0.62, y = B[1] + lift * 1.35; two.position.set(x, y, -0.78 + Math.min(1, lift * 5) * 0.2); pin.position.set(x + away * 0.6, y + 0.02 + away * 1.4, -0.5);
      const time = (n * run(LONG) + s) * 0.16; minute.rotation.z = -time * 2 - 0.9; hour.rotation.z = -time / 6 - 5.2; second.rotation.z = -Math.floor((n * run(LONG) + s) * 3) / 3 * 1.1; glas.rotation.y = Math.sin(t * 0.5) * 0.02 * (1 - go);
    } };
}
