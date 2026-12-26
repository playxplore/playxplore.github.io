// Building parts for "The way to Station 4": noise, shapes, signs, small lamps, the northern lights, and the line that a crack follows.
import * as THREE from 'three';
import { HASH } from '../../lib/cine.js';
import { reseed, rnd, vn, fb, ridge, smooth, mix, bend } from './noise.js';
export { reseed, rnd, vn, fb, ridge, smooth, mix, bend };


/* ---------- small lamps that only light what's dull. They cost far less than three.js' own point lights ---------- */
const AT = { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, -999, 0)) }, TINT = { value: Array.from({ length: 4 }, () => new THREE.Vector3()) };
export const lamp = (i, color, k = 0) => ({ position: new THREE.Vector3(0, -999, 0), color: new THREE.Color(color), intensity: k, tell(camera) { AT.value[i].copy(this.position).applyMatrix4(camera.matrixWorldInverse); TINT.value[i].set(this.color.r, this.color.g, this.color.b).multiplyScalar(this.intensity); } });
// every dull material gets the lamps. more(shader) can add something of its own. near: [from, to] in metres: closer than that, the thing dissolves, so that the camera never flies into it
export function lit(m, { near = null, more = null, key = '' } = {}) {
  m.onBeforeCompile = (s) => {
    if (m.isMeshStandardMaterial) { s.uniforms.lampAt = AT; s.uniforms.lampTint = TINT; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 lampAt[4],lampTint[4];void main() {').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nfor(int i=0;i<4;i++){vec3 l=lampAt[i]+vViewPosition;float d=dot(l,l);reflectedLight.directDiffuse+=lampTint[i]*diffuseColor.rgb*max(0.,dot(normal,l)*inversesqrt(d))/(1.+d)*.32*(1.-smoothstep(150.,520.,d));}'); }
    if (near) { s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vFar;void main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvFar=-mvPosition.z;'); s.fragmentShader = s.fragmentShader.replace('void main() {', `varying float vFar;void main() {if(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(${near[0].toFixed(1)},${near[1].toFixed(1)},vFar))discard;`); }
    more?.(s);
  };
  m.customProgramCacheKey = () => `lit${near || ''}${key}`; return m;
}

/* ---------- shapes ---------- */
export const box = (w, h, d, r = 0.05) => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -h / 2); s.lineTo(a, -h / 2); s.absarc(a, -b, r, -Math.PI / 2, 0); s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelSize: r * 0.6, bevelThickness: r, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * r) / 2); return g; };
export const cyl = (r, h, n = 32, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n);
// a group of parts that becomes one mesh for each material: few things to draw
export function built(make, { cast = true } = {}) {
  const by = new Map(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  make((geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, k = 1) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(M.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(k, k, k))); if (!by.has(mat)) by.set(mat, []); by.get(mat).push(g); });
  const out = new THREE.Group(); for (const [mat, list] of by) { const m = new THREE.Mesh(joined(list), mat); m.castShadow = cast && !mat.isMeshBasicMaterial; m.receiveShadow = true; m.frustumCulled = false; out.add(m); } return out;
}
export function joined(list) { const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) { const all = new Float32Array(list.reduce((s, x) => s + x.attributes.position.count, 0) * n); let at = 0; for (const x of list) { all.set(x.attributes[k].array, at); at += x.attributes.position.count * n; } g.setAttribute(k, new THREE.BufferAttribute(all, n)); } list.forEach((x) => x.dispose()); return g; }
export const many = (geo, mat, list) => { const o = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); list.forEach(([x, y, z, k = 1, ry = 0, rx = 0, rz = 0], i) => { e.set(rx, ry, rz); const s = typeof k === 'number' ? [k, k, k] : k; o.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e), new THREE.Vector3(...s))); }); o.receiveShadow = true; o.frustumCulled = false; return o; };
// a strip of land with rows at the given x: close together where one looks
export function strip(xs, z0, z1, nz, height, tone, mat) {
  const nx = xs.length, pos = new Float32Array(nx * (nz + 1) * 3), nor = new Float32Array(pos.length), uv = new Float32Array(nx * (nz + 1) * 2), col = new Float32Array(pos.length), ix = [], c = new THREE.Color(), n = new THREE.Vector3(); let i = 0;
  for (let j = 0; j <= nz; j++) { const z = mix(z0, z1, j / nz); for (const x of xs) { const y = height(x, z), d = 0.25; n.set(height(x - d, z) - height(x + d, z), 2 * d, height(x, z - d) - height(x, z + d)).normalize(); pos.set([x, y, z], i * 3); nor.set([n.x, n.y, n.z], i * 3); uv.set([x / 3, z / 3], i * 2); tone(c, y, n.y, x, z); col.set([c.r, c.g, c.b], i * 3); i++; } }
  for (let j = 0; j < nz; j++) for (let k = 0; k < nx - 1; k++) { const a = j * nx + k, b = a + 1, d = a + nx, e = d + 1; ix.push(a, b, d, b, e, d); }      // z falls from row to row
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; return m;
}
// a body from its outline seen from the side: [z, y], corners rounded by r
export const round = (pts, r) => { const s = new THREE.Shape(), n = pts.length; pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], t = (q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r / d, 0.5); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }, u = t(a), v = t(b); i ? s.lineTo(...u) : s.moveTo(...u); s.quadraticCurveTo(...p, ...v); }); s.closePath(); return s; };
export const side = (pts, w, r) => { const g = new THREE.ExtrudeGeometry(round(pts.map(([z, y]) => [-z, y]), r), { depth: w - 0.16, bevelSize: 0.05, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(w - 0.16) / 2); g.rotateY(Math.PI / 2); return g; };
// a broken slab of ice
export function slab(k) { reseed(91 + k * 37); const g = new THREE.BoxGeometry(1, 1, 1, 2, 1, 2).toNonIndexed(), p = g.attributes.position, move = new Map(); for (let i = 0; i < p.count; i++) { const id = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join(); if (!move.has(id)) move.set(id, [rnd(0.34, -0.34), rnd(0.3, -0.3), rnd(0.34, -0.34)]); const [a, b, c] = move.get(id); p.setXYZ(i, p.getX(i) + a, p.getY(i) + b, p.getZ(i) + c); } g.computeVertexNormals(); return g; }
// the middle line of a crack: how much further on it lies at this x than at its bridge

/* ---------- signs that can be rewritten while the game is running. One is drawn per picture, so nothing jerks ---------- */
const waiting = []; export const drawSigns = () => { waiting.shift()?.(); }, signsLeft = () => waiting.length;
export function sign(w, h, px = 200, o = {}, near = null) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = lit(new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.5, ...o }), { near }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.frustumCulled = false;
  const paint = (draw) => { g.setTransform(px, 0, 0, px, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; };
  return { mesh, m, now: paint, draw: (f) => waiting.push(() => paint(f)), free() { t.dispose(); m.dispose(); mesh.geometry.dispose(); } };
}
export const plate = (q, W, H, edge, inner) => { q.fillStyle = edge; q.beginPath(); q.roundRect(0, 0, W, H, 0.12); q.fill(); q.fillStyle = inner; q.beginPath(); q.roundRect(0.07, 0.07, W - 0.14, H - 0.14, 0.08); q.fill(); q.textBaseline = 'middle'; q.textAlign = 'center'; };
// writes text as big as it fits
export const fit = (q, text, x, y, wide, size, weight = 800) => { q.font = `${weight} ${size}px Barlow, sans-serif`; const w = q.measureText(text).width; if (w > wide) q.font = `${weight} ${size * wide / w}px Barlow, sans-serif`; q.fillText(text, x, y); };

