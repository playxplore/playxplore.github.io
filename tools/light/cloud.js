// Pictures for the course about AWS, Azure and Google Cloud. For now: three looks to choose from. Computed with: node tools/light/shoot.mjs hall out.png 960 540 "file=cloud&spp=3"
import { GRADE, num } from './scenes.js';
import { SHIP } from '../../js/cloud/ship.js';
import { VIEW, PIECES, unit } from '../../js/cloud/stage.js';

/* ---------- A: the hall of an old power station, in the morning ---------- */
function hall(q) {
  return {
    cam: { at: [-3.9, 2.75, 15.2], to: [0.55, 2.62, 0], fov: num(q, 'fov', 46), shift: [0, 0.02] }, bounces: 6, far: 90, grade: GRADE(num(q, 'bright', 0.62), 0.22),
    scene: `
const float HW = 8., GAP = 5.2, WZ = 1.35, W0 = 1.7, W1 = 5.0, CR = 12.17, CY = -2.17, END = -47., GEN = 7.6; const vec3 SUN = normalize(vec3(.86, .44, .25)), SUNC = vec3(17., 12.6, 7.8), SKY = vec3(6.2, 6.9, 7.9);
float rz(float z) { return mod(z + GAP * .5, GAP) - GAP * .5; }
float arch(vec2 q) { return q.y > W1 ? length(vec2(q.x, q.y - W1)) - WZ : max(abs(q.x) - WZ, W0 - q.y); }
float ceil_(vec3 p) { return CR - length(p.xy - vec2(0., CY)); }
float rose(vec2 q) { return length(q - vec2(0., 4.3)) - 3.2; }      // the round window at the end
float shell(vec3 p) { float a = arch(vec2(rz(p.z), p.y)), right = max(max(HW - p.x, p.x - HW - .7), -a); if (p.x > HW + .01) return right; float far = max(max(END - p.z, 0.) > 0. ? END - .7 - p.z : p.z - END, -100.); float e = max(max(p.z - END, END - .7 - p.z), -rose(p.xy)); if (p.z < END - .01) return e;
  float d = min(min(p.y, ceil_(p)), min(right, e)); d = min(d, p.x + HW + .16 * smoothstep(.03, -.03, a)); return min(d, 19. - p.z); }
float bars(vec3 p) { if (p.x < HW - .3) return HW - p.x; float z = rz(p.z); vec2 q = vec2(z, p.y); float a = arch(q), u = abs(mod(z + .225, .45) - .225), v = abs(mod(p.y + .05, .62) - .31), f = min(.31 - v, 1.) ; float g = min(u - .018, abs(mod(p.y, .62) - .31) - .022); g = min(g, abs(a) - .06); g = max(g, abs(p.x - HW - .42) - .035); g = max(g, a - .02); return max(g, p.x - HW - .6); }
float spokes(vec3 p) { if (p.z > END + .4) return p.z - END; vec2 q = p.xy - vec2(0., 4.3); float r = length(q), a = atan(q.y, q.x), s = 6.2831853 / 16., k = (mod(a + s * .5, s) - s * .5) * r, g = min(abs(k) - .03, min(abs(r - 1.05) - .04, abs(r - 2.2) - .04)); g = min(g, abs(r - 3.18) - .08); return max(max(g, r - 3.2), abs(p.z - END + .3) - .05); }
float ribs(vec3 p) { float z = abs(rz(p.z + GAP * .5)); float d = max(z - .42, HW - .30 - abs(p.x)); d = max(d, p.y - 7.2); d = min(d, max(z - .50, max(HW - .42 - abs(p.x), max(p.y - 7.05, 6.62 - p.y)))); d = min(d, max(z - .50, max(HW - .42 - abs(p.x), p.y - .42))); float r = length(p.xy - vec2(0., CY)); d = min(d, max(max(z - .30, CR - .34 - r), 7. - p.y)); d = min(d, max(HW - .10 - abs(p.x), abs(p.y - 1.25) - .06)); d = min(d, max(HW - .06 - abs(p.x), p.y - .30)); return max(d - .012, abs(p.x) - HW - .05); }
float rail(vec3 q) { float r = length(q.xz), a = atan(q.z, q.x), d = min(length(vec2(r - 3.05, q.y - 1.05)) - .038, length(vec2(r - 3.05, q.y - .62)) - .024); float s = 6.2831853 / 14., k = mod(a + s * .5, s) - s * .5; vec3 c = vec3(r * cos(k) - 3.05, q.y, r * sin(k)); d = min(d, max(length(c.xz) - .030, abs(c.y - .55) - .52)); d = min(d, length(c - vec3(0., 1.05, 0.)) - .062); d = min(d, cyl(c - vec3(0., .06, 0.), .075, .05)); return d; }
vec2 gen(vec3 q) { float r = length(q.xz), a = atan(q.z, q.x); if (r > 4. || q.y > 5.4) return vec2(max(r - 3.7, q.y - 5.1), 3.); vec2 h = vec2(cyl(q - vec3(0., .16, 0.), 2.62, .15) - .02, 6.);
  float s = 6.2831853 / 40., k = (mod(a + s * .5, s) - s * .5) * r, body = cyl(q - vec3(0., 1.30, 0.), 2.04, .98) - .06; if (q.y > .62 && q.y < 1.86) body = max(body, -max(max(abs(k) - .085, 1.93 - r), max(.70 - q.y, q.y - 1.78))); 
  body = min(body, cyl(q - vec3(0., .42, 0.), 2.22, .10) - .02); body = min(body, cyl(q - vec3(0., 2.40, 0.), 1.62, .16) - .05); body = min(body, cyl(q - vec3(0., 3.05, 0.), .84, .56) - .07); body = smin(body, egg(q - vec3(0., 3.62, 0.), vec3(.86, .34, .86)), .06); if (body < h.x) h = vec2(body, 3.);
  float br = cyl(q - vec3(0., 2.08, 0.), 2.125, .045) - .015; br = min(br, cyl(q - vec3(0., .56, 0.), 2.125, .03) - .012); br = min(br, cyl(q - vec3(0., 2.66, 0.), .98, .05) - .02); br = min(br, cyl(q - vec3(0., 3.52, 0.), .935, .035) - .012); br = min(br, cyl(q - vec3(0., 4.10, 0.), .20, .22) - .03); br = min(br, length(q - vec3(0., 4.46, 0.)) - .17);
  float s2 = 6.2831853 / 24., k2 = mod(a + s2 * .5, s2) - s2 * .5; vec3 c = vec3(r * cos(k2) - 1.83, q.y - 2.36, r * sin(k2)); br = min(br, cyl(c, .062, .05) - .01); br = min(br, rail(q)); if (br < h.x) h = vec2(br, 4.); return h; }
float crane(vec3 p) { vec3 q = p - vec3(0., 7.25, -9.5); if (abs(q.z) > 2.2 || q.y > 1.2) return max(max(abs(q.z) - 1.9, abs(q.y) - .9), .25); float z = abs(q.z) - .95, d = max(max(abs(z) - .13, abs(q.y) - .06), abs(q.x) - 7.7); d = min(d, max(max(abs(z) - .13, abs(q.y - .62) - .05), abs(q.x) - 7.7)); float u = mod(q.x + .45, .9) - .45, w = abs(abs(u) - (q.y / .62) * .45) * .8; d = min(d, max(max(w - .04, abs(z) - .06), max(abs(q.y - .31) - .31, abs(q.x) - 7.6))); d = min(d, box(q - vec3(-1.3, .78, 0.), vec3(.75, .22, 1.2)) - .03); return d; }
float hook(vec3 p) { vec3 q = p - vec3(-1.3, 7.2, -9.5); float d = max(length(vec2(abs(q.x) - .09, q.z)) - .02, max(q.y - .4, -1.9 - q.y)); d = min(d, cyl(q - vec3(0., -2.0, 0.), .16, .16) - .02); vec3 k = q - vec3(0., -2.46, 0.); d = min(d, max(length(vec2(length(k.xy) - .17, k.z)) - .045, -max(-k.x, k.y - .02) )); return d; }
vec2 map(vec3 p) { vec2 h = vec2(shell(p), p.y < .02 ? 2. : 1.); float d = ribs(p); if (d < h.x) h = vec2(d, 1.); d = min(bars(p), spokes(p)); if (d < h.x) h = vec2(d, 5.); if (p.y < .015 && h.y < 1.5) h.y = 2.;
  float k = clamp(floor((p.z - 5.2) / GEN + .5), -6., 0.); vec3 q = p - vec3(2.25, 0., 5.2 + k * GEN); vec2 g = gen(q); if (g.x < h.x) h = g; d = crane(p); if (d < h.x) h = vec2(d, 7.); d = hook(p); if (d < h.x) h = vec2(d, 8.); d = max(max(abs(abs(p.x) - HW + .32) - .16, abs(p.y - 7.0) - .09), -100.); if (d < h.x) h = vec2(d, 8.); h.x *= .92; return h; }
vec3 sky(vec3 d, bool sharp) { if (!sharp) return vec3(0.); vec3 c = mix(vec3(1.25, 1.12, .92), vec3(.60, .82, 1.15), smoothstep(-.05, .55, d.y)) * 2.1; return c; }
vec3 lights(vec3 p, vec3 n, bool wet) { vec3 o = vec3(0.), l = normalize(SUN + ball() * .012); float c = dot(n, l); if (c > 0. && !dark(p, l, 40.)) o += SUNC * c;
  // the windows give light, too: one place in one of them, for every ray
  float s = max(1.8, (HW - p.x) * .75), u = R(), zz = p.z + s * tan(3.14159 * (u - .5) * .98), k = floor(zz / GAP + .5), zc = k * GAP, pk = (atan((zc + GAP * .5 - p.z) / s) - atan((zc - GAP * .5 - p.z) / s)) / (3.14159 * .98); if (zc < END + 2. || zc > 18.) return o;
  vec3 v = vec3(HW + .1, mix(W0, W1 + WZ * .8, R()), zc + (R() * 2. - 1.) * WZ) - p; float r = length(v); v /= r; c = dot(n, v); if (c > 0. && v.x > 0. && !dark(p, v, r)) o += SKY * c * v.x / max(r * r, .3) * 2. * WZ * (W1 + WZ * .8 - W0) / 3.14159 * .9 / pk;
  return o; }
vec3 shine(vec3 p, vec3 n, vec3 d, float r, bool wet) { vec3 l = SUN; float c = dot(n, l); if (c <= 0. || dark(p, l, 40.)) return vec3(0.); float k = max(0., dot(reflect(d, n), l)), e = 2. / (r * r * r * r) + 1.; return SUNC * pow(k, e) * (e + 1.) * .16; }
void surf(float id, vec3 p, vec3 d, float t, inout vec3 n, inout Mat m) { float f = fb(p * 1.3), g = nz(p * 9.);
  if (t > 2.) for (int i = 0; i < 2; i++) { float u = (float(i) + pcg()) * .5; vec3 a = p - d * t * u; if (!dark(a, SUN, 30.)) m.glow += SUNC * vec3(.0042, .0043, .0046) * min(t, 40.) * .5; }      // dust in the sun
  if (id < 1.5) { vec3 cream = vec3(.70, .63, .50), green = vec3(.10, .19, .165); m.c = p.y < 1.27 && abs(p.x) > HW - 1. ? green : cream; m.c *= .86 + .22 * f; if (p.y > 7.3) m.c = vec3(.66, .62, .54) * (.88 + .2 * f); m.rough = p.y < 1.27 ? .3 : .9; m.spec = .04; }
  else if (id < 2.5) { vec2 u = rot(p.xz, .7853982) / 1.05, i = floor(u), w = abs(fract(u) - .5); float ch = mod(i.x + i.y, 2.), j = smoothstep(.485, .495, max(w.x, w.y)), v = nz(vec3(i * 3.7, 1.)); m.c = ch > .5 ? mix(vec3(.60, .54, .43), vec3(.70, .64, .53), v) * (.86 + .2 * f) : mix(vec3(.030, .050, .046), vec3(.055, .082, .075), v) * (.8 + .4 * f); m.c = mix(m.c, vec3(.10, .09, .075), j); m.rough = .10 + .05 * f + j * .4; m.spec = .05; n = normalize(n + vec3(nz(vec3(i, 4.)) - .5, 0., nz(vec3(i, 8.)) - .5) * .006 + (vec3(nz(p * 6.), 0., nz2(p * 6.)) - vec3(.5, 0., .5)) * .008); }
  else if (id < 3.5) { m.c = vec3(.018, .100, .085) * (.86 + .3 * f); m.rough = .22; m.spec = .055; }
  else if (id < 4.5) { m.c = vec3(.83, .55, .22) * (.85 + .2 * f); m.metal = 1.; m.rough = .20 + .10 * g; }
  else if (id < 5.5) { m.c = vec3(.045, .055, .05); m.rough = .5; }
  else if (id < 6.5) { m.c = vec3(.16, .15, .14) * (.6 + .8 * g); m.rough = .24; }
  else if (id < 7.5) { m.c = vec3(.62, .33, .055) * (.8 + .3 * f); m.rough = .35; }
  else { m.c = vec3(.06, .065, .065); m.rough = .35; } }` };
}

