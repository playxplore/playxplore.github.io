// A small 3D bench inside a page, with the look of the final boss: beads, threads, sparks and glow on dark glass.
// bench(box) gives { w (see workbench.js), arena (burst, wave, zap, spot, jolt), pop(text, x, y, good or bad), onTick, free }.
// look: another style than the dark cloth, such as DAY in js/rag/day.js.
// It draws only while it's on screen, and goes away with the page.
import * as THREE from 'three';
import { h, calm } from './ui.js';
import { NOISE, V, reflections, effects, picture } from './glow.js';
import { world, FZ } from './workbench.js';

const FOV = 30, TAN = Math.tan(FOV * Math.PI / 360), FAR = 22;
export function bench(box, look = null) {
  const quiet = calm(), renderer = new THREE.WebGLRenderer({ antialias: !!look }), pops = h('div', { class: 'bench-pops', 'aria-hidden': 'true' }); renderer.toneMapping = look ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; let ratio = Math.min(devicePixelRatio, 1.75);
  renderer.domElement.setAttribute('aria-hidden', 'true'); box.prepend(renderer.domElement); box.append(pops); box.addEventListener('contextmenu', (e) => e.preventDefault());      // holding a finger down is part of the game
  const scene = new THREE.Scene(), front = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100), time = { value: 0 }, px = { value: 1 }; scene.environment = front.environment = reflections(renderer, look); if (look) front.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight(0xe4f3ff, 2.6); key.position.set(-4, 9, 12); if (look) look.lights(front, renderer); else front.add(key);
  // behind the bench: woven cloth in the dark, with slow light on it
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { time, wide: { value: 1 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: look ? look.sky : `uniform float time,wide;varying vec2 vUv;${NOISE}void main(){vec2 p=(vUv-.5)*vec2(wide,1.);float n=fbm(p*3.+time*.03),g=fbm(p*1.6-time*.02+4.);vec3 c=mix(vec3(.004,.02,.026),vec3(.012,.085,.085),smoothstep(.3,.8,n)*(1.-length(p)*.8));c+=vec3(.09,.012,.05)*smoothstep(.5,.85,g);vec2 q=p*46.;float warp=pow(abs(sin(q.x)),12.),weft=pow(abs(sin(q.y)),12.);c*=1.+.16*(warp*step(0.,sin(q.y*.5+floor(q.x/3.1416)*3.1416))+weft*step(0.,sin(q.x*.5+floor(q.y/3.1416)*3.1416+1.57)));gl_FragColor=vec4(c,1.);}` })); cloth.frustumCulled = false; scene.add(cloth);
  const { burst, beam, wave, tick: fly } = effects({ scene: front, camera, time, px, look }), film = picture(renderer, time), ticks = new Set(), tmp = V(); let W = 0, H = 0, shake = 0, raf = 0, was = 0, seen = false, stopped = false, slowFrames = 0;
  const size = () => { W = box.clientWidth; H = box.clientHeight; if (!W || !H) return; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); film.size(Math.round(W * ratio), Math.round(H * ratio)); px.value = H * ratio / (2 * TAN); cloth.material.uniforms.wide.value = W / H; };
  const halfH = (FAR - FZ) * TAN, under = (x, y) => [(x / W * 2 - 1) * halfH * W / H, (1 - y / H * 2) * halfH];
  const arena = { front, time, shift: 0, field: () => { const a = halfH * (W / H || 1); return { l: -a, r: a, t: halfH, b: -halfH, w: a * 2, h: halfH * 2 }; }, under, spot: (x, y) => [(x / (halfH * W / H) + 1) / 2 * W, (1 - y / halfH) / 2 * H],
    burst: (x, y, n, color, speed = 4) => burst(V(x, y, FZ), n, color, speed), wave: (x, y, color, big, life) => wave(V(x, y, FZ), color, big, life), zap: (a, b, c, d, color, wide = 0.5, life = 0.45) => beam(V(a, b, FZ), V(c, d, FZ), color, wide, life), jolt: (k) => { shake = Math.max(shake, k); } };
  camera.position.z = FAR; size(); const w = world(arena, box, look); let beat = 0;
  const step = (now) => {
    raf = 0; if (stopped) return; if (!box.isConnected) return free(); const dt = Math.min(0.05, (now - was) / 1000); if (now - was > 34) slowFrames++; else slowFrames = Math.max(0, slowFrames - 0.5); was = now; if (slowFrames > 50 && ratio > 0.8) { ratio = Math.max(0.75, ratio * 0.75); slowFrames = 0; size(); }
    time.value += dt; w.tick(dt); ticks.forEach((f) => f(dt)); w.paint(); fly(dt); film.fade(dt); shake = Math.max(0, shake - dt * 1.8); const k = quiet ? 0 : shake * shake * 0.25, T = time.value; camera.position.set(Math.sin(T * 71) * k, Math.cos(T * 83) * k, FAR);
    if (look && beat++ % 12 === 0) look.shade(front); const both = () => { renderer.render(scene, camera); renderer.autoClear = false; renderer.render(front, camera); renderer.autoClear = true; }; if (look) both(); else film.draw(both); if (seen) raf = requestAnimationFrame(step);
  };
  const sizer = new ResizeObserver(size); sizer.observe(box); const eye = new IntersectionObserver((es) => { seen = es.at(-1).isIntersecting; if (seen && !raf) { was = performance.now(); raf = requestAnimationFrame(step); } }); eye.observe(box);
  const free = () => { if (stopped) return; stopped = true; cancelAnimationFrame(raf); sizer.disconnect(); eye.disconnect(); w.free(); front.traverse((o) => { o.geometry?.dispose(); }); film.free(); renderer.dispose(); renderer.forceContextLoss(); };
  const pop = (text, x, y, cls = '') => { const [a, b] = arena.spot(x, y), e = h('span', { class: cls, text }); pops.append(e); const half = e.offsetWidth / 2 + 6; e.style.transform = `translate(${Math.max(half, Math.min(W - half, a))}px, ${Math.max(18, b)}px) translate(-50%, -50%)`; setTimeout(() => e.remove(), 1700); };
  return { w, arena, pop, free, onTick: (f) => { ticks.add(f); return () => ticks.delete(f); } };
}
