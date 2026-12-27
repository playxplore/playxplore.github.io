// Data collection and preparation: a night city that is made of falling data. Everything is drawn by the graphics card, no picture files.
// The rain falls in disorder. Where it lands, it becomes rows of a table. The bike in the street is half finished: clean in front, still raw at the back.
import * as THREE from 'three';
import { HASH, film, mirror } from '../lib/cine.js';

const SIGNS = '0123456789€£.,:;-/{}[]()<>="\'#%&*+?!_|~@$^\\abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ01234567890123456789,.:-€£01234567890';
const rnd = (() => { let s = 20261226; return (a = 1, b = 0) => { s = (s * 16807) % 2147483647; return b + (s / 2147483647) * (a - b); }; })();
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function signs() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), n = 96; c.width = 16 * n; c.height = 8 * n; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${n * 0.98}px "Rain Mono", monospace`;
  for (let i = 0; i < 128; i++) { const x = (i % 16 + 0.5) * n, y = (Math.floor(i / 16) + 0.54) * n; g.save(); g.beginPath(); g.rect(x - n / 2, y - n * 0.54, n, n); g.clip(); g.translate(x, y); g.scale(1.42, 0.98); g.fillText(SIGNS[i % SIGNS.length], 0, 0); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; return t;
}

// g: columns and rows, y upwards. A bright head falls, its trail gets darker above it
export const RAIN = `uniform sampler2D atlas;uniform float time;${HASH}
float sgn(vec2 g,float id,vec2 dx,vec2 dy){vec2 s=vec2(16.,8.),a=vec2(mod(id,16.),7.-floor(id/16.));return textureGrad(atlas,(a+clamp(fract(g),.02,.98))/s,dx/s,dy/s).r;}
vec2 fall(vec2 g,float seed,vec2 dx,vec2 dy){float c=floor(g.x),r=floor(g.y),h=h1(vec2(c*.731+seed,3.7+seed)),k=h1(vec2(c+9.1,seed*1.7)),L=mix(13.,40.,h),q=(r+time*mix(3.,11.,k))/L+h*17.,f=fract(q),b=pow(1.-f,1.7)*step(.12,h1(vec2(floor(q),c*1.31)));float id=floor(h1(vec2(c*1.17+seed,r*.913)+floor(time*(.4+3.*h1(vec2(r,c)))))*127.9);float s=sgn(g,id,dx,dy);return vec2(s*b,s*smoothstep(1.6/L,.3/L,f));}
const vec3 LOW=vec3(.0,.33,.10),MID=vec3(.045,1.,.31),TOP=vec3(.80,1.,.88);
vec3 ink(vec2 r,float k){return (mix(LOW,MID,smoothstep(.05,.75,r.x))*r.x*1.15+TOP*r.y*2.1)*k;}
vec3 haze(vec3 dir,vec3 away){float a=max(0.,dot(normalize(dir),normalize(away)));return vec3(.0008,.0065,.0035)+vec3(.02,.17,.075)*pow(a,60.)+vec3(.004,.040,.018)*pow(a,8.);}
`;

// the bike, part by part: [shape, how many signs lie on it, 'crank' for what turns with the feet]. Its front looks to -x
export function bikeParts() {
  const parts = [], tube = (a, b, r, r2 = r) => { const v = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r, v.length(), 14, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v.clone().normalize())).translate(...a.clone().add(b).multiplyScalar(0.5).toArray()); return g; }, bend = (pts, r, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 10), part = (g, n, what = '') => parts.push([g.index ? g.toNonIndexed() : g, n, what]);
  const R = V(0.51, 0.345, 0), F = V(-0.56, 0.345, 0), BB = V(0.075, 0.285, 0), S = V(0.215, 0.80, 0), Ht = V(-0.345, 0.875, 0), Hb = V(-0.385, 0.745, 0);
  part(tube(BB, S, 0.0165), 900); part(tube(S.clone().add(V(-0.006, -0.03, 0)), Ht.clone().add(V(-0.006, -0.03, 0)), 0.0155), 1000); part(tube(BB, Hb.clone().add(V(0.006, 0.02, 0)), 0.021), 1300); part(tube(Hb.clone().add(V(-0.006, -0.02, 0)), Ht.clone().add(V(0.004, 0.02, 0)), 0.021), 400);
  for (const s of [-1, 1]) { const o = V(0, 0, s * 0.058); part(tube(BB.clone().add(V(0, 0, s * 0.03)), R.clone().add(o), 0.010, 0.008), 500); part(tube(S.clone().add(V(0, -0.02, s * 0.018)), R.clone().add(o), 0.0085, 0.007), 500); part(bend([Hb.clone().add(V(-0.004, -0.02, s * 0.03)), Hb.clone().add(V(-0.018, -0.07, s * 0.052)), V(-0.475, 0.5, s * 0.055), V(-0.52, 0.40, s * 0.055), F.clone().add(V(0, 0, s * 0.055))], 0.0115), 700); part(tube(V(0.52, 0.36, s * 0.075), V(0.50, 0.725, s * 0.06), 0.005), 200); part(tube(V(0.27, 0.735, s * 0.06), V(0.70, 0.735, s * 0.06), 0.006), 260); }
  for (let i = 0; i < 5; i++) part(tube(V(0.30 + i * 0.09, 0.735, -0.06), V(0.30 + i * 0.09, 0.735, 0.06), 0.005), 60);
  for (const c of [R, F]) { const ring = (r, t, n, seg = 90) => part(new THREE.TorusGeometry(r, t, 12, seg).translate(c.x, c.y, 0), n); ring(0.325, 0.0195, 5200); ring(0.297, 0.009, 1700); part(new THREE.CylinderGeometry(0.021, 0.021, 0.10, 16).rotateX(Math.PI / 2).translate(c.x, c.y, 0), 260); for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, b = a + (i % 4 < 2 ? 0.42 : -0.42), z = i % 2 ? 0.032 : -0.032; part(tube(V(c.x + Math.cos(b) * 0.02, c.y + Math.sin(b) * 0.02, z), V(c.x + Math.cos(a) * 0.294, c.y + Math.sin(a) * 0.294, 0), 0.0016), 46); }
    const arc = [], [from, to] = c === R ? [-0.15, 3.0] : [0.35, 2.9]; for (let i = 0; i <= 20; i++) { const a = from + (to - from) * i / 20; arc.push(V(c.x + Math.cos(a) * 0.362, c.y + Math.sin(a) * 0.362, 0)); } const fg = bend(arc, 0.024, 60); { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const dx = p.getX(i) - c.x, dy = p.getY(i) - c.y, l = Math.hypot(dx, dy), k = 0.362 + (l - 0.362) * 0.22; p.setXY(i, c.x + dx / l * k, c.y + dy / l * k); } fg.computeVertexNormals(); } part(fg, 1700); }
  part(new THREE.TorusGeometry(0.083, 0.0055, 8, 60).translate(BB.x, BB.y, 0.048), 620); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.3; part(tube(V(BB.x, BB.y, 0.048), V(BB.x + Math.cos(a) * 0.08, BB.y + Math.sin(a) * 0.08, 0.048), 0.007, 0.005), 110); } for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; part(new THREE.BoxGeometry(0.006, 0.009, 0.004).rotateZ(a - Math.PI / 2).translate(BB.x + Math.cos(a) * 0.091, BB.y + Math.sin(a) * 0.091, 0.048), 8); }
  part(new THREE.TorusGeometry(0.036, 0.006, 8, 30).translate(R.x, R.y, 0.048), 200); part(tube(V(BB.x, BB.y + 0.091, 0.048), V(R.x, R.y + 0.039, 0.048), 0.0045), 420); part(tube(V(BB.x, BB.y - 0.091, 0.048), V(R.x, R.y - 0.039, 0.048), 0.0045), 420);
  for (const s of [-1, 1]) { const a = -0.55, e = V(BB.x + Math.cos(a) * 0.17 * s, BB.y + Math.sin(a) * 0.17 * s, s * 0.075); part(tube(V(BB.x, BB.y, s * 0.07), e, 0.012, 0.009), 260, 'crank'); part(new THREE.BoxGeometry(0.095, 0.02, 0.085).translate(e.x, e.y, s * 0.125), 420, 'crank'); }
  part(tube(S, V(0.245, 0.935, 0), 0.0125), 260); { const sad = new THREE.SphereGeometry(1, 40, 24), p = sad.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.026 + 0.062 * Math.pow(Math.max(0, x * 0.5 + 0.5), 1.35); p.setXYZ(i, 0.245 + x * 0.145, 0.965 + (y > 0 ? y * 0.030 : y * 0.022) + x * x * 0.012, z * k); } sad.computeVertexNormals(); part(sad, 1900); }
  part(tube(Ht, V(-0.325, 0.965, 0), 0.014), 200); part(tube(V(-0.325, 0.965, 0), V(-0.385, 0.985, 0), 0.0135), 160); part(bend([V(-0.17, 0.99, -0.285), V(-0.27, 1.0, -0.25), V(-0.38, 0.995, -0.13), V(-0.39, 0.985, 0), V(-0.38, 0.995, 0.13), V(-0.27, 1.0, 0.25), V(-0.17, 0.99, 0.285)], 0.0115, 70), 1500);
  for (const s of [-1, 1]) { part(tube(V(-0.265, 0.998, s * 0.255), V(-0.145, 0.987, s * 0.292), 0.0165), 420); part(bend([V(-0.31, 0.992, s * 0.235), V(-0.33, 0.965, s * 0.255), V(-0.24, 0.945, s * 0.285)], 0.0055), 130); } part(bend([V(-0.35, 0.985, 0.2), V(-0.47, 0.97, 0.12), V(-0.44, 0.82, 0.03), V(-0.42, 0.72, 0.02)], 0.0032), 170); part(new THREE.SphereGeometry(0.021, 16, 12).translate(-0.345, 1.022, 0.10), 160);
  const lampG = new THREE.CylinderGeometry(0.046, 0.026, 0.075, 26).rotateZ(Math.PI / 2).translate(-0.475, 0.845, 0); part(lampG, 520); part(tube(V(-0.39, 0.80, 0), V(-0.46, 0.83, 0), 0.007), 60); part(new THREE.BoxGeometry(0.022, 0.05, 0.075).translate(0.715, 0.71, 0), 160);
  return parts;
}
// many shapes become one
export const melt = (parts) => { let n = 0; for (const [g] of parts) n += g.attributes.position.count; const p = new Float32Array(n * 3), m = new Float32Array(n * 3); let o = 0; for (const [g] of parts) { p.set(g.attributes.position.array, o); m.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m, 3)); return g; };

// the fronts of the houses: windows, floors and pillars made of falling signs. change: for a game that needs the shaders a little different
export const walls = (u, change = (x) => x) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: change('attribute float seed;varying vec3 w,n;varying float sd;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);sd=seed;gl_Position=projectionMatrix*viewMatrix*p;}'), fragmentShader: change(`varying vec3 w,n;varying float sd;uniform vec3 away;${RAIN}
    void main(){vec3 a=abs(n);vec2 p=a.y>.6?w.xz:a.x>a.z?vec2(w.z,w.y):vec2(w.x,w.y);float d=distance(w,cameraPosition),l=max(0.,log2(d/11.)),i=floor(l),f=smoothstep(.55,1.,fract(l));vec2 c=vec2(.15,.19)*exp2(i),c2=c*2.,X=dFdx(p),Y=dFdy(p);
    vec2 r=mix(fall(p/c,sd+i,X/c,Y/c),fall(p/c2,sd+i+1.,X/c2,Y/c2),f);
    // windows, floors and pillars: the signs are denser there
    float k=.16,glowy=0.;if(a.y<.6){vec2 q=vec2(p.x/2.3+sd*.37,(p.y-.7)/3.3),id=floor(q),e=fract(q);float px=fwidth(q.x)*1.2,py=fwidth(q.y)*1.2,on=step(.5,h1(id+sd*3.1)),in1=smoothstep(.17-px,.17+px,e.x)*smoothstep(.83+px,.83-px,e.x)*smoothstep(.2-py,.2+py,e.y)*smoothstep(.86+py,.86-py,e.y),in2=smoothstep(.185,.185+px*2.,e.x)*smoothstep(.815,.815-px*2.,e.x)*smoothstep(.212,.212+py*2.,e.y)*smoothstep(.848,.848-py*2.,e.y)*mix(1.,.25,smoothstep(.02,.0,abs(e.x-.5)-px*.3));
      float far=smoothstep(120.,30.,d);float li=on*(.35+.65*h1(id*1.7+sd));k=mix(.10,mix(.03,1.25,li),in2);r.x+=in2*li*.12;r.x*=1.;glowy=(.16*max(0.,in1-in2)*(.3+li)+.17*smoothstep(.035,.015,abs(e.y-.055)))*far+in2*li*li*.34;if(p.y<3.7){float s=smoothstep(.25,.3,p.y)*smoothstep(3.1,3.0,p.y)*smoothstep(.05,.08,e.x)*smoothstep(.95,.92,e.x);k=mix(.12,.8+.7*h1(vec2(id.x,sd)),s);}k*=mix(1.,.45,smoothstep(6.,46.,p.y));glowy*=mix(1.,.3,smoothstep(5.,40.,p.y));}
    else k=.3;
    vec3 o=ink(r,k)+MID*glowy*.32;float lamp=exp(-max(0.,w.y-1.)*.16);o+=vec3(.004,.022,.013)*lamp*(.4+.6*a.x);
    // some values are wrong: they are amber
    vec2 cc=floor(p/c);if(h1(floor(cc/vec2(1.,9.))*1.37+sd)>.988)o=o.gga*vec3(1.35,.72,.10)*1.3;
    float g=1.-exp(-pow(d*.0115,1.7));o=mix(o,haze(w-cameraPosition,away)*1.25,g);gl_FragColor=vec4(o,1.);}`.replace('o.gga', 'vec3(o.g)')) });
// dark lacquer that mirrors the rain, and the signs that lie on it. hole: GLSL with float gone(vec3 p), 0 (whole) to 1 (dissolved)
export const lacquer = (u, hole) => new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: 'varying vec3 w,n,l;void main(){l=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w,n,l;uniform vec3 away;${RAIN}${hole}void main(){float k=gone(l);if(h1(vec2(floor(l.x*110.),3.))*.96+.02<k*1.25-.12)discard;vec3 v=normalize(w-cameraPosition),m=normalize(n);if(dot(m,v)>0.)m=-m;vec3 r=reflect(v,m);float f=.05+.95*pow(1.-max(0.,-dot(v,m)),4.);vec2 a=vec2(atan(r.x,-r.z)*2.4,r.y*3.4);float col=pow(h1(vec2(floor(a.x*5.),2.)),3.)*smoothstep(-.2,.9,r.y)*(.35+.65*vn(vec2(a.x*2.,a.y*1.5)));vec3 e=vec3(.03,.20,.11)*pow(max(0.,dot(r,normalize(away))),5.)*2.6+mix(MID,TOP,.45)*col*1.5+vec3(.55,1.,.8)*smoothstep(.93,.99,r.y)*1.3;gl_FragColor=vec4(vec3(.002,.005,.004)+e*(f*.9+.10)+vec3(.12,.95,.5)*pow(1.-max(0.,-dot(v,m)),3.)*.30,1.);}` });
export function swarm(parts, u, hole, share = 0.62) {
  const plane = new THREE.PlaneGeometry(1, 1);
  const pos = [], nor = [], a = V(), b = V(), c = V(), n = V(), q = V(); for (const [g, count] of parts) { const p = g.attributes.position, nn = g.attributes.normal, T = p.count / 3, sum = new Float32Array(T); let s = 0; for (let i = 0; i < T; i++) { a.fromBufferAttribute(p, i * 3); b.fromBufferAttribute(p, i * 3 + 1); c.fromBufferAttribute(p, i * 3 + 2); s += b.sub(a).cross(c.sub(a)).length(); sum[i] = s; }
      for (let j = 0; j < count * share; j++) { const x = rnd(s); let lo = 0, hi = T - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < x) lo = m + 1; else hi = m; } let r1 = rnd(), r2 = rnd(); if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; } a.fromBufferAttribute(p, lo * 3); b.fromBufferAttribute(p, lo * 3 + 1); c.fromBufferAttribute(p, lo * 3 + 2); q.copy(a).addScaledVector(b.sub(a), r1).addScaledVector(c.sub(a), r2); n.fromBufferAttribute(nn, lo * 3); pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); } }
    const g = new THREE.InstancedBufferGeometry(); g.index = plane.index; g.setAttribute('position', plane.attributes.position); g.setAttribute('uv', plane.attributes.uv); g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(pos), 3)); g.setAttribute('no', new THREE.InstancedBufferAttribute(new Float32Array(nor), 3)); g.instanceCount = pos.length / 3;
    const cloud = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec3 at,no;varying vec2 v;varying float id,b,hd;uniform float time;${HASH}${hole}void main(){float i=float(gl_InstanceID),h=h1(vec2(i*.0137,i*.00071)),k2=h1(vec2(i*.0071,4.)),k=gone(at);vec3 p=at+no*.0025;float up=step(h,k*.86)*pow(k2,2.1)*(.35+k)*2.3;p.y+=up;float loose=step(.03,up);if(loose>.5){p.x=(floor(p.x*46.)+.5)/46.;p.z=(floor(p.z*24.)+.5)/24.;}float c=floor(p.x*46.)+floor(p.z*24.)*57.,f=fract((p.y*22.+time*mix(2.,6.,h1(vec2(c,8.))))/mix(9.,22.,h1(vec2(c,1.)))+h1(vec2(c,5.)));
      vec4 w=modelMatrix*vec4(p,1.);vec3 n=normalize(mat3(modelMatrix)*no),vd=normalize(cameraPosition-w.xyz);float e=1.-abs(dot(n,vd));b=mix(.13+.50*pow(e,2.)+.34*pow(1.-f,3.),pow(1.-f,1.6)*1.0,loose)*mix(1.,.5,loose*k2);hd=smoothstep(.10,.0,f);id=floor(h1(vec2(i*.31,floor(time*(.3+k2*2.))))*127.9);v=uv;vec4 q=viewMatrix*w;q.xy+=position.xy*vec2(.0172,.0212)*mix(1.,1.18,loose);gl_Position=projectionMatrix*q;}`, fragmentShader: `varying vec2 v;varying float id,b,hd;${RAIN}void main(){float s=sgn(v,id,dFdx(v),dFdy(v));gl_FragColor=vec4((mix(LOW,MID,smoothstep(.1,.8,b))*b*1.3+TOP*hd*.62)*s,1.);}` })); cloud.frustumCulled = false; cloud.renderOrder = 3; return cloud;
}

export function city(box, { width, height, dpr = 1, phone = false, light = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.setClearColor(0x000201, 1); box.append(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(phone ? 47 : 35, width / height, 0.1, 260), wet = mirror(0), u = { atlas: { value: signs() }, time: { value: 40 }, away: { value: V(0.02, 0.055, -1) } };
  if (phone) { camera.position.set(-0.25, 1.62, 6.3); camera.lookAt(0.1, 1.92, 0); } else { camera.position.set(-0.2, 1.22, 6.1); camera.lookAt(-1.02, 1.42, 0); }

  /* ---------- houses ---------- */
  const wall = walls(u);
  const list = [], add = (x, y, z, w, h, d, sd = rnd(40)) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); g.setAttribute('seed', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(sd), 1)); list.push(g); };
  for (const side of [-1, 1]) for (let z = 9; z > -120;) {
    const d = rnd(13, 7), w = rnd(13, 8), near = z > -14, h = near ? rnd(24, 15) : rnd(54, 17), sd = rnd(50), x0 = side * (6.1 + rnd(0.7)), cx = x0 + side * w / 2, cz = z - d / 2; add(cx, 0, cz, w, h, d - 0.35, sd); add(cx - side * 0.12, h, cz, w + 0.1, 0.5, d - 0.1, sd); add(cx - side * 0.16, 3.75, cz, w + 0.1, 0.28, d - 0.2, sd);
    if (h > 22) add(cx + side * 1.2, h + 0.5, cz, w * 0.62, rnd(16, 5), d * 0.6, sd + 3); else for (let i = 0; i < 3; i++) add(cx + rnd(3, -3), h + 0.5, cz + rnd(d / 3, -d / 3), rnd(2.4, 0.8), rnd(2.6, 0.8), rnd(2, 0.8), sd + i);
    for (let y = 4.1; y < h - 3; y += 3.3) if (rnd() < (near ? 0.55 : 0.35)) { const bz = cz + rnd(d * 0.3, -d * 0.3), bw = rnd(3.4, 1.8); add(x0 - side * 0.45, y, bz, 0.95, 0.12, bw, sd); add(x0 - side * 0.9, y + 0.1, bz, 0.05, 0.92, bw, sd + 7); }
    if (rnd() < 0.7) { const sy = rnd(7, 4.4), sh = rnd(5.5, 2.6); add(x0 - side * 0.75, sy, z - rnd(d - 1, 1), 1.0, sh, 0.22, rnd(90)); }      // signs that stand out from the wall
    z -= d + (rnd() < 0.25 ? rnd(4, 2) : 0);
  }
  for (const [z, y, h] of [[-34, 13.5, 2.4]]) { add(0, y, z, 13.5, h, 2.6, 5 + y); add(0, y - 0.3, z, 13.5, 0.3, 3, 8); }      // bridges between the houses
  for (const [x, z] of [[-4.75, -4], [4.75, -9.5], [-4.75, -17], [4.75, -25]]) { add(x, 0, z, 0.1, 5.6, 0.1, 3); add(x - Math.sign(x) * 0.6, 5.5, z, 1.3, 0.09, 0.09, 4); }
  for (const g of list) scene.add(new THREE.Mesh(g, wall));

  /* ---------- the end of the street: the finished table, high as a house ---------- */
  const HEAD = ['city', 'year', 'km', 'price_eur'], TOWN = ['Lisbon', 'Krakow', 'Ghent', 'Porto', 'Leipzig', 'Turin', 'Aarhus', 'Delft'];
  const rows = (n) => Array.from({ length: n }, () => [TOWN[Math.floor(rnd(8))], String(2012 + Math.floor(rnd(14))), String(Math.floor(rnd(98, 4)) * 100), (Math.floor(rnd(190, 18)) * 5).toFixed(2)]);
  const sheet = (w, h, n, { mess = 0, size = 0.62, head = true } = {}) => {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const rh = h / (n + 1), at = [0.035, 0.36, 0.60, 0.965]; g.textBaseline = 'middle';
    const put = (t, k, y, color, a = 1) => { g.globalAlpha = a; g.fillStyle = color; g.textAlign = k < 1 ? 'left' : 'right'; g.fillText(t, (k < 1 ? at[k] : [0, 0.47, 0.70, 0.965][k]) * w, y); };
    rows(n).forEach((r, i) => { const y = (i + 1.5) * rh, far = mess ? Math.max(0, (mess - i) / mess) : 0; g.font = `600 ${rh * size}px "Rain Mono", monospace`; r.forEach((t, k) => { const bad = mess && rnd() < far * 0.42; if (bad && far < 0.12 && i > 3) t = 'NaN'; else if (bad) t = [['LISBON ', 'krakow', 'Prto', '?'], ['21', '2091', '', 'NaN'], ['NaN', '12.5k', '-1', ''], ['1,200.-', '£ 380', 'call me', '1']][k][Math.floor(rnd(4))]; put(t, k, y + (bad ? rnd(rh * 0.3, -rh * 0.3) * far : 0), bad ? '#ff0' : '#0f0', 1); }); g.globalAlpha = 0.42; g.fillStyle = '#0f0'; g.fillRect(0.02 * w, (i + 2) * rh - 1.5, 0.96 * w, 3); });
    if (head) { g.font = `700 ${rh * size}px "Rain Mono", monospace`; HEAD.forEach((t, k) => put(t, k, rh * 0.5, '#0ff')); g.globalAlpha = 1; g.fillStyle = '#0ff'; g.fillRect(0.02 * w, rh - 4, 0.96 * w, 6); } g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
  };
  const tower = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 32), new THREE.ShaderMaterial({ uniforms: { ...u, map: { value: sheet(1024, 2048, 17, { size: 0.47 }) } }, vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec2 v;varying vec3 w;uniform sampler2D map;uniform vec3 away;${RAIN}void main(){vec3 t=texture2D(map,v).rgb;vec3 o=mix(MID,TOP,t.b)*t.g*1.5+vec3(.002,.03,.013);gl_FragColor=vec4(mix(o,haze(w-cameraPosition,away)*1.25,.22),1.);}` })); tower.position.set(0, 16, -92); scene.add(tower);

  /* ---------- the street: wet, and the rain becomes rows on it ---------- */
  const N = 30, floorMap = sheet(2048, 4096, N, { mess: 20, size: 0.72, head: false }); wet.size(Math.round(width * dpr * (light ? 0.42 : 0.75)), Math.round(height * dpr * (light ? 0.42 : 0.75)));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 150).rotateX(-Math.PI / 2).translate(0, 0, -60), new THREE.ShaderMaterial({ uniforms: { ...u, map: { value: floorMap }, mir: { value: wet.texture }, mm: { value: wet.matrix }, lampAt: { value: V(0, 0, 0) }, lampTo: { value: V(0, 0, 1) } }, vertexShader: 'uniform mat4 mm;varying vec3 w;varying vec4 m;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;m=mm*p;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;varying vec4 m;uniform sampler2D map,mir;uniform vec3 away,lampAt,lampTo;${RAIN}
    void main(){float d=distance(w,cameraPosition),n=fb(w.xz*vec2(.55,.38)),fine=vn(w.xz*38.)*.6+vn(w.xz*91.)*.4,pud=smoothstep(.40,.62,n);vec2 bump=(vec2(vn(w.xz*7.),vn(w.xz*7.+31.))-.5)*mix(.030,.004,pud)+(vec2(vn(w.xz*45.),vn(w.xz*45.+9.))-.5)*mix(.016,.0,pud);
    vec2 q=m.xy/m.w+bump*vec2(1.,2.2)/max(1.,d*.22);float fres=mix(.16,1.,pow(1.-clamp((cameraPosition.y)/d,0.,1.),3.));vec3 re=vec3(0.);for(int i=0;i<5;i++)re+=texture2D(mir,q+vec2(0.,(float(i)-2.)*mix(.012,.0018,pud)),mix(3.2,.8,pud)).rgb;re/=5.;
    vec3 o=vec3(.0025,.0055,.0045)*(.5+fine)+min(re,vec3(2.4))*mix(.42,.95,pud)*fres;
    // the rows
    vec2 t=vec2((w.x+2.35)/5.9,(4.75-w.z)/(${N + 1}.*.62));if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){vec3 s=texture2D(map,t).rgb;float bad=step(.35,s.r)*step(s.b,.5),k=mix(.5,1.,fine)*smoothstep(1.,.45,t.y)*mix(.75,1.,pud);o+=mix(MID*s.g*.62,vec3(1.,.50,.06)*s.r*1.15,bad)*k;}
    // light of the lamp
    vec3 L=w-lampAt;float al=dot(normalize(L.xz),lampTo.xz);o+=vec3(.55,1.,.78)*smoothstep(.86,.985,al)*exp(-length(L)*.55)*(.05+.22*fine)*.9;
    // drops hit the street
    vec2 c=floor(w.xz*3.2);vec2 e=fract(w.xz*3.2)-.5-(h2(c)-.5)*.5;float a=fract(time*.9+h1(c*1.9)),ri=smoothstep(.03,.0,abs(length(e)-a*.34))*(1.-a)*step(.62,h1(c+floor(time*.9+h1(c*1.9))));o+=MID*ri*.28*smoothstep(14.,3.,d);
    float g=1.-exp(-pow(d*.0135,1.5));o=mix(o,haze(w-cameraPosition,away),g);gl_FragColor=vec4(o,1.);}` })); scene.add(floor);

  /* ---------- rain in the air ---------- */
  const strip = new THREE.InstancedBufferGeometry(), plane = new THREE.PlaneGeometry(1, 1); strip.index = plane.index; strip.setAttribute('position', plane.attributes.position); const M = phone ? 460 : 620, A = new Float32Array(M * 4), B = new Float32Array(M * 2);
  for (let i = 0; i < M; i++) { const z = i < 34 ? rnd(4.1, 2.2) : 1.4 - Math.pow(rnd(), 1.5) * 62, wide = 1.6 + (5.6 - z) * 0.62; let x = rnd(Math.min(9, wide), -Math.min(9, wide)); if (z > -1.4 && x > -0.75 && x < 2.6) x = x < 1 ? -0.9 - rnd(1.2) : 2.7 + rnd(1); const c = rnd(0.082, 0.045) * (z < -12 ? 1.6 : 1), h = c * 1.22 * Math.floor(rnd(60, 22)); A.set([x, rnd(z < -10 ? 17 : 7.5, 0.3) + h / 2, z, c], i * 4); B.set([h, rnd(100)], i * 2); }
  strip.setAttribute('at', new THREE.InstancedBufferAttribute(A, 4)); strip.setAttribute('of', new THREE.InstancedBufferAttribute(B, 2)); strip.instanceCount = M;
  const air = new THREE.Mesh(strip, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'attribute vec4 at;attribute vec2 of;varying vec2 g;varying float sd,d,soft;varying vec3 w;void main(){vec3 v=cameraPosition-at.xyz;vec3 r=normalize(vec3(v.z,0.,-v.x));d=length(v);soft=clamp((3.4-d)*.9,0.,1.)*5.;w=at.xyz+r*position.x*at.w*(1.+soft*.12)+vec3(0.,position.y*of.x,0.);g=vec2(position.x+.5,(position.y+.5)*of.x/(at.w*1.22));sd=of.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec2 g;varying float sd,d,soft;varying vec3 w;${RAIN}void main(){vec2 X=dFdx(g)*(1.+soft),Y=dFdy(g)*(1.+soft);vec2 r=fall(vec2(clamp(g.x,.01,.99),g.y),sd,X,Y);float k=mix(.95,.30,clamp(soft/5.,0.,1.))*exp(-d*.028)*smoothstep(0.,.35,w.y);vec3 o=ink(r,k);if(h1(vec2(sd,1.))>.955)o=vec3(1.35,.62,.08)*(r.x+r.y*1.4)*k;gl_FragColor=vec4(o,1.);}` })); air.frustumCulled = false; scene.add(air);

  /* ---------- the bike ---------- */
  const bike = new THREE.Group(), parts = bikeParts();
  // dark lacquer under the signs. It mirrors the rain, and disappears column by column towards the back
  const HOLE = 'float gone(vec3 p){return smoothstep(.02,.50,p.x+(h1(vec2(floor(p.x*46.),floor(p.z*30.)))-.5)*.34);}', merged = melt(parts);
  const body = new THREE.Mesh(merged, lacquer(u, HOLE)); bike.add(body);
  bike.add(swarm(parts, u, HOLE));
  // the lamp shines, and its light can be seen in the damp air
  const glow = (r, color, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r, r), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(...color) }, k: { value: k } }, vertexShader: 'varying vec2 v;void main(){v=uv-.5;vec4 q=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);q.xy+=position.xy;q.z+=.06;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float k;void main(){float d=length(v)*2.;gl_FragColor=vec4(c*k*(exp(-d*d*60.)*5.+pow(max(0.,1.-d),3.)*.35),1.);}' })); return m; };
  const g1 = glow(0.62, [0.6, 1, 0.78], 0.62); g1.position.set(-0.53, 0.845, 0); bike.add(g1); const g2 = glow(0.34, [1, 0.42, 0.05], 0.8); g2.position.set(0.735, 0.71, 0); bike.add(g2);
  const cone = new THREE.ConeGeometry(0.62, 2.1, 48, 1, true).translate(0, -1.05, 0).rotateZ(-Math.PI / 2 - 0.0).rotateZ(0.30).translate(-0.51, 0.845, 0), beam = new THREE.Mesh(cone, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { from: { value: V(-0.51, 0.845, 0) } }, vertexShader: 'varying vec3 l,n,w;void main(){l=position;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying vec3 l,n,w;uniform vec3 from;void main(){float d=length(l-from),e=abs(dot(normalize(n),normalize(cameraPosition-w)));gl_FragColor=vec4(vec3(.45,1.,.72)*pow(e,2.2)*exp(-d*1.5)*.13*smoothstep(0.,.25,w.y),1.);}' })); beam.renderOrder = 4; bike.add(beam);
  bike.scale.setScalar(phone ? 1.2 : 1.34); bike.rotation.y = phone ? 0.42 : 0.36; bike.position.set(phone ? 0.12 : 0.40, 0, phone ? 0.4 : 0.70); scene.add(bike); bike.updateMatrixWorld(true);
  floor.material.uniforms.lampAt.value.copy(V(-0.51, 0, 0).applyMatrix4(bike.matrixWorld)); floor.material.uniforms.lampTo.value.copy(V(-1, 0, 0).transformDirection(bike.matrixWorld));

  const shot = film(renderer, { samples: light ? 2 : 4, exposure: 1.18, lens: { at: 5.0, wide: 0.10 } }); shot.look.edge.value = 0.95;
  const w = Math.round(width * dpr), h = Math.round(height * dpr); renderer.setSize(w, h, false); renderer.domElement.style.cssText = `width:${width}px;height:${height}px;display:block`; shot.size(w, h);
  const draw = (t) => { u.time.value = 40 + t; wet.draw(renderer, scene, camera, [floor]); shot.draw(scene, camera, t); };
  const spot = (x, y, z) => { const p = V(x, y, z).applyMatrix4(bike.matrixWorld).project(camera); return [(p.x + 1) / 2 * width, (1 - p.y) / 2 * height]; };
  // for slow devices: one thing less each time, false when there's nothing left to save
  const fewer = [() => { strip.instanceCount = Math.round(M * 0.5); }, () => { shot.size(Math.round(w * 0.7), Math.round(h * 0.7)); renderer.setSize(Math.round(w * 0.7), Math.round(h * 0.7), false); }, () => { wet.size(Math.round(w * 0.25), Math.round(h * 0.25)); }], less = () => { const f = fewer.shift(); f?.(); return !!f; };
  const free = () => { scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); for (const t of [u.atlas.value, floorMap, tower.material.uniforms.map.value]) t.dispose(); wet.free(); shot.free(); renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove(); };
  return { draw, spot, less, free, renderer, scene, camera, u, bike };
}
