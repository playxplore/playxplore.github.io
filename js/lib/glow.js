// The show that the 3D games share: sparks, beams of thread, shock waves, glow, and lamps to reflect in metal and glass.
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
export const NOISE = 'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);} float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.;a*=.5;}return s;}';

// a block with soft edges, so that light catches them
export const soft = (w, hh, d, r = 0.05) => { const s = new THREE.Shape(), x = w / 2 - r, y = hh / 2 - r; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, d - 2 * r), bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 1 }).translate(0, 0, -Math.max(0.01, d - 2 * r) / 2); };
// light that runs along a thread
export const flow = (time, c, k, speed) => new THREE.ShaderMaterial({ uniforms: { time, c: { value: new THREE.Color(c) }, k: { value: k }, v: { value: speed } }, vertexShader: 'varying vec2 vUv;varying vec3 vN;varying vec3 vE;void main(){vUv=uv;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vE=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float time,k,v;uniform vec3 c;varying vec2 vUv;varying vec3 vN,vE;void main(){float f=max(0.,dot(vN/max(length(vN),1e-4),vE/max(length(vE),1e-4)));float p=pow(clamp(.5+.5*sin((vUv.x*2.-time*v)*6.283),0.0001,1.),10.);vec3 o=c*k*(.35+.65*f)+(c+.35)*p*k*1.5+vec3(1.)*pow(max(f,.0001),14.)*.2;gl_FragColor=vec4(o,1.);}' });

// a small set of lamps to reflect in metal and glass
export function reflections(renderer, look) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x0c0e30);
    const lamp = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    if (look) look.room(s, lamp); else { lamp(0x9fe8ff, 14, 11, 3, 0, 9, 4); lamp(0xfff0d8, 7, 5, 5, -5, 5, 9); lamp(0xa774ff, 7, 2, 9, -9, 0, 2); lamp(0x5a8cff, 7, 2, 9, 9, 1, 0); lamp(0xffd27a, 4, 6, 2, 0, -8, 6); }
    const p = new THREE.PMREMGenerator(renderer); const env = p.fromScene(s, 0.03).texture; p.dispose(); return env;
}