/* ---------- shared: a pile of containers, and their paint ---------- */
const PILE = `const vec3 CB = vec3(2.44, .52, .485); vec3 who;
float pile(vec3 p, float n, vec2 cell) { if (n < .5) return 9.; float lev = clamp(floor(p.y / 1.07), 0., n - 1.); vec3 q = p - vec3(0., lev * 1.07 + .53, 0.); who = vec3(cell, lev); vec3 a = abs(q); bool side = a.z - CB.z > a.x - CB.x; float edge = side ? min(CB.x - a.x, CB.y - a.y) : min(CB.z - a.z, CB.y - a.y), rib = side ? smoothstep(-.35, .35, sin(q.x * 27.)) : smoothstep(.75, .9, abs(sin(q.z * 9.8 + 1.57))) * -.6, d = box(q, CB - .012) - .012; if (d < .08) d += .030 * smoothstep(.055, .085, edge) * (side ? rib : 1. + rib); return d; }
vec3 paint(float h, vec3 p, float f, float dirt) { vec3 c = h < .20 ? vec3(.40, .085, .035) : h < .36 ? vec3(.030, .115, .20) : h < .52 ? vec3(.46, .20, .035) : h < .66 ? vec3(.05, .20, .185) : h < .80 ? vec3(.47, .45, .40) : h < .90 ? vec3(.24, .035, .045) : vec3(.12, .14, .15); return mix(c * (.78 + .4 * f), vec3(.17, .075, .035), dirt * .35); }`;

