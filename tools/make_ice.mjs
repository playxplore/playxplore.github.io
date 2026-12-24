// Draws the mountains of the course "How AI agents work" (js/agents/): bare rock that looks out of the ice, seen from the plain, in clear light.
// node tools/make_ice.mjs ice.rgba   then:   python3 -c "from PIL import Image; Image.frombytes('RGBA',(3840,810),open('ice.rgba','rb').read()).save('art/agents/peaks.webp',quality=84,method=6)"
import { writeFileSync } from 'node:fs';
import { noise, clamp, smooth, mix, hex } from '../js/agents/ice.js';

const WIDE = 2560, HIGH = 540, D = 1.5, CW = WIDE * D, CH = HIGH * D, TOP = 40, N = 3700, M = 1720, n = noise(+(process.argv[3] || 23)), n2 = noise(5), n3 = noise(9);
const map = new Float32Array(N * M);
for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) {
  let v = 0, a = 0.56, fx = (x - (N - 2200) / 2) / 210 + 256, fy = y / 210 + 3.1, w = 1; const bend = (n2(x / 160, y / 160) - 0.5) * 0.5; fx += bend; fy += bend * 0.7;
  for (let o = 0; o < 8; o++) { let r = 1 - Math.abs(2 * n(fx, fy) - 1); r = r ** 1.9 * w; w = clamp(r * 2.2); v += r * a; fx = fx * 2.05 + 3.3; fy = fy * 2.05 + 7.9; a *= 0.5; }
  map[y * N + x] = v;
}
const at = (x, y) => { x = clamp(x, 0, N - 2); y = clamp(y, 0, M - 2); const X = x | 0, Y = y | 0, u = x - X, v = y - Y; return (map[Y * N + X] * (1 - u) + map[Y * N + X + 1] * u) * (1 - v) + (map[Y * N + N + X] * (1 - u) + map[Y * N + N + X + 1] * u) * v; };
const px = new Uint8Array(CW * CH * 4), haze = hex('#dcebf4'), SNOW = ['#7fa6cd', '#a5c3de', '#d3e3ee', '#fdfaf3', '#fffdf6'].map(hex), ROCK = ['#26354d', '#3a4a63', '#5b6579', '#8d8a8e', '#b5a89d'].map(hex), peak = (u, a, w) => Math.exp(-(((u - a) / w) ** 2));
const tone = (list, t) => { const q = clamp(t) * (list.length - 1), i = Math.min(list.length - 2, q | 0); return mix(list[i], list[i + 1], smooth(0.15, 0.85, q - i)); };
for (let cx = 0; cx < CW; cx++) {
  let low = CH; const u = (cx / CW - 0.5) * 2;
  for (let z = 90; z < 760; z *= 1.0008) {
    const mx = N / 2 + u * z * 2.3, my = 2 * z + 120, big = 0.4 + 0.62 * peak(u, 0.24, 0.2) + 0.34 * peak(u, -0.42, 0.16) + 0.26 * peak(u, 0.74, 0.14) + 0.22 * peak(u, -0.86, 0.12), tall = at(mx, my) * smooth(100, 330, z) * big * 350 - 26 * smooth(500, 760, z), sy = Math.round((470 - TOP - (tall - 34) / z * 430) * D);
    if (sy >= low) continue;
    const e = 3.4, dx = (at(mx + e, my) - at(mx - e, my)) * 380 / e / 2, dy = (at(mx, my + e) - at(mx, my - e)) * 380 / e / 2, light = (-dx * 0.86 - dy * 0.2 + 0.4) / Math.hypot(dx, dy, 1), steep = Math.hypot(dx, dy);
    const t = clamp(light * 0.86 + 0.22 + (n2(mx * 0.3, my * 0.3) - 0.5) * 0.16), bare = smooth(1.95, 2.25, steep * (0.72 + 0.4 * smooth(0.5, 0.15, light)) + (n3(mx * 0.07, my * 0.05) - 0.5) * 2.2 + (n3(mx * 0.4, my * 0.1) - 0.5) * 1.1 - 1.5 * smooth(105, 25, tall));
    const c = mix(mix(tone(SNOW, t), tone(ROCK, t), bare), haze, clamp(clamp((z - 90) / 900) ** 0.8 * 0.5 + smooth(90, 0, tall) * 0.5, 0, 0.94));
    for (let y = Math.max(0, sy); y < low; y++) { const i = (y * CW + cx) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; }
    low = Math.max(0, sy); if (!low) break;
  }
}
writeFileSync(process.argv[2], px);
