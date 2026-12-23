// The drawing kit of the space films (levels 5 to 11). Every frame is a pure function of the time, so films can be rendered in any order.
export const C = { night: '#111638', text: '#f8f6ff', line: '#8b8fe8', word: '#eef0ff', gold: '#ffcf53', cyan: '#70efff', pink: '#ff8fc4', violet: '#b09aff', deep: '#494292' };
const EDGE = { [C.word]: '#8d93dc', [C.gold]: '#d9822f', [C.cyan]: '#2f95c9', [C.pink]: '#bb3f85', [C.violet]: '#6549cc', [C.deep]: '#2a2563' };
export const data = {};
let pen;
export async function ready() {
  await Promise.all(['600 40px Orbit', '400 40px Orbit', '60px OrbitTitle'].map((f) => document.fonts.load(f)));
  await Promise.all(['position', 'attention', 'heads', 'block', 'predict', 'training', 'machine'].map(async (n) => { data[n] = await (await fetch(`../../data/${n}.json`)).json(); }));
  pen = document.createElement('canvas').getContext('2d');
}
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u;
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const go = (t, from, long = 0.6) => ease((t - from) / long);                       // 0 to 1, starting at a moment
export const pop = (t, from, long = 0.5) => { const x = clamp((t - from) / long); return x === 0 ? 0 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };      // the same, with a small bounce
export const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const nice = (s) => String(s).replace("'", '’');
export const width = (s, size) => { pen.font = `600 ${size}px Orbit`; return pen.measureText(s).width; };

