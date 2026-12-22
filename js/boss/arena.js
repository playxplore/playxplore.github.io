// The hall for the final boss, all drawn by code: the big Transformer (model.js), letters drifting in, beams, glow and shake.
// arena(box) gives back what the game can do to it. The Transformer stands in the middle, at (0, 0, 0).
import * as THREE from 'three';
import { transformer, SPOT } from './model.js';
import { V, rnd, NOISE, reflections, effects, picture } from '../lib/glow.js';
import { FZ } from '../lib/workbench.js';

const N = 1300;

export function arena(box, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; let ratio = Math.min(devicePixelRatio, 1.75); renderer.setPixelRatio(ratio);
  renderer.domElement.setAttribute('aria-hidden', 'true'); box.prepend(renderer.domElement);
  const scene = new THREE.Scene(), front = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 160), time = { value: 0 }, boss = new THREE.Group(); scene.add(boss);

  /* ---------- light: a small set of lamps to reflect in the metal ---------- */
  scene.environment = front.environment = reflections(renderer);
  const key = new THREE.DirectionalLight(0xe4f3ff, 3), under = new THREE.PointLight(0x35a0ff, 40, 30), flash = new THREE.PointLight(0xffc860, 0, 40);
  key.position.set(-7, 13, 11); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = key.shadow.camera.bottom = -9; key.shadow.camera.right = key.shadow.camera.top = 9; key.shadow.camera.far = 40; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 5; under.position.set(0, -4, 5); scene.add(key, under, flash); { const k = new THREE.DirectionalLight(0xe4f3ff, 3); k.position.set(-4, 9, 8); front.add(k); }      // front: the workbench and everything that flies, always drawn over the hall

  /* ---------- the hall: night sky, floor, and the letters the boss swallows ---------- */
  const shade = (fragment, uniforms = {}, o = {}) => new THREE.ShaderMaterial({ uniforms: { time, ...uniforms }, vertexShader: 'varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float time;varying vec2 vUv;varying vec3 vP;${NOISE}${fragment}`, ...o });
  const mood = { value: 0 }, ripple = { value: 99 };
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(70, 48, 32), shade('uniform float mood;void main(){vec3 d=normalize(vP);vec2 q=vec2(atan(d.x,-d.z)*2.2,d.y*3.2);float n=fbm(q*1.4+vec2(time*.012,0.)),m=fbm(q*2.6-n*1.5);vec3 c=mix(vec3(.006,.022,.032),vec3(.02,.12,.13),smoothstep(.35,.8,n));c*=.55;c+=vec3(.10,.03,.12)*smoothstep(.5,.95,m)*(1.-abs(d.y));c+=vec3(.03,.16,.17)*exp(-abs(d.y+.02)*7.);float s=step(.9972,hash(floor(q*90.)));c+=s*vec3(.6,.8,.8)*(.4+.6*sin(time*2.+q.x*40.));gl_FragColor=vec4(c,1.);}', { mood }, { side: THREE.BackSide, depthWrite: false })));
  // a dark mirror: the hall is drawn once more from below the floor, and the floor shows that picture with a little blur
  const mirror = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }), lens = new THREE.PerspectiveCamera(), place = { value: new THREE.Matrix4() }; let shiny = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), shade('uniform float ripple,shiny;uniform float mood;uniform sampler2D mirror;varying vec4 vM;varying vec3 vWp;void main(){vec2 p=vP.xy;float r=length(p),a=atan(p.y,p.x);float g=smoothstep(.06,.0,abs(fract(r*.5-.5)-.5)*2.)*.0+smoothstep(.93,1.,cos(r*3.1416*.8));float sp=smoothstep(.985,1.,cos(a*24.))*smoothstep(2.,8.,r);float w=exp(-pow((r-ripple)*.8,2.))*exp(-ripple*.13)*step(ripple,45.);vec3 c=mix(vec3(.05,.42,.4),vec3(.7,.08,.12),mood)*(g*.5+sp*.35)*exp(-r*.085);c+=vec3(1.,.55,.2)*w*(.7+.6*noise(p*2.));c+=vec3(.5,.06,.1)*exp(-r*r*.03)*(.5+.3*sin(time*1.7))*fbm(p*.8+time*.1);c*=smoothstep(-4.,1.,vP.y);vec2 tile=abs(fract(p*.42)-.5);float seam=smoothstep(.485,.5,max(tile.x,tile.y));vec2 u=vM.xy/vM.w;vec2 wob=(vec2(noise(p*3.),noise(p*3.+9.))-.5)*.006;float far=.0016+.0035*smoothstep(0.,9.,length(vWp.xz));vec3 m=vec3(0.);for(int i=0;i<9;i++){float an=float(i)*2.4;m+=min(texture2D(mirror,u+wob+vec2(cos(an),sin(an)*1.8)*far*sqrt(float(i))).rgb,vec3(3.));}m/=9.;vec3 v=normalize(cameraPosition-vWp);float fr=.16+.5*pow(clamp(1.-v.y,.0001,1.),3.);c=c*.8+m*fr*shiny*(1.-seam*.6)*(.75+.35*noise(p*1.3));c+=vec3(.004,.014,.018)*(1.-seam);gl_FragColor=vec4(c*smoothstep(60.,18.,r),1.);}', { ripple, mood, mirror: { value: mirror.texture }, place, shiny: { value: 1 } }, { depthWrite: true, vertexShader: 'uniform mat4 place;varying vec2 vUv;varying vec3 vP;varying vec4 vM;varying vec3 vWp;void main(){vUv=uv;vP=position;vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;vM=place*w;gl_Position=projectionMatrix*viewMatrix*w;}' }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -5.35; scene.add(floor);
  const reflect = () => { const y = floor.position.y, look = V(0, 0, -1).applyQuaternion(camera.quaternion).add(camera.position); lens.position.copy(camera.position); lens.position.y = 2 * y - camera.position.y; look.y = 2 * y - look.y; lens.up.set(0, -1, 0); lens.lookAt(look); lens.updateMatrixWorld(); lens.projectionMatrix.copy(camera.projectionMatrix); lens.projectionMatrixInverse.copy(camera.projectionMatrixInverse); place.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(lens.projectionMatrix).multiply(lens.matrixWorldInverse); };

  /* ---------- the hall: rows of tall cabinets with small lights, and beams from the ceiling ---------- */
  { const spots = []; for (const side of [-1, 1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) spots.push([side * (13.5 + row * 5.2 + (i % 2) * 0.6), -5 - i * 4.6, row]); for (let i = -3; i <= 3; i++) spots.push([i * 5.4, -42, 1]);
    const cabinet = new THREE.InstancedMesh(new THREE.BoxGeometry(3.1, 1, 2.6).translate(0, 0.5, 0), new THREE.ShaderMaterial({ uniforms: { time }, vertexShader: 'varying vec3 vL;varying vec3 vN;varying float vI;varying float vD;void main(){vec4 w=instanceMatrix*vec4(position,1.);vL=vec3(position.x,position.y*length(instanceMatrix[1].xyz),position.z);vN=normal;vI=instanceMatrix[3].x*3.7+instanceMatrix[3].z*1.3;vec4 m=modelViewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: `uniform float time;varying vec3 vL,vN;varying float vI,vD;${NOISE}void main(){vec2 q=abs(vN.x)>.5?vL.zy:vL.xy;vec2 g=vec2(q.x*5.,q.y*4.),id=floor(g),f=fract(g)-.5;float on=step(.58,hash(id+vI));float bl=.35+.65*step(.4,hash(id+vI+floor(time*(.6+hash(id)*2.))));float d=smoothstep(.2,.08,length(f*vec2(.55,1.)));vec3 c=hash(id*1.7+vI)>.82?vec3(1.,.55,.16):hash(id*2.3+vI)>.5?vec3(.15,.9,.8):vec3(.2,.5,1.);vec3 o=vec3(.006,.013,.017)+vec3(.02,.05,.055)*smoothstep(.44,.5,max(abs(f.x),abs(f.y)))*.5;o+=c*d*on*bl*1.25*(1.-step(.5,abs(vN.y)));float fog=exp(-max(0.,vD-16.)*.034);gl_FragColor=vec4(mix(vec3(.002,.012,.016),o,max(fog,.35)),1.);}` }), spots.length), o3 = new THREE.Object3D(); spots.forEach(([x, z], i) => { o3.position.set(x, floor.position.y, z); o3.scale.set(z < -41.5 && Math.abs(x) < 17 ? 1.8 : 1, 8 + (i * 7 % 5) * 1.6, 1); o3.updateMatrix(); cabinet.setMatrixAt(i, o3.matrix); }); cabinet.frustumCulled = false; scene.add(cabinet);
    const cone = new THREE.CylinderGeometry(0.5, 4.6, 19, 40, 1, true); [[-4, -5, 0x8fdcff, 0.2], [4.5, -7, 0xffc890, -0.16], [0, -10, 0x6fb8ff, 0]].forEach(([x, z, c, tilt]) => { const m = new THREE.Mesh(cone, shade('uniform vec3 c;void main(){float e=pow(clamp(sin(vUv.x*3.1416),.0001,1.),2.);float k=pow(max(vUv.y,.0001),1.6)*.5+.02;float dust=.65+.5*fbm(vec2(vUv.x*9.+time*.03,vUv.y*5.-time*.06));gl_FragColor=vec4(c*k*.13*dust,1.);}', { c: { value: new THREE.Color(c) } }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide })); m.position.set(x, 4.1, z); m.rotation.z = tilt; scene.add(m); }); }

  const atlas = document.createElement('canvas'); atlas.width = atlas.height = 512; { const g = atlas.getContext('2d'); g.fillStyle = '#fff'; g.font = '700 50px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.?'].forEach((c, i) => g.fillText(c, (i % 8) * 64 + 32, (i >> 3) * 64 + 34)); }
  const words = (text) => {      // where each letter goes to write a text in the air
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), out = new Float32Array(N * 3), spots = []; c.width = 520; c.height = 130; g.font = '800 104px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(text, 260, 70, 510);
    const d = g.getImageData(0, 0, 520, 130).data; for (let y = 0; y < 130; y += 3) for (let x = 0; x < 520; x += 3) if (d[(y * 520 + x) * 4 + 3] > 120) spots.push([(x - 260) / 54, (65 - y) / 54]);
    for (let i = 0; i < N; i++) { const s = spots[Math.floor(i / N * spots.length)] || [0, 0]; out.set([s[0], s[1] + 0.4, rnd(0.25, -0.25)], i * 3); } return out;
  };
  const rain = new THREE.BufferGeometry(), seeds = new Float32Array(N * 4), chars = new Float32Array(N); for (let i = 0; i < N; i++) { seeds.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); chars[i] = Math.floor(rnd(64)); }
  rain.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); rain.setAttribute('seed', new THREE.BufferAttribute(seeds, 4)); rain.setAttribute('ch', new THREE.BufferAttribute(chars, 1)); rain.setAttribute('goal', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const lu = { time, map: { value: new THREE.CanvasTexture(atlas) }, px: { value: 1 }, blast: { value: 0 }, form: { value: 0 }, fit: { value: 1 } };
  const letters = new THREE.Points(rain, new THREE.ShaderMaterial({ uniforms: lu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec4 seed;attribute float ch;attribute vec3 goal;uniform float time,px,blast,form,fit;varying float vC;varying vec3 vT;varying float vA;void main(){vC=ch;float l=fract(seed.x+time*(.018+.03*seed.y));float r=mix(34.,7.5,pow(l,.75)),a=seed.z*15.7+l*7.+time*.05;vec3 p=vec3(cos(a)*r,(seed.w-.5)*r*.95,-2.6-abs(sin(a))*r*.7);p+=normalize(p+.001)*blast*(4.+22.*seed.y);float f=smoothstep(seed.y*.45,seed.y*.45+.55,form);p=mix(p,goal*fit+vec3(0.,6.6+sin(time*1.4+goal.x)*.06,2.),f);vA=mix(smoothstep(0.,.12,l)*smoothstep(1.,.86,l)*.42*step(seed.z,.4),1.,f);vT=mix(mix(vec3(.25,.9,.8),vec3(1.,.72,.25),step(.72,seed.w)),vec3(1.5,1.05,.35),f);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*mix(.24+.22*seed.y,.24*fit,f)/-m.z;}',
    fragmentShader: 'uniform sampler2D map;varying float vC;varying vec3 vT;varying float vA;void main(){vec2 c=vec2(mod(vC,8.),floor(vC/8.));vec2 u=(gl_PointCoord+c)/8.;float a=texture2D(map,vec2(u.x,1.-u.y)).a;if(a<.05)discard;gl_FragColor=vec4(vT*1.3,a*vA);}' })); letters.frustumCulled = false; scene.add(letters);

  const model = transformer(time); boss.add(model.group); 

  const { burst, beam, wave, tick: fly } = effects({ scene: front, camera, time, px: lu.px }), film = picture(renderer, time), last = { uniforms: film.look };

  /* ---------- size and camera ---------- */
  let W = 0, H = 0, below = 0, above = 70, aside = 0, shift = 0, reach = 5.55, dist = 20, shake = 0, slow = 1, slowFor = 0, stopped = false, lift2 = 0;
  const size = () => { W = box.clientWidth; H = box.clientHeight; if (!W || !H) return; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); camera.aspect = W / H; const w = Math.round(W * ratio), hh = Math.round(H * ratio); film.size(w, hh); mirror.setSize(w >> 1, hh >> 1); lu.px.value = hh / (2 * Math.tan(18 * Math.PI / 180)); };
  const far = () => { const t = Math.tan(18 * Math.PI / 180), need = reach + 0.55, room = Math.max(120, H - below - above); return Math.max((need * H / room) / t, (need + 0.75) / t / camera.aspect * W / (W - aside)); };
  const sizer = new ResizeObserver(size); sizer.observe(box); size(); dist = far() * 1.6;
  const mouse = new THREE.Vector2(), move = (e) => { mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); }; addEventListener('pointermove', move, { passive: true });

  /* ---------- every frame ---------- */
  let turnk = 1; const s = { hurt: 0 }, ticks = new Set(), kick = V(), q = new THREE.Quaternion(), tmp = V(); let look = 0, was = performance.now(), slowFrames = 0, raf = 0;
  const step = (now) => {
    raf = requestAnimationFrame(step); if (stopped) return; const real = Math.min(0.05, (now - was) / 1000); if (now - was > 34) slowFrames++; else slowFrames = Math.max(0, slowFrames - 0.5); was = now;
    if (slowFrames > 45 && ratio > 0.8) { slowFrames = 0; if (shiny) { shiny = false; floor.material.uniforms.shiny.value = 0; } else { ratio = Math.max(0.75, ratio * 0.75); size(); } }      // a slower computer or phone first loses the mirror, then gets a smaller picture, but never a slower game
    if (slowFor > 0) { slowFor -= real; if (slowFor <= 0) slow = 1; } const dt = real * slow; time.value += dt; const T = time.value;
    ticks.forEach((f) => f(real));
    s.hurt = Math.max(0, s.hurt - dt * 2.2); model.tick(dt, T); for (const f of model.tips()) if (Math.random() < dt * 34) { f.getWorldPosition(tmp); burst(tmp, 5, Math.random() < 0.5 ? 0xffc860 : 0x9fdcff, 4.5); } boss.position.y = Math.sin(T * 0.7) * 0.08 - 0.45; boss.rotation.y = (calm ? 0.3 : Math.sin(T * 0.22) * 0.42 + mouse.x * 0.12) * turnk; boss.rotation.x = 0.13 + mouse.y * -0.03; boss.position.x = calm ? 0 : Math.sin(T * 60) * s.hurt * 0.07;
    fly(dt);
    flash.intensity *= 1 - Math.min(1, dt * 6); ripple.value += dt * 16; film.fade(dt);
    dist += (far() - dist) * Math.min(1, real * 1.8); shake = Math.max(0, shake - real * 1.7); kick.set(Math.sin(T * 71), Math.cos(T * 83), 0).multiplyScalar(calm ? 0 : shake * shake * 0.55);
    camera.position.set(Math.sin(T * 0.23) * (calm ? 0 : 0.9) + kick.x, 1.3 + look + Math.sin(T * 0.31) * (calm ? 0 : 0.35) + kick.y, dist); look += (lift2 - look) * Math.min(1, real * 1.5); camera.lookAt(kick.x * 0.5, look, 0); const w = W * ratio, hh = H * ratio; camera.setViewOffset(w, hh, aside * ratio / 2, (below - above) * ratio / 2, w, hh); camera.updateMatrixWorld(); shift = aside ? cast((W - aside / 2) / W * 2 - 1, 0)[0] : 0;
    if (shiny) { reflect(); floor.visible = false; renderer.setRenderTarget(mirror); renderer.render(scene, lens); floor.visible = true; renderer.shadowMap.autoUpdate = false; } film.draw(() => { renderer.render(scene, camera); renderer.shadowMap.autoUpdate = true; renderer.autoClear = false; renderer.clearDepth(); renderer.render(front, camera); renderer.autoClear = true; });
  };
  raf = requestAnimationFrame(step);

  /* ---------- what the game can do ---------- */
  let from = null; const cast = (cx, cy) => { const a = tmp.set(cx, cy, 0.5).unproject(camera).sub(camera.position), k = (FZ - camera.position.z) / a.z; return [camera.position.x + a.x * k, camera.position.y + a.y * k]; };
  const muzzle = () => (from ? V(from[0], from[1], FZ) : V(0, -4, dist * 0.55)), spotOn = (i) => boss.localToWorld(V(rnd(2, -2), SPOT[i], 0.4));
  return {
    canvas: renderer.domElement, onTick: (f) => { ticks.add(f); return () => ticks.delete(f); },
    layout: (bottom, top, right = 0) => { below = bottom; above = top * 0.7; aside = right; }, get shift() { return shift; },
    // a finished part goes from the workbench into the big Transformer
    install(i) { const at = spotOn(i), c = [0x3f8cff, 0xff5a8a, 0xffc21d, 0x5fe8ff, 0xff2f50, 0xb45cff, 0x35e0b8, 0xffc21d, 0xff2f50, 0xffd070][i]; beam(muzzle(), at, c, 1.9);
      setTimeout(() => { if (stopped) return; model.on(i); for (let k = -2; k <= 2; k++) burst(boss.localToWorld(V(k * 1.8, SPOT[i], 0.5)), 45, c, 7); wave(at, c, 9, 0.9); flash.position.copy(at).setZ(4); flash.intensity = 170; shake = Math.max(shake, 0.8); last.uniforms.split.value = calm ? 0 : 0.35; last.uniforms.white.value = calm ? 0.01 : 0.035; ripple.value = 0; model.run(0.8); }, 140); },
    floors: (n, now) => model.floors(n, now), skip: (n) => { for (let i = 0; i < n; i++) model.on(i, true); },
    wrong() { model.wrong(); s.hurt = 0.7; shake = Math.max(shake, 0.45); },
    pulse(k) { const y = -4 + k * 9; wave(boss.localToWorld(V(0, y, 1)), k > 0.8 ? 0xffc21d : 0x35e0b8, 6, 0.6); burst(boss.localToWorld(V(rnd(4, -4), y, 0.8)), 40, 0xffd070, 6); shake = Math.max(shake, 0.25 + k * 0.25); model.run(1.1); },
    // the end: it runs, and the letters in the hall write a text above it
    async finish(text) { const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)); model.floors(12); turnk = 0.7; reach = 7.2; lift2 = 1.5; model.run(0.7); await wait(calm ? 500 : 1500); if (stopped) return; rain.attributes.goal.copyArray(words(text)); rain.attributes.goal.needsUpdate = true; [0xffd070, 0xff3d5c, 0x3f8cff].forEach((c, i) => { wave(V(0, 0, i), c, 16 + i * 5, 1.6); burst(V(0, 2, 1), 170, c, 15); }); last.uniforms.white.value = calm ? 0.05 : 0.35; shake = 0.9; ripple.value = 0;
      const t0 = time.value; lu.fit.value = Math.min(1.15, camera.aspect * 1.25); const go = this.onTick(() => { const t = time.value - t0; lu.blast.value = Math.exp(-t * 1.1) * Math.min(1, t * 7) * 0.5; lu.form.value = Math.min(1.02, Math.max(0, (t - 0.3) / 1.8)); if (t > 2.4) { lu.form.value = 1.02; go(); } }); await wait(calm ? 900 : 3000); },
    front, burst: (x, y, n, color, speed = 5) => burst(V(x + shift, y, FZ), n, color, speed), wave: (x, y, color, size, life) => wave(V(x + shift, y, FZ), color, size, life), jolt: (k) => { shake = Math.max(shake, k); },
    from: (x, y) => { from = [x + shift, y]; }, zap: (x1, y1, x2, y2, color, wide = 0.6, life = 0.4) => beam(V(x1 + shift, y1, FZ), V(x2 + shift, y2, FZ), color, wide, life),
    // the part of the workbench's plane you can see, a point on it under the mouse, and where the Transformer's top is on it
    field: () => { const a = cast(aside ? (W - aside) / W * 2 - 1 : -1, 1), b = cast(1, -1); a[0] -= shift; b[0] -= shift; return { l: a[0], t: a[1], r: b[0], b: b[1], w: b[0] - a[0], h: a[1] - b[1] }; }, under: (px, py) => { const a = cast(px / W * 2 - 1, 1 - py / H * 2); return [a[0] - shift, a[1]]; }, top: () => { const p = boss.localToWorld(V(0, 5, 0.4)), k = (FZ - camera.position.z) / (p.z - camera.position.z); return [camera.position.x + (p.x - camera.position.x) * k - shift, camera.position.y + (p.y - camera.position.y) * k]; },
    // where a point in the scene is on the screen, in CSS pixels
    spot: (x, y, z = FZ) => { tmp.set(x + shift, y, z).project(camera); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; },
    free() { stopped = true; cancelAnimationFrame(raf); sizer.disconnect(); removeEventListener('pointermove', move); for (const s of [scene, front]) s.traverse((o) => { o.geometry?.dispose(); }); mirror.dispose(); film.free(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); },
  };
}
