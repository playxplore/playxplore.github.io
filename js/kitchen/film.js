// The look of the kitchen course: an old animated film. Figures have two tones and an ink line, backgrounds are painted, lights glow,
// and the finished picture gets the softness, the colours and the grain of film.
import { THREE } from '../lib/stage.js';
import { calm } from '../lib/ui.js';

export const BEAT = 1 / 12;      // figures move 12 times a second, like drawings on film
const two = new THREE.DataTexture(new Uint8Array([0, 0, 255, 255]), 4, 1, THREE.RedFormat); two.minFilter = two.magFilter = THREE.NearestFilter; two.needsUpdate = true;
export const cel = (color, more = {}) => new THREE.MeshToonMaterial({ color, gradientMap: two, ...more });
export const flat = (color, more = {}) => new THREE.MeshBasicMaterial({ color, ...more });
// the light of a cel: a cool shadow colour everywhere, and one warm lamp
export function light(scene, { shade = '#8a84b8', lamp = '#ffdca0', from = [-4, 7, 6] } = {}) { scene.add(new THREE.AmbientLight(shade, 1.75)); const sun = new THREE.DirectionalLight(lamp, 2.1); sun.position.set(...from); scene.add(sun); return sun; }

const ink = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { fat: { value: 0.0026 } }, vertexShader: 'uniform float fat;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*fat*-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: 'void main(){gl_FragColor=vec4(.028,.012,.018,1.);}' });
// draws an ink line round everything in a group that has cel colours
export function outline(root) { const all = []; root.traverse((m) => { if (m.isMesh && m.material.isMeshToonMaterial && !m.userData.plain) all.push(m); }); for (const m of all) { const o = new THREE.Mesh(m.geometry, ink); o.userData.ink = true; m.add(o); } return root; }

// melts everything in a group that never moves into one piece with one ink line: a hundred things then cost no more than one. Parts with userData.moves stay on their own
export function bake(root, { fat = true } = {}) {
  root.updateMatrixWorld(true); const back = root.matrixWorld.clone().invert(), sets = { lit: [], own: [] }, gone = [], walk = (o) => { for (const c of o.children) { if (c.userData.moves) { bake(c); continue; } if (c.isMesh && !c.userData.ink && !c.material.map && !c.material.transparent) { (c.material.isMeshToonMaterial ? sets.lit : sets.own).push(c); gone.push(c); } walk(c); } };
  walk(root); for (const [kind, list] of Object.entries(sets)) { if (!list.length) continue; const pos = [], nor = [], col = [], v = new THREE.Vector3(), m = new THREE.Matrix4(), nm = new THREE.Matrix3(); for (const o of list) { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, q = g.attributes.normal, c = o.material.color; m.multiplyMatrices(back, o.matrixWorld); nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const one = new THREE.Mesh(g, kind === 'lit' ? cel('#fff', { vertexColors: true }) : flat('#fff', { vertexColors: true })); root.add(one); if (kind === 'lit' && fat) { const o = new THREE.Mesh(g, ink); o.userData.ink = true; one.add(o); } }
  for (const o of gone) { o.geometry.dispose(); if (o.children.length) { const keep = new THREE.Group(); keep.position.copy(o.position); keep.quaternion.copy(o.quaternion); keep.scale.copy(o.scale); o.parent.add(keep); for (const c of [...o.children]) if (!gone.includes(c)) keep.add(c); } o.removeFromParent(); } return root;
}

const seed = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
// a painted plane. draw(g, w, h, brush): brush(x, y, w, h, colours, how many, { long, thick, tilt, strong }) fills a field with visible strokes
export function painting(w, h, draw, px = 110) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const g = c.getContext('2d'); g.lineCap = 'round'; let n = 1;
  const brush = (x, y, bw, bh, colours, many, { long = 60, thick = 14, tilt = 0, strong = 0.16 } = {}) => { g.save(); g.beginPath(); g.rect(x, y, bw, bh); g.clip(); for (let i = 0; i < many; i++) { const px0 = x + seed(n++) * bw, py = y + seed(n++) * bh, l = long * (0.4 + seed(n++)), a = tilt + (seed(n++) - 0.5) * 0.16; g.globalAlpha = strong * (0.4 + seed(n++)); g.strokeStyle = colours[Math.floor(seed(n++) * colours.length)]; g.lineWidth = thick * (0.4 + seed(n++)); g.beginPath(); g.moveTo(px0, py); g.quadraticCurveTo(px0 + Math.cos(a) * l * 0.5, py + Math.sin(a) * l * 0.5 + (seed(n++) - 0.5) * thick * 0.6, px0 + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke(); } g.restore(); };
  draw(g, c.width, c.height, brush); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}
// a pool of light in a painting
export const pool = (g, x, y, r, color, a = 0.5) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, color); q.addColorStop(1, `${color}00`); g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
export { seed };

