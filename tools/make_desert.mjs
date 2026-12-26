// Draws the wide desert of the course "Python basics" (js/python/): sky, table mountains and dunes. Below it the sand goes on, drawn by js/python/gl.js with the same numbers.
// node tools/make_desert.mjs morning out.rgba   then:   python3 -c "from PIL import Image; Image.frombytes('RGB',(W,H),open('out.rgba','rb').read()).save('art/python/morning.webp',quality=80,method=6)"  (W and H are printed)
import { writeFileSync } from 'node:fs';
import { n1, n2, n3, fbm, dune, clamp, smooth, mix, hex, ramp, rng, EYE as F } from '../js/python/noise.js';

const LOOKS = {
  morning: { sky: [[0, '#55b4bd'], [0.35, '#86cbc6'], [0.68, '#c9e3c6'], [0.9, '#f4e8be'], [1, '#fbdfaa']], cloud: [255, 250, 232], sand: ['#8f3249', '#df6038', '#ffb168', '#ffe0a4'], haze: '#f8d3a0', rock: ['#8d3550', '#e2714a', '#f8b27c'], rim: '#ffd9a8', far: '#f6cf9f' },
  noon: { sky: [[0, '#4a9fd8'], [0.35, '#79bce3'], [0.7, '#b4dcea'], [0.92, '#e3efdf'], [1, '#f6ecd0']], cloud: [255, 255, 252], sand: ['#9c4634', '#e07f42', '#ffc482', '#fff0c8'], haze: '#f6ddb2', rock: ['#96454a', '#e07c50', '#fbc391'], rim: '#ffe8c2', far: '#ecd3b0' },
  evening: { sky: [[0, '#8f7cb4'], [0.3, '#c891ae'], [0.6, '#f0a98f'], [0.86, '#fdc27a'], [1, '#ffdf9a']], cloud: [255, 226, 196], sand: ['#5b2350', '#bd4a42', '#f79256', '#ffcb86'], haze: '#f6b27c', rock: ['#5f2650', '#bd4f50', '#f08d5c'], rim: '#ffcf94', far: '#e99a75' },
  night: { sky: [[0, '#0f1235'], [0.4, '#1f2354'], [0.75, '#3d3a77'], [0.93, '#6a5890'], [1, '#8d6f9c']], cloud: [120, 116, 172], sand: ['#1b1238', '#3c2c62', '#6f6296', '#b3a8cc'], haze: '#5f5488', rock: ['#160f33', '#33285c', '#5b4f86'], rim: '#a79cc6', far: '#4c4379', stars: true },
};
// table mountains: [from the middle, half their width, height]
const MESAS = [[-1210, 90, 70], [-1040, 150, 104], [-820, 70, 58], [-40, 120, 96], [102, 96, 140], [198, 60, 112], [370, 150, 74], [596, 120, 150], [880, 96, 90], [1010, 60, 128], [1190, 150, 84]];
const [, , name = 'morning', file, wide = '2560', high = '930', scale = '1.6', shift = '0', horizon = '396'] = process.argv, L = LOOKS[name], W = +wide, H = +high, D = +scale, HZ = +horizon, MID = W / 2 + +shift, CW = Math.round(W * D), CH = Math.round(H * D), px = new Uint8Array(CW * CH * 3), r = rng(5);
const set = (i, c) => { const q = (r() - 0.5) * 7; px[i] = clamp(c[0] + q, 0, 255); px[i + 1] = clamp(c[1] + q, 0, 255); px[i + 2] = clamp(c[2] + q, 0, 255); }, sky = ramp(L.sky), R = L.rock.map(hex), S = L.sand.map(hex), haze = hex(L.haze), far = hex(L.far), rim = hex(L.rim);
for (let Y = 0; Y < Math.min(CH, (HZ + 30) * D); Y++) for (let X = 0; X < CW; X++) {
  const x = X / D - MID + 640, y = Y / D / (HZ / 396); let c = sky(clamp(y / 396)); const q = fbm(n3, x / 420 + 0.4 * n2(x / 500, y / 60), y / 24 + x / 800, 4); c = mix(c, L.cloud, smooth(0.55, 0.75, q) * smooth(60, 170, y) * smooth(396, 300, y) * (1 - 0.8 * smooth(620, 440, x) * smooth(-200, 40, x)) * 0.7);
  if (L.stars && y < 372) { const cx = Math.floor(x / 15), cy = Math.floor(y / 15), k = n1.at(cx + 3, cy + 7); if (k > 0.7) { const sx = (cx + 0.2 + 0.6 * n2.at(cx, cy)) * 15, sy = (cy + 0.2 + 0.6 * n3.at(cx, cy)) * 15, big = k > 0.985 ? 1.5 : k > 0.93 ? 1.05 : 0.68; c = mix(c, [255, 246, 226], clamp(1.4 - Math.hypot(x - sx, y - sy) / big) * (0.35 + 2.1 * (k - 0.7)) * smooth(372, 250, y)); } }      // stars
  let top = 1e9, tt = 0, ww = 1; for (const [m, w, h] of MESAS) { const mc = m + 640, t = (x - mc) / w + 0.05 * (n1(x * 0.05, mc) - 0.5), a = Math.abs(t); if (a < 1) { const cliff = a < 0.6 ? h * (1 - 0.05 * n1(x * 0.11, mc)) : h * 0.42 * (1 - (a - 0.6) / 0.4) ** 1.15, yy = 396 - cliff; if (yy < top) { top = yy; tt = t; ww = cliff / h; } } }
  if (y > top) { const gr = fbm(n2, x * 0.085, y * 0.01, 3) - fbm(n2, x * 0.085 + 0.16, y * 0.01, 3), st = fbm(n1, x * 0.006, y * 0.11, 2), lit = clamp(0.62 - tt * 0.55 + gr * 3.4), foot = ww < 0.45; let m = mix(R[0], mix(R[1], R[2], st), lit); if (!foot && y - top < 5) m = mix(m, rim, 0.6); if (foot) m = mix(m, S[1], 0.5); c = mix(m, far, 0.34 + 0.22 * smooth(336, 396, y)); }
  set((Y * CW + X) * 3, c);
}
for (let X = 0; X < CW; X++) {
  const x = X / D; let low = CH; for (let z = 0.72; z < 46; z += Math.min(0.12, 0.0007 * z * z + 0.0002)) {
    const wx = (x - MID + 80) / F * z, h = dune(wx, z), sy = Math.max(0, (z > 1 ? HZ + F * (1 - h) / z : HZ + F * (2 - z - h)) * D | 0); if (sy >= low) continue;
    const e = 0.012 + 0.006 * z, sx = (dune(wx + e, z) - h) / e, sz = (dune(wx, z + e) - h) / e, near = smooth(5, 1, z), rip = Math.sin((wx * 9 + z * 26 + 7 * fbm(n3, wx * 1.3, z * 1.3, 2)) * 2.4) * near * 0.1, l = 1 / Math.hypot(sx, sz, 1), lit = ((sx + rip) * 0.66 + 0.5 - sz * 0.3) * l;
    const s = clamp((lit + (0.5 - lit) * smooth(5, 13, z) - 0.22) * 1.75); let c = s < 0.5 ? mix(S[0], S[1], s * 2) : mix(S[1], S[2], (s - 0.5) * 2); c = mix(c, S[3], smooth(0.86, 1, s) * 0.6); c = mix(c, [c[0] * 0.9, c[1] * 0.84, c[2] * 0.86], (fbm(n2, wx * 60, z * 60, 2) - 0.5) * near); c = mix(c, haze, clamp(1 - Math.exp(-Math.max(0, z - 2) * 0.06)));
    for (let y = sy; y < low; y++) set((y * CW + X) * 3, c); low = sy;
  }
}
writeFileSync(file, px); console.log(CW, CH);
