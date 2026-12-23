// Things that more than one station of the RAG course shows: a page of the handbook, and the model as an old typewriter.
import * as THREE from 'three';
export { THREE };
import { soft } from '../lib/glow.js';
import { FZ } from '../lib/workbench.js';
import { DAY } from './day.js';

export const W = 3.1, H = 1.62;
// in full light a page is white, in the shade it takes on the blue of the sea
const dim = new THREE.Color(0x8fb6cd), white = new THREE.Color(0xffffff), shade = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - 0.12) / 0.5)); a.copy(dim).lerp(white, k); b.copy(a); };
// a sheet of paper with a title and the first lines of its text
export function paper({ title, text }) {
  const g = new THREE.Group(), geo = soft(W, H, 0.12, 0.05), mat = new THREE.MeshStandardMaterial({ color: 0xfdfcf5, roughness: 0.9 }), c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 620; c.height = 324;
  k.fillStyle = '#fdfcf5'; k.fillRect(0, 0, 620, 324); k.fillStyle = '#ef6a22'; k.fillRect(0, 0, 14, 324); k.fillStyle = '#14275a'; let s = 70; do k.font = `400 ${s}px Harbour, sans-serif`; while (k.measureText(title).width > 560 && (s -= 3)); k.fillText(title, 38, 84); k.font = '400 31px Outfit, sans-serif'; k.fillStyle = '#2c3a63'; let line = '', y = 142; for (const w of text.replaceAll("'", '’').split(' ')) { if (k.measureText(line + w).width > 540) { k.fillText(line, 38, y); line = ''; y += 43; if (y > 300) break; } line += `${w} `; } if (y <= 300) k.fillText(line, 38, y);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const face = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, H - 0.08), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); face.position.z = 0.068; g.add(new THREE.Mesh(geo, mat), face); g.w = W; g.high = H; g.lit = (v) => shade(face.material.color, mat.color, v); g.free = () => { geo.dispose(); mat.dispose(); t.dispose(); face.geometry.dispose(); face.material.dispose(); }; return g;
}

// the writer: an old typewriter. tick(dt, t, tone, mood): mood 0 is asleep, 1 is hard at work; the tone colours its signal flag
export function thinker(quiet = false) {
  const g = new THREE.Group(), std = (color, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness }), navy = std(0x22407f), orange = std(0xef6a22), white = std(0xfdfcf5, 0.9), key = std(0xf7f3e4, 0.6), dark = std(0x14275a), add = (geo, mat, x, y, z, p = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
  const body = new THREE.Shape(); [[-0.75, -0.62], [0.95, -0.62], [0.95, -0.42], [0.1, 0.12], [-0.05, 0.34], [-0.75, 0.34]].forEach(([x, y], i) => body[i ? 'lineTo' : 'moveTo'](x, y)); const hull = new THREE.ExtrudeGeometry(body, { depth: 1.9, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }); hull.translate(0, 0, -0.95); hull.rotateY(-Math.PI / 2); add(hull, navy, 0, 0, 0); add(soft(1.3, 0.09, 0.05, 0.02), orange, 0, 0.24, 0.1).rotation.x = -0.9;
  const keys = Array.from({ length: 27 }, (_, i) => { const row = Math.floor(i / 9), m = add(new THREE.CylinderGeometry(0.075, 0.085, 0.07, 14), i === 26 ? orange : key, (i % 9 - 4) * 0.2 + (row - 1) * 0.05, 0.09 - row * 0.16, 0.36 + row * 0.25); m.rotation.x = 0.55; m.y0 = m.position.y; return m; });
  const car = new THREE.Group(); g.add(car); car.position.set(0, 0.52, -0.35); add(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 24).rotateZ(Math.PI / 2), dark, 0, 0, 0, car); for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 20).rotateZ(Math.PI / 2), orange, s * 1.14, 0, 0, car); const sheet = add(soft(1.35, 1.25, 0.03, 0.01), white, 0, 0.6, 0.02, car); sheet.rotation.x = -0.16; const rows = Array.from({ length: 5 }, (_, i) => add(soft(1.02 - (i % 3) * 0.16, 0.045, 0.02, 0.005), dark, -0.05 - (i % 3) * 0.08, 0.42 - i * 0.17, 0.03, sheet));
  const mast = add(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 10), dark, 0.92, 0.75, -0.55), cloth = new THREE.MeshStandardMaterial({ color: 0x2a50a8, roughness: 0.8, side: THREE.DoubleSide }), flag = add(new THREE.PlaneGeometry(0.55, 0.34, 8, 1).translate(0.28, 0, 0), cloth, 0.92, 1.02, -0.55); g.rotation.set(0.32, -0.3, 0); const tint = new THREE.Color();
  return { group: g, tick(dt, t, tone, mood) {
    const work = Math.max(0, (mood - 0.3) / 0.7); keys.forEach((k, i) => { k.position.y = k.y0 - Math.max(0, Math.sin(t * 13 + i * 2.4)) ** 12 * 0.07 * work; }); car.position.x = Math.sin(t * (work > 0.2 ? 2.4 : 0.3)) * 0.16 * (0.25 + work); sheet.position.y = 0.6 + Math.sin(t * 0.8) * 0.02; rows.forEach((r, i) => { r.visible = work < 0.2 || (t * 1.4) % 6 > i; }); if (!quiet) g.rotation.y = -0.3 + Math.sin(t * 0.5) * 0.09;
    cloth.color.lerp(tint.set(DAY.paint(tone)), Math.min(1, dt * 6)); const p = flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(t * 5 - p.getX(i) * 9) * 0.05 * p.getX(i) * 2.2); p.needsUpdate = true;
  } };
}