/* ---------- from the drawing to the film ---------- */
const VERT = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', quad = (frag, uniforms) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: VERT, fragmentShader: `varying vec2 v;uniform sampler2D map;uniform vec2 px;${frag}` });
export function film({ grain = 1 } = {}) {
  const size = new THREE.Vector2(), target = (o) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o }), main = target({ samples: 4 }), a = target({ depthBuffer: false }), b = target({ depthBuffer: false }), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); mesh.frustumCulled = false; const stageOf = new THREE.Scene(); stageOf.add(mesh);
  const bright = quad('void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)*px*2.;c+=texture2D(map,v+o).rgb;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.42,1.05,l),1.);}', { map: { value: main.texture }, px: { value: new THREE.Vector2() } });
  const blur = quad('uniform vec2 dir;void main(){vec3 c=texture2D(map,v).rgb*.2;for(int i=1;i<6;i++){float f=float(i)*1.7;float w=.19*exp(-float(i*i)*.075);c+=(texture2D(map,v+dir*px*f).rgb+texture2D(map,v-dir*px*f).rgb)*w*.72;}gl_FragColor=vec4(c,1.);}', { map: { value: null }, px: { value: new THREE.Vector2() }, dir: { value: new THREE.Vector2() } });
  // soft edges, colours a hair apart, lifted shadows, warm lights, grain, darker corners
  const last = quad(`uniform sampler2D glow;uniform float beat,noise,ratio,cold;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
    void main(){vec2 u=v+vec2(r(vec2(beat,1.))-.5,r(vec2(beat,2.))-.5)*px*.7*noise;vec3 c;c.r=texture2D(map,u+vec2(px.x*.55,0.)).r;c.g=texture2D(map,u).g;c.b=texture2D(map,u-vec2(px.x*.55,0.)).b;c=mix(c,(texture2D(map,u+vec2(px.x,0.)).rgb+texture2D(map,u-vec2(px.x,0.)).rgb)*.5,.22);
    c+=texture2D(glow,u).rgb*vec3(.72,.5,.42);c=srgb(clamp(c,0.,1.));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.93);c=mix(c,mix(vec3(.05,.16,.3),vec3(.86,.97,1.),smoothstep(0.,.95,l*1.12)),cold*.82);c=mix(vec3(.055,.05,.095),vec3(1.,.968,.9),c);c+=vec3(.02,.004,-.018)*smoothstep(.4,1.,l);
    vec2 q=(v-.5)*vec2(min(ratio,1.7),1.);c*=1.-dot(q,q)*.34;float g=r(floor(v/px/1.35)+beat*7.)-.5+(r(floor(v/px/3.1)+beat*3.)-.5)*.6;c+=g*.04*noise*(1.-l*.55);gl_FragColor=vec4(c,1.);}`, { map: { value: main.texture }, glow: { value: b.texture }, px: { value: new THREE.Vector2() }, beat: { value: 0 }, noise: { value: grain }, ratio: { value: 1.6 }, cold: { value: 0 } });
  const pass = (gl, mat, to) => { mesh.material = mat; gl.setRenderTarget(to); gl.render(stageOf, cam); };
  const shot = (gl, scene, camera) => {
    gl.getDrawingBufferSize(size); if (main.width !== size.x || main.height !== size.y) { main.setSize(size.x, size.y); const w = Math.max(2, size.x >> 2), h = Math.max(2, size.y >> 2); a.setSize(w, h); b.setSize(w, h); bright.uniforms.px.value.set(1 / size.x, 1 / size.y); blur.uniforms.px.value.set(1 / w, 1 / h); last.uniforms.px.value.set(1 / size.x, 1 / size.y); last.uniforms.ratio.value = size.x / size.y; }
    last.uniforms.beat.value = calm() ? 1 : Math.floor(performance.now() / 1000 / BEAT) % 97; gl.setRenderTarget(main); gl.render(scene, camera); pass(gl, bright, a);
    for (const [d, from, to] of [[[1, 0], a, b], [[0, 1], b, a], [[2.4, 0], a, b], [[0, 2.4], b, a]]) { blur.uniforms.map.value = from.texture; blur.uniforms.dir.value.set(...d); pass(gl, blur, to); } last.uniforms.glow.value = a.texture; pass(gl, last, null);
  };
  shot.cold = last.uniforms.cold; return shot;      // cold: 0 to 1, when the kitchen freezes
}