/* ---------- B: a container port, just after sunset ---------- */
function port(q) {
  const LAMPS = [[1.9, 9.1, -13.2], [8.1, 9.1, -13.2], [5, 9.35, -5.2], [15.4, 9.1, -13.2], [21.6, 9.1, -13.2], [18.5, 9.35, -5.2], [16.2, 7.7, -5.7], [-1.6, 4.9, -9]], f = (v) => v.toFixed(3);
  const CAMS = { wide: { at: [-2.4, 1.75, 13.6], to: [2.9, 1.75, -9], fov: 44, shift: [0, 0.20] }, tall: { at: [2.2, 1.75, 15.5], to: [5.4, 1.75, -9], fov: 62, shift: [0, 0.30] }, quay: { at: [-9.5, 2.75, -15.9], to: [4, 3.3, -18.6], fov: 50, shift: [0, 0.10] }, 'quay-tall': { at: [-9.5, 2.75, -15.6], to: [4, 3.3, -15.0], fov: 62, shift: [0, 0.22] } };
  return {
    cam: { ...CAMS[q.get('view') || 'wide'], ...(q.get('fov') ? { fov: num(q, 'fov') } : {}) }, bounces: 6, far: 140, grade: GRADE(num(q, 'bright', 0.9), 0.2),
    scene: `#define WATER 0.
#define MURK vec3(1.1, .42, .36)
#define DEEP vec3(.006, .022, .030)
const int LN = ${LAMPS.length}; const vec3 LP[LN] = vec3[LN](${LAMPS.map((l) => `vec3(${l.map(f).join(', ')})`).join(', ')}); const float ZC = -9.;
vec4 floats(vec3 p) { return vec4(0.); }
vec3 waves(vec3 p, float t) { vec2 q = p.xz; float e = .06, far = 1. / (1. + t * .035); vec3 s = vec3(q.x * .9, 3., q.y * 2.1); float a = fb(s) + .30 * nz(s * 5.), b = fb(s + vec3(e * .9, 0., 0.)) + .30 * nz((s + vec3(e * .9, 0., 0.)) * 5.), c = fb(s + vec3(0., 0., e * 2.1)) + .30 * nz((s + vec3(0., 0., e * 2.1)) * 5.); vec2 g = vec2(a - b, a - c) / e * .085 * far; return normalize(vec3(g.x, 1., g.y)); }
// one pile of containers in each place of a grid. h says how many lie on each other. Returns the distance, and which one it is
${PILE}
float ycell(float h, float lo, float hi) { return floor(mix(lo, hi + .99, h)); }
float cargo(vec3 p) { vec3 q = p - vec3(4.6, 2.72, ZC - 2.52); vec2 g = vec2(5.35, 1.008), c = floor(q.xz / g); c.x = clamp(c.x, 0., 9.); c.y = clamp(c.y, 0., 4.); vec2 o = q.xz - (c + .5) * g; float hh = h1(vec3(c.x, floor(c.y / 2.), 4.)), n = c.x == 0. ? ycell(hh, 2., 3.) : c.x == 2. ? 0. : ycell(hh * .8 + .2 * h1(vec3(c, 2.)), 3., 5.); float d = pile(vec3(o.x, q.y, o.y), n, c), bx = g.x * .5 - abs(o.x), bz = g.y * .5 - abs(o.y); bool in_ = q.x > 0. && q.x < g.x * 10. && q.z > 0. && q.z < g.y * 5.; if (in_) return min(d, max(min(bx, bz) + .018, q.y - 5.40)); vec3 e = max(vec3(max(-q.x, q.x - g.x * 10.), q.y - 5.40, max(-q.z, q.z - g.y * 5.)), 0.); return min(d, length(e) + .018); }
float stem(float y) { return -3.0 - .42 * max(y, 0.) - .10 * y * y; }
float deck(float x) { return 2.55 + 1.15 * smoothstep(1.6, -.6, x); }
float hull(vec3 p) { if (p.y > 5.5 || p.x < -9.) return max(p.y - 5., max(-8.4 - p.x, abs(p.z - ZC) - 3.2)) + .3; float x = p.x - stem(p.y), w = 2.85 * sqrt(clamp(x / 9.5, 0., 1.)) * (1. - .35 * smoothstep(8., 0., x) * smoothstep(2.6, .0, p.y)), top = deck(p.x), a = abs(p.z - ZC), d = max(max((a - w) * .55, -x * .55), p.y - top); d = max(d, -max(max((a - w + .10) * .55, -(x - .30) * .55), top - (p.x < 1.6 ? .55 : .12) - p.y)); return d - .012; }
float tower(vec3 p) { vec3 q = p - vec3(17.95, 0., ZC); float d = box(q - vec3(0., 5.6, 0.), vec3(1.55, 3.1, 2.3)) - .04; d = min(d, box(q - vec3(0., 9.1, 0.), vec3(1.75, .52, 3.05)) - .05); d = min(d, box(q - vec3(.3, 10.4, 0.), vec3(.55, .8, .6)) - .05); d = min(d, cyl(q - vec3(-.5, 11.2, 0.), .05, 1.6)); for (int i = 0; i < 4; i++) d = min(d, box(q - vec3(0., 3.55 + float(i) * 1.15, 0.), vec3(1.72, .035, 2.5))); return d; }
float beam(vec3 p, vec3 a, vec3 b, float r) { vec3 e = b - a, w = p - a; float h = clamp(dot(w, e) / dot(e, e), 0., 1.); vec3 v = abs(w - e * h); return max(v.x, max(v.y, v.z)) * .82 - r; }
float crane(vec3 p, float up) { vec3 q = vec3(abs(p.x), p.y, p.z); if (length(max(abs(p - vec3(0., 9., -15.)) - vec3(4.2, 9.5, 14.), 0.)) > 1.) return length(max(abs(p - vec3(0., 9., -15.)) - vec3(4.2, 9.5, 14.), 0.));
  float d = beam(q, vec3(3.1, 1.2, -13.6), vec3(3.1, 9.6, -13.6), .19); d = min(d, beam(q, vec3(3.1, 1.2, -19.5), vec3(3.1, 9.6, -19.5), .19)); d = min(d, beam(q, vec3(0., 4.7, -13.6), vec3(3.1, 4.7, -13.6), .17)); d = min(d, beam(q, vec3(3.1, 4.7, -13.6), vec3(3.1, 4.7, -19.5), .15)); d = min(d, beam(q, vec3(0., 9.6, -13.6), vec3(3.1, 9.6, -13.6), .20)); d = min(d, beam(q, vec3(0., 9.6, -19.5), vec3(3.1, 9.6, -19.5), .20)); d = min(d, cap(q, vec3(3.1, 4.8, -13.6), vec3(3.1, 9.5, -19.4), .10)); d = min(d, cap(q, vec3(3.1, 9.7, -13.6), vec3(.55, 14.6, -14.4), .13)); d = min(d, cap(q, vec3(3.1, 9.7, -19.5), vec3(.55, 14.6, -14.4), .09)); d = min(d, beam(q, vec3(0., 14.6, -14.4), vec3(.6, 14.6, -14.4), .14));
  d = min(d, beam(q, vec3(.62, 10.0, -13.8), vec3(.62, 10.0, -26.), .17)); vec3 tip = up > .5 ? vec3(.62, 20.4, -7.6) : vec3(.62, 10.0, -3.6); d = min(d, up > .5 ? cap(q, vec3(.62, 10., -13.4), tip, .17) : beam(q, vec3(.62, 10., -13.4), tip, .17)); if (up < .5) { float u = mod(p.z, 1.9) - .95; d = min(d, max(max(abs(u) - .05, abs(p.y - 10.05) - .05), max(q.x - .62, abs(p.z + 8.6) - 5.)) ); d = min(d, cap(q, vec3(.62, 14.6, -14.4), vec3(.62, 10.1, -8.8), .045)); d = min(d, cap(q, vec3(.62, 14.6, -14.4), vec3(.62, 10.1, -4.3), .045)); d = min(d, box(p - vec3(0., 9.55, -8.6), vec3(.5, .22, .55)) - .04); d = min(d, max(length(vec2(abs(p.x) - .35, abs(p.z + 8.6) - .3)) - .014, max(p.y - 9.4, 7.35 - p.y))); d = min(d, box(p - vec3(0., 7.3, -8.6), vec3(1.2, .07, .40)) - .02); }
  d = min(d, cap(q, vec3(.62, 14.6, -14.4), vec3(.62, 10.1, -24.5), .045)); d = min(d, box(p - vec3(0., 10.8, -21.8), vec3(1.05, .65, 1.9)) - .05); return d; }
float quay(vec3 p) { float d = max(p.z + 12.4, p.y - 1.2); float u = mod(p.x, 3.4) - 1.7; return min(d, box(vec3(u, p.y - .55, p.z + 12.3), vec3(.16, .5, .14)) - .05); }
vec2 map(vec3 p) { vec2 h = vec2(hull(p), 1.); float d = cargo(p); if (d < h.x) h = vec2(d, 2.); d = tower(p); if (d < h.x) h = vec2(d, 3.); d = crane(p - vec3(5., 0., 0.), 0.); d = min(d, crane(p - vec3(18.5, 0., 0.), 0.)); d = min(d, crane(p - vec3(-12.5, 0., -24.), 1.)); if (d < h.x) h = vec2(d, 4.); d = quay(p); if (d < h.x) h = vec2(d, 5.); d = cap(p, vec3(-1.6, 3.6, ZC), vec3(-1.6, 5.0, ZC), .045); if (d < h.x) h = vec2(d, 3.);
  for (int i = 0; i < LN; i++) { d = length(p - LP[i]) - .10; if (d < h.x) h = vec2(d, 9.); } h.x *= .9; return h; }
vec3 sky(vec3 d, bool sharp) { float y = max(d.y, 0.), az = d.x * .8 - d.z * .1, s = smoothstep(.55, -.75, d.x); vec3 low = mix(vec3(.62, .30, .30), vec3(1.9, .72, .22), s), mid = mix(vec3(.24, .22, .36), vec3(.86, .40, .34), s), high = vec3(.055, .095, .22); vec3 c = mix(low, mid, smoothstep(0., .16, y)); c = mix(c, high, smoothstep(.10, .62, y)); if (!sharp) return c * 1.05;
  vec2 u = d.xz / (y + .10); float w = fb(vec3(u.x * .9, 5., u.y * 2.6 + u.x * .5)), k = smoothstep(.50, .72, w) * smoothstep(.02, .12, y); c = mix(c, mix(vec3(.17, .15, .25), vec3(1.55, .60, .36), s * smoothstep(.60, .05, y) * smoothstep(.80, .52, w)), k * .75); float a = atan(d.x, -d.z), hill = .030 + .030 * nz(vec3(a * 7., 2., 1.)) + .012 * nz(vec3(a * 30., 7., 3.)); if (y < hill) { c = mix(vec3(.16, .11, .15), vec3(.42, .20, .18), s) * .75; vec2 g = vec2(a * 210., d.y * 230.); vec2 i = floor(g); float hh = h1(vec3(i, 3.)); if (hh > .90 && d.y < hill * .55 && length(fract(g) - .5) < .32) c += vec3(2.6, 1.5, .6) * (hh - .88) * 9.; } return c; }
vec3 lights(vec3 p, vec3 n, bool wet) { float u = R() * float(LN); int i = int(u); vec3 v = LP[i] - p; float r2 = dot(v, v), r = sqrt(r2); v /= r; float c = dot(n, v); if (c <= 0. || r < .15 || wet) return vec3(0.); return dark(p, v, r - .16) ? vec3(0.) : vec3(1., .66, .34) * 15. * float(LN) * c / (r2 + .3); }
vec3 shine(vec3 p, vec3 n, vec3 d, float r, bool wet) { return vec3(0.); }
void surf(float id, vec3 p, vec3 d, float t, inout vec3 n, inout Mat m) { float f = fb(p * 1.1), g = nz(p * vec3(7., 1.2, 7.)), dirt = smoothstep(.45, .8, nz(p * vec3(2.4, .5, 2.4) + 3.));
  if (id < 1.5) { m.c = p.y < .62 ? vec3(.27, .045, .030) : vec3(.018, .050, .085); m.c = mix(m.c, vec3(.60, .60, .56), smoothstep(.02, .0, abs(p.y - .66) - .035)); m.c *= .75 + .5 * f; m.c = mix(m.c, vec3(.16, .07, .035), dirt * .25 * smoothstep(2.2, .4, p.y)); m.rough = .42; m.spec = .05; if (n.y > .7) m.c = vec3(.10, .045, .035); }
  else if (id < 2.5) { cargo(p); m.c = paint(h1(who + vec3(2., 5., 1.)), p, f, dirt); m.rough = .5; m.spec = .04; }
  else if (id < 3.5) { m.c = vec3(.66, .66, .62) * (.85 + .2 * f); m.rough = .5; vec3 q = p - vec3(17.95, 0., ZC); float row = fract((p.y - 3.55) / 1.15), z = abs(fract(q.z / .72) - .5), x = abs(fract(q.x / .72) - .5); bool win = p.y > 3.6 && p.y < 8.1 && row > .34 && row < .70 && (abs(n.x) > .7 ? z < .26 : abs(n.z) > .7 && x < .26 && abs(q.x) < 1.4); if (win) { float o = h1(vec3(floor(q.z / .72) + floor(q.x / .72) * 7., floor((p.y - 3.55) / 1.15), 3.)); m.c = vec3(.02); m.rough = .08; if (o > .35) m.glow = vec3(1.9, 1.15, .50) * (.5 + o); } if (abs(p.y - 9.2) < .26 && abs(n.y) < .4 && q.y > 8.) { m.c = vec3(.015); m.rough = .06; m.glow = vec3(.10, .16, .13); } }
  else if (id < 4.5) { m.c = vec3(.50, .115, .030) * (.75 + .5 * f); m.rough = .45; }
  else if (id < 5.5) { float wet = smoothstep(.42, .60, fb(p * vec3(.55, 1., 1.1))) * smoothstep(.8, .95, n.y); m.c = vec3(.20, .19, .18) * (.6 + .7 * f) * mix(1., .45, wet); m.rough = mix(.75, .07, wet); m.spec = mix(.04, .06, wet); }
  else { m.c = vec3(1.); m.glow = vec3(1., .72, .40) * 34.; m.rough = 1.; } if (p.y < .10) m.c *= .55; }` };
}

