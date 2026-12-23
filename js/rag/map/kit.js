// Building blocks for the 3D map: low, faceted, matte shapes. A kit collects many shapes into one mesh, so the whole map stays fast to draw.
import * as THREE from 'three';

export const seed = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
export const PAINT = new THREE.MeshLambertMaterial({ vertexColors: true });      // every painted thing on the map
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();

export function kit(start = 1) {
  const pos = [], col = []; let n = start * 97;
  const tri = (a, b, c, color, vary = 0.05) => { C.set(color); const k = 1 + (seed(n++) - 0.5) * 2 * vary; for (const p of [a, b, c]) { pos.push(p[0], p[1], p[2]); col.push(C.r * k, C.g * k, C.b * k); } };
  // any three.js shape, with y as the height of its underside
  const add = (geo, color, x = 0, y = 0, z = 0, [rx, ry, rz] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], vary = 0.04) => {
    const g = geo.index ? geo.toNonIndexed() : geo, a = g.attributes.position; M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz));
    const v = Array.from({ length: a.count }, (_, i) => P.fromBufferAttribute(a, i).applyMatrix4(M).toArray()); for (let i = 0; i < v.length; i += 3) tri(v[i], v[i + 1], v[i + 2], Array.isArray(color) ? color[(i / 3) % color.length] : color, vary);
    geo.dispose(); if (g !== geo) g.dispose(); return api;
  };
  const api = { tri: (...a) => { tri(...a); return api; }, add,
    box: (w, h, d, c, x, y, z, r, vary) => add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), c, x, y, z, r, undefined, vary),
    cyl: (top, low, h, sides, c, x, y, z, r, vary) => add(new THREE.CylinderGeometry(top, low, h, sides).translate(0, h / 2, 0), c, x, y, z, r, undefined, vary),
    ball: (r, c, x, y, z, s, detail = 1, vary = 0.07) => add(new THREE.IcosahedronGeometry(r, detail), c, x, y, z, [0, r * 9, 0], s, vary),
    ring: (r, tube, c, x, y, z, rot, arc = Math.PI * 2, sides = 6, round = 28) => add(new THREE.TorusGeometry(r, tube, sides, round, arc), c, x, y, z, rot),
    tube: (pts, r, c, x, y, z, sides = 8, steps = 26) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2] || 0))), steps, r, sides), c, x, y, z),
    // a rock or a terrace: a flat top with a ragged outline, and cliffs that lean outwards
    rock(line, y0, y1, side, top, { flare = 1.1, rough = 0.09, at = [0, 0] } = {}) {
      const N = line.length, h = y1 - y0, k0 = n, up = line.map(([x, z]) => [x + at[0], y1, z + at[1]]), low = line.map(([x, z], i) => [x * flare + at[0], y0, z * flare + at[1]]), mid = line.map(([x, z], i) => { const f = 1 + (flare - 1) * 0.35 + (seed(k0 + i * 3) - 0.35) * rough; return [x * f + at[0], y0 + h * (0.42 + seed(k0 + i * 7) * 0.3), z * f + at[1]]; }), inner = line.map(([x, z], i) => { const f = 0.45 + seed(k0 + i * 5) * 0.2; return [x * f + at[0], y1, z * f + at[1]]; }), m = [at[0], y1, at[1]];
      for (let i = 0; i < N; i++) { const j = (i + 1) % N; tri(low[i], mid[j], mid[i], side, 0.12); tri(low[i], low[j], mid[j], side, 0.12); tri(mid[i], up[j], up[i], side, 0.1); tri(mid[i], mid[j], up[j], side, 0.1); tri(up[i], inner[j], inner[i], top, 0.06); tri(up[i], up[j], inner[j], top, 0.06); tri(inner[i], inner[j], m, top, 0.05); }
      return api;
    },
    mesh(mat = PAINT) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; } };
  return api;
}
// a ragged outline, going round so that the tops face up
export const outline = (s, rx, rz, sides = 15, wild = 0.2) => Array.from({ length: sides }, (_, i) => { const a = -(i + (seed(s * 31 + i) - 0.5) * 0.5) / sides * Math.PI * 2, k = 1 - wild / 2 + seed(s * 17 + i * 3) * wild; return [Math.cos(a) * rx * k, Math.sin(a) * rz * k]; });
