// Draws the desert ground and the python with the graphics card (WebGL 2). One small invisible canvas does all the drawing, and its pictures are copied to wherever they're needed.
import { n1, n2, n3 } from './noise.js';

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D tab;
float N(vec2 p, int c) { vec2 b = floor(p), f = p - b; ivec2 i = ivec2(b); f = f * f * f * (f * (f * 6. - 15.) + 10.); vec4 q = vec4(texelFetch(tab, i & 255, 0)[c], texelFetch(tab, (i + ivec2(1, 0)) & 255, 0)[c], texelFetch(tab, (i + ivec2(0, 1)) & 255, 0)[c], texelFetch(tab, (i + 1) & 255, 0)[c]); return mix(mix(q.x, q.y, f.x), mix(q.z, q.w, f.x), f.y); }
float fbm(vec2 p, int c, int o) { float s = 0., a = .5, t = 0.; for (int k = 0; k < o; k++) { s += a * N(p, c); t += a; p = p * 2.03 + vec2(17.1, 9.7); a *= .5; } return s / t; }
`;
const FLAT = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
// the sand: the same dunes as in tools/make_desert.mjs, seen more and more from above
const GROUND = `${HEAD}
uniform vec2 at; uniform float dpr, high, mid, horizon; uniform vec3 S0, S1, S2, S3, haze; out vec4 o;
float dune(vec2 q) { float w = (fbm(vec2(q.x * .3 + 2., q.y * .3), 0, 3) - .5) * 2.6, p = q.y * .5 + q.x * .24 + w, k = floor(p), f = p - k, a = f < .76 ? pow(f / .76, 1.55) : 1. - smoothstep(.76, 1., f); return a * (.1 + .016 * max(1., q.y)) * (.55 + .9 * N(vec2(k * .37 + q.x * .16, q.y * .09), 1)); }
void main() {
  vec2 P = at + vec2(gl_FragCoord.x, high - gl_FragCoord.y) / dpr; const float F = 500.; float d = max(8., P.y - horizon), z = d < F ? F / d : 2. - d / F, h = 0.;
  for (int k = 0; k < 6; k++) { float x = (P.x - mid + 80.) / F * z; h = dune(vec2(x, z)); z = d < F * (1. - h) ? F * (1. - h) / d : 2. - h - d / F; }
  float x = (P.x - mid + 80.) / F * max(z, 1.), e = .012 + .006 * max(z, 1.);
  h = dune(vec2(x, z)); float sx = (dune(vec2(x + e, z)) - h) / e, sz = (dune(vec2(x, z + e)) - h) / e, near = smoothstep(5., 1., z), rip = sin((x * 9. + z * 26. + 7. * fbm(vec2(x, z) * 1.3, 2, 2)) * 2.4) * near * .1, l = 1. / length(vec3(sx, sz, 1.)), lit = ((sx + rip) * .66 + .5 - sz * .3) * l;
  float s = clamp((lit + (.5 - lit) * smoothstep(5., 13., z) - .22) * 1.75, 0., 1.); vec3 c = s < .5 ? mix(S0, S1, s * 2.) : mix(S1, S2, s * 2. - 1.); c = mix(c, S3, smoothstep(.86, 1., s) * .6);
  c = mix(c, c * vec3(.9, .84, .86), (fbm(vec2(x, z) * 60., 1, 2) - .5) * near); c = mix(c, haze, clamp(1. - exp(-max(0., z - 2.) * .06), 0., 1.));
  o = vec4(c + (N(gl_FragCoord.xy * .71, 2) - .5) * .022, 1.);
}`;
// a ribbon along a line: the shadow and the body
const RIBBON = `#version 300 es
in vec2 pos, nor; in vec4 way; uniform vec2 at, size, off; uniform float wide; out vec2 n; out vec4 v; flat out float ww;
void main() { n = nor; v = way; vec2 q = pos + nor * way.x * way.y * wide + off - at; ww = way.y; gl_Position = vec4(q.x / size.x * 2. - 1., 1. - q.y / size.y * 2., 0., 1.); }`;
const SHADE = `#version 300 es
precision highp float; in vec4 v; uniform float wide, soft, dark, from; uniform vec3 tint; out vec4 o;
void main() { float a = dark * (1. - smoothstep(1. - soft, 1. + soft, abs(v.x) * wide)) * smoothstep(from, from + 150., v.z); o = vec4(tint * a, a); }`;
const LOOK = `
uniform sampler2D skin; uniform ivec2 many, over; uniform float front, unit; uniform vec3 L, sand, air;
struct Cell { vec3 a, b; };
Cell cell(int row, float s) { int n = row == 0 ? many.x : many.y, i = int(floor(s / unit * 4.)); if (n == 0 || (i >= n && (row == 0 ? over.x : over.y) == 0)) i = 4094 + (int(floor(s / unit)) & 1); else i = ((i % n) + n) % n; return Cell(texelFetch(skin, ivec2(i, row * 2), 0).rgb, texelFetch(skin, ivec2(i, row * 2 + 1), 0).rgb); }
// the colour of one scale. s: how far from the head, ph: how far around the body
vec3 scaleColour(float s, float ph) {
  int row = s < front ? 0 : 1; float w = unit * (.17 * sin(ph * 1.8 + 3. * N(vec2(s * .008, 3.), 0)) + .62 * (N(vec2(s * .026, ph * 1.25 + 9.), 1) - .5)), c = s + w; if (c < 0.) c = 0.;
  Cell m = cell(row, c), l = cell(row, max(0., c - 4.6)), r = cell(row, c + 4.6); float f = abs(fract(c / unit) - .5) * 2.;
  vec3 k = mix(m.a, m.b, clamp((1. - f) * .75 + (N(vec2(s * .05, ph * 2. + 3.), 2) - .5) * .5, 0., 1.) * .62); float me = dot(m.a, vec3(.4, .5, .1)); vec3 d = dot(abs(l.a - m.a), vec3(1.)) > .02 ? l.a : r.a;
  if (dot(abs(d - m.a), vec3(1.)) > .02 && dot(d, vec3(.4, .5, .1)) < me) k = mix(d, m.a, .56) * vec3(1.02, .84, .7);
  return mix(k, mix(k, vec3(1., .93, .78), .55), .5 * smoothstep(1., 1.42, abs(ph)));
}
vec3 bump(vec3 b, vec2 f, float soft) { float m = max(abs(f.x), abs(f.y)), up = (f.x + f.y) * .5; vec3 c = mix(b, vec3(1.), clamp(-up * .32, 0., 1.)); return mix(c, c * vec3(.42, .36, .45), smoothstep(.34 - soft, .5, m) * .85 * (1. - soft)); }
vec3 light(vec3 b, vec3 n) { vec3 H = normalize(L + vec3(0., 0., 1.)); float lam = max(0., dot(n, L)), sp = pow(max(0., dot(n, H)), 34.), bo = smoothstep(.35, 1., n.y) * .42; vec3 c = mix(b * vec3(.3, .22, .38) + vec3(.039, .016, .078), min(vec3(1.), b * vec3(1.08, 1.04, 1.) + vec3(.023, .016, 0.)), smoothstep(.02, .8, lam)); return mix(mix(c, sand, bo * .55), vec3(.84, .894, 1.), sp * .42) * air; }
float flash(float s) { float d = (s - front) / unit; return exp(-d * d * 1.8); }`;
const BODY = `${HEAD}
in vec2 n; in vec4 v; uniform float dpr, wide, shine, big; ${LOOK} out vec4 o; const float PI = 3.14159265;
void main() {
  float t = v.x * wide, a = clamp((1. - abs(t)) * v.y * dpr + .5, 0., 1.); if (a <= 0.) discard; t = clamp(t, -.9995, .9995); vec2 m = normalize(n);
  float u = asin(t) / PI * 19., p = u + v.w, q = v.w - u, ip = floor(p), iq = floor(q), a0 = (ip - iq) / 2., b0 = (ip + iq + 1.) / 2.; vec2 w = fwidth(vec2(u, v.w)); float soft = clamp((w.x + w.y) * .55 - .12, 0., 1.);
  float s = max(0., v.z + (b0 - v.w) * v.y * .18 / big), ph = a0 / 19. * PI + .32 * m.y; float flip = m.x * L.x + m.y * L.y > 0. ? 1. : -1.;
  vec3 c = bump(scaleColour(s, ph), vec2(p - ip - .5, -(q - iq - .5)) * flip, soft); c = light(c, vec3(m * t, sqrt(1. - t * t))); c = mix(c, vec3(1., .95, .8), flash(v.z) * shine);
  o = vec4(c * a, a);
}`;
const FACE = `${HEAD}
uniform vec2 at, spot, turn; uniform float dpr, high, big, shine, mirror; uniform sampler2D form; ${LOOK} uniform vec3 base, pale, dark; out vec4 o;
void main() {
  vec2 P = at + vec2(gl_FragCoord.x, high - gl_FragCoord.y) / dpr - spot; P.x *= mirror; vec2 q0 = vec2(P.x * turn.x + P.y * turn.y, -P.x * turn.y + P.y * turn.x) / big; if (abs(q0.x - 125.) > 150. || abs(q0.y) > 110.) discard;
  vec4 m = texture(form, (q0 + vec2(20., 110.)) / vec2(360., 220.)); float u = q0.x, v = q0.y, al = m.a * smoothstep(250., 205., u); if (al < .004) discard; vec2 g2 = m.rg * 2. - 1.; vec3 nn = vec3(g2.x * turn.x - g2.y * turn.y, g2.x * turn.y + g2.y * turn.x, sqrt(max(0., 1. - dot(g2, g2)))); nn.x *= mirror;
  float sc = 1. / (8.6 + 4. * smoothstep(120., 30., u)), p = u * sc + v * sc * 1.35, q = u * sc - v * sc * 1.35, ip = floor(p), iq = floor(q), uc = (ip + iq + 1.) / 2. / sc, vc = (ip - iq) / 2. / (sc * 1.35), soft = clamp(fwidth(p) * 1.1 - .12, 0., 1.);
  float back = step(88., uc), stripe = abs(vc + 26. - (uc - 88.) * mix(-.02, .36, back)) - mix(6. + uc * .03, 9. + uc * .02, back), crown = vc + 58. + (uc - 150.) * .06 + 10. * sin(uc * .05 + 1.) - 3.;
  vec3 edge = mix(dark, base, .56) * vec3(1.02, .84, .7), c = mix(base, pale, .3); if (stripe < 0.) c = dark; else if (stripe < 4.) c = edge; if (uc > 104. && crown < 0.) c = dark; else if (uc > 104. && crown < 4.) c = edge; if (v > 12. && uc < 200.) c = mix(base, pale, .62);
  c = light(bump(c, vec2(p - ip - .5, -(q - iq - .5)) * .9, soft), nn); c = mix(c, vec3(1., .95, .8), shine * .5); o = vec4(c * al, al);
}`;

let S = null;
// one graphics canvas for everything. false: this device can't do it, and the page shows a still picture instead
export function studio() {
  if (S !== null) return S;
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); if (!gl) return (S = false);
  const part = (kind, text) => { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); return s; };
  const program = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, part(gl.VERTEX_SHADER, vs)); gl.attachShader(p, part(gl.FRAGMENT_SHADER, fs)); ['p', 'pos', 'nor', 'way'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]) || gl.getShaderInfoLog(gl.getAttachedShaders(p)[0]) || gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name, type } = gl.getActiveUniform(p, i); u[name] = [gl.getUniformLocation(p, name), type]; } return { p, u }; };
  try { S = { gl, canvas, ground: program(FLAT, GROUND), shade: program(RIBBON, SHADE), body: program(RIBBON, BODY), face: program(FLAT, FACE) }; } catch (e) { console.error('python drawing', e); return (S = false); }
  const all = new Float32Array(256 * 256 * 4); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = (y * 256 + x) * 4; all[i] = n1.at(x, y); all[i + 1] = n2.at(x, y); all[i + 2] = n3.at(x, y); all[i + 3] = 1; }
  S.tab = texture(gl.RGBA32F, 256, 256, gl.RGBA, gl.FLOAT, all); S.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, S.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); S = null; dispatchEvent(new Event('python-lost')); }); return S;
}
export function texture(inside, w, h, format, type, data, near = true, old = null) { const { gl } = S, t = old || gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, inside, w, h, 0, format, type, data); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
// starts a picture of w × h pixels
export function begin(w, h) { const { gl, canvas } = S; if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
export const copy = (g, w, h, x = 0, y = 0) => g.drawImage(S.canvas, 0, S.canvas.height - h, w, h, x, y, w, h);
export function set(prog, values) { const { gl } = S; gl.useProgram(prog.p); let unit = 0; for (const [k, v] of Object.entries(values)) { const q = prog.u[k]; if (!q) continue; const [at, type] = q; if (type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + ++unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(at, unit); } else if (type === gl.FLOAT) gl.uniform1f(at, v); else if (type === gl.FLOAT_VEC2) gl.uniform2f(at, ...v); else if (type === gl.FLOAT_VEC3) gl.uniform3f(at, ...v); else if (type === gl.INT_VEC2) gl.uniform2i(at, ...v); else gl.uniform1i(at, v); } }
export function full() { const { gl } = S; for (let i = 1; i < 4; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, S.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
export function ribbon(buffer, first, count) { const { gl } = S; gl.disableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); [[1, 2, 0], [2, 2, 8], [3, 4, 16]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }); gl.drawArrays(gl.TRIANGLE_STRIP, first, count); }
