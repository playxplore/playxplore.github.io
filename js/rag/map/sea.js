// The sea of the 3D map: a living chart. Depth lines and foam follow the coasts; night lies over the lighthouse. Also the dotted route.
import * as THREE from 'three';
import { NOISE } from '../../lib/glow.js';

const FAR = 3;      // how far from land the depth lines go
// how far every point of the water is from the nearest coast
function field(W, D, coasts) {
  const step = 0.17, w = Math.ceil(W / step), h = Math.ceil(D / step), data = new Uint16Array(w * h), shapes = coasts.map(({ line, x, z }) => ({ p: line.map(([a, b]) => [a + x, b + z]), x, z, r: Math.max(...line.map(([a, b]) => Math.hypot(a, b))) })), far = new Float32Array(w * h).fill(FAR);
  for (const { p, x, z, r } of shapes) { const R = r + FAR, i0 = Math.max(0, Math.floor((x - R + W / 2) / step)), i1 = Math.min(w - 1, Math.ceil((x + R + W / 2) / step)), j0 = Math.max(0, Math.floor((z - R + D / 2) / step)), j1 = Math.min(h - 1, Math.ceil((z + R + D / 2) / step));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = (i + 0.5) * step - W / 2, Z = (j + 0.5) * step - D / 2; let best = 1e9, inside = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) { const [x1, z1] = p[a], [x2, z2] = p[b], dx = x2 - x1, dz = z2 - z1, u = Math.max(0, Math.min(1, ((X - x1) * dx + (Z - z1) * dz) / (dx * dx + dz * dz))), q = (X - x1 - u * dx) ** 2 + (Z - z1 - u * dz) ** 2; if (q < best) best = q; if ((z1 > Z) !== (z2 > Z) && X < (x2 - x1) * (Z - z1) / (z2 - z1) + x1) inside = !inside; } const d = inside ? 0 : Math.sqrt(best), n = j * w + i; if (d < far[n]) far[n] = d; } }
  for (let i = 0; i < data.length; i++) data[i] = THREE.DataUtils.toHalfFloat(far[i]);
  const t = new THREE.DataTexture(data, w, h, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; t.real = [w * step, h * step]; return t;
}
export function sea({ W, D, coasts, night, time }) {
  const map = field(W, D, coasts), mat = new THREE.ShaderMaterial({ uniforms: { time, far: { value: map }, real: { value: new THREE.Vector2(...map.real) }, origin: { value: new THREE.Vector2(-W / 2, -D / 2) }, night: { value: new THREE.Vector3(...night) } },
    vertexShader: 'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float time;uniform sampler2D far;uniform vec2 real,origin;uniform vec3 night;varying vec2 p;${NOISE}
    float at(vec2 q){return texture2D(far,(q-origin)/real).r;}
    float line(float d,float v,float w){float f=fwidth(d);return 1.-smoothstep(w,w+f*1.6,abs(d-v));}
    void main(){
      float n=noise(p*1.3+vec2(time*.12,time*.07)),big=fbm(p*.13+vec2(time*.012,2.));
      vec2 q=p+(vec2(noise(p*2.1+time*.25),noise(p*2.1+7.-time*.22))-.5)*.2;float d=at(q);
      vec3 open=mix(vec3(.60,.815,.895),vec3(.47,.72,.84),smoothstep(.3,.75,big)),c=open;
      c=mix(vec3(.40,.70,.79),c,smoothstep(1.55,1.62,d+n*.16));c=mix(vec3(.36,.69,.755),c,smoothstep(.86,.92,d+n*.12));c=mix(vec3(.50,.80,.80),c,smoothstep(.34,.4,d+n*.1));
      float ink=line(d+n*.16,1.58,.008)*.35+line(d+n*.12,.89,.008)*.4+line(d,2.35,.006)*.22;c=mix(c,vec3(.08,.2,.45),ink);
      float run=fract(d*1.25+time*.13+n*.12);float foam=(1.-smoothstep(.05,.09,abs(run-.5)*1.1))*smoothstep(1.35,.2,d)*step(.02,d)*smoothstep(.35,.6,noise(p*2.6+time*.1));foam=max(foam*.75,1.-smoothstep(.1,.15,d+(n-.5)*.14));c=mix(c,vec3(.97,1.,.985),foam*.92);
      vec2 cell=p*vec2(.62,1.05)+vec2(time*.05,0.),id=floor(cell),f=fract(cell)-.5;float r=hash(id*1.7+3.);float wave=f.y+.1-abs(sin(f.x*9.4))*.13;float mark=(1.-smoothstep(.022,.05,abs(wave)))*step(abs(f.x),.333)*step(.62,r)*smoothstep(1.2,1.9,d)*(.5+.5*sin(time*.9+r*40.));c=mix(c,vec3(.12,.27,.55),mark*.45);
      float glint=smoothstep(.80,.88,noise(p*vec2(2.7,7.3)+vec2(time*.5+noise(p*1.9)*3.,noise(p*.9+5.)*4.-time*.35)))*smoothstep(.5,.72,noise(p*.55+vec2(time*.06,9.)));c=mix(c,vec3(1.),glint*.5);
      vec2 g=p/6.;vec2 gd=fwidth(g);vec2 l=1.-smoothstep(vec2(0.),gd*1.3,abs(fract(g-.5)-.5));c=mix(c,vec3(.08,.15,.4),max(l.x,l.y)*.14);
      float dark=1.-smoothstep(night.z*.55,night.z*1.25,length((p-night.xy)*vec2(1.,.72))+(big-.5)*1.4);c=mix(c,c*vec3(.23,.33,.60)+vec3(.0,.012,.05),dark*.9);
      gl_FragColor=vec4(c,1.);}` });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.1, D * 1.1).rotateX(-Math.PI / 2), mat), shade = new THREE.Mesh(water.geometry, new THREE.ShadowMaterial({ color: 0x14275a, opacity: 0.26 })); shade.position.y = 0.012; shade.receiveShadow = true; water.renderOrder = -2; shade.renderOrder = -1;
  return { group: new THREE.Group().add(water, shade), free: () => { map.dispose(); mat.dispose(); shade.material.dispose(); } };
}
// the route: dashes that drift towards the next island. The part you have sailed is orange
export function route(points, done, time) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal'), long = curve.getLength(), n = Math.round(long * 6), P = curve.getSpacedPoints(n), pos = [], u = [], idx = [];
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; for (const s of [-1, 1]) { pos.push(p.x - dz / l * s * 0.085, 0.03, p.z + dx / l * s * 0.085); u.push(i / n * long, s); } if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { time, done: { value: done } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float time,done;varying vec2 v;void main(){float f=fract((v.x-time*.35)/.62),w=fwidth(v.x/.62);float a=smoothstep(.0,w,f)*(1.-smoothstep(.56,.56+w,f));vec3 c=v.x<done?vec3(.94,.37,.1):vec3(.99,.985,.95);if(a<.02)discard;gl_FragColor=vec4(c,a*(v.x<done?1.:.92));}' }));
  return { mesh: m, curve, long, sail: (v) => { m.material.uniforms.done.value = v; } };
}
