// The course selection page in 3D: one long ribbon of glass runs through the page and carries a screen for every course.
// In each screen lives a small animated scene that reaches out over its frame (transformer.js, rag.js), and the name of the course stands in that scene. The page itself, with its links and texts,
// is ordinary HTML: this only draws into the places it leaves free. Without 3D the page works the same, with a still of each scene (still-<course>.webp).
import * as THREE from 'three';
import { ribbon } from './ribbon.js';
import { box, inside, plate, studio, soft, title } from './parts.js';

const U = 100, SCREEN = { w: 4.6, h: 5.7, r: 0.36 }, WIN = { w: 4.24, h: 5.0, y: -0.19, r: 0.22 }, STAGE = 0.92, BAND = 2.2, STILL = 8.6;      // 100 px are one unit. STAGE: where the middle of the scene is. The name stands below it
const still = matchMedia('(prefers-reduced-motion: reduce)');
const rounded = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return new THREE.ShapeGeometry(s, 10); };
const spring = (t) => (t <= 0 ? 0 : t >= 1.4 ? 1 : 1 - Math.exp(-5.2 * t) * Math.cos(6.4 * t));

// one screen: a dark plate, a line that is being typed, and a window with depth
function screen({ make, line }, words, env, max) {
  const scene = new THREE.Scene(), root = new THREE.Group(), deep = new THREE.Group(), pop = new THREE.Group(); scene.environment = env; scene.environmentIntensity = 0.42; scene.add(root);
  const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(-3.2, 5.5, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3.2, bottom: -3.2, near: 1, far: 18 }); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x8f86c8, 0.5));
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w + 1.6, SCREEN.h + 1.6), soft(SCREEN.w, SCREEN.h)); shade.position.set(0.05, -0.2, -0.2); shade.renderOrder = 0;
  const body = new THREE.Mesh(box(SCREEN.w, SCREEN.h, 0.2, SCREEN.r, 0.05), new THREE.MeshPhysicalMaterial({ color: 0x101116, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12 })); body.position.z = -0.13; body.renderOrder = 1; body.receiveShadow = true;
  // the window: marks its place, and empties the depth there, so that the scene behind it can be deeper than the plate
  const hole = new THREE.Mesh(rounded(WIN.w, WIN.h, WIN.r), new THREE.ShaderMaterial({ colorWrite: false, depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);gl_FragDepth=1.;}' })); hole.position.set(0, WIN.y, 0.02); hole.renderOrder = 2;
  const rim = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w, WIN.h), inside(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { s: { value: new THREE.Vector2(WIN.w, WIN.h) }, r: { value: WIN.r } }, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform vec2 s;uniform float r;void main(){vec2 q=abs(p-vec2(.0,-.05))-s*.5+r;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;gl_FragColor=vec4(0.,0.,.03,smoothstep(-.3,.02,d)*.5);}' }))); rim.position.set(0, WIN.y, 0.03); rim.renderOrder = 8;
  const name = title(WIN.w - 0.36, 1.9, words, max); name.position.set(0, WIN.y - WIN.h / 2 + 0.19 + 0.95, 0.5); name.renderOrder = 9;
  const type = plate(4, 0.4, 0.26, max); type.mesh.position.set(-0.06, SCREEN.h / 2 - 0.27, 0.03); type.mesh.renderOrder = 5;
  deep.position.set(0, STAGE, 0); pop.position.set(0, STAGE, 0); root.add(shade, body, hole, rim, type.mesh, name, deep, pop);
  const show = make({ deep, pop, win: WIN, max }), cam = new THREE.PerspectiveCamera(30, 1, 0.5, 60); let typed = -1;
  deep.traverse((o) => { if (o.isMesh || o.isPoints) { o.renderOrder ||= 3; for (const m of [o.material].flat()) inside(m); } }); pop.traverse((o) => { if (o.isMesh) o.renderOrder ||= 4; });
  return { scene, root, cam, name, at: { x: 0, y: 0 }, tilt: 0, on: 0, dive: 0,
    tick(t, dt, calm) { show(calm ? 7.4 : t, dt); const n = calm ? line.length : Math.min(line.length, Math.floor(Math.max(0, t - 0.5) * 17)), blink = calm || n < line.length || t % 1.1 < 0.62; if (typed !== n * 2 + blink) { typed = n * 2 + blink; type.write(line.slice(0, n), blink); } } };
}

