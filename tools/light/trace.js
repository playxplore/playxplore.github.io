// A small path tracer: it follows single rays of light through a scene that is described by distances. So shadows, reflections and scattered light are right without painting them.
// Sunlight and scattered light are kept apart, and only the scattered light is smoothed, so 16 to 26 rays for each point are enough. The scenes: tools/light/scenes.js, the way to run it: tools/light/shoot.mjs
// A scene is GLSL and has to define map (distance and kind of thing), surf (its colour and roughness), lights (direct light on a place), shine (its reflection) and sky. With #define WATER also waves, floats, MURK and DEEP
export const NOISE = (() => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, n = 64, a = new Uint8Array(n * n * n * 4); for (let i = 0; i < a.length; i++) a[i] = r() * 256; return a; })();
const HEAD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler3D; precision highp sampler2D;\n';
const CORE = `${HEAD}
uniform vec2 res; uniform int frame; uniform vec3 eye, right, up, fwd; uniform float focal, lens, focus; uniform sampler3D noise; layout(location = 0) out vec4 oD; layout(location = 1) out vec4 oI; layout(location = 2) out vec4 oA; layout(location = 3) out vec4 oN;
uint st; int dim = 0; const float STEP[12] = float[12](.41421356, .73205081, .23606798, .64575131, .31662479, .60555128, .12310563, .35889894, .79583152, .38516481, .56776436, .08276253);
float pcg() { uint s = st; st = s * 747796405u + 2891336453u; uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return float((w >> 22u) ^ w) / 4294967296.; }
float R() { if (dim < 12) { int k = dim++; uint h = uint(gl_FragCoord.x) * 1664525u ^ uint(gl_FragCoord.y) * 22695477u ^ uint(k + 1) * 2654435769u; h = (h ^ (h >> 15u)) * 2246822519u; h = (h ^ (h >> 13u)) * 3266489917u; h ^= h >> 16u; return fract(float(h >> 8u) / 16777216. + float(frame) * STEP[k]); } return pcg(); }
vec3 ball() { float z = R() * 2. - 1., a = R() * 6.2831853, r = sqrt(max(0., 1. - z * z)); return vec3(r * cos(a), r * sin(a), z); }
float nz(vec3 p) { return texture(noise, p / 64.).r; }
float nz2(vec3 p) { return texture(noise, p / 64.).g; }
float fb(vec3 p) { return nz(p) * .5 + nz2(p * 2.03 + 7.) * .27 + nz(p * 4.1 + 3.) * .15 + nz2(p * 8.3) * .08; }
float h1(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float box(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.); }
float box2(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
float cap(vec3 p, vec3 a, vec3 b, float r) { vec3 e = b - a, w = p - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0., 1.)) - r; }
float cone(vec3 p, vec3 a, vec3 b, float r, float s) { vec3 e = b - a, w = p - a; float h = clamp(dot(w, e) / dot(e, e), 0., 1.); return length(w - e * h) - mix(r, s, h); }
float egg(vec3 p, vec3 r) { float k = length(p / r), l = length(p / (r * r)); return k * (k - 1.) / max(l, 1e-4); }
float cyl(vec3 p, float r, float h) { vec2 q = vec2(length(p.xz) - r, abs(p.y) - h); return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
vec2 map(vec3 p); bool dark(vec3 a, vec3 d, float far);
struct Mat { vec3 c; float rough, spec, metal; vec3 glow; int kind; };
`;
const TAIL = `
vec3 normalAt(vec3 p, float e) { vec2 k = vec2(1., -1.); return normalize(k.xyy * map(p + k.xyy * e).x + k.yyx * map(p + k.yyx * e).x + k.yxy * map(p + k.yxy * e).x + k.xxx * map(p + k.xxx * e).x + 1e-9); }
float march(vec3 a, vec3 d, float far, int most, out float id) { float t = 0.; id = 0.; for (int i = 0; i < most; i++) { vec2 h = map(a + d * t); if (h.x < .0005 + .0004 * t) { id = h.y; return t; } t += h.x; if (t > far) return -1.; } return -1.; }
bool dark(vec3 a, vec3 d, float far) { float t = .004; for (int i = 0; i < 90; i++) { float h = map(a + d * t).x; if (h < .0008) return true; t += h; if (t > far) return false; } return false; }
void follow(vec3 a, vec3 d) {
  vec3 T = vec3(1.), D = vec3(0.), I = vec3(0.), A0 = vec3(1.), N0 = vec3(0.); float z0 = FAR, way = 0.; bool wet = false, sharp = true, mir = false; int solid = 0; float hit = 0.;
  for (int b = 0; b < BOUNCES; b++) {
    float id, t = march(a, d, FAR, b == 0 ? 260 : 130, id); inWater = wet; if (t > 0.) hit = 1.;
    #ifdef WATER
    if (!wet && d.y < 0. && a.y > WATER) { float tw = (WATER - a.y) / d.y; if (tw > 0. && (t < 0. || tw < t)) { vec3 p = a + d * tw;
      vec4 on = floats(p); if (on.a > .5) { vec3 n = vec3(0., 1., 0.); if (solid == 0) { A0 = on.rgb; N0 = n; z0 = way + tw; } vec3 l = lights(p + n * .004, n, false); if (solid == 0) D += T * on.rgb * l; else I += T * on.rgb * l; if (solid > 0) T *= on.rgb; a = p + n * .004; d = normalize(n + ball() * .999); way += tw; solid++; sharp = false; continue; }
      vec3 n = waves(p, tw); float F = .02 + .98 * pow(1. - max(0., dot(-d, n)), 5.); way += tw;
      if (R() < F) { a = p + vec3(0., .002, 0.); d = reflect(d, n); d.y = abs(d.y); sharp = true; } else { a = p - vec3(0., .002, 0.); d = refract(d, n, .75); wet = true; }
      continue; } }
    if (wet && d.y > 0. && (t < 0. || a.y + d.y * t > WATER)) { float tw = (WATER - a.y) / d.y; T *= exp(-MURK * tw); a += d * (tw + .004); wet = false; continue; }
    if (wet) { float tt = t < 0. ? 30. : t; vec3 e = exp(-MURK * tt); D += T * (1. - e) * DEEP; T *= e; if (t < 0.) break; }
    #endif
    if (t < 0.) { if (CLEAR && b == 0) break; vec3 s = T * sky(d, sharp); if (solid == 0 || mir) D += s; else I += s; break; }
    way += t; vec3 p = a + d * t, n = normalAt(p, .0007 + .0005 * t); Mat m = Mat(vec3(.5), 1., .04, 0., vec3(0.), 0); surf(id, p, d, t, n, m); if (dot(n, d) > 0.) n = normalize(n - d * dot(n, d) * 1.02);
    bool first = solid == 0; if (first) { A0 = m.c; N0 = n; z0 = way; }
    #if DBG == 1
    oD = vec4(m.c, 1.); oI = oA = oN = vec4(0., 0., 0., 1.); return;
    #elif DBG == 2
    oD = vec4(n * .5 + .5, 1.); oI = oA = oN = vec4(0., 0., 0., 1.); return;
    #endif
    vec3 q = p + n * (.002 + .0008 * t);
    if (first || mir) D += T * m.glow; else I += T * m.glow;
    vec3 spec = mix(vec3(m.spec), m.c, m.metal); float c = max(0., dot(-d, n)), fr = pow(1. - c, 5.) * (1. - m.rough * .8); vec3 F = spec + (1. - spec) * fr; float pf = clamp(max(F.x, max(F.y, F.z)), m.metal > .5 ? 1. : .0, 1.); bool dull = first && m.rough >= .2 && m.metal < .5; if (dull) { D += T * F * shine(q, n, d, m.rough, wet); A0 += F * .7; pf = 0.; } bool mirror = m.kind == 2 ? true : R() < pf; solid++;
    if (mirror) { T *= m.kind == 2 ? vec3(1.) : F / max(pf, 1e-4); if (first) mir = true; vec3 e = normalize(reflect(d, n) + ball() * m.rough * m.rough); if (dot(e, n) <= 0.) break; if (m.rough >= .2) { vec3 l = shine(q, n, d, m.rough, wet) * T; if (first || mir) D += l; else I += l; } d = e; sharp = m.rough < .2; }
    else { vec3 l = lights(q, n, wet); if (first) D += T * m.c * l; else { T *= m.c; if (mir) D += T * l; else I += T * l; } d = normalize(n + ball() * .999); sharp = false; }
    a = q; if (b > 1) { float k = max(T.x, max(T.y, T.z)); if (pcg() > k) break; T /= k; }
  }
  if (any(isnan(D + I)) || any(isinf(D + I))) { D = I = vec3(0.); } if (any(isnan(A0)) || any(isinf(A0))) A0 = vec3(.5); if (any(isnan(N0)) || any(isinf(N0))) N0 = -fwd; if (!(z0 >= 0.) || z0 > FAR) z0 = FAR; oD = vec4(min(D, vec3(12.)), 1.); oI = vec4(min(I, vec3(6.)), 1.); oA = vec4(A0, hit); oN = vec4(N0, z0);
}
float tent(float u) { return u < .5 ? sqrt(2. * u) - 1. : 1. - sqrt(2. - 2. * u); }
void main() {
  st = uint(gl_FragCoord.x) * 1973u + uint(gl_FragCoord.y) * 9277u + uint(frame) * 26699u + 1u; pcg(); pcg();
  vec2 j = vec2(tent(R()), tent(R())), uv = (gl_FragCoord.xy + j * .75 - res * .5) / res.y + SHIFT;
  #ifdef ORTHO
  vec3 d = fwd, a = eye + (right * uv.x + up * uv.y) * focal;
  #else
  vec3 d = normalize(fwd * focal + right * uv.x + up * uv.y), a = eye;
  #endif
  if (lens > 0.) { vec3 f = a + d * focus / dot(d, fwd); float r = sqrt(R()) * lens, k = R() * 6.2831853; a += (right * cos(k) + up * sin(k)) * r; d = normalize(f - a); }
  follow(a, d);
}`;
// smooths the scattered light, but never over an edge: the same direction, the same surface, a similar brightness
const SMOOTH = (def) => `${HEAD}${def}uniform sampler2D src, gN, gA; uniform vec2 res; uniform vec3 eye, right, up, fwd; uniform float focal, count; uniform int gap, first; out vec4 o;
vec3 at(ivec2 q, float z) { vec2 uv = (vec2(q) + .5 - res * .5) / res.y + SHIFT;
#ifdef ORTHO
  return eye + (right * uv.x + up * uv.y) * focal + fwd * z; }
#else
  return eye + normalize(fwd * focal + right * uv.x + up * uv.y) * z; }
#endif
 float lum(vec3 c) { return dot(c, vec3(.3, .55, .15)); }
void main() { ivec2 q = ivec2(gl_FragCoord.xy), hi = ivec2(res) - 1; vec4 c = texelFetch(src, q, 0), n = texelFetch(gN, q, 0) / count; vec3 al = texelFetch(gA, q, 0).rgb / count, p = at(q, n.w); if (first == 1) c /= count; float l = lum(c.rgb), k[3] = float[3](.375, .25, .0625);
  if (first == 1) { float s = 0., m = 0., m2 = 0.; for (int y = -3; y < 4; y++) for (int x = -3; x < 4; x++) { ivec2 r = clamp(q + ivec2(x, y), ivec2(0), hi); vec4 e = texelFetch(gN, r, 0) / count; float w = exp(-dot(e.xyz - n.xyz, e.xyz - n.xyz) * 5.), v = lum(texelFetch(src, r, 0).rgb / count); s += w; m += w * v; m2 += w * v * v; } o = vec4(c.rgb, max(0., m2 / s - m * m / s / s)); return; }
  vec3 sum = vec3(0.); float W = 0., V = 0., sd = sqrt(c.a) * 3.2 + 1e-3; for (int y = -2; y < 3; y++) for (int x = -2; x < 3; x++) { ivec2 r = clamp(q + ivec2(x, y) * gap, ivec2(0), hi); vec4 s = texelFetch(src, r, 0), e = texelFetch(gN, r, 0) / count; vec3 a2 = texelFetch(gA, r, 0).rgb / count, dn = e.xyz - n.xyz;
    float w = k[abs(x)] * k[abs(y)] * exp(-dot(dn, dn) * 5. - abs(dot(n.xyz, at(r, e.w) - p)) / (.012 * n.w) - abs(lum(s.rgb) - l) / sd - dot(a2 - al, a2 - al) * 6.); if (!(w > 0.) || !(s.r + s.g + s.b + s.a < 1e6)) continue; sum += s.rgb * w; V += s.a * w * w; W += w; } if (W <= 0.) { o = vec4(0.); return; } o = vec4(sum / W, V / W / W); }`;
