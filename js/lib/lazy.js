// load a 3D scene only when someone comes near it; without 3D the rest of the page still works
export function lazy3d(box, make) {
  const near = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; near.disconnect(); document.fonts.load('600 60px Barlow').then(make).catch((e) => { console.warn('3D scene', e); box.remove(); }); }, { rootMargin: '300px' });
  near.observe(box);
}