/* ---------- soft things in the air: flying snow ---------- */
const puffs = () => { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n - 0.5, v = y / n - 0.5, f = fb(u * 6 + 9, v * 6 + 4, 4), k = smooth(1, 0.12, Math.hypot(u, v) * 2 + (f - 0.48) * 1.1), i = (y * n + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * Math.min(1, 0.45 + 0.75 * f); d.data[i + 3] = 255 * k * (0.55 + 0.6 * f); } g.putImageData(d, 0, 0); return new THREE.CanvasTexture(c); };
export function cloud(n, tint, H) {
  const pos = new Float32Array(n * 3), so = new Float32Array(n * 3), g = new THREE.BufferGeometry(), life = Array.from({ length: n }, () => null); let at = 0; for (let i = 0; i < n; i++) so[i * 3 + 2] = Math.random();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('so', new THREE.BufferAttribute(so, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { H, m: { value: puffs() }, tint: { value: new THREE.Color(...tint) }, lamp: { value: new THREE.Vector3(0, -99, 0) } }, vertexShader: 'attribute vec3 so;uniform float H;uniform vec3 lamp;varying float O,R,L;void main(){vec4 m=modelViewMatrix*vec4(position,1.);O=so.y*smoothstep(1.5,5.,-m.z);R=so.z;L=exp(-distance(position,lamp)*.55);gl_PointSize=min(420.,so.x*H*projectionMatrix[1][1]*.5/-m.z);gl_Position=projectionMatrix*m;if(O<.004)gl_Position=vec4(9.);}', fragmentShader: 'uniform vec3 tint;uniform sampler2D m;varying float O,R,L;void main(){vec2 p=gl_PointCoord-.5;float a=R*6.28,c=cos(a),s=sin(a);vec4 t=texture2D(m,vec2(c*p.x-s*p.y,s*p.x+c*p.y)*.99+.5);gl_FragColor=vec4(tint*(.4+.6*smoothstep(.3,-.4,p.y)+.6*t.r)+vec3(1.4,.55,.16)*L,t.a*O);}' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 5;
  return { o, m, add(x, y, z, vx, vy, vz, size, grow, alpha, secs) { life[at] = { x, y, z, vx, vy, vz, size, grow, alpha, secs, t: 0 }; at = (at + 1) % n; },
    step(dt) { for (let i = 0; i < n; i++) { const p = life[i]; if (!p) continue; p.t += dt; const k = p.t / p.secs; if (k >= 1) { life[i] = null; so[i * 3 + 1] = 0; continue; } const slow = Math.exp(-p.t * 1.1); p.x += p.vx * dt * (0.4 + 0.6 * slow); p.y += p.vy * dt * slow; p.z += p.vz * dt * slow; pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; so[i * 3] = p.size + p.grow * Math.sqrt(k); so[i * 3 + 1] = p.alpha * Math.min(1, p.t * 9) * Math.pow(1 - k, 1.4); } g.attributes.position.needsUpdate = g.attributes.so.needsUpdate = true; } };
}
// falling snow in a box that travels with the camera
export function snowfall(n, H) {
  const p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const u = { H, eye: { value: new THREE.Vector3() }, time: { value: 0 }, fast: { value: 0 }, wind: { value: 0 }, blow: { value: 0 } };
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'uniform float H,time,fast,wind,blow;uniform vec3 eye;varying float A;void main(){vec3 b=vec3(46.,17.,64.);vec3 q=position*b;q.y-=time*(1.1+position.x*.9);q.x+=sin(time*.7+position.z*30.)*.5+wind*(.7+.6*position.y);vec3 lo=vec3(eye.x-23.,-1.,eye.z-60.);q=mod(q-lo,b)+lo;vec4 m=viewMatrix*vec4(q,1.);A=smoothstep(1.5,5.,-m.z)*smoothstep(62.,30.,-m.z)*(.35+.65*position.y);gl_PointSize=(1.+3.2*blow)*max(1.4,.05*(.5+position.y)*(1.+fast*.4)*H*projectionMatrix[1][1]*.5/-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float A;uniform float blow;void main(){vec2 p=(gl_PointCoord-.5)*2.;float s=.34*blow,c=sqrt(1.-s*s);p=vec2(c*p.x+s*p.y,(c*p.y-s*p.x)*(1.+7.*blow));float d=length(p);gl_FragColor=vec4(.8,.88,1.,smoothstep(1.,.2,d)*A*.75);}' })); o.frustumCulled = false; o.renderOrder = 6; return { o, u };
}
// stars, and northern lights that hang like curtains and move slowly
export const sky = () => new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { time: { value: 0 }, storm: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `${HASH}varying vec3 d;uniform float time,storm;float star(vec3 v,float k){vec2 p=vec2(atan(v.z,v.x),asin(v.y))*k;vec2 i=floor(p),f=fract(p)-.5;float r=h1(i);vec2 o=(h2(i+3.)-.5)*.7;return step(.965,r)*smoothstep(.09,.0,length(f-o))*(.4+2.*fract(r*77.));}
void main(){vec3 v=normalize(d);float y=v.y,a=atan(v.x,-v.z);vec3 col=mix(vec3(.018,.045,.085),vec3(.004,.008,.026),smoothstep(-.02,.5,y));if(y>-.02){col+=vec3(.8,.9,1.1)*star(v,100.)*smoothstep(.03,.2,y);
for(int i=0;i<3;i++){float k=float(i),T=time*.012*(1.+k*.4);float w=fb(vec2(a*(1.4+k*.35)+k*7.3+T,k*3.1));float h=y-(.055+k*.045+.17*w+.03*sin(a*5.+k*2.+T*3.));float ray=.35+.65*vn(vec2(a*(46.+k*21.)+w*22.+T*9.,k*9.));ray*=.45+.8*vn(vec2(a*(9.+k*3.)-T*4.,k*5.+2.));float on=smoothstep(.34,.62,fb(vec2(a*1.1+k*4.7+1.4,k*2.3+.7)));float up=smoothstep(-.012,.012,h)*exp(-max(h,0.)*(7.+k*1.5));col+=on*ray*up*mix(vec3(.10,1.15,.62),vec3(.34,.16,.72),smoothstep(.02,.30,h))*(.8-.14*k);}}if(storm>.01){float c=fb(vec2(a*2.2+time*.09,y*5.-time*.03))+.5*fb(vec2(a*6.+time*.22,y*13.));vec3 grey=vec3(.0100,.0225,.0350)*(.72+.75*c)*mix(1.,.45,smoothstep(.02,.5,y));grey=mix(vec3(.0110,.0240,.0370),grey,smoothstep(.0,.12,y));col=mix(col,grey,storm*.96);}gl_FragColor=vec4(col,1.);}` }));
