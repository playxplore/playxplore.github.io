// The ribbon of glass: a flat band that comes from behind, runs through every screen, and curls away again. One mesh, coloured by light alone.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LIGHT = `
  vec3 pearl(float a){a=fract(a);vec3 l=vec3(.70,.64,1.),p=vec3(1.,.66,.86),o=vec3(1.,.80,.60),s=vec3(.62,.80,1.);return a<.25?mix(l,p,smoothstep(0.,.25,a)):a<.5?mix(p,o,smoothstep(.25,.5,a)):a<.75?mix(o,s,smoothstep(.5,.75,a)):mix(s,l,smoothstep(.75,1.,a));}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}`;

// points: { p: where, up: which way is across, w: half the width }
function sweep(points, wide = 1, thick = 0.13) {
  const path = new THREE.CatmullRomCurve3(points.map((q) => q.p), false, 'centripetal'), ups = new THREE.CatmullRomCurve3(points.map((q) => q.up), false, 'centripetal'), N = points.length * 26, pos = [], nor = [], uv = [], idx = [], ring = [];
  for (let i = 0; i <= 12; i++) ring.push([-1 + i / 6, 1, 0, 1]); for (let i = 1; i < 6; i++) { const a = Math.PI / 2 - i / 6 * Math.PI; ring.push([1, Math.sin(a), Math.cos(a), Math.sin(a)]); } for (let i = 0; i <= 12; i++) ring.push([1 - i / 6, -1, 0, -1]); for (let i = 1; i < 6; i++) { const a = -Math.PI / 2 - i / 6 * Math.PI; ring.push([-1, Math.sin(a), Math.cos(a), Math.sin(a)]); }
  const R = ring.length, T = V(), A = V(), B = V(), P = V(), Q = V(); let long = 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N, f = u * (points.length - 1), k = Math.min(points.length - 2, Math.floor(f)), m = f - k, e = m * m * (3 - 2 * m), half = (points[k].w + (points[k + 1].w - points[k].w) * e) * wide; path.getPoint(u, P); path.getTangent(u, T); ups.getPoint(u, A); A.addScaledVector(T, -A.dot(T)).normalize(); B.crossVectors(T, A).normalize(); if (i) long += P.distanceTo(Q); Q.copy(P);
    for (const [a, b, na, nb] of ring) { pos.push(P.x + A.x * (a * half + na * thick) + B.x * b * thick, P.y + A.y * (a * half + na * thick) + B.y * b * thick, P.z + A.z * (a * half + na * thick) + B.z * b * thick); nor.push(A.x * na + B.x * nb, A.y * na + B.y * nb, A.z * na + B.z * nb); uv.push(long, (a * half + na * thick) / (half + thick)); }
    if (i < N) for (let j = 0; j < R; j++) { const a = i * R + j, b = i * R + (j + 1) % R; idx.push(a, b, a + R, b, b + R, a + R); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return { g, long };
}

export function ribbon(stops, W, H, { time, open }) {
  // stops in one row belong together. Between two rows the ribbon leaves the page, and comes back on the other side, behind everything
  const rows = []; for (const s of stops) { const r = rows.at(-1); if (r && Math.abs(r[0].y - s.y) < s.high) r.push(s); else rows.push([s]); } const X = W / 2, pts = [], lean = [], put = (x, y, z, up, w) => pts.push({ p: V(x, y, z), up: V(...up).normalize(), w });
  const w0 = stops[0].high, y0 = rows[0][0].y; put(X * 1.9 + 5, y0 + w0 * 2.7, -11, [0.2, 0.6, 1], w0 * 0.5); put(X * 1.2, y0 + w0 * 2.3, -9, [0.3, 0.5, 1], w0 * 0.5); put(X * 0.25, y0 + w0 * 1.75, -9, [0.1, 1, 0.8], w0 * 0.55); put(-X * 0.75, y0 + w0 * 1.3, -7, [0.5, 0.8, 0.9], w0 * 0.6); put(-X - 2.6, y0 + w0 * 0.4, -3.6, [0.9, 0.7, 0.2], w0 * 0.8);
  rows.forEach((row, r) => {
    const flip = r % 2 ? -1 : 1; row.forEach((s, i) => { const a = (i % 2 ? 0.055 : -0.055) * flip, near = Math.min(...row.filter((o) => o !== s).map((o) => Math.abs(o.x - s.x)), 99), half = Math.min(2.5, s.high * 1.3, near * 0.36); lean.push(a); put(s.x - half, s.y - Math.tan(a) * half, -0.55, [0, 1, 0.06], s.high); put(s.x + half, s.y + Math.tan(a) * half, -0.55, [0, 1, -0.06], s.high); });
    const s = row.at(-1), n = rows[r + 1]?.[0]; if (n) { const mid = (s.y + n.y) / 2; put(X + 2.4, s.y - s.high * 0.35, -2.6, [-0.9, 0.7, 0.3], s.high * 0.85); put(X * 0.9, mid + s.high * 0.1, -7.5, [-0.4, 0.8, 0.8], s.high * 0.5); put(-X * 0.8, mid - s.high * 0.1, -7.5, [0.4, 0.9, 0.7], s.high * 0.5); put(-X - 2.4, n.y + n.high * 0.3, -2.6, [0.9, 0.7, 0.2], n.high * 0.85); }
    else { put(X + 2.6, s.y - s.high * 0.3, -2.4, [-0.8, 0.8, 0.3], s.high * 0.9); put(X + 1.2, s.y - s.high * 1.7, -6.5, [-0.9, 0.3, 0.8], s.high * 0.65); put(X * 0.1, s.y - s.high * 2.7, -9, [0.1, 0.8, 0.9], s.high * 0.55); put(-X * 1.6 - 3, s.y - s.high * 3.1, -11, [0.1, 0.9, 0.7], s.high * 0.5); }
  });
  const { g, long } = sweep(pts), vert = (extra = '') => `varying vec2 q;varying vec3 n,e;varying float far;uniform float time;void main(){q=uv;vec3 p=position;p.z+=sin(uv.x*.55+time*.6)*.10;p.y+=sin(uv.x*.42-time*.5)*.05;${extra}vec4 v=modelViewMatrix*vec4(p,1.);n=normalMatrix*normal;e=-v.xyz;far=-p.z;gl_Position=projectionMatrix*v;}`, reveal = { len: { value: long }, open, time };
  const glass = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: reveal, vertexShader: vert(), fragmentShader: `varying vec2 q;varying vec3 n,e;varying float far;uniform float time,len,open;${LIGHT}
    void main(){if(q.x>len*open)discard;vec3 N=normalize(n),E=normalize(e);if(dot(N,E)<0.)N=-N;float f=1.-clamp(dot(N,E),0.,1.),v=q.y,a=abs(v);vec3 R=reflect(-E,N);
    float drift=n2(vec2(q.x*.35-time*.05,v*.9+3.)),hue=q.x*.045-time*.018+v*.10+f*.32+drift*.22;vec3 c=pearl(hue),deep=pearl(hue+.12);
    c=mix(c,vec3(1.),.30+.22*smoothstep(-.5,1.,v));                                                                     // milky glass, lighter above
    float wave=sin(v*7.+drift*7.+q.x*.5-time*.15);c+=vec3(.12)*smoothstep(.55,1.,wave)*(1.-a);                          // light bent inside
    float box1=smoothstep(.10,.34,R.y+.12*sin(q.x*.7))*smoothstep(.78,.44,R.y),box2=smoothstep(.62,.72,R.x)*smoothstep(.98,.84,R.x);c=mix(c,vec3(1.),box1*.42+box2*.5);   // two lamps of the studio
    c=mix(c,deep*deep*.92,smoothstep(.80,.93,a)*smoothstep(1.,.95,a)*.55);                                              // the thick edge gathers colour
    c=mix(c,vec3(1.),smoothstep(.945,.975,a)*.85);c-=vec3(.10,.13,.06)*smoothstep(.985,1.,a);c+=vec3(.25)*pow(f,3.);
    float haze=smoothstep(2.5,9.,far);c=mix(c,vec3(.925,.905,.925),haze*.58);gl_FragColor=vec4(min(c,vec3(1.)),mix(.97,.72,haze)*smoothstep(0.,1.6,len*open-q.x+.001));}` });
  const cast = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: reveal, vertexShader: vert(`p.y-=${(w0 * 0.24).toFixed(3)};p.x+=.15;p.z-=1.2;`), fragmentShader: 'varying vec2 q;varying float far;uniform float len,open;void main(){if(q.x>len*open)discard;float a=abs(q.y);gl_FragColor=vec4(.30,.20,.42,smoothstep(1.,.35,a)*.17*smoothstep(7.,2.,far));}' });
  const wide = sweep(pts, 1.16, 0.01), dark = new THREE.Mesh(wide.g, cast), body = new THREE.Mesh(g, glass), group = new THREE.Group(); dark.renderOrder = 0; body.renderOrder = 1; dark.frustumCulled = body.frustumCulled = false; group.add(dark, body);
  return { group, lean, free() { g.dispose(); wide.g.dispose(); glass.dispose(); cast.dispose(); } };
}
