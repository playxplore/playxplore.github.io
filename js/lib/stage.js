// One 3D canvas. It draws only while it's on screen, follows its box's size, and is freed when the page changes.
import * as THREE from 'three';
export { THREE };

export function stage(box, { fov = 32, wide = 14, height = 8, look = [0, 0, 0] } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  box.prepend(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9d8cd, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(-5, 9, 10); scene.add(sun);

  const ticks = []; let raf = 0, seen = false, last = 0;
  const size = () => {
    const w = box.clientWidth, hh = box.clientHeight; if (!w || !hh) return;
    renderer.setSize(w, hh, false); camera.aspect = w / hh;
    const t = Math.tan(fov * Math.PI / 360); camera.position.set(look[0], look[1], look[2] + Math.max(height / 2 / t, wide / 2 / t / camera.aspect));      // everything in wide x height always fits
    camera.updateProjectionMatrix(); draw();
  };
  const draw = () => renderer.render(scene, camera);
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