// stills: shows the pictures instead, if the 3D graphics stop
export async function stage(home, courses, stills) {
  await Promise.all([document.fonts.load('600 40px Barlow'), document.fonts.load('800 40px Barlow')]); if (!home.isConnected) return;
  const canvas = document.createElement('canvas'); canvas.className = 'hm-3d'; canvas.setAttribute('aria-hidden', 'true');
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, stencil: true, powerPreference: 'high-performance' }); gl.autoClear = false; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.94;
  const env = studio(gl), max = gl.capabilities.getMaxAnisotropy(), makers = await Promise.all(courses.map((c) => import(`./${c.id}.js`))); if (!home.isConnected) { gl.dispose(); return; }
  const spots = [...home.querySelectorAll('.hm-course')].map((a, i) => ({ a, el: a.querySelector('.hm-screen'), s: screen(makers[i], { name: courses[i].name, line: courses[i].line, small: a.querySelector('small').textContent }, env, max), x: 0, y: 0, w: 1, seen: true })), world = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.5, 120), time = { value: 0 }, open = { value: 0 }; let band = null, W = 0, H = 0, top = 0, dpr = Math.min(2, devicePixelRatio || 1);
  home.prepend(canvas);

  const lay = () => {
    const page = document.documentElement, r = home.getBoundingClientRect(), w = page.clientWidth, h = Math.max(innerHeight, Math.ceil(r.bottom + scrollY + 40)), at = r.top + scrollY; if (!w) return;
    canvas.style.left = `${-r.left}px`; canvas.style.top = `${-at}px`; canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; gl.setPixelRatio(dpr); gl.setSize(w, h, false); W = w; H = h; top = at;
    const far = Math.max(15, h / U * 1.5); cam.position.set(0, 0, far); cam.fov = 2 * Math.atan(h / U / 2 / far) * 180 / Math.PI; cam.aspect = w / h; cam.far = far + 30; cam.updateProjectionMatrix();
    for (const o of spots) { const q = o.el.getBoundingClientRect(); o.w = o.el.offsetWidth; o.x = q.left + q.width / 2; o.y = q.top + scrollY + q.height / 2; }
    if (band) { world.remove(band.group); band.free(); } band = ribbon(spots.map((o) => ({ x: (o.x - W / 2) / U, y: (H / 2 - o.y) / U, high: o.w / 460 * BAND })), W / U, H / U, { time, open }); world.add(band.group); spots.forEach((o, i) => { o.lean = band.lean[i]; });
  };

  /* ---------- what the visitor does ---------- */
  const hand = { x: -9e3, y: -9e3 }, stopper = new AbortController(), { signal } = stopper; let raf = 0, last = 0, t = 0, born = 0, slow = 0, frames = 0, leaving = false, gone = false, glide = true;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { hand.x = e.clientX; hand.y = e.clientY + scrollY; } }, { signal, passive: true });
  spots.forEach((o) => { for (const [n, v] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) o.a.addEventListener(n, (e) => { if (e.pointerType !== 'touch') o.on = v; }, { signal });
    // a tap flies into the screen, then the course opens
    o.a.addEventListener('click', (e) => { if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || still.matches || leaving) return; e.preventDefault(); leaving = true; o.dive = 1; home.classList.add('hm-leaving'); o.a.classList.add('hm-chosen'); setTimeout(() => { location.hash = o.a.hash; }, 430); }, { signal }); });
  const size = new ResizeObserver(() => { lay(); if (still.matches) draw(0); }); size.observe(home); addEventListener('resize', lay, { signal });

  const draw = (dt) => {
    if (gone) return;
    const calm = still.matches, age = calm ? 9 : t - born; time.value = calm ? 3 : t; open.value = calm ? 1 : 1 - (1 - Math.min(1, age / 1.5)) ** 3; gl.setScissorTest(false); gl.setViewport(0, 0, W, H); gl.clear(); gl.render(world, cam);
    const a = scrollY - 200, z = scrollY + innerHeight + 200; gl.setScissorTest(true);
    spots.forEach((o, i) => {
      const { s } = o, k = o.w / 460, h = k * SCREEN.h * U; if (o.y + h < a || o.y - h > z) return;       const near = Math.max(0, 1 - Math.hypot((hand.x - o.x) / (W * 0.6), (hand.y - o.y) / 700)), go = Math.min(1, dt * 6), rx = (hand.y - o.y) / 700 * near, ry = (hand.x - o.x) / 700 * near; s.at.x += (rx - s.at.x) * go; s.at.y += (ry - s.at.y) * go; s.on += (o.on ? 1 - s.on : -s.on) * go || 0; if (o.dive) s.dive = Math.min(1, s.dive + dt * 2.3);
      const come = calm || !glide ? 1 : spring((age - 0.35 - i * 0.22) * 0.95), idle = calm ? 0 : 1, d = s.dive * s.dive; const more = 1.6 + s.dive * 4.5 + Math.abs(1 - come) * 2.6, wide = o.w * more, high = h * more;      // room for a screen that is still coming, or that opens
      s.root.position.set((1 - come) * 4.5, (1 - come) * -0.3 + Math.sin(t * 0.9 + i * 2) * 0.035 * idle, 0); s.root.rotation.set((0.05 + s.at.x * 0.3 + Math.sin(t * 0.7 + i) * 0.025 * idle) * (1 - d), (s.at.y * 0.42 + (i % 2 ? -0.1 : 0.1) + Math.sin(t * 0.55 + i * 1.7) * 0.07 * idle - (1 - come) * 0.9) * (1 - d), o.lean * (1 - d)); s.root.scale.setScalar((0.86 + 0.14 * come) * (1 + s.on * 0.045) * (1 + d * 1.6)); s.tick(glide ? age - 0.3 - i * 0.25 : age + STILL, dt, calm);      // after a still, the scene goes on where the still ends
      const y = H - o.y - high / 2; gl.setViewport(o.x - wide / 2, y, wide, high); gl.setScissor(d ? 0 : o.x - wide / 2, d ? 0 : y, d ? W : wide, d ? H : high); s.cam.aspect = wide / high; s.cam.position.z = 12.5; s.cam.fov = 2 * Math.atan(high / U / k / 2 / 12.5) * 180 / Math.PI; s.cam.updateProjectionMatrix(); gl.clear(false, true, true); gl.render(s.scene, s.cam);
    });
  };
  const loop = (now) => {
    raf = 0; if (!canvas.isConnected) return end(); const dt = Math.min(0.05, (now - last) / 1000 || 0.016), real = now - last; last = now; t += dt; draw(dt);
    // a slow device gets fewer pixels instead of a jerky picture
    if (real < 200 && t - born > 1.2) { slow += real; if (++frames === 50) { if (slow / 50 > 21 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); lay(); } slow = frames = 0; } }
    if (!document.hidden && !still.matches && !gone) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf && canvas.isConnected) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const end = () => { stopper.abort(); size.disconnect(); cancelAnimationFrame(raf); for (const w of [world, ...spots.map((o) => o.s.scene)]) w.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); env.dispose(); gl.dispose(); gl.forceContextLoss(); };
  document.addEventListener('visibilitychange', wake, { signal }); still.addEventListener('change', wake, { signal }); canvas.addEventListener('webglcontextlost', () => { gone = true; home.classList.remove('hm-live'); stills(); }, { signal }); canvas.addEventListener('webglcontextrestored', () => { gone = false; home.classList.add('hm-live'); wake(); }, { signal }); addEventListener('hashchange', () => setTimeout(() => { if (!canvas.isConnected) end(); }, 1500), { signal });
  lay(); draw(0.016); born = t; await gl.compileAsync?.(world, cam).catch(() => {}); glide = !home.classList.contains('hm-still'); born = t; home.classList.add('hm-live'); last = performance.now(); raf = requestAnimationFrame(loop);
  if (location.hostname === 'localhost') canvas.test = { gl, spots, at: (s) => { t = born + s; draw(0.016); }, get dpr() { return dpr; },
    // the still of a scene, without its name (tools: see the note in js/home.js)
    still(i, w = 920) { const { s } = spots[i], k = w / 460, m = 1.24, wide = Math.round(w * m), high = Math.round(SCREEN.h * U * k * m); cancelAnimationFrame(raf); raf = -1; gl.setPixelRatio(1); gl.setSize(wide, high, false); gl.setScissorTest(false); gl.setViewport(0, 0, wide, high); s.name.visible = false; s.root.position.set(0, 0, 0); s.root.rotation.set(0.05, i % 2 ? -0.1 : 0.1, 0); s.root.scale.setScalar(1); s.tick(STILL, 0.016, false); s.cam.aspect = wide / high; s.cam.position.z = 12.5; s.cam.fov = 2 * Math.atan(high / U / k / 2 / 12.5) * 180 / Math.PI; s.cam.updateProjectionMatrix(); gl.clear(); gl.render(s.scene, s.cam); const u = canvas.toDataURL('image/webp', 0.86); s.name.visible = true; return u; }, get age() { return t - born; } };      // only on your own computer, for testing
}
