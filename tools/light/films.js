// The pictures behind the films of "Python, part 2" (films/python2/): a big board of slate, let into the wall of the stepwell, and the tiles that the letters stand on.
import { python, STONE, LAMP, GRADE, num } from './scenes.js';

// Where things stand, for the light tool and for the films. The picture is 1280 points wide, and 85 points are 1. (0, 0) is its middle, y goes up
export const BOARD = { unit: 85, x: 0, y: 0.86, w: 5.88, h: 2.86, frame: 0.34, ledge: -2.62, lamps: [[-6.86, -0.28], [6.86, -0.28]] };

/* ---------- the board. The python lies on the ledge in front of it ---------- */
// on=1: the two lamps burn, and only the places around them are computed. The flames are drawn by the film
export function board(q) {
  const { x, y, w, h, frame, ledge, lamps } = BOARD, on = q.get('on') === '1', R = 0.33, Y = ledge + R, HIGH = 720 / BOARD.unit, EYE = 4.2, FAR = 17, f = (v) => v.toFixed(3);
  const snake = python({ points: [[-11.5, Y, 1.0], [-10.1, Y, 1.22], [-8.6, Y, 0.86], [-7.1, Y, 1.2], [-5.6, Y, 0.88], [-4.1, Y, 1.24], [-2.5, Y, 0.88], [-0.9, Y, 1.22], [0.7, Y, 0.9], [2.1, Y, 1.16], [3.2, Y, 1.1], [3.95, Y + 0.05, 1.12], [4.45, Y + 0.17, 1.16]], look: [0.93, 0.05, 0.36], r: R, k: 1.4, wild: true, crisp: 0.9 });
  return {
    cam: { at: [0, EYE, FAR], to: [0, EYE, 0], fov: 2 * Math.atan(HIGH / 2 / FAR) * 180 / Math.PI, shift: [0, -EYE / HIGH] }, bounces: 5, far: 40, points: { head: snake.hc, mouth: [0.5, -0.03, 0].map((v, i) => snake.hc[i] + 1.4 * (snake.uniforms.hX[i] * v + snake.uniforms.hY[i] * -0.03 * (i === 1 ? 1 : 0))) },
    ...(on ? { near: lamps.map(([a, b]) => [0.5 * 1280 / 720 + (a - 2.6) / HIGH, 0.5 - (b + 2.9) / HIGH, 0.5 * 1280 / 720 + (a + 2.6) / HIGH, 0.5 - (b - 2.7) / HIGH]) } : {}), bake: snake.bake, uniforms: snake.uniforms, grade: GRADE(num(q, 'bright', 0.56), 0),
    scene: `${STONE}${snake.glsl}${LAMP(false, 1.25)}
const vec2 C = vec2(${f(x)}, ${f(y)}), B = vec2(${f(w)}, ${f(h)}); const float LY = ${f(ledge)}; const vec3 SD0 = vec3(-.66, .60, .45), SUN = normalize(SD0), SUNC = vec3(6.4, 4.8, 3.05);
// how far a point is outside of the slate, and how far along its edge
float rim(vec2 p, out float s) { vec2 v = p - C, a = abs(v) - B; bool side = a.x > a.y; s = side ? v.y : v.x; return max(a.x, a.y); }
float border(vec3 p) { float s, e = rim(p.xy, s), W = ${f(frame)}; if (e > W + .4 || e < -.4) return max(max(e - W, -e), p.z - .2) + .05; float k = e / W, h = .055 + .075 * smoothstep(0., .16, k) - .055 * smoothstep(.20, .30, k) + .095 * smoothstep(.70, .80, k) - .03 * smoothstep(.93, 1., k), d = max(max(e - W, -e), (p.z - h) * .6);
  float u = mod(s + .0815, .163) - .0815; vec2 v = abs(p.xy - C) - B; if (min(v.x, v.y) < .02) d = min(d, length(vec3(u, e - W * .50, p.z - .080)) - .056);
  vec2 c = v - W * .5; float r = length(c), t = atan(c.y, c.x), pet = abs(cos(t * 4.)); if (r < .3) { float ro = max(r - (.105 + .045 * pet), p.z - .135 - .035 * pet * smoothstep(.16, .06, r)) * .6; ro = min(ro, length(vec3(c, p.z - .155)) - .045); d = min(d, ro); } return d; }
float bracket(vec3 p) { vec3 q = vec3(abs(p.x) - ${f(lamps[1][0])}, p.y - (${f(lamps[1][1])}), p.z); if (length(q) > 1.2) return length(q) - .9; float d = box(q - vec3(0., -.05, .27), vec3(.34, .05, .30)) - .008; d = min(d, box(q - vec3(0., -.14, .21), vec3(.27, .045, .23)) - .008); d = min(d, box(q - vec3(0., -.235, .15), vec3(.20, .055, .16)) - .008); d = min(d, egg(q - vec3(0., -.31, .02), vec3(.15, .13, .15))); return d; }
float wall(vec3 p) { float d = p.z, j; float rh = .74, row = floor((p.y + .31) / rh), jx = p.x / 1.62 + h1(vec3(row, 3., 1.)) * 7., gy = (.5 - abs(fract((p.y + .31) / rh) - .5)) * rh, gx = (.5 - abs(fract(jx) - .5)) * 1.62; j = min(gx, gy); d += .022 * (1. - smoothstep(.004, .03, j)) - .014 * (h1(vec3(floor(jx), row, 5.)) - .5); float s0; return rim(p.xy, s0) < .15 ? d + .2 : d; }      // behind the slate it's hollow
float ledge(vec3 p) { vec3 q = p - vec3(0., LY, 0.); float d = box(q - vec3(0., -.13, .85), vec3(60., .12, .92)) - .01, jx = (.5 - abs(fract(p.x / 2.9 + .33) - .5)) * 2.9; d += .014 * (1. - smoothstep(.004, .022, jx)); float k = mod(q.x + .11, .22) - .11; d = min(d, box(q - vec3(0., -.32, .8), vec3(60., .07, .84))); d = min(d, max(length(vec2(k, q.y + .50)) - .10, abs(q.z - .8) - .82)); return min(d, box(q - vec3(0., -2.5, .75), vec3(60., 2.1, .78))); }
float slate(vec3 p) { return box(p - vec3(C, -.04), vec3(B + .02, .05)) - .002 + (nz(p * 3.) - .5) * .010 + (nz2(p * vec3(9., 9., 4.)) - .5) * .003; }
vec2 map(vec3 p) { float r = min(min(wall(p) * .9, ledge(p)), min(border(p), bracket(p))); if (r < .15) r += worn(p, .62) - .006; else r -= .02; vec2 h = vec2(r, 1.); float s = slate(p); if (s < h.x) h = vec2(s, 5.); vec3 l = p - vec3(p.x < 0. ? ${f(lamps[0][0])} : ${f(lamps[1][0])}, ${f(lamps[1][1])}, .30); float f, b = length(l); b = b > .8 ? b - .5 : lampAt(l, f); if (b < h.x) h = vec2(b, 6.); return python(p, h); }
vec3 sky(vec3 d, bool sharp) { float y = max(0., d.y); vec3 c = mix(vec3(.80, .88, 1.), vec3(.18, .37, .80), pow(y, .5)) * 1.05; if (d.y < .25) c = mix(c, vec3(.42, .33, .24), smoothstep(.25, -.1, d.y)); return c; }
// the edge of a shadow, left of the board: the light comes over a wall that stands behind us
float gate(vec3 p) { vec2 h = p.xy - SD0.xy * (p.z / SD0.z); return smoothstep(-.10, .10, h.x + 6.30 - .30 * h.y); }
vec3 glow(vec3 p, vec3 n) { ${on ? `vec3 o = vec3(p.x < 0. ? ${f(lamps[0][0])} : ${f(lamps[1][0])}, ${f(lamps[1][1])}, .30) + FLAME - p; float r = dot(o, o); if (r > 9.) return vec3(0.); float c = max(0., dot(n, o) / sqrt(r)); if (c <= 0. || dark(p, o / sqrt(r), sqrt(r) - .16)) return vec3(0.); return vec3(1., .42, .10) * .62 / (r + .03) * c;` : 'return vec3(0.);'} }
vec3 lights(vec3 p, vec3 n, bool wet) { vec3 o = glow(p, n), l = normalize(SUN + ball() * .010); float c = dot(n, l); if (c <= 0.) return o; float g = gate(p); return g <= 0. || dark(p, l, 40.) ? o : o + SUNC * c * g; }
vec3 shine(vec3 p, vec3 n, vec3 d, float r, bool wet) { vec3 l = SUN; float c = dot(n, l); if (c <= 0.) return vec3(0.); float g = gate(p); if (g <= 0. || dark(p, l, 40.)) return vec3(0.); float k = max(0., dot(reflect(d, n), l)), e = 2. / (r * r * r * r) + 1.; return SUNC * g * pow(k, e) * (e + 1.) * .16; }
void surf(float id, vec3 p, vec3 d, float t, inout vec3 n, inout Mat m) {
  if (id < 1.5) { bool top = n.y > .6; float rh = .74, row = floor((p.y + .31) / rh), jx = p.x / 1.62 + h1(vec3(row, 3., 1.)) * 7., s, e = rim(p.xy, s); bool cut = (e < .36 && p.z > .01) || p.y < LY + .02 || p.z > .06; vec3 cell = cut ? vec3(floor(p.x / 2.9 + .33), 2., 1.) : vec3(floor(jx), row, 5.); vec3 c = sand(h1(cell), p) * vec3(1.02, .95, .84); c *= .84 + .28 * h1(cell + 3.);
    if (cut) c = mix(c, vec3(.72, .52, .32), .55); else { float j = min((.5 - abs(fract(jx) - .5)) * 1.62, (.5 - abs(fract((p.y + .31) / rh) - .5)) * rh); c *= 1. - .55 * (1. - smoothstep(.006, .022, j)); }
    float streak = smoothstep(.52, .82, fb(vec3(p.x * 4., p.y * .5, 1.))) * (top ? 0. : 1.); c *= 1. - .38 * streak; c *= 1. - .35 * smoothstep(.36, .0, p.y - LY) * (p.z < .1 ? 1. : 0.); m.c = max(c, vec3(.01)); m.rough = 1.; m.spec = .02; bumps(p, n, 9., 1.2); }
  else if (id < 4.5) pythonSkin(id, p, t, n, m); else if (id > 5.5) { m.c = vec3(.42, .17, .08); m.rough = .7; m.spec = .035; }
  else { float s, e = -rim(p.xy, s); vec3 c = mix(vec3(.030, .040, .042), vec3(.062, .072, .070), fb(p * 3.2)); c *= .62 + .16 * fb(vec3(p.x * 1.1, p.y * 5., 3.)); c *= .92 + .16 * nz2(p * vec3(31., 29., 9.)); float dust = smoothstep(.50, .85, fb(vec3(p.x * 1.3 + p.y * .6, p.y * 3.4 - p.x * .4, 8.))); c = mix(c, vec3(.13, .14, .13), dust * .07); m.rough = .5; m.spec = .035; float l = 1. - smoothstep(.013, .019, abs(e - .125)); l = max(l, 1. - smoothstep(.005, .010, abs(e - .175))); if (n.z > .5) { c = mix(c, vec3(.72, .41, .085), l); m.rough = mix(.5, .28, l); m.spec = mix(.035, .24, l); } m.c = c; } }`,
  };
}

