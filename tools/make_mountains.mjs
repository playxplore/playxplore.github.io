// Draws the mountains of the course "How APIs and MCP work" (js/rail/): a height map, seen from the valley and printed in a few tones, like an old travel poster.
// node tools/make_mountains.mjs mountains.rgba   then:   python3 -c "from PIL import Image; Image.frombytes('RGBA',(3840,810),open('mountains.rgba','rb').read()).save('art/rail/mountains.webp',quality=82,method=6)"
import { writeFileSync } from 'node:fs';
import { noise, clamp, smooth, mix, hex } from '../js/rail/paint.js';

const WIDE = 2560, HIGH = 540, D = 1.5, CW = WIDE * D, CH = HIGH * D, TOP = 40, N = 3700, M = 1720, n = noise(11), n2 = noise(29);
const map = new Float32Array(N * M);
for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) {
  let v = 0, a = 0.55, fx = (x - (N - 2200) / 2) / 300 + 3.2 + 256, fy = y / 300 + 1.4, w = 1;
  for (let o = 0; o < 8; o++) { let r = 1 - Math.abs(2 * n(fx, fy) - 1); r = r * r * w; w = clamp(r * 2); v += r * a; fx = fx * 2.07 + 5.3; fy = fy * 2.07 + 2.9; a *= 0.48; }
  map[y * N + x] = v;
}
const at = (x, y) => { x = clamp(x, 0, N - 2); y = clamp(y, 0, M - 2); const X = x | 0, Y = y | 0, u = x - X, v = y - Y; return (map[Y * N + X] * (1 - u) + map[Y * N + X + 1] * u) * (1 - v) + (map[Y * N + N + X] * (1 - u) + map[Y * N + N + X + 1] * u) * v; };
const px = new Uint8Array(CW * CH * 4), haze = hex('#f6cfa0'), tones = [['#5f7fa3', '#86a0b8', '#f7cda3', '#fff0d4'], ['#39536f', '#4e6a80', '#a98a78', '#d9ab84']].map((l) => l.map(hex)), peak = (u, at, w) => Math.exp(-(((u - at) / w) ** 2));
for (let cx = 0; cx < CW; cx++) {
  let low = CH; const u = (cx / CW - 0.5) * 2;
  for (let z = 90; z < 760; z *= 1.0016) {
    const mx = N / 2 + u * z * 2.3, my = 2 * z + 120, tall = at(mx, my) * smooth(90, 330, z) * (0.6 + 0.57 * peak(u, 0.2, 0.26) + 0.22 * peak(u, -0.72, 0.2) + 0.26 * peak(u, 0.86, 0.16)) * 300, sy = Math.round((470 - TOP - (tall - 34) / z * 430) * D);
    if (sy >= low) continue;
    const e = 4.2, dx = (at(mx + e, my) - at(mx - e, my)) * 340 / e / 2, dy = (at(mx, my + e) - at(mx, my - e)) * 340 / e / 2, light = (dx * 0.82 - dy * 0.25 + 0.42) / Math.hypot(dx, dy, 1);
    const t = clamp(light * 0.9 + 0.2 + (n2(mx * 0.2, my * 0.2) - 0.5) * 0.14), band = t < 0.24 ? 0 : t < 0.46 ? 1 : t < 0.76 ? 2 : 3, snow = tall + (n2(mx * 0.06, my * 0.06) - 0.5) * 60 + (light - 0.4) * 40 > 92;
    const c = mix(tones[snow ? 0 : 1][band], haze, clamp(clamp((z - 90) / 900) ** 0.8 * 0.62 + smooth(120, 10, tall) * 0.42, 0, 0.93));
    for (let y = Math.max(0, sy); y < low; y++) { const i = (y * CW + cx) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; }
    low = Math.max(0, sy); if (!low) break;
  }
}
writeFileSync(process.argv[2], px);