// a card of paper (or dark glass) with a sentence on it, wrapped to fit. wide and high in units
export function card(text, { wide = 3, high = 1, size = 0.3, tone = '#fdfcf5', ink = '#14275a', side = '#ef6a22', body = 0xfdfcf5, weight = 600, middle = false } = {}) {
  const g = new THREE.Group(), geo = soft(wide, high, 0.1, 0.045), mat = new THREE.MeshStandardMaterial({ color: body, roughness: 0.8, envMapIntensity: 0.35 }), px = Math.min(130, 1500 / wide), c = document.createElement('canvas'), k = c.getContext('2d'); c.width = Math.ceil(wide * px); c.height = Math.ceil(high * px);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const face = new THREE.Mesh(new THREE.PlaneGeometry(wide - 0.05, high - 0.05), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); face.position.z = 0.056;
  g.write = (s, back = tone, ink2 = ink) => { const pad = 0.17 * px, w = c.width - pad * 2 - (side ? 0.06 * px : 0); let f = size, lines = []; for (;;) { k.font = `${weight} ${f * px}px Outfit, sans-serif`; lines = ['']; for (const word of String(s).replaceAll("'", '’').split(' ')) { const l = lines.at(-1), n = l ? `${l} ${word}` : word; if (k.measureText(n).width > w && l) lines.push(word); else lines[lines.length - 1] = n; } if (f < 0.12 || (lines.length * f * 1.2 < high - 0.14 && !lines.some((l) => k.measureText(l).width > w))) break; f -= 0.01; }
    k.fillStyle = back; k.fillRect(0, 0, c.width, c.height); if (side) { k.fillStyle = side; k.fillRect(0, 0, 0.09 * px, c.height); } k.fillStyle = ink2; k.textBaseline = 'middle'; k.textAlign = middle ? 'center' : 'left'; lines.forEach((l, i) => k.fillText(l, middle ? c.width / 2 : pad + (side ? 0.06 * px : 0), c.height / 2 + (i - (lines.length - 1) / 2) * f * 1.2 * px)); t.needsUpdate = true; };
  g.write(text); g.add(new THREE.Mesh(geo, mat), face); g.w = wide; g.high = high; g.lit = (v) => shade(face.material.color, mat.color, v); g.free = () => { geo.dispose(); mat.dispose(); t.dispose(); face.geometry.dispose(); face.material.dispose(); }; return g;
}

// solid parts: metal and glass, made of a few simple shapes. place(g) gives a group that keeps to the size of the bench
export const mats = () => ({ brass: new THREE.MeshStandardMaterial({ color: 0xef6a22, roughness: 0.65 }), steel: new THREE.MeshStandardMaterial({ color: 0x22407f, roughness: 0.65 }), dark: new THREE.MeshStandardMaterial({ color: 0x14275a, roughness: 0.75 }), wood: new THREE.MeshStandardMaterial({ color: 0xe3bf82, roughness: 0.85 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x5fa9cf, transparent: true, opacity: 0.32, roughness: 0.04, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false, side: THREE.DoubleSide }), glow: (c) => new THREE.MeshStandardMaterial({ color: DAY.paint(c), roughness: 0.6 }) });
export const solid = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
export const ring = (r, tube, mat, flat = 1, arc = Math.PI * 2) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 16, 64, arc), mat); m.scale.y = flat; return m; };
export const box = (w, h, d, mat, x, y, z) => solid(soft(w, h, d, Math.min(0.05, w / 3, h / 3)), mat, x, y, z);
export const rod = (r, long, mat, x, y, z) => solid(new THREE.CylinderGeometry(r, r, long, 24), mat, x, y, z);
export const lathe = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 72), mat);
export function place(g) { const root = new THREE.Group(); root.position.z = FZ; g.arena.front.add(root); g.onTick(() => root.scale.setScalar(g.w.S)); return root; }
// a sheet of the chart on a wooden frame, for things to lie on. Stands behind the parts; frame says its colour
export function board(w, h, { frame = 0xe3bf82, face = 0xf6f3e6, x = 0, y = 0, z = -0.75 } = {}) {
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: frame, roughness: 0.8 }), paper = new THREE.MeshStandardMaterial({ color: face, roughness: 0.95 }), bar = (a, b, c, d) => { const m = solid(soft(a, b, 0.3, 0.05), wood, c, d, 0.1); g.add(m); };
  g.add(solid(new THREE.BoxGeometry(w, h, 0.08), paper)); bar(w + 0.3, 0.22, 0, h / 2); bar(w + 0.3, 0.22, 0, -h / 2); bar(0.22, h, -w / 2, 0); bar(0.22, h, w / 2, 0); g.position.set(x, y, z); return g;
}
export const wipe = (room) => { room.traverse((o) => { o.geometry?.dispose(); }); room.clear(); };