// everything that flies: burst(at, n, color, speed), beam(from, to, color, wide, life), wave(at, color, size, life), tick(dt)
export function effects({ scene, camera, time, px, look }) {
  const mix = look ? THREE.NormalBlending : THREE.AdditiveBlending, hue = look ? look.line || look.paint : (c) => c;      // look: another style, such as js/rag/day.js
  const wavy = (fragmentShader, uniforms, o) => new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 vUv;${fragmentShader}`, ...o });
  const SP = 520, sp = Array.from({ length: SP }, () => ({ p: V(0, -99, 0), v: V(), t: 0, m: 1 })), sg = new THREE.BufferGeometry(), spp = new Float32Array(SP * 3), spc = new Float32Array(SP * 4); sg.setAttribute('position', new THREE.BufferAttribute(spp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(spc, 4)); let spi = 0;
  const sparks = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: { px: px }, transparent: true, depthWrite: false, blending: mix, vertexShader: 'attribute vec4 color;uniform float px;varying vec4 vC;void main(){vC=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*.2*color.a/-m.z;}', fragmentShader: look ? 'varying vec4 vC;void main(){vec2 q=gl_PointCoord-.5;float t=vC.a*9.;q=mat2(cos(t),-sin(t),sin(t),cos(t))*q;if(max(abs(q.x),abs(q.y)*1.7)>.36)discard;gl_FragColor=vec4(vC.rgb,min(1.,vC.a*3.));\n#include <colorspace_fragment>\n}' : 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,d);gl_FragColor=vec4(vC.rgb*2.4*a,a*vC.a);}' })); sparks.frustumCulled = false; scene.add(sparks);
  const burst = (at, n, color, speed = 6) => { const c = new THREE.Color(hue(color)); for (let i = 0; i < n; i++) { const s = sp[spi = (spi + 1) % SP]; s.p.copy(at); s.v.set(rnd(1, -1), rnd(1, -1), rnd(1, -0.4)).normalize().multiplyScalar(rnd(speed, speed * 0.15)); s.m = s.t = rnd(1.1, 0.4); s.c = Math.random() < 0.3 ? new THREE.Color(0xfff0c0) : c; } };
  const live = [], strand = new THREE.CylinderGeometry(1, 1, 1, 8, 60, true).translate(0, 0.5, 0);
  const beam = (from, to, color, wide = 1, life = 0.55) => {
    const g = new THREE.Group(), len = from.distanceTo(to), u = { time, life: { value: 0 }, len: { value: len }, wide: { value: wide } }; g.position.copy(from); g.quaternion.setFromUnitVectors(V(0, 1, 0), to.clone().sub(from).normalize());
    [0, 2.1, 4.2, 9].forEach((ph) => { const core = ph === 9, m = new THREE.Mesh(strand, new THREE.ShaderMaterial({ uniforms: { ...u, ph: { value: ph }, color: { value: look ? new THREE.Color(hue(color)) : new THREE.Color(core ? 0xfff2d0 : color).multiplyScalar(core ? 2.2 : 2.6) } }, transparent: true, depthWrite: false, blending: mix, side: THREE.DoubleSide,
      vertexShader: 'uniform float time,ph,len,wide,life;varying float vY;void main(){vY=position.y;float k=sin(3.1416*min(1.,position.y*1.02));float r=(ph>8.?.05:.035)*wide*(1.-life*.7);vec3 p=vec3(position.x*r,position.y*len,position.z*r);if(ph<8.){float a=position.y*len*1.5-time*16.+ph;p.x+=cos(a)*.2*wide*k*(1.+life);p.z+=sin(a)*.2*wide*k*(1.+life);}gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: 'uniform vec3 color;uniform float life;varying float vY;void main(){float head=smoothstep(vY-.02,vY+.12,life*5.);gl_FragColor=vec4(color*head,(1.-smoothstep(.35,1.,life))*head);}' })); m.frustumCulled = false; g.add(m); });
    scene.add(g); live.push({ t: 0, life, step: (k) => { u.life.value = k; }, end: () => { scene.remove(g); g.children.forEach((m) => m.material.dispose()); } });
  };
  const wave = (at, color, size = 6, life = 0.7) => { const u = { k: { value: 0 }, color: { value: new THREE.Color(hue(color)).multiplyScalar(look ? 1 : 1.6) } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), wavy(look ? 'uniform float k;uniform vec3 color;void main(){float r=length(vUv-.5)*2.;float a=(smoothstep(.03,.015,abs(r-.9))+smoothstep(.018,.008,abs(r-.8))*.6)*(1.-k);gl_FragColor=vec4(color,a);\n#include <colorspace_fragment>\n}' : 'uniform float k;uniform vec3 color;void main(){float r=length(vUv-.5)*2.;float a=smoothstep(.2,.0,abs(r-.78))*(1.-k)*(1.-k);gl_FragColor=vec4(color*a,a);}', u, { transparent: true, depthWrite: false, blending: mix, side: THREE.DoubleSide })); m.position.copy(at); scene.add(m); live.push({ t: 0, life, step: (k) => { u.k.value = k; m.scale.setScalar(0.3 + size * (1 - (1 - k) ** 3)); m.quaternion.copy(camera.quaternion); }, end: () => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }); };
  const tick = (dt) => {
    sp.forEach((x, i) => { if (x.t > 0) { x.t -= dt; x.v.y -= dt * 3; x.v.multiplyScalar(1 - dt * 1.4); x.p.addScaledVector(x.v, dt); const k = Math.max(0, x.t / x.m); spc.set([x.c.r, x.c.g, x.c.b, k], i * 4); } else spc[i * 4 + 3] = 0; spp.set([x.p.x, x.p.y, x.p.z], i * 3); }); sg.attributes.position.needsUpdate = sg.attributes.color.needsUpdate = true;
    for (let i = live.length - 1; i >= 0; i--) { const l = live[i]; l.t += dt; l.step(Math.min(1, l.t / l.life)); if (l.t >= l.life) { l.end(); live.splice(i, 1); } }
  };
  return { burst, beam, wave, tick };
}

// the finished picture: draws into a buffer, adds glow, soft edges, grain and hits. draw(f): f renders your scenes
export function picture(renderer, time) {
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), post = new THREE.Scene(); quad.frustumCulled = false; post.add(quad);
  const target = (samples = 0) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples, depthBuffer: samples > 0 }), full = target(4), half = [target(), target()], small = [target(), target()];
  const pass = (fragment, uniforms) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 vUv;${fragment}` });
  const bright = pass('uniform sampler2D map;void main(){vec3 c=clamp(texture2D(map,vUv).rgb,0.,8.);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,1.7,l),1.);}', { map: { value: null } });
  const blur = pass('uniform sampler2D map;uniform vec2 dir;void main(){vec3 c=texture2D(map,vUv).rgb*.227;c+=(texture2D(map,vUv+dir*1.385).rgb+texture2D(map,vUv-dir*1.385).rgb)*.316;c+=(texture2D(map,vUv+dir*3.231).rgb+texture2D(map,vUv-dir*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { map: { value: null }, dir: { value: new THREE.Vector2() } });
  const last = pass('uniform sampler2D map,glowA,glowB;uniform float split,hurt,white,time;void main(){vec2 d=vUv-.5;float e=dot(d,d);vec2 o=d*(split*.05+e*.006);vec3 c=vec3(texture2D(map,vUv+o).r,texture2D(map,vUv).g,texture2D(map,vUv-o).b);c+=texture2D(glowA,vUv).rgb*.75+texture2D(glowB,vUv).rgb*.95;c*=1.-e*1.15;c+=(fract(sin(dot(vUv*vec2(913.,517.)+fract(time),vec2(12.9898,78.233)))*43758.5453)-.5)*.012;c=mix(c,vec3(1.6,.05,.08),hurt*smoothstep(.02,.5,e));c+=white;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', { map: { value: full.texture }, glowA: { value: half[0].texture }, glowB: { value: small[0].texture }, split: { value: 0 }, hurt: { value: 0 }, white: { value: 0 }, time });
  const run = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(post, flat); };
  const soften = (from, pair) => { const { width: w, height: hh } = pair[0]; blur.uniforms.map.value = from.texture; blur.uniforms.dir.value.set(1 / w, 0); run(blur, pair[1]); blur.uniforms.map.value = pair[1].texture; blur.uniforms.dir.value.set(0, 1 / hh); run(blur, pair[0]); };
  return { look: last.uniforms, size(w, hh) { full.setSize(w, hh); half.forEach((t) => t.setSize(w >> 2, hh >> 2)); small.forEach((t) => t.setSize(w >> 4, hh >> 4)); },
    draw(f) { renderer.setRenderTarget(full); f(); bright.uniforms.map.value = full.texture; run(bright, half[0]); soften(half[0], half); soften(half[0], small); soften(small[0], small); run(last, null); },
    fade(dt) { const u = last.uniforms; u.split.value *= 1 - Math.min(1, dt * 5); u.hurt.value *= 1 - Math.min(1, dt * 2.6); u.white.value *= 1 - Math.min(1, dt * 2.4); }, free: () => [full, ...half, ...small].forEach((t) => t.dispose()) };
}