/* ---------- C: an old telephone exchange, where people connected everything by hand ---------- */
function exchange(q) {
  const PX = 0.42, PY = 0.66, jack = (i, j) => [(i + 0.5) * PX, (j + 0.5) * PY - 0.13], f = (v) => v.toFixed(3), v3 = (a) => `vec3(${a.map(f).join(', ')})`;
  // from which socket to which one (or down to the desk), how far it hangs, and its colour
  const CORDS = [[[-2, 4], [4, 5], 1.9, 0], [[1, 2], [9, 4], 1.7, 1], [[6, 5], [11, 2], 1.2, 2], [[-1, 1], null, 0.5, 3], [[3, 3], null, 0.7, 0], [[8, 1], null, 0.4, 2], [[10, 5], [13, 4], 1.5, 3], [[5, 1], null, 0.6, 1]], OUT = 0.62;
  const list = CORDS.map(([a, b, sag, c], k) => { const A = [...jack(...a), OUT], down = [jack(a[0], 0)[0] + (k % 2 ? 0.55 : -0.35), -1.72, 0.95 + 0.25 * (k % 3)], B = b ? [...jack(...b), OUT] : down, mid = b ? [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - sag * 1.5, OUT + 0.85] : [A[0] * 0.75 + B[0] * 0.25, A[1] - 0.5 - sag, OUT + 1.35]; return { A, B, mid, c, plug: b ? [A, B] : [A] }; }), plugs = list.flatMap((l) => l.plug.map((p) => [...p, l.c]));
  const sign = () => { const g = document.createElement('canvas'); g.width = 1024; g.height = 128; const c = g.getContext('2d'); c.fillStyle = '#efe6d2'; c.fillRect(0, 0, 1024, 128); c.fillStyle = '#1d1a17'; c.font = '600 58px "Avenir Next Condensed", "Barlow", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['COMPUTE', 'STORAGE', 'NETWORK', 'DATABASE'].forEach((t, i) => { c.save(); c.translate(128 + i * 256, 68); c.letterSpacing = '5px'; c.fillText(t, 0, 0); c.restore(); }); return g; };
  return {
    cam: { at: [0.1, 2.5, 10.5], to: [0.12, 1.02, 0], fov: num(q, 'fov', 42), lens: num(q, 'lens', 0.03), focus: 10.1 }, bounces: 5, far: 40, grade: GRADE(num(q, 'bright', 0.75), 0.28), bake: (kit) => ({ signs: kit.paint(sign()) }),
    scene: `uniform sampler2D signs;
const vec2 P = vec2(${PX}, ${PY}); const float X0 = -1.26, X1 = 6.30, Y0 = -.66, Y1 = 3.96, DESK = -1.75; const vec3 SUN = normalize(vec3(-.62, .66, .62)), SUNC = vec3(7.6, 5.4, 3.3); const int NC = ${list.length}, NP = ${plugs.length};
const vec3 CA[NC] = vec3[NC](${list.map((l) => v3(l.A)).join(', ')}), CM[NC] = vec3[NC](${list.map((l) => v3(l.mid)).join(', ')}), CZ[NC] = vec3[NC](${list.map((l) => v3(l.B)).join(', ')}); const vec4 PL[NP] = vec4[NP](${plugs.map((x) => `vec4(${x.map(f).join(', ')})`).join(', ')}); const float CC[NC] = float[NC](${list.map((l) => f(l.c)).join(', ')});
vec3 tint(float k) { return k < .5 ? vec3(.42, .040, .030) : k < 1.5 ? vec3(.030, .150, .125) : k < 2.5 ? vec3(.62, .52, .36) : vec3(.55, .27, .035); }
// how far a point is from a hanging cord, and where along it
vec2 bez(vec3 pos, vec3 A, vec3 B, vec3 C) { vec3 a = B - A, b = A - 2. * B + C, c = a * 2., d = A - pos; float kk = 1. / dot(b, b), kx = kk * dot(a, b), ky = kk * (2. * dot(a, a) + dot(d, b)) / 3., kz = kk * dot(d, a), p = ky - kx * kx, p3 = p * p * p, q = kx * (2. * kx * kx - 3. * ky) + kz, h = q * q + 4. * p3; if (h >= 0.) { h = sqrt(h); vec2 x = (vec2(h, -h) - q) / 2., uv = sign(x) * pow(abs(x), vec2(1. / 3.)); float t = clamp(uv.x + uv.y - kx, 0., 1.); vec3 e = d + (c + b * t) * t; return vec2(length(e), t); } float z = sqrt(-p), v = acos(clamp(q / (p * z * 2.), -1., 1.)) / 3., m = cos(v), n = sin(v) * 1.732050808; vec2 t = clamp(vec2(m + m, -n - m) * z - kx, 0., 1.); vec3 e = d + (c + b * t.x) * t.x, g = d + (c + b * t.y) * t.y; float l = dot(e, e), r = dot(g, g); return l < r ? vec2(sqrt(l), t.x) : vec2(sqrt(r), t.y); }
int which; float along;
float cords(vec3 p) { float best = 9.; for (int i = 0; i < NC; i++) { vec3 lo = min(CA[i], min(CM[i], CZ[i])) - .1, hi = max(CA[i], max(CM[i], CZ[i])) + .1, o = max(max(lo - p, p - hi), 0.); float far = length(o); if (far > best || far > .5) { best = min(best, far + .05); continue; } vec2 b = bez(p, CA[i] + vec3(0., 0., -.06), CM[i], CZ[i]); if (b.x - .052 < best) { best = b.x - .052; which = i; along = b.y; } } return best; }
vec2 plug(vec3 p) { vec2 h = vec2(9.); for (int i = 0; i < NP; i++) { vec3 q = (p - PL[i].xyz).xzy; q.y += .28; if (length(q) > .7) { h.x = min(h.x, length(q) - .5); continue; } float d = cyl(q - vec3(0., .02, 0.), .078 - .012 * smoothstep(.1, .3, q.y), .225) - .015; if (d < h.x) h = vec2(d, 10. + PL[i].w); d = cyl(q - vec3(0., -.25, 0.), .052, .10) - .004; d = min(d, cyl(q - vec3(0., -.205, 0.), .084, .012) - .006); d = min(d, cyl(q - vec3(0., .27, 0.), .058, .03) - .008); if (d < h.x) h = vec2(d, 3.); } return h; }
bool field(vec2 p) { return p.x > X0 && p.x < X1 && p.y > Y0 && p.y < Y1; }
float lit(vec2 c) { float h = h1(vec3(c, 6.)); return h > .80 ? h : 0.; }
vec2 board(vec3 p) { vec2 e = vec2(max(X0 - p.x, p.x - X1), max(Y0 - p.y, p.y - Y1)); float o = max(e.x, e.y); vec2 h = vec2(p.z + .02, 1.);
  if (o < .0) { vec2 c = floor(p.xy / P), u = p.xy - (c + .5) * P; float g = P.y * .5 - abs(u.y), strip = p.z - .012 * smoothstep(.0, .025, g - .012); float hole = length(u + vec2(0., .13)); strip = max(strip, -max(hole - .062, -p.z - .5)); h = vec2(strip, 2.); vec3 q = vec3(u + vec2(0., .13), p.z).xzy; float r = max(length(vec2(length(q.xz) - .083, q.y - .02)) - .024, -1.); if (r < h.x) h = vec2(r, 3.); q = vec3(u - vec2(0., .15), p.z).xzy; r = max(length(vec2(length(q.xz) - .070, q.y - .012)) - .016, -1.); if (r < h.x) h = vec2(r, 3.); r = egg(q - vec3(0., .004, 0.), vec3(.064, .050, .064)); if (r < h.x) h = vec2(r, 4.);
    float bar = abs(mod(p.x - X0 + 1.26, 2.52) - 1.26); bar = max(1.26 - bar - .0, 0.); bar = max(bar - .085, p.z - .11) - .012; if (bar < h.x) h = vec2(bar, 3.5); }
  float fr = max(abs(o - .16) - .15, p.z - .20 + .10 * smoothstep(.10, .0, abs(o - .20))) - .012; if (fr < h.x) h = vec2(fr, 1.); 
  if (p.x < X0 - .4) { vec2 v = abs(p.xy - vec2(-3.75, 1.4)) - vec2(1.85, 2.0); float k = max(v.x, v.y), w = p.z - .05 * smoothstep(-.02, .02, k) - .03 * smoothstep(-.28, -.36, k); if (w * .8 < h.x) h = vec2(w * .8, 1.); }
  // the names above
  float k = clamp(floor((p.x - X0) / 2.52), 0., 2.); vec3 s = p - vec3(X0 + (k + .5) * 2.52, Y1 + .62, .03); float pl = box(s, vec3(.86, .20, .03)) - .012; if (pl < h.x) h = vec2(pl, 5.); pl = max(box(s, vec3(.93, .27, .015)) - .015, -100.); if (pl < h.x) h = vec2(pl, 3.); return h; }
vec2 desk(vec3 p) { vec3 a = p - vec3(0., DESK - .12, 1.9); vec2 h = vec2(box(a, vec3(30., .11, 1.9)) - .012, 1.); if (p.y > DESK + .75) return vec2(min(h.x, p.y - DESK - .6), 1.);
  for (int r = 0; r < 2; r++) { float z = .62 + float(r) * .52, c = floor(p.x / P.x); vec3 q = p - vec3((c + .5) * P.x, DESK, z); if (abs(p.x - 2.3) > 4.9) continue; if (r == 1 && h1(vec3(c, 4., 1.)) > .86) continue; float d = cyl(q - vec3(0., .02, 0.), .115, .02) - .006; d = min(d, cyl(q - vec3(0., .46, 0.), .046, .11) - .004); d = min(d, length(q - vec3(0., .585, 0.)) - .042); if (d < h.x) h = vec2(d, 3.); d = cyl(q - vec3(0., .20, 0.), .074, .15) - .015; if (d < h.x) h = vec2(d, r == 0 ? 10. : 12.); }
  float c = floor(p.x / P.x); if (abs(p.x - 2.3) < 4.9) { vec3 q = p - vec3((c + .5) * P.x, DESK, 1.82); float d = cyl(q.xzy.xzy - vec3(0., .012, 0.), .10, .012) - .006; if (d < h.x) h = vec2(d, 3.); float lean = h1(vec3(c, 8., 2.)) > .72 ? .10 : -.02; d = cone(q, vec3(0.), vec3(0., .22, lean), .022, .030); d = min(d, egg(q - vec3(0., .27, lean * 1.2), vec3(.050, .085, .050))); if (d < h.x) h = vec2(d, 6.); } return h; }
vec2 map(vec3 p) { vec2 h = board(p), k = desk(p); if (k.x < h.x) h = k; k = plug(p); if (k.x < h.x) h = k; float d = cords(p); if (d < h.x) h = vec2(d, 7.); h.x *= .82; return h; }
vec3 sky(vec3 d, bool sharp) { float w = smoothstep(.55, .75, dot(d, normalize(vec3(-.75, .45, .55)))); return mix(vec3(.10, .085, .075), vec3(1.7, 1.75, 1.8), w) * (d.y > -.2 ? 1. : .4); }
float slot(vec3 p) { vec3 a = p + SUN * ((7. - p.z) / SUN.z); vec2 u = a.xy - vec2(-5.4, 8.9); float g = smoothstep(4.1, 3.9, abs(u.x)) * smoothstep(3.4, 3.2, abs(u.y)); return g * smoothstep(.06, .12, abs(mod(u.x + 10., 1.35) - .675 + .0) ) * smoothstep(.05, .11, abs(mod(u.y + 10., 1.6) - .8)); }
vec3 lights(vec3 p, vec3 n, bool wet) { vec3 l = normalize(SUN + ball() * .022); float c = dot(n, l); if (c <= 0.) return vec3(0.); float g = slot(p); return g <= 0. || dark(p, l, 14.) ? vec3(0.) : SUNC * c * g; }
vec3 shine(vec3 p, vec3 n, vec3 d, float r, bool wet) { vec3 l = SUN; float c = dot(n, l); if (c <= 0.) return vec3(0.); float g = slot(p); if (g <= 0. || dark(p, l, 14.)) return vec3(0.); float k = max(0., dot(reflect(d, n), l)), e = 2. / (r * r * r * r) + 1.; return SUNC * g * pow(k, e) * (e + 1.) * .16; }
void surf(float id, vec3 p, vec3 d, float t, inout vec3 n, inout Mat m) {
  if (id < 1.5) { bool up = n.y > .7; vec3 w = up ? p.zyx : p; float a = nz(vec3(w.y * 1.1 + 4. * nz(vec3(w.x * 1.2, w.y * .3, 2.)), w.x * 9., 1.)), g = nz2(vec3(w.x * 46., w.y * 1.6, 5.)), v = smoothstep(.25, .8, a); m.c = mix(vec3(.050, .020, .010), vec3(.130, .054, .024), v) * (.72 + .5 * g); m.rough = .24; m.spec = .045; n = normalize(n + vec3(g - .5, 0., 0.) * .02); }
  else if (id < 2.5) { m.c = vec3(.0085, .0078, .008) * (.8 + .5 * nz(p * 14.)); m.rough = .30; m.spec = .05; if (p.z < -.05) m.c = vec3(.002); }
  else if (id < 3.8) { m.c = vec3(.80, .52, .20) * (.82 + .25 * nz(p * 6.)); m.metal = 1.; m.rough = .22 + .12 * nz2(p * 11.); }
  else if (id < 4.5) { vec2 c = floor(p.xy / P); float k = lit(c); m.c = vec3(.21, .17, .12); m.rough = .12; if (k > 0.) { m.glow = k > .97 ? vec3(.12, 1.7, .50) : k > .94 ? vec3(2.3, .12, .05) : vec3(3.0, 1.15, .16); m.c = vec3(.1); } }
  else if (id < 5.5) { float k = clamp(floor((p.x - X0) / 2.52), 0., 2.); vec2 u = vec2((p.x - X0 - (k + .5) * 2.52) / 1.72 + .5, (p.y - Y1 - .62) / .43 + .5); m.c = texture(signs, vec2((k + u.x) * .25, u.y)).rgb; m.c *= m.c * .8; m.rough = .22; }
  else if (id < 6.5) { m.c = vec3(.66, .58, .43); m.rough = .22; }
  else if (id < 7.5) { cords(p); int i = which; float u = along; vec3 a = CA[i], b = CM[i], c = CZ[i], x = mix(mix(a, b, u), mix(b, c, u), u), T = normalize(mix(b - a, c - b, u)), S = normalize(cross(T, vec3(.3, .2, 1.))), N = cross(S, T), v = p - x; float ph = atan(dot(v, S), dot(v, N)), L = length(b - a) + length(c - b), s = u * L * 19., r1 = sin(ph * 4. + s), r2 = sin(ph * 4. - s), w = max(r1, r2); m.c = tint(CC[i]) * (.62 + .45 * smoothstep(-.1, .9, w)); if (r1 > .86) m.c = mix(m.c, vec3(.62, .55, .42), CC[i] > 1.5 && CC[i] < 2.5 ? 0. : .55); m.rough = .95; m.spec = .02; n = normalize(n + (S * cos(ph * 4. + s) + T * sin(ph * 4. - s)) * .16); }
  else { m.c = tint(id - 10.) * .9; m.rough = .18; m.spec = .05; } }` };
}

/* ---------- the ship of the course page from the side, with one place for every level. full=1: every place is loaded ---------- */
function side(q) {
  const S = SHIP[q.get('shape') || 'wide'], full = q.get('full') === '1', L = S.cols * SHIP.CW, w = S.left + L + S.right, h = S.low + S.high, f = (v) => v.toFixed(3), cx = (L + S.right - S.left) / 2, cy = (S.high - S.low) / 2;
  return {
    size: [w, h], cam: { at: [cx, cy, 30], to: [cx, cy, 0], ortho: h }, clear: true, bounces: 4, far: 90, grade: GRADE(num(q, 'bright', 0.36), 0.12),
    scene: `const float L = ${f(L)}, CW = ${f(SHIP.CW)}, DECK = ${f(SHIP.deck)}; const int COLS = ${S.cols}; const float ROWS = ${full ? S.rows.toFixed(1) : '0.'}, TOPS = ${f(SHIP.deck + S.rows * SHIP.CH)}; const vec3 SUN = normalize(vec3(-.62, .40, .68)), SUNC = vec3(4.2, 2.6, 1.55);
${PILE}
float cargo(vec3 p) { if (ROWS < .5) return 9.; vec3 q = p - vec3(0., DECK + .06, 0.); float c = clamp(floor(q.x / CW), 0., float(COLS - 1)), x = q.x - (c + .5) * CW; float d = pile(vec3(x, q.y, q.z), ROWS, vec2(c, 3.)); return q.x < 0. || q.x > L ? d : min(d, max(CW * .5 - abs(x) + .1, max(q.y - ROWS * 1.07, abs(q.z) - .6))); }
float hull(vec3 p) { float bow = -3.3 - .40 * max(p.y, 0.) - .09 * p.y * p.y, end = L + ${f(S.right - 1.9)}, x = p.x - bow, w = 1.5 * sqrt(clamp(x / 6., 0., 1.)), top = DECK - .02 + 1.15 * smoothstep(-.9, -2.6, p.x), a = abs(p.z); float d = max(max((a - w) * .7, -x * .7), p.y - top); d = max(d, p.x - end + .35 * smoothstep(1.4, -.2, p.y) * 2.); d = max(d, -max(max((a - w + .10) * .7, -(x - .3) * .7), top - (p.x < -1.3 ? .5 : .10) - p.y)); return d - .012; }
float posts(vec3 p) { vec3 q = p - vec3(0., DECK, 0.); float c = clamp(floor(q.x / CW + .5), 0., float(COLS)), x = q.x - c * CW; float d = box(vec3(x, q.y - .52, abs(q.z) - .30), vec3(.045, .52, .05)) - .01; return min(d, box(vec3(x, q.y - .06, q.z), vec3(.09, .06, .7)) - .01); }
const float TX = ${f(L + 2.0)}, TH = ${f(S.rows * SHIP.CH * 0.5 + 1.0)};
float tower(vec3 p) { vec3 q = p - vec3(TX, DECK + TH, 0.); float d = box(q, vec3(1.35, TH, 1.0)) - .04; d = min(d, box(q - vec3(0., TH + .42, 0.), vec3(1.55, .42, 1.35)) - .05); d = min(d, box(q - vec3(.3, TH + 1.15, 0.), vec3(.5, .35, .4)) - .04); d = min(d, cyl(q - vec3(-.6, TH + 1.6, 0.), .035, .9)); float n = floor(TH * 2. / 1.07), k = clamp(floor((q.y + TH) / 1.07 + .5), 0., n); d = min(d, box(q - vec3(0., k * 1.07 - TH, 0.), vec3(1.50, .035, 1.15))); q = p - vec3(TX + 2.55, DECK + 1.5, 0.); d = min(d, box(q, vec3(.62, 1.5, .55)) - .10); return d; }
vec2 map(vec3 p) { vec2 h = vec2(hull(p), 1.); float d = cargo(p) * .48; if (d < h.x) h = vec2(d, 2.); d = tower(p); if (d < h.x) h = vec2(d, 3.); d = posts(p); if (d < h.x) h = vec2(d, 4.); d = cap(p, vec3(-3.3, 3.6, 0.), vec3(-3.3, 4.9, 0.), .04); if (d < h.x) h = vec2(d, 3.); h.x *= .9; return h; }
vec3 sky(vec3 d, bool sharp) { float y = max(d.y, 0.); vec3 c = mix(vec3(1.25, .56, .30), vec3(.22, .24, .44), smoothstep(-.02, .42, y)); return d.y < 0. ? vec3(.10, .09, .12) : c; }
vec3 lights(vec3 p, vec3 n, bool wet) { vec3 l = normalize(SUN + ball() * .05); float c = dot(n, l); return c <= 0. || dark(p, l, 30.) ? vec3(0.) : SUNC * c; }
vec3 shine(vec3 p, vec3 n, vec3 d, float r, bool wet) { return vec3(0.); }
void surf(float id, vec3 p, vec3 d, float t, inout vec3 n, inout Mat m) { float f = fb(p * 1.1), dirt = smoothstep(.45, .8, nz(p * vec3(2.4, .5, 2.4) + 3.));
  if (id < 1.5) { m.c = p.y < .62 ? vec3(.27, .045, .030) : vec3(.018, .055, .095); m.c = mix(m.c, vec3(.60, .60, .56), smoothstep(.02, .0, abs(p.y - .66) - .035)); m.c *= .75 + .5 * f; m.rough = .42; m.spec = .05; }
  else if (id < 2.5) { cargo(p); m.c = paint(vec4(.1, .28, .44, .59)[int(mod(who.x * 2. + who.z * 3., 7.)) % 4] + (mod(who.x * 2. + who.z * 3., 7.) > 3.5 ? .36 * step(.5, h1(who + 4.)) : 0.), p, f, dirt); m.rough = .5; m.spec = .04; }
  else if (id < 3.5) { m.c = vec3(.66, .66, .62) * (.85 + .2 * f); m.rough = .5; vec3 q = p - vec3(TX, DECK, 0.); float row = fract(q.y / 1.07), x = abs(fract(q.x / .62) - .5); if (q.y > .1 && q.y < TH * 2. - .1 && abs(q.x) < 1.24 && row > .34 && row < .70 && x < .26) { float o = h1(vec3(floor(q.x / .62), floor(q.y / 1.07), 3.)); m.c = vec3(.02); m.rough = .1; if (o > .35) m.glow = vec3(2.2, 1.3, .55) * (.5 + o); } if (q.y > TH * 2. + .18 && q.y < TH * 2. + .62 && abs(q.x) < 1.5) { m.c = vec3(.015); m.rough = .06; m.glow = vec3(.5, .32, .16); } if (q.x > 1.8) m.c = q.y > 2.3 ? vec3(.50, .115, .030) : m.c; }
  else { m.c = vec3(.30, .075, .025) * (.8 + .4 * f); m.rough = .5; } }` };
}

/* ---------- painted sides of containers, straight from the front: six colours, one below the other. The names of the levels are written on them ---------- */
export const SIDES = { n: 6, w: 2.75, h: 1.0 };
function sides(q) {
  const { n, w, h } = SIDES;
  return {
    cam: { at: [0, 0, 8], to: [0, 0, 0], ortho: n * h }, bounces: 3, far: 14, grade: GRADE(num(q, 'bright', 0.42), 0),
    scene: `const float N = ${n.toFixed(1)}, BW = ${(w / 2).toFixed(3)}; const vec3 SUN = normalize(vec3(-.50, .62, .62)), SUNC = vec3(3.4, 2.7, 2.1);
float nr(vec3 p) { return clamp(floor(N * .5 - p.y), 0., N - 1.); }
vec2 map(vec3 p) { float k = nr(p); vec3 q = p - vec3(0., N * .5 - k - .5, 0.); vec2 a = vec2(BW, .5) - abs(q.xy); float e = min(a.x, a.y), rib = smoothstep(-.45, .45, sin(q.x * 26.)) , d = q.z + .030 * smoothstep(.060, .080, e) * (1. + rib * .75); vec2 c = a - vec2(.055, .055); float corner = max(max(c.x, c.y), q.z - .012) ; d = min(d, max(corner, -max(length((a - .058) / vec2(.026, .036)) - 1., -.5) * .03)); float o = max(max(-a.x, -a.y), q.z); return vec2(max(d, o) * .7, 1.); }
vec3 sky(vec3 d, bool sharp) { return mix(vec3(.55, .42, .38), vec3(.62, .70, .95), smoothstep(-.3, .8, d.y)); }
vec3 lights(vec3 p, vec3 n, bool wet) { vec3 l = normalize(SUN + ball() * .06); float c = dot(n, l); return c <= 0. || dark(p, l, 3.) ? vec3(0.) : SUNC * c; }
vec3 shine(vec3 p, vec3 n, vec3 d, float r, bool wet) { return vec3(0.); }
void surf(float id, vec3 p, vec3 d, float t, inout vec3 n, inout Mat m) { float k = nr(p), f = fb(p * vec3(2., 2., 1.) + k * 7.), drip = smoothstep(.62, .85, nz(vec3(p.x * 9. + k * 3., p.y * 1.1, 2.))) ; vec3 c = k < .5 ? vec3(.33, .070, .030) : k < 1.5 ? vec3(.024, .085, .155) : k < 2.5 ? vec3(.030, .125, .115) : k < 3.5 ? vec3(.33, .135, .024) : k < 4.5 ? vec3(.175, .030, .040) : vec3(.075, .090, .100); m.c = c * (.84 + .3 * f); vec2 a = vec2(BW, .5) - abs(p.xy - vec2(0., N * .5 - k - .5)); m.c = mix(m.c, vec3(.15, .06, .028), drip * .28 + .35 * smoothstep(.10, .0, min(a.x, a.y)) * nz(p * 14.)); m.rough = .55; m.spec = .035; }` };
}
/* ---------- the pieces for the films, one picture each: seen from the front, a little from the right and from above ---------- */
function piece(q) {
  const name = q.get('piece') || 'cabinet', { w, h, mid } = PIECES[name], K = Object.keys(PIECES).indexOf(name), f = (v) => v.toFixed(3);
  return {
    size: [w, h], cam: { at: [VIEW[0], mid + VIEW[1], VIEW[2]], to: [0, mid, 0], ortho: h }, clear: true, bounces: 4, far: 60, grade: GRADE(num(q, 'bright', 0.42), 0.1),
    scene: `const int K = ${K}; const vec3 SUN = normalize(vec3(-.56, .62, .66)), SUNC = vec3(3.6, 2.7, 1.95);
float bx(vec3 p, vec3 b, float r) { return box(p, b - r) - r; }
vec2 mn(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
vec2 cabinet(vec3 p) { vec3 c = p - vec3(0., 1.17, 0.); float d = bx(c, vec3(.55, 1.13, .50), .025); d = max(d, -bx(c - vec3(0., 0., .5), vec3(.475, 1.05, .07), .01)); vec2 h = vec2(d, 1.);
  float i = clamp(floor((p.y - ${f(unit(0) - 0.131)}) / .262), 0., 7.); vec3 u = p - vec3(0., ${f(unit(0))} + i * .262, .40); d = bx(u, vec3(.468, .118, .055), .012); vec2 g = vec2((fract(u.x / .062) - .5) * .062, (fract(u.y / .062 + .5) - .5) * .062); if (u.x > -.12 && u.x < .43 && abs(u.y) < .093) d = max(d, -(max(length(g) - .021, abs(u.z - .055) - .02))); h = mn(h, vec2(d * .8, 2.)); d = bx(u - vec3(.0, 0., .06), vec3(.0, 0., 0.), .0); h = mn(h, vec2(bx(vec3(abs(u.x) - .445, u.y, u.z - .07), vec3(.012, .06, .018), .008), 3.));
  float feet = bx(vec3(abs(p.x) - .42, p.y - .03, abs(p.z) - .38), vec3(.07, .04, .07), .01); return mn(h, vec2(feet, 3.)); }
vec2 center(vec3 p) { vec3 c = p - vec3(0., 1.05, 0.); float rib = .018 * smoothstep(.40, .46, abs(fract(p.x / .5) - .5)); float d = bx(c, vec3(2.05, 1.05, 1.0), .02) + rib * step(1., c.z); vec2 h = vec2(d * .8, 4.); h = mn(h, vec2(bx(p - vec3(0., 2.12, 0.), vec3(2.12, .09, 1.07), .02), 5.));
  h = mn(h, vec2(bx(p - vec3(-1.45, .47, 1.0), vec3(.30, .47, .035), .01), 6.)); h = mn(h, vec2(bx(p - vec3(.55, 1.18, 1.0), vec3(1.15, .17, .03), .01), 7.));
  vec3 v = p - vec3(.55, .46, 1.0); float s = max(abs(v.x) - 1.15, abs(v.y) - .30); h = mn(h, vec2(max(s, abs(v.z + (fract(v.y / .1) - .5) * .05) - .03) * .7, 6.));
  float i = clamp(floor(p.x / 1.0 + 2.), 0., 3.); vec3 r = p - vec3(-1.5 + i, 2.42, 0.); d = bx(r, vec3(.36, .23, .5), .02); d = max(d, -(max(length(r.xz) - .27, .12 - r.y))); h = mn(h, vec2(d, 8.)); h = mn(h, vec2(max(length(r.xz) - .25, abs(r.y - .16) - .012) + .06 * step(.0, sin(atan(r.z, r.x) * 5.)), 6.)); return h; }
vec2 quay(vec3 p) { vec3 c = p - vec3(0., -1.6, -1.3); float x = (fract(p.x / 2.9) - .5) * 2.9; float d = bx(c, vec3(12., 1.6, 2.9), .04); vec2 h = vec2(d, 9.); float gap = max(abs(x) - .012, -p.y - .03); h.x = max(h.x, -gap); h = mn(h, vec2(bx(p - vec3(0., .06, 1.42), vec3(12., .07, .12), .02), 10.));
  x = (fract(p.x / 2.9 + .5) - .5) * 2.9; vec3 t = vec3(x, p.y + .82, p.z - 1.72); vec2 e = vec2(length(t.xy) - .34, t.z); h = mn(h, vec2(length(e) - .125, 11.)); for (int k = 0; k < 2; k++) h = mn(h, vec2(bx(p - vec3(0., .012, -.75 + float(k) * 1.5), vec3(12., .03, .04), .01), 3.)); return h; }
vec2 beam(vec3 p) { float x = (fract(p.x / 1.2) - .5) * 1.2; vec3 a = vec3(p.x, p.y, abs(p.z) - .28); float d = min(bx(a - vec3(0., .36, 0.), vec3(12., .07, .07), .01), bx(a - vec3(0., -.36, 0.), vec3(12., .09, .08), .01)); d = min(d, bx(vec3(x, p.y, a.z), vec3(.045, .36, .04), .008)); vec3 b = vec3(abs(x) - .3, p.y, a.z); b.xy = mat2(.768, .640, -.640, .768) * b.xy; d = min(d, bx(b, vec3(.035, .47, .03), .008)); return vec2(d * .9, 12.); }
vec2 hook(vec3 p) { float d = bx(p, vec3(.62, .075, .34), .02); d = min(d, bx(vec3(abs(p.x) - .55, p.y + .07, abs(p.z) - .28), vec3(.05, .12, .05), .01)); vec2 h = vec2(d, 13.); h = mn(h, vec2(bx(p - vec3(0., .22, 0.), vec3(.22, .14, .16), .03), 12.)); vec3 w = vec3(abs(p.x) - .13, p.y - .40, p.z); h = mn(h, vec2(max(length(w.xy) - .13, abs(w.z) - .05) - .01, 3.)); return h; }
vec2 map(vec3 p) { return K == 0 ? cabinet(p) : K == 1 ? center(p) : K == 2 ? quay(p) : K == 3 ? beam(p) : hook(p); }
vec3 sky(vec3 d, bool sharp) { float y = d.y; return y < 0. ? vec3(.16, .13, .15) : mix(vec3(1.05, .62, .46), vec3(.34, .40, .70), smoothstep(0., .6, y)) + vec3(1.2, .55, .2) * smoothstep(.75, 1., dot(d, normalize(vec3(.9, .15, -.2)))); }
vec3 lights(vec3 p, vec3 n, bool wet) { vec3 l = normalize(SUN + ball() * .06); float c = dot(n, l); return c <= 0. || dark(p, l, 24.) ? vec3(0.) : SUNC * c; }
vec3 shine(vec3 p, vec3 n, vec3 d, float r, bool wet) { return vec3(0.); }
void surf(float id, vec3 p, vec3 d, float t, inout vec3 n, inout Mat m) { float f = fb(p * 3.), dirt = smoothstep(.5, .85, nz(p * vec3(3., 1.2, 3.) + 3.)); m.rough = .5; m.spec = .04;
  if (id < 1.5) { m.c = vec3(.40, .43, .47) * (.88 + .2 * f); m.rough = .35; m.metal = 0.; }
  else if (id < 2.5) { m.c = vec3(.050, .068, .100) * (.85 + .3 * f); m.rough = .38; m.spec = .05; }
  else if (id < 3.5) { m.c = vec3(.16, .17, .19) * (.8 + .4 * f); m.rough = .3; }
  else if (id < 4.5) { m.c = mix(vec3(.46, .47, .48), vec3(.34, .33, .33), dirt * .5) * (.9 + .15 * f); }
  else if (id < 5.5) { m.c = vec3(.030, .085, .155) * (.85 + .3 * f); }
  else if (id < 6.5) { m.c = vec3(.10, .125, .16) * (.85 + .3 * f); m.rough = .4; }
  else if (id < 7.5) { float x = abs(fract((p.x - .55) / .46) - .5); m.c = vec3(.03); m.rough = .12; if (x < .44) m.glow = vec3(2.1, 1.25, .55) * (.75 + .5 * h1(vec3(floor((p.x - .55) / .46), 1., 2.))); }
  else if (id < 8.5) { m.c = vec3(.36, .39, .43) * (.88 + .2 * f); }
  else if (id < 9.5) { m.c = mix(vec3(.30, .29, .29), vec3(.17, .155, .15), dirt * .7) * (.8 + .4 * f); m.rough = .8; m.c *= p.z > 1.55 ? mix(.55, 1., smoothstep(-1.6, -.1, p.y)) : 1.; }
  else if (id < 10.5) { m.c = fract((p.x + p.y + p.z) / .62) < .5 ? vec3(.62, .37, .03) : vec3(.03); m.c *= .8 + .3 * f; m.rough = .55; }
  else if (id < 11.5) { m.c = vec3(.022) * (.7 + .8 * f); m.rough = .7; }
  else if (id < 12.5) { m.c = mix(vec3(.56, .135, .030), vec3(.25, .07, .03), dirt * .5) * (.85 + .25 * f); m.rough = .45; }
  else { m.c = vec3(.66, .38, .03) * (.85 + .25 * f); m.rough = .45; } }` };
}
export default { hall, port, exchange, side, sides, piece };