export const text = (x, y, s, { size = 30, f = C.text, a = 'middle', o = 1, w = 600 } = {}) => (o <= 0 ? '' : `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="${a}" font-weight="${w}" opacity="${o}">${s}</text>`);
export const wide = (s, size = 32) => width(s, size) + size * 1.25;
export function word(x, y, s, { f = C.word, i = f === C.deep ? '#fff' : C.night, size = 32, o = 1, k = 1, r = 0, w = wide(s, size) } = {}) {
  if (o <= 0 || k <= 0) return ''; const h = size * 1.75;
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})" opacity="${o}"><rect x="${-w / 2}" y="${-h / 2 + 6}" width="${w}" height="${h}" rx="${size * 0.55}" fill="${EDGE[f] || C.night}"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${size * 0.55}" fill="${f}"/><text y="${size * 0.34}" font-size="${size}" font-weight="600" fill="${i}" text-anchor="middle">${s}</text></g>`;
}
// places for a row of words, centred on x
export const row = (words, x, size = 32, gap = 14) => { const w = words.map((s) => wide(s, size)); let at = x - (w.reduce((a, b) => a + b + gap, -gap)) / 2; return w.map((v) => { const c = at + v / 2; at += v + gap; return c; }); };
export const g = (o, art, move = '') => (o <= 0 ? '' : `<g opacity="${o}" ${move ? `transform="${move}"` : ''}>${art}</g>`);
// a scene that fades in and out: art is only worked out while it's on screen
export const scene = (t, a, b, art) => { const o = Math.min(go(t, a, 0.45), 1 - go(t, b - 0.35, 0.35)); return o <= 0 ? '' : g(o, art(), `translate(0 ${(1 - go(t, a, 0.45)) * 18})`); };
export const title = (t, list) => list.map(([a, b, s]) => scene(t, a, b, () => `<text x="640" y="98" font-family="OrbitTitle" font-size="56" fill="#f8f6ff" text-anchor="middle">${s}</text>`)).join('');

// a thread of light from one point to another. u: how much of it is there; sparks run along it
export function thread(p, { c = C.violet, w = 5, u = 1, t = 0, o = 1, run = true, sparks = 2 } = {}) {
  if (u <= 0 || o <= 0) return ''; const [a, b, d, e] = p.length === 3 ? [p[0], p[1], p[1], p[2]] : p.length === 2 ? [p[0], p[0], p[1], p[1]] : p;
  const at = (v) => [0, 1].map((k) => (1 - v) ** 3 * a[k] + 3 * (1 - v) ** 2 * v * b[k] + 3 * (1 - v) * v * v * d[k] + v ** 3 * e[k]), d1 = 'M' + Array.from({ length: 33 }, (_, i) => at(u * i / 32).map((v) => v.toFixed(1)).join(',')).join('L');
  return `<g opacity="${o}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><path d="${d1}" stroke-width="${w * 3}" opacity=".15"/><path d="${d1}" stroke-width="${w}"/>${run ? seq(sparks, (i) => { const [x, y] = at(((t * 0.55 + i / sparks) % 1) * u); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.max(3.6, w * 0.62)}" fill="#fff" stroke="none"/>`; }) : ''}</g>`;
}
export const arch = (x1, y1, x2, y2, h) => [[x1, y1], [x1, y1 - h], [x2, y2 - h], [x2, y2]];
export const orb = (x, y, r = 14, c = C.cyan, o = 1) => (o <= 0 || r <= 0 ? '' : `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="${c}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.38}" r="${r * 0.25}" fill="#fff" opacity=".85"/></g>`);
// a list of numbers, drawn as a column of cells. The shades only stand for numbers
export const cells = (x, y, seed, { n = 7, s = 22, c = C.cyan, o = 1, u = 1 } = {}) => g(o, seq(n, (i) => { const k = clamp(u * n - i); return k ? `<rect x="${x - s}" y="${y + i * (s + 4)}" width="${s * 2}" height="${s}" rx="5" fill="${c}" opacity="${(0.2 + 0.8 * rnd(seed * 17 + i)) * k}"/>` : ''; }));
export const card = (x, y, w, h, { f = '#1b1d55', s = C.line, o = 1, r = 22 } = {}) => g(o, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" fill-opacity=".86" stroke="${s}" stroke-width="2.5"/>`);
// bars side by side: [label, value, what it says]
export const bars = (rows, { x = 470, y = 200, w = 480, step = 66, most = 100, u = 1, hot = 0, size = 30, o = 1 } = {}) => g(o, rows.map(([s, v, says], i) => { const len = Math.max(5, v / most * w * u), Y = y + i * step; return `${text(x - 22, Y + 27, s, { a: 'end', size, f: i === hot ? C.gold : C.text })}<rect x="${x}" y="${Y}" width="${w}" height="36" rx="7" fill="#ffffff14"/><rect x="${x}" y="${Y}" width="${len}" height="36" rx="7" fill="${i === hot ? C.gold : C.cyan}"/>${says ? text(x + len + 16, Y + 27, says, { a: 'start', size: size - 3, o: u }) : ''}`; }).join(''));
// a slab in the round, seen from above: x, y is the middle of its top
const shade = { gold: ['#fff0a8', '#ffcf53', '#d9822f'], pink: ['#ffc2de', '#ff7cb6', '#bb3f85'], cyan: ['#b4f7ff', '#4cc6ec', '#2b7fbe'], violet: ['#cfc0ff', '#8c70f2', '#5a3fc4'], dim: ['#4b4c97', '#37387c', '#282960'] };
export const slab = (x, y, { w = 150, h = 26, c = 'violet', o = 1, d = w * 0.4 } = {}) => { const [a, b, e] = shade[c]; return g(o, `<path d="M${x - w},${y}v${h}L${x},${y + d + h}v${-h}Z" fill="${b}"/><path d="M${x + w},${y}v${h}L${x},${y + d + h}v${-h}Z" fill="${e}"/><path d="M${x - w},${y}L${x},${y - d}L${x + w},${y}L${x},${y + d}Z" fill="${a}"/>`); };
// the twelve floors. up: how many are there. lit: the floor with the light on
export const tower = (x, y, { up = 12, lit = -1, w = 120, step = 27 } = {}) => seq(12, (i) => { const k = clamp(up - i); return k ? slab(x, y - i * step - (1 - ease(k)) * 120, { w, h: step * 0.66, d: w * 0.34, c: i === lit ? 'gold' : i % 2 ? 'cyan' : 'violet', o: k }) : ''; });
// a wheel. parts: [word, chance]; turn in degrees; the pointer is on top
const WHEEL = [C.gold, C.cyan, C.violet, C.pink, '#4bbfe6', '#8468ee', C.cyan, C.violet, C.pink, '#4bbfe6', '#4d50a0'];
export function wheel(x, y, r, parts, turn = 0) {
  const total = parts.reduce((a, p) => a + p[1], 0), at = (a, q) => `${(Math.sin(a * Math.PI / 180) * q).toFixed(2)},${(-Math.cos(a * Math.PI / 180) * q).toFixed(2)}`; let from = 0;
  return `<g transform="translate(${x} ${y})"><circle r="${r + 16}" fill="#ffffff1f"/><g transform="rotate(${turn})">${parts.map(([s, v], i) => { const a = from, b = a + v / total * 359.99; from = b; return `<path d="M0,0L${at(a, r)}A${r},${r} 0 ${b - a > 180 ? 1 : 0} 1 ${at(b, r)}Z" fill="${WHEEL[i]}" stroke="${C.night}" stroke-width="2.5"/>${b - a > 13 ? `<text transform="rotate(${(a + b) / 2 - 90}) translate(${r * 0.61} 8)" font-size="24" font-weight="600" text-anchor="middle" fill="${i === 10 ? '#fff' : C.night}">${s}</text>` : ''}`; }).join('')}</g><circle r="22" fill="#fff"/><path d="M-17,${-r - 32}H17L0,${-r + 14}Z" fill="#fff"/></g>`;
}
// the sky, with slow stars and the edge of a planet
const STARS = Array.from({ length: 150 }, (_, i) => [rnd(i) * 1300, rnd(i + 500) * 700, 0.7 + rnd(i + 900) * 1.5, rnd(i + 300) * 6]);
export const film = (t, long, art) => `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" font-family="Orbit"><defs><radialGradient id="sky" cx=".64" cy=".74" r=".7"><stop offset="0" stop-color="#47309e"/><stop offset="1" stop-color="#111638"/></radialGradient></defs><rect width="1280" height="720" fill="url(#sky)"/>${STARS.map(([x, y, r, p]) => `<circle cx="${((x + t * r * 2.2) % 1300 - 10).toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#dfe0ff" opacity="${(0.45 + 0.4 * Math.sin(t * 1.4 + p)).toFixed(2)}"/>`).join('')}<circle cx="640" cy="1830" r="1236" fill="#241f63" stroke="#6b63d8" stroke-width="22" stroke-opacity=".35"/><circle cx="640" cy="1830" r="1242" fill="none" stroke="#8b8fff" stroke-width="6"/>${art}<rect width="1280" height="720" fill="#111638" opacity="${Math.max(1 - go(t, 0, 0.5), go(t, long - 0.45, 0.45))}"/></svg>`;