const SHOW = (grade) => `${HEAD}uniform sampler2D sD, sI, sA, sN; uniform vec2 res; uniform float count, FAR; uniform int what; out vec4 o;
vec3 film(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main() { ivec2 q = ivec2(gl_FragCoord.xy); vec4 al = texelFetch(sA, q, 0) / count; vec3 dir = texelFetch(sD, q, 0).rgb / count, far = texelFetch(sI, q, 0).rgb; vec2 uv = gl_FragCoord.xy / res; float seen = clamp(al.a, 0., 1.);
  if (what == 1) { vec3 l = dir / max(al.rgb, vec3(.02)) + far; o = vec4(pow(clamp(l / 8., 0., 1.), vec3(1. / 2.2)), 1.); return; }
  if (what == 2) { float z = clamp(texelFetch(sN, q, 0).w / count / FAR, 0., .999999) * 255.; float a = floor(z), b = floor((z - a) * 255.), c = floor(((z - a) * 255. - b) * 255.); o = vec4(vec3(a, b, c) / 255., 1.); return; }
  vec3 c = dir + far * al.rgb; if (what == 3) { if (seen < .002) { o = vec4(0.); return; } c /= seen; } ${grade} o = vec4(c, what == 3 ? seen : 1.); }`;
// a short break. Not with setTimeout: in a page that nobody sees, the browser lets timers run only once a minute
const breath = () => new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });
export async function trace({ canvas, scene, bounces = 5, far = 60, spp = 16, cam, uniforms = {}, textures = {}, grade = 'c = pow(film(c), vec3(1. / 2.2));', tile = 320, bake, dbg = 0, smooth = 5, part, near, clear = false }) {
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' }); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend'); gl.getExtension('OES_texture_float_linear'); const W = canvas.width, H = canvas.height;
  const make = (fs, vs = '#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }') => { const P = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(x), n = +(log.match(/0:(\d+)/) || [])[1]; throw new Error(log.slice(0, 500) + '\n' + s.split('\n').slice(n - 2, n + 1).join('\n').slice(0, 900)); } gl.attachShader(P, x); } gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); return P; };
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const params = (kind, axes, wrap, filter) => { for (const k of axes) gl.texParameteri(gl[`TEXTURE_${kind}`], gl[`TEXTURE_WRAP_${k}`], gl[wrap]); for (const k of ['MIN', 'MAG']) gl.texParameteri(gl[`TEXTURE_${kind}`], gl[`TEXTURE_${k}_FILTER`], gl[filter]); };
  const noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, noise); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, 64, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, NOISE); params('3D', 'STR', 'REPEAT', 'LINEAR');
  const kit = { gl, make, tex2: (w, h, data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data); params('2D', 'ST', 'CLAMP_TO_EDGE', 'LINEAR'); return ['2D', t]; },
    // a picture (a canvas with letters) for a surface
    paint: (cv) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); params('2D', 'ST', 'CLAMP_TO_EDGE', 'LINEAR'); return ['2D', t]; },
    // the distance to a line of points, and the place along it, for every little cube of a room: at + size
    field: (points, at, size, n) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, t); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RG32F, ...n); params('3D', 'STR', 'CLAMP_TO_EDGE', 'LINEAR');
      const N = points.length, data = new Float32Array(N * 4); points.forEach((p, i) => data.set(p, i * 4)); const [, line] = kit.tex2(N, 1, data), P = make(`${HEAD}uniform sampler2D line; uniform vec3 at, size, n; uniform float layer; out vec4 o; void main() { vec3 p = at + size * (vec3(gl_FragCoord.xy, layer + .5) / n); float best = 1e9, u = 0.; for (int i = 0; i < ${N - 1}; i++) { vec4 a = texelFetch(line, ivec2(i, 0), 0), b = texelFetch(line, ivec2(i + 1, 0), 0); vec3 e = b.xyz - a.xyz, w = p - a.xyz; float h = clamp(dot(w, e) / dot(e, e), 0., 1.), d = length(w - e * h); if (d < best) { best = d; u = float(i) + h; } } o = vec4(best, u, 0., 1.); }`);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.useProgram(P); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, line); gl.uniform1i(gl.getUniformLocation(P, 'line'), 0); for (const [k, v] of Object.entries({ at, size, n })) gl.uniform3fv(gl.getUniformLocation(P, k), v); gl.viewport(0, 0, n[0], n[1]);
      for (let z = 0; z < n[2]; z++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, z); gl.uniform1f(gl.getUniformLocation(P, 'layer'), z); gl.drawArrays(gl.TRIANGLES, 0, 3); if (z % 16 === 0) gl.flush(); } return ['3D', t]; } };
  if (bake) Object.assign(textures, bake(kit));
  const slid = `#define SHIFT vec2(${(cam.shift || [0, 0]).map((v) => v.toFixed(5)).join(', ')})\n`;      // cam.shift: the picture is cut out of a bigger one, so upright lines stay upright although the eye is higher
  const P = make(`${CORE}\n${slid}#define DBG ${dbg}\n#define BOUNCES ${bounces}\n#define FAR ${far.toFixed(1)}\n#define CLEAR ${clear}\n${cam.ortho ? '#define ORTHO\n' : ''}bool inWater = false;\n${scene}\n${TAIL}`), U = (n) => gl.getUniformLocation(P, n);
  const plane = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H); params('2D', 'ST', 'CLAMP_TO_EDGE', 'NEAREST'); return t; }, target = (...t) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
  const D = plane(), I = plane(), A = plane(), N = plane(), S1 = plane(), S2 = plane(), main = target(D, I, A, N); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unitV = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  const fwd = unitV(sub(cam.to, cam.at)), right = unitV(X(fwd, [0, 1, 0])), up = X(right, fwd), focal = cam.ortho || 0.5 / Math.tan(cam.fov * Math.PI / 360);
  const place = (p) => { const v = sub(p, cam.at), z = dot(v, fwd); if (cam.ortho) return [W / 2 + dot(v, right) / focal * H, H / 2 - dot(v, up) / focal * H, z]; return [W / 2 + (dot(v, right) / z * focal - (cam.shift?.[0] || 0)) * H, H / 2 - (dot(v, up) / z * focal - (cam.shift?.[1] || 0)) * H, z]; };      // where a point of the scene stands in the picture
  const view = (P) => { gl.useProgram(P); const u = (n) => gl.getUniformLocation(P, n); gl.uniform2f(u('res'), W, H); for (const [k, v] of Object.entries({ eye: cam.at, right, up, fwd })) gl.uniform3fv(u(k), v); gl.uniform1f(u('focal'), focal); return u; };
  view(P); for (const [k, v] of Object.entries(uniforms)) { if (typeof v === 'number') gl.uniform1f(U(k), v); else gl[`uniform${v.length}fv`](U(k), v); } gl.uniform1f(U('lens'), cam.lens || 0); gl.uniform1f(U('focus'), cam.focus || 10);
  let unit = 0; const bind = (u, name, kind, t, k = unit++) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl[`TEXTURE_${kind}`], t); gl.uniform1i(u(name), k); }; bind(U, 'noise', '3D', noise); for (const [k, [kind, t]] of Object.entries(textures)) bind(U, k, kind, t);
  gl.bindFramebuffer(gl.FRAMEBUFFER, main); gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST); const px = new Float32Array(4), t0 = performance.now(); gl.readBuffer(gl.COLOR_ATTACHMENT0);
  // part: only this rectangle, in points. near: only around these rectangles, in heights of the picture
  const off = (x, y, [a, b, c, d]) => x + tile <= a || x >= c || H - y <= b || H - y - tile >= d; if (near) tile = 96;
  for (let f = 0; f < spp; f++) { gl.uniform1i(U('frame'), f); for (let y = 0; y < H; y += tile) for (let x = 0; x < W; x += tile) { if ((part && off(x, y, part)) || (near && near.every((r) => off(x, y, r.map((v) => v * H))))) continue; gl.scissor(x, y, tile, tile); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush(); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px); if (f === 0) console.log('first pass', Math.round(performance.now() - t0), 'ms'); await breath(); }      // after every pass the page can answer that it's still alive
  gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  const Q = make(SMOOTH(slid + (cam.ortho ? '#define ORTHO\n' : ''))), f1 = target(S1), f2 = target(S2), q = view(Q); gl.uniform1f(q('count'), spp); bind(q, 'gN', '2D', N, 1); bind(q, 'gA', '2D', A, 2); let from = I, to = [f1, S1], other = [f2, S2];
  for (let i = 0; i <= smooth; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, to[0]); bind(q, 'src', '2D', from, 0); gl.uniform1i(q('first'), i === 0 ? 1 : 0); gl.uniform1i(q('gap'), i ? 1 << (i - 1) : 1); gl.drawArrays(gl.TRIANGLES, 0, 3); from = to[1]; [to, other] = [other, to]; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); const Z = make(SHOW(grade)); gl.useProgram(Z); const z = (n) => gl.getUniformLocation(Z, n); bind(z, 'sD', '2D', D, 0); bind(z, 'sI', '2D', from, 1); bind(z, 'sA', '2D', A, 2); bind(z, 'sN', '2D', N, 3); gl.uniform1f(z('count'), spp); gl.uniform1f(z('FAR'), far); gl.uniform2f(z('res'), W, H);
  // what: 'light' or 'depth', otherwise the picture. Returns it as a PNG
  const show = (what = '') => { gl.uniform1i(z('what'), what === 'light' ? 1 : what === 'depth' ? 2 : clear ? 3 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); return canvas.toDataURL('image/png').split(',')[1]; };
  console.log(`${spp} rays for each point,`, ((performance.now() - t0) / 1000).toFixed(1), 's', gl.getError() || ''); return { place, right, up, fwd, focal, show };
}
export const spline = (P, step = 0.05) => { const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c, m = Math.max(2, Math.hypot(...b.map((v, k) => c[k] - v)) / step | 0); for (let k = 0; k < m; k++) { const t = k / m; out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3))); } } out.push(P.at(-1)); return out; };
export const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// evenly spaced points along a line, with their distance from the start
export const even = (P, step) => { const L = spline(P, step / 4), S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(...L[i].map((v, k) => v - L[i - 1][k]))); const n = Math.round(S.at(-1) / step), out = []; let j = 0; for (let i = 0; i <= n; i++) { const s = S.at(-1) * i / n; while (j < S.length - 2 && S[j + 1] < s) j++; const t = Math.min(1, (s - S[j]) / (S[j + 1] - S[j] || 1)); out.push(L[j].map((v, k) => v + (L[j + 1][k] - v) * t)); } return { L: out, long: S.at(-1), step: S.at(-1) / n }; };
// letters on a canvas, line by line; a line is a list of [text, colour]
export const letters = (g, x, y, lines, { size, gap, font, bold }) => { g.font = `${bold ? 'bold ' : ''}${size}px ${font}`; g.textBaseline = 'alphabetic'; lines.forEach((l, i) => { let at = x; for (const [t, c] of l) { g.fillStyle = c; g.fillText(t, at, y + i * gap); at += g.measureText(t).width; } }); };