/* ---------- empty tiles, seen exactly from the front: above eight of light stone, below eight of brass ---------- */
export const TILE = { cols: 8, rows: 2, w: 1.3, h: 1.5, x: 0.5, y: 0.61 };      // the room for each one, and half its size
export function tiles(q) {
  const { cols, rows, w, h, x, y } = TILE, f = (v) => v.toFixed(3);
  return {
    cam: { at: [0, 0, 8], to: [0, 0, 0], ortho: rows * h }, bounces: 4, far: 16, grade: GRADE(num(q, 'bright', 0.56), 0),
    scene: `${STONE}
const vec3 SUN = normalize(vec3(-.66, .60, .45)), SUNC = vec3(6.4, 4.8, 3.05); const vec2 ROOM = vec2(${f(w)}, ${f(h)});
vec3 one(vec3 p, out vec2 c) { c = vec2(clamp(floor(p.x / ROOM.x + ${f(cols / 2)}), 0., ${f(cols - 1)}), clamp(floor(p.y / ROOM.y + ${f(rows / 2)}), 0., ${f(rows - 1)})); return vec3(p.xy - (c + .5 - vec2(${f(cols / 2)}, ${f(rows / 2)})) * ROOM, p.z); }
vec2 map(vec3 p) { vec2 c; vec3 q = one(p, c); bool stone = c.y > .5; vec3 s = p * (stone ? 1. : .6) + vec3(c * 3.7, 0.); float d = box(q - vec3(0., 0., .09), vec3(${f(x - 0.05)}, ${f(y - 0.05)}, .05)) - .05; if (d < .1) d += stone ? (nz(s * 6.) - .5) * .020 + (nz2(s * 19.) - .5) * .006 + .05 * smoothstep(.66, .80, nz(s * 4.4 + 7.)) * smoothstep(.07, -.01, min(${f(x)} - abs(q.x), ${f(y)} - abs(q.y))) : (nz(s * 5.) - .5) * .008 + .016 * smoothstep(.055, .085, min(0.500 - abs(q.x), 0.610 - abs(q.y))); return d * .8 < p.z ? vec2(d * .8, stone ? 1. : 2.) : vec2(p.z, 3.); }
vec3 sky(vec3 d, bool sharp) { float y = max(0., d.y); vec3 c = mix(vec3(.80, .88, 1.), vec3(.18, .37, .80), pow(y, .5)) * 1.05; if (d.y < .25) c = mix(c, vec3(.62, .46, .30), smoothstep(.25, -.1, d.y)); return c; }
vec3 lights(vec3 p, vec3 n, bool wet) { vec3 l = normalize(SUN + ball() * .02); float c = dot(n, l); return c <= 0. || dark(p, l, 12.) ? vec3(0.) : SUNC * c; }
vec3 shine(vec3 p, vec3 n, vec3 d, float r, bool wet) { float c = dot(n, SUN); if (c <= 0. || dark(p, SUN, 12.)) return vec3(0.); float k = max(0., dot(reflect(d, n), SUN)), e = 2. / (r * r * r * r) + 1.; return SUNC * pow(k, e) * (e + 1.) * .16; }
void surf(float id, vec3 p, vec3 d, float t, inout vec3 n, inout Mat m) { vec2 c; vec3 q = one(p, c), s = p + vec3(c * 5.3, 2.);
  if (id < 1.5) { vec3 a = mix(vec3(.70, .58, .40), vec3(.84, .74, .56), fb(s * 2.2)); a = mix(a, vec3(.60, .42, .25), smoothstep(.55, .85, fb(vec3(s.x * 1.2, s.y * 6., 4.))) * .30); a *= .90 + .16 * h1(vec3(c, 4.)); a = mix(a, vec3(.50, .36, .22), smoothstep(.62, .74, nz2(s * 31.)) * .35); m.c = a; m.rough = .9; m.spec = .03; bumps(s, n, 7., .8); }
  else if (id < 2.5) { float line = nz2(vec3(s.x * 3., s.y * 46., 2.)), old = smoothstep(.46, .74, fb(s * 2.6 + 4.)), side = smoothstep(.10, .045, min(.5 - abs(q.x), .61 - abs(q.y))); m.c = mix(vec3(.66, .38, .075), vec3(.84, .54, .15), line); m.c = mix(m.c, vec3(.36, .19, .05), old * .5); m.c = mix(m.c, vec3(.86, .58, .19), side * .55); m.rough = .30 + .26 * line; m.spec = .24; n = normalize(n + vec3(0., (line - .5) * .16, 0.)); bumps(s, n, 5., .5); }
  else { m.c = vec3(.05); m.rough = .9; m.spec = .02; } }`,
  };
}

export const FILMS = { board, tiles };
