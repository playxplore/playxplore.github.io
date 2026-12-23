// The look of the RAG course in 3D: a sea chart in daylight, with matte painted models that cast shadows. bench(box, DAY) switches it on.
// The games name their colours after what they mean (gold: look here, teal: right, red: wrong ...). paint() turns those into the colours of the chart.
import * as THREE from 'three';
import { NOISE } from '../lib/glow.js';

export const INK = '#14275a', SEA = 0xbfdcea, ORANGE = 0xef6a22, GREEN = 0x1f8a57, BRICK = 0xc9301f, NAVY = 0x2a50a8, MAGENTA = 0xb3196f;
const SAME = new Map(Object.entries({ ffc21d: ORANGE, fff0c0: 0xffffff, '35e0b8': GREEN, ff2f50: BRICK, '4f9cff': NAVY, '3f8cff': NAVY, b45cff: MAGENTA, a3213a: BRICK, b01f3a: BRICK, a81f3a: BRICK, '7a35b0': MAGENTA, '6a2fa8': MAGENTA, a87410: 0xc4571a, e0a010: 0xf4b63a, '1d56b0': NAVY, '14805e': GREEN, '12403c': 0x14275a, '1d3038': 0x4a6a92, '15323a': 0x14275a, '0b1f26': 0x14275a, '9fb8c0': 0x14275a, '8fb5ad': 0xffffff, '5a6a70': 0x7a8798, c98a2c: ORANGE }).map(([k, v]) => [parseInt(k, 16), v]));
const c1 = new THREE.Color(), sea = new THREE.Color(0x9fc6da);
export const DAY = {
  day: true, font: 'Outfit', head: 'Harbour',
  paint: (c) => { const n = c1.set(c).getHex(); return SAME.get(n) ?? n; },
  // k says how bright something glows in the dark. By day, weak things are pale instead
  tone: (out, c, k) => out.set(DAY.paint(c)).lerp(sea, 1 - Math.min(1, Math.max(0.12, k / 1.5))),
  strong: (k) => Math.min(1, Math.max(0.12, k / 1.3)),
  sky: `uniform float time,wide;varying vec2 vUv;${NOISE}
    float ring(float v,float w){float f=abs(fract(v)-.5)*2.;float d=fwidth(v)*2.;return smoothstep(1.-w*d-d,1.-w*d,f);}
    void main(){vec2 p=(vUv-.5)*vec2(wide,1.);float n=fbm(p*1.7+vec2(3.1,time*.004))+.25*noise(p*5.+9.);vec3 c=mix(vec3(.80,.90,.945),vec3(.665,.82,.895),smoothstep(.3,.85,n));c=mix(c,vec3(.36,.55,.72),ring(n*15.,.12)*.3);
    vec2 g=p*4.;vec2 gd=fwidth(g);vec2 l=smoothstep(gd*1.1,vec2(0.),abs(fract(g-.5)-.5));c=mix(c,vec3(.08,.15,.35),max(l.x,l.y)*.13);c*=1.-dot(p,p)*.05;c+=(hash(vUv*900.)-.5)*.018;gl_FragColor=vec4(c,1.);}`,
  // lamps for the reflections: a bright room with a window
  room(s, lamp) { s.background = new THREE.Color(0xcfdde6); lamp(0xffffff, 2.2, 10, 5, -4, 8, 6); lamp(0xfff3df, 1.4, 6, 6, 6, 3, 7); },
  lights(front, renderer) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; const sun = new THREE.DirectionalLight(0xfff4e2, 2.5), fill = new THREE.HemisphereLight(0xf4fbff, 0xb9cbd6, 1.5); sun.position.set(-4.5, 7.5, 17); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 });
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: 0x14275a, opacity: 0.24 })); paper.position.z = 3.1; paper.receiveShadow = true; front.add(sun, fill, paper); },
  shade(front) { front.traverse((o) => { if (o.isMesh && !(o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius < 0.2) && !o.castShadow && !o.material.transparent && !o.isShadowSkip && o.material.type !== 'ShadowMaterial' && !Array.isArray(o.material)) { o.castShadow = o.receiveShadow = o.material.type !== 'MeshBasicMaterial'; if (!o.castShadow) o.isShadowSkip = true; } }); },
};
// the same chart at dusk, for the final boss: navy water, pale lines, so that lamps can shine
const LIFT = new Map([[NAVY, 0x86b4f0], [GREEN, 0x4fd08c], [BRICK, 0xff6a55], [ORANGE, 0xff9348], [MAGENTA, 0xe85aa8]]), night = new THREE.Color(0x3a5a94);
export const DUSK = { ...DAY, dusk: true, paint: (c) => { const n = DAY.paint(c); return n; }, line: (c) => { const n = DAY.paint(c); return LIFT.get(n) ?? n; }, tone: (out, c, k) => out.set(DUSK.line(c)).lerp(night, 1 - Math.min(1, Math.max(0.12, k / 1.5))),
  sky: DAY.sky.replace('mix(vec3(.80,.90,.945),vec3(.665,.82,.895)', 'mix(vec3(.105,.185,.40),vec3(.065,.12,.29)').replace('vec3(.36,.55,.72)', 'vec3(.55,.72,.92)').replace('vec3(.08,.15,.35)', 'vec3(.75,.86,1.)'),
  room(s, lamp) { s.background = new THREE.Color(0x5a78a8); lamp(0xffffff, 1.8, 10, 5, -4, 8, 6); lamp(0xffd9a8, 2, 6, 6, 6, 3, 7); } };
