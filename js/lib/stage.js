// One 3D canvas. It draws only while it's on screen, follows its box's size, and is freed when the page changes.
import * as THREE from 'three';
export { THREE };

export function stage(box, { fov = 32, wide = 14, height = 8, look = [0, 0, 0], paint = null } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  box.prepend(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x7a70dd, 2.4));
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(-5, 9, 10); scene.add(sun);

  const ticks = []; let raf = 0, seen = false, last = 0;
  const size = () => {
    const w = box.clientWidth, hh = box.clientHeight; if (!w || !hh) return;
    renderer.setSize(w, hh, false); camera.aspect = w / hh;
    const t = Math.tan(fov * Math.PI / 360); camera.position.set(look[0], look[1], look[2] + Math.max(height / 2 / t, wide / 2 / t / camera.aspect));      // everything in wide x height always fits
    camera.updateProjectionMatrix(); draw();
  };
  const draw = () => (paint ? paint(renderer, scene, camera) : renderer.render(scene, camera));      // paint: a look of its own, such as js/kitchen/film.js
  const frame = (now) => {
    raf = 0; if (!box.isConnected) return free();
    const dt = Math.min(0.15, Math.max(0, (now - last) / 1000)); last = now;
    ticks.forEach((f) => f(dt)); draw();
    if (seen) raf = requestAnimationFrame(frame);
  };
  const sizer = new ResizeObserver(size); sizer.observe(box);
  const eye = new IntersectionObserver((es) => { seen = es.at(-1).isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }); eye.observe(box);
  const free = () => { seen = false; cancelAnimationFrame(raf); sizer.disconnect(); eye.disconnect(); renderer.dispose(); renderer.forceContextLoss(); };
  addEventListener('hashchange', () => { setTimeout(() => { if (!box.isConnected) free(); }, 1500); });

  const ray = new THREE.Raycaster(), at = new THREE.Vector2(), flat = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const aim = (e) => { const r = renderer.domElement.getBoundingClientRect(); at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(at, camera); };
  return {
    scene, camera, canvas: renderer.domElement, onTick: (f) => ticks.push(f),
    pick: (e, things) => { aim(e); return ray.intersectObjects(things, true)[0]; },
    point: (e) => { aim(e); return ray.ray.intersectPlane(flat, new THREE.Vector3()); },      // where the pointer is, on the z = 0 plane
  };
}

// flat text that can stand anywhere in a scene
export function sign(text, width, height, { ink = '#fff', back = null } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), t = new THREE.CanvasTexture(c); c.width = width * 128; c.height = height * 128; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.write = (s) => { g.clearRect(0, 0, c.width, c.height); if (back) { g.fillStyle = back; g.beginPath(); g.roundRect(0, 0, c.width, c.height, c.height / 2); g.fill(); } g.fillStyle = ink; g.font = `600 ${c.height * 0.56}px Orbit`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, c.width / 2, c.height * 0.54, c.width * 0.94); t.needsUpdate = true; };
  m.write(text); return m;
}
// turn a group by dragging sideways (up and down still scrolls the page on a phone)
export function turnable(canvas, group, { spin = 0 } = {}) {
  let x = null, v = spin; canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', (e) => { x = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (x == null) return; group.rotation.y += (e.clientX - x) * 0.01; x = e.clientX; v = 0; });
  for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { x = null; });
  return (dt) => { group.rotation.y += v * dt; };
}
