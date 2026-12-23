// The course selection page: an inked poster for every course (transformer.js, rag.js, drawn with ink.js), and the way into a course.
// In each poster there is a lens: the visor of the robot, the magnifying glass on the island. A tap flies through it: the drawing lies over the page, the lens becomes a hole
// in it, and behind the hole is the real course page, already running. Going back is the same flight in reverse.
// The page itself, with its links and texts, is ordinary HTML. Without 3D it works the same, with a still of each poster (still-<course>.webp).
import * as THREE from 'three';
import { press, paper, title, clamp, ease, mix, BACK, WIDER } from './ink.js';
import { sheets, bits } from './wall.js';

const SHEET = { w: 4.6, h: 5.7 }, FAR = 12.5, STILL = 8.6, HOLD = 0.62, PAGE = '#136f80', GO = 1.45, PUSH = 1.22;      // GO: how many seconds the flight takes. HOLD: how much of the sideways slide is taken back when a card turns, so that nothing important is cut off
const still = matchMedia('(prefers-reduced-motion: reduce)'), settle = (t) => (t <= 0 ? 0 : t >= 1.6 ? 1 : 1 - Math.exp(-4.6 * t) * Math.cos(4.4 * t)), swift = (t) => (t < 0.5 ? 0.5 * (2 * t) ** 2.3 : 1 - 0.5 * (2 - 2 * t) ** 2.3);
let kept = null;

// one poster
function poster({ make, LOOK }, words, max) {
  const u = press(); u.pens = {}; const scene = new THREE.Scene(), art = make(u, max), name = title(4.14, 1.9, words, LOOK, max), sheet = paper(u, SHEET.w, SHEET.h, LOOK.sheet), back = new THREE.Group(), card = new THREE.Group(), all = new THREE.Group(), near = 0.9; back.position.z = -BACK; back.scale.setScalar(WIDER); back.add(sheet); name.position.set(0, (-SHEET.h / 2 + 0.16 + 0.95) * (FAR + near) / FAR, -near); name.scale.setScalar((FAR + near) / FAR);
  // the card turns round the middle of its sheet, and the scene stands in front of it, so it has real depth. The shadow stays on the wall
  all.position.z = BACK; all.add(back, art.root, name); card.position.z = -BACK; card.add(all); const drop = new THREE.Mesh(sheet.children[0].geometry, new THREE.ShaderMaterial({ blending: THREE.CustomBlending, depthWrite: false, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(.02,.17,.22,.55);}' })); drop.scale.setScalar(WIDER); drop.position.z = -BACK - 0.45; drop.renderOrder = -40; scene.add(drop, card); scene.traverse((o) => { o.frustumCulled = false; });
  return { u, scene, art, name, back, card, all, drop, lean: { x: 0, y: 0 }, look: { x: 0, y: 0 }, on: 0, cam: new THREE.PerspectiveCamera(30, 1, 0.5, 60) };
}

export async function stage(home, courses, stills, relay) {
  if (kept) return kept.mount(home, stills, relay);
  await Promise.all([document.fonts.load('400 40px Barlow'), document.fonts.load('800 40px Barlow')]); if (!home.isConnected) return;
  const canvas = document.createElement('canvas'); canvas.className = 'hm-3d'; canvas.setAttribute('aria-hidden', 'true');
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); gl.autoClear = false; gl.toneMapping = THREE.NoToneMapping; const max = Math.min(8, gl.capabilities.getMaxAnisotropy()), makers = await Promise.all(courses.map((c) => import(`./${c.id}.js`).catch((e) => { console.warn('no poster for', c.id, e); return null; }))), own = courses.map((c, i) => i).filter((i) => makers[i]);      // own: the places of the courses that have a poster. The others keep their still, or just their name
  if (!home.isConnected || kept) { gl.dispose(); return; }
  const spots = own.map((i) => ({ ...poster(makers[i], courses[i], max), id: courses[i].id, x: 0, y: 0, w: 1, hot: 0, clock: 0 })), hand = { x: -9e3, y: -9e3 }, V = new THREE.Vector3(), C = new THREE.Vector3();
  let W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), raf = 0, last = 0, t = 0, born = 0, slow = 0, frames = 0, glide = true, gone = false, stop = null, root = null, sizer = null, trip = null, scroll = 0, show = () => {}, hung = '';

  /* ---------- where everything is ---------- */
  const size = (w, h) => { W = w; H = h; canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; gl.setPixelRatio(dpr); gl.setSize(w, h, false); };
  const mine = (what) => { const all = root.querySelectorAll(what); return own.map((i) => all[i]); }, measure = () => mine('.hm-screen').forEach((el, i) => { const q = el.getBoundingClientRect(), o = spots[i]; o.w = el.offsetWidth; o.x = q.left + q.width / 2; o.y = q.top + q.height / 2; });      // in the window
  const lay = () => { if (trip || !canvas.isConnected) return; const page = document.documentElement, r = root.getBoundingClientRect(), w = page.clientWidth; if (!w) return; canvas.style.left = `${-r.left}px`; canvas.style.top = `${-r.top - scrollY}px`; size(w, Math.max(innerHeight, Math.ceil(r.bottom + scrollY + 40))); measure(); spots.forEach((o) => { o.y += scrollY; }); const key = [W, H, ...spots.map((o) => [o.x, o.y, o.w])].join(); if (key !== hung) { hung = key; hang(); } };

  /* ---------- one picture ---------- */
  // go: how far the visitor has come on the way in, from 0 to 1. The camera keeps the lens on its way to the middle of the window
  const shoot = (o, { go = 0, side = 0, rise = 1 } = {}) => {
    const S = o.w / SHEET.w * (1 + o.on * 0.022), { cam, u, art } = o, half = Math.tan(Math.atan(H / S / 2 / FAR)); let x = 0, y = 0, far = FAR, dx = W / 2 - o.x - side, dy = H / 2 - o.y;
    art.root.position.set(-Math.sin(o.card.rotation.y) * BACK * HOLD, (1 - rise) * -5.2 + Math.sin(o.card.rotation.x) * BACK * HOLD, 0); o.name.material.uniforms.gone.value = Math.max(clamp(go * 7), 1 - clamp((rise - 0.6) * 2.6)); cam.fov = 2 * Math.atan(half) * 180 / Math.PI; cam.aspect = W / H; cam.near = go ? 0.02 : 1; cam.rotation.z = 0;
    if (go) { o.scene.updateMatrixWorld(); art.glass.getWorldPosition(C); const hw = Math.max(...art.hole.map((p) => p[0])) - Math.min(...art.hole.map((p) => p[0])), hh = Math.max(...art.hole.map((p) => p[1])) - Math.min(...art.hole.map((p) => p[1])), mid = art.hole.reduce((s, p) => [s[0] + p[0] / art.hole.length, s[1] + p[1] / art.hole.length], [0, 0]); V.set(mid[0], mid[1], 0); art.glass.localToWorld(V); C.copy(V); const lens1 = art.glass.getWorldScale(V).x; const end = art.round ? 0.9 * art.round * lens1 / (half * Math.hypot(1, cam.aspect)) : art.fit * Math.min(hh / 2 / half, hw / 2 / (half * cam.aspect)), from = FAR - C.z, dist = from * (end / from) ** go; const sx0 = W / 2 + (C.x / from / half / cam.aspect) * W / 2 - dx, sy0 = H / 2 - (C.y / from / half) * H / 2 - dy, k = go ** 1.15; if (trip) { trip.sx = sx0; trip.sy = sy0; trip.far = dist - from + FAR; trip.depth = from / end; } x = C.x * k; y = C.y * k; far = C.z + dist; const px = W / 2 + ((C.x - x) / dist / half / cam.aspect) * W / 2, py = H / 2 - ((C.y - y) / dist / half) * H / 2; dx = px - mix(sx0, W / 2, ease(go)); dy = py - mix(sy0, H / 2, ease(go)); }
    cam.position.set(x, y, far); cam.setViewOffset(W, H, dx, dy, W, H); cam.updateProjectionMatrix(); u.px.value = S * dpr * (FAR / Math.max(0.6, far)); u.view.value.set(W * dpr, H * dpr); u.time.value = t; gl.render(o.scene, cam);
  };
  const act = (o, i, dt, go) => {
    // the whole card turns towards the visitor's hand, or a little by itself. On a phone it also turns while it passes by
    { const flat = still.matches ? 0 : 1 - go, r = Math.min(1, dt * 6), dx = (hand.x - o.x) / (o.w * 0.5), dy = (hand.y - (trip ? o.y + scroll : o.y)) / (o.w * 0.62), by = hand.x > -9e2, close = by ? clamp(2.1 - Math.hypot(dx, dy) * 0.75) : 0, pass = by || trip ? 0 : clamp((o.y - scrollY - innerHeight / 2) / innerHeight, -1, 1), tx = (clamp(dy, -1.3, 1.3) * 0.15 * close + pass * 0.2 + Math.sin(t * 0.7 + i * 2) * 0.022), ty = (clamp(dx, -1.3, 1.3) * 0.24 * close + (i % 2 ? -1 : 1) * 0.06 * (1 - close) + Math.sin(t * 0.55 + i * 1.7) * 0.05 * (by ? 1 - close * 0.7 : 1.5)); o.lean.x += (tx - o.lean.x) * r; o.lean.y += (ty - o.lean.y) * r; const lift = o.on * 0.35 * flat; o.card.rotation.set(o.lean.x * flat, o.lean.y * flat, 0); o.card.position.z = -BACK + lift; o.drop.position.x = 0.13 - o.lean.y * 0.9 * flat + o.on * 0.05; o.drop.position.y = -0.17 + o.lean.x * 0.7 * flat - o.on * 0.1; o.card.updateMatrixWorld(true); o.u.card.value.copy(o.all.matrixWorld).invert(); o.u.from.value.set(0, 0, FAR).applyMatrix4(o.u.card.value); } const near = Math.max(0, 1 - Math.hypot((hand.x - o.x) / 900, (hand.y - o.y) / 900)), q = Math.min(1, dt * 5); o.look.x += (clamp((hand.x - o.x) / 420, -1, 1) * near - o.look.x) * q; o.look.y += (clamp((hand.y - o.y) / 420, -1, 1) * near - o.look.y) * q; o.on += (o.hot - o.on) * Math.min(1, dt * 7); const calm = still.matches; o.clock += trip?.o === o && o.art.ready && o.clock > 0 && o.clock % ROUND < ROUND - 1.49 ? clamp(ROUND - 1.5 - o.clock % ROUND, 0, dt) : dt; o.art.tick(calm ? STILL : Math.max(0, o.clock), o.look, go, calm, dt); };
  const start = () => spots.forEach((o, i) => { o.clock = glide ? -0.5 - i * 0.25 : STILL; }), ROUND = 11;      // one round of each story, in seconds
  const draw = (dt, own) => {
    if (gone) return; const age = t - born, y0 = scrollY - 80, y1 = scrollY + innerHeight + 80; gl.setClearColor(PAGE, 1); gl.setViewport(0, 0, W, H); gl.setScissorTest(true); const s0 = Math.max(0, scrollY - 60), s1 = Math.min(H, scrollY + innerHeight + 60); gl.setScissor(0, H - s1, W, s1 - s0); gl.clear(); back(dt);
    spots.forEach((o, i) => { const h = o.w / SHEET.w * SHEET.h; if (o.y + h / 2 < y0 || o.y - h / 2 > y1) return; if (o !== own) act(o, i, dt, 0); gl.clearDepth(); shoot(o, { rise: glide && !still.matches ? settle((age - 0.1 - i * 0.16) * 0.95) : 1 }); });
  };

  const eye = new THREE.Camera();
  // the background (wall.js) in depth. Everything is measured in pixels of the page: move is where a point goes, k how much larger it gets
  const behind = new THREE.Scene(), flatly = (geo, color, { dots = 0, next = color, f = 1, wave = 0 } = {}) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { size: span, cell, page, beat, wave: { value: wave }, c: { value: new THREE.Color(color).convertLinearToSRGB() }, n: { value: new THREE.Color(next).convertLinearToSRGB() }, move: { value: new THREE.Vector3(0, 0, 1) }, f: { value: f }, dots: { value: dots } }, vertexShader: 'uniform vec2 size;uniform vec3 move;uniform float beat,wave;varying vec2 p;void main(){vec4 q=modelMatrix*vec4(position,1.);q.xy+=wave*vec2(sin(beat*.52+q.y*.013+q.x*.004)+.6*sin(beat*.31-q.x*.011),cos(beat*.44+q.x*.012)+.6*sin(beat*.37+q.y*.009));p=q.xy;vec2 s=q.xy*move.z+move.xy;gl_Position=vec4(s.x/size.x*2.-1.,1.-s.y/size.y*2.,0.,1.);}', fragmentShader: 'varying vec2 p;uniform vec3 c,n;uniform vec2 page;uniform float f,dots,cell,beat;void main(){vec3 k=c;if(dots>0.){vec2 q=abs(p-page*.5)/(page*.5);float d=pow(pow(q.x,3.)+pow(q.y,3.),.3333),r=smoothstep(f+.22,f-.02,d)*.56*(1.+.26*sin(beat*1.05-d*11.));vec2 g=mat2(.7071,-.7071,.7071,.7071)*p/cell;if(length(fract(g)-.5)<r)k=mix(c,n,.42);}gl_FragColor=vec4(k,1.);}' })); m.frustumCulled = false; m.renderOrder = behind.children.length; return m; }, span = { value: new THREE.Vector2(1, 1) }, page = { value: new THREE.Vector2(1, 1) }, cell = { value: 11 }, beat = { value: 0 }; let set = [], drift = { x: 0, y: 0 };
  const shape = (line, hole) => { const s = new THREE.Shape(line.map(([x, y]) => new THREE.Vector2(x, y))); if (hole) s.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y)))); return new THREE.ShapeGeometry(s); };
  const hang = () => { behind.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); behind.clear(); page.value.set(W, H); cell.value = Math.max(9, Math.min(15, W / 105)); const m = 700, big = [[-m, -m], [W + m, -m], [W + m, H + m], [-m, H + m]]; set = [];
    for (const { hole, tone, edge, next, f, deep } of sheets(W, H)) { const g = { deep, meshes: [flatly(shape(big, hole), edge, { wave: 9 }), flatly(shape(big, hole), tone, { dots: 1, next, f, wave: 9 })] }; behind.add(g.meshes[0]); g.meshes[1].renderOrder = behind.children.length; behind.add(g.meshes[1]); g.shade = g.meshes[0]; set.push(g); }
    for (const b of bits(W, H, spots.map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.w / SHEET.w * SHEET.h })))) { const g = { deep: b.deep, bit: b, meshes: b.parts.map((p) => flatly(shape(p.line, p.hole), p.color)) }; for (const x of g.meshes) { x.renderOrder = behind.children.length; x.position.set(b.x, b.y, 0); behind.add(x); } set.push(g); } };
  // far: how close the visitor is to the posters. lens: where the lens was, and where it is now
  const back = (dt, { far = FAR, x0 = W / 2, y0 = H / 2, x1 = x0, y1 = y0, top = 0, calm = false } = {}) => { const q = Math.min(1, dt * 4), on = hand.x > -9e2 && !calm; drift.x += ((on ? clamp((hand.x - innerWidth / 2) / innerWidth * 2, -1, 1) : 0) - drift.x) * q; drift.y += ((on ? clamp((hand.y - scrollY - innerHeight / 2) / innerHeight * 2, -1, 1) : 0) - drift.y) * q; span.value.set(W, H); const sway = still.matches ? 0 : 1; beat.value = t * sway;
    for (const g of set) { const k = Math.min(40, (FAR + g.deep) / Math.max(0.08, far + g.deep)), par = (9 - g.deep) * 2.1, px = -drift.x * par + Math.sin(t * 0.35 + g.deep) * 2.4 * sway, py = -drift.y * par * 0.8 + Math.cos(t * 0.3 + g.deep) * 2 * sway; for (const x of g.meshes) x.material.uniforms.move.value.set(x1 - (x0 - px) * k, y1 - (y0 + top - py) * k, k); if (g.shade) { const s = g.shade.material.uniforms.move.value; s.x += (7 + drift.x * 5) * k; s.y += (10 + drift.y * 5) * k; } if (g.bit) for (const x of g.meshes) { x.rotation.z = g.bit.r + (t * g.bit.v + Math.sin(t * 0.6 + g.bit.r * 3) * 0.18) * sway; x.position.x = g.bit.x + Math.sin(t * 0.43 + g.bit.r * 2) * 6 * sway; x.position.y = g.bit.y + Math.sin(t * 0.8 + g.bit.r) * 9 * sway; } } gl.render(behind, eye); };

  /* ---------- the way in, and the way back ---------- */
  // speed lines, like in a comic
  const rush = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 0 }, r: { value: 1 }, n: { value: 0 }, c: { value: new THREE.Color() } }, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 p;uniform float k,r,n;uniform vec3 c;float h(float x){return fract(sin(x*127.1+n*17.)*43758.5);}void main(){vec2 q=p*vec2(r,1.);float a=atan(q.y,q.x)*22.,i=floor(a),f=abs(fract(a)-.5),l=length(q)/length(vec2(r,1.)),s=.55+h(i)*.5;float o=step(f,(l-s)*.9*h(i+9.))*step(.45,h(i+3.));gl_FragColor=vec4(c,o*k);}' })), lines = new THREE.Scene(); rush.frustumCulled = false; lines.add(rush); 
  const flight = (o, go, speed) => {
    const open = trip.open, i = spots.indexOf(o); gl.setScissorTest(false); gl.setViewport(0, 0, W, H); gl.setClearColor(PAGE, 1); gl.clear();
    if (trip.far == null) shoot(o, { go }); gl.clear(); back(trip.dt || 0, { far: trip.far ?? FAR, x0: trip.sx ?? o.x, y0: trip.sy ?? o.y, x1: mix(trip.sx ?? o.x, W / 2, ease(go)), y1: mix(trip.sy ?? o.y, H / 2, ease(go)), top: scroll, calm: true }); gl.clearDepth(); o.u.open.value = open; o.art.eyes.forEach((m) => { m.visible = open < 0.02 && go < 0.12; }); act(o, i, trip.dt || 0, trip.pose);
    spots.forEach((s) => { if (s !== o && go < 0.75) { act(s, spots.indexOf(s), trip.dt || 0, 0); const q = Math.sign((s.x - o.x) || 0), z = Math.sign(s.y - o.y); const y = s.y; s.y += (Math.abs(s.y - o.y) > Math.abs(s.x - o.x) ? z : 0) * go ** 0.8 * H * 1.6; shoot(s, { side: q * go ** 0.8 * W * 1.5 }); s.y = y; } }); gl.clearDepth(); shoot(o, { go });
    rush.material.uniforms.k.value = clamp(speed * 1.1 - 0.35); rush.material.uniforms.r.value = W / H; rush.material.uniforms.n.value = Math.floor(t * 24) % 97; rush.material.uniforms.c.value.set(o.id === 'rag' ? '#0d1638' : '#ffffff').convertLinearToSRGB(); if (speed > 0.32) gl.render(lines, eye);
  };
  // the drawing leaves the page and lies over the window
  const lift = () => { measure(); canvas.classList.add('hm-over'); canvas.style.left = canvas.style.top = '0'; document.body.append(canvas); size(document.documentElement.clientWidth, innerHeight); };
  const land = () => { trip?.push?.cancel(); trip = null; canvas.classList.remove('hm-over'); canvas.remove(); park(); };
  const arrived = () => !document.querySelector('.hm') && document.querySelector('main h1, main .tf-map');
  // While somebody flies through a lens, its story stops before the lens would leave. (See act.)
  // The lens may not be in the picture yet. Then its story runs on quickly, to the moment when it is
  const late = (o) => { const c = Math.max(0, o.clock) % ROUND, a = o.art.ready; return !a ? 0 : c < a ? a - o.clock % ROUND : c > ROUND - 1.5 ? ROUND - c + a : 0; };
  const enter = (o) => { trip = { o, way: 1, at: 0, pose: 0, open: 0, swapped: false, wait: 0, calm: 0, late: late(o) }; scroll = scrollY; root.classList.add('hm-leaving'); };
  // the course page comes closer while the lens opens
  const near = (a, b, ms) => { const app = document.querySelector('#app'); if (!app?.animate) return; app.style.transformOrigin = `50% ${innerHeight / 2 - app.getBoundingClientRect().top}px`; const m = app.animate([{ transform: `scale(${a})` }, { transform: `scale(${b})` }], { duration: ms, easing: 'cubic-bezier(.3,.6,.2,1)', fill: b === 1 ? 'none' : 'forwards' }); m.finished.catch(() => {}).then(() => { app.style.transformOrigin = ''; }); trip.near = m; };
  const fly = (dt) => {
    const { o } = trip; if (trip.way > 0) {
      if (!trip.lifted) { const p = trip.pose; trip.pose = Math.min(1, p + dt / (trip.late ? 0.5 : 0.27)); o.clock += trip.late * (ease(trip.pose) - ease(p)); act(o, spots.indexOf(o), dt, ease(trip.pose)); draw(0, o); if (trip.pose < 1) return;
        // The new page takes a moment, and nothing can be drawn while the browser builds it. So the graphics chip alone begins the way in: it enlarges the last picture round the lens
        lift(); trip.lifted = true; flight(o, 0.0001, 0); canvas.style.transformOrigin = `${trip.sx}px ${trip.sy}px`; trip.push = canvas.animate([{ transform: 'scale(1)' }, { transform: `scale(${PUSH})` }], { duration: 1000, easing: 'cubic-bezier(.35,.15,.7,.85)', fill: 'forwards' }); return; }
      if (!trip.ready) {
        trip.wait += dt; if (++trip.calm === 3 && !trip.swapped) { trip.swapped = true; trip.calm = 0; location.hash = o.id; return; } if (trip.real > 45) trip.calm = Math.min(trip.calm, 2) - 1;
        if (!trip.swapped || (!(arrived() && trip.calm > 3) && trip.wait < 4)) return;
        // the drawing goes on exactly where the chip has got to
        const s = new DOMMatrix(getComputedStyle(canvas).transform).a || 1; trip.ready = true; let lo = 0, hi = 0.5; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (trip.depth ** swift(m) < s) lo = m; else hi = m; } trip.at = lo; trip.go = swift(lo); near(0.88, 1, GO * 950);
        flight(o, Math.max(0.0001, trip.go), 0); trip.push.cancel(); trip.push = null; return;
      }
      trip.at = Math.min(1, trip.at + dt / GO); trip.open = Math.min(1, trip.open + dt / 0.28);
    } else { trip.at = Math.max(0, trip.at - dt / (GO * 0.86)); trip.pose = clamp(trip.at * 2.4); if (trip.at < 0.3) trip.open = Math.max(0, trip.open - dt / 0.16); if (!trip.open && !trip.swapped) { trip.swapped = true; trip.done(); } if (!trip.at && trip.swapped && document.querySelector('.hm')) { const { near: m } = trip; m?.cancel(); trip = null; canvas.classList.remove('hm-over'); return; } if (trip && trip.swapped && !trip.at && (trip.wait = (trip.wait || 0) + dt) > 4) return land(); }
    const go = Math.max(0.0001, swift(trip.at)); const before = trip.go ?? go; trip.go = go; flight(o, go, Math.abs(go - before) / Math.max(dt, 0.001) / 1.9); if (trip.way > 0 && trip.at === 1) land();
  };

  /* ---------- time ---------- */
  const loop = (now) => {
    raf = 0; if (!canvas.isConnected) return park(); const real = now - last, dt = clamp((real || 16) / 1000, 0.001, 1 / 24); last = now; t += dt; if (trip) { trip.real = real; trip.dt = dt; fly(dt); } else draw(dt);
    // a slow device gets fewer pixels instead of a jerky picture
    if (!trip && real < 200 && t - born > 1.5) { slow += real; if (++frames === 50) { if (slow / 50 > 21 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); lay(); } slow = frames = 0; } }
    if (canvas.isConnected && !document.hidden && !gone && (trip || !still.matches)) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf && canvas.isConnected) { last = performance.now(); raf = requestAnimationFrame(loop); } }, park = () => { cancelAnimationFrame(raf); raf = 0; stop?.abort(); sizer?.disconnect(); };
  canvas.addEventListener('webglcontextlost', () => { gone = true; root?.classList.remove('hm-live'); show(); if (trip?.way > 0 && !trip.swapped) location.hash = trip.o.id; if (trip) { trip.done?.(); land(); } }); canvas.addEventListener('webglcontextrestored', () => { gone = false; root?.classList.add('hm-live'); wake(); });
  kept = {
    // puts the drawing into the course selection page
    mount(el, pictures, relay = () => {}) {
      root = el; show = pictures; stop?.abort(); stop = new AbortController(); const { signal } = stop; sizer?.disconnect(); sizer = new ResizeObserver(() => { lay(); if (still.matches && !trip) draw(0); }); sizer.observe(root); addEventListener('resize', lay, { signal }); document.addEventListener('visibilitychange', wake, { signal }); still.addEventListener('change', wake, { signal });
      addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { hand.x = e.clientX; hand.y = e.clientY + scrollY; } }, { signal, passive: true });
      root.querySelectorAll('.hm-course').forEach((a, i) => a.classList.toggle('hm-plain', !own.includes(i))); mine('.hm-course').forEach((a, i) => { const o = spots[i]; o.hot = 0; for (const [n, v] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) a.addEventListener(n, (e) => { if (e.pointerType !== 'touch') o.hot = v; }, { signal }); a.addEventListener('click', (e) => { if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || still.matches || gone) return; e.preventDefault(); if (!trip) enter(o); }, { signal }); });
      const home = trip; if (home) scrollTo(0, scroll); else { spots.forEach((o) => { o.u.open.value = 0; o.art.eyes.forEach((m) => { m.visible = true; }); }); }
      if (home) { trip.near?.cancel(); const finish = () => { if (trip) return requestAnimationFrame(finish); root.prepend(canvas); spots.forEach((o) => { o.u.open.value = 0; o.art.eyes.forEach((m) => { m.visible = true; }); }); glide = false; born = t - 0.5; relay(); lay(); draw(0); root.classList.remove('hm-back'); }; root.classList.add('hm-live', 'hm-back'); requestAnimationFrame(finish); wake(); return; }
      root.prepend(canvas);      lay(); glide = !root.classList.contains('hm-still'); born = t; start(); draw(0.016); root.classList.add('hm-live'); wake();
    },
    // from a course back to its poster. The promise says when the page may change
    back(id) { const o = spots.find((s) => s.id === id); if (!o || gone || trip || still.matches || !W || document.hidden) return null; trip = { o, way: -1, at: 1, pose: 1, open: 1, swapped: false }; o.clock += late(o); canvas.classList.add('hm-over'); canvas.style.left = canvas.style.top = '0'; document.body.append(canvas); size(document.documentElement.clientWidth, innerHeight); near(1, 0.88, GO * 700); flight(o, 1, 0); wake(); return new Promise((ok) => { trip.done = ok; }); },
    end() { if (trip) return; park(); canvas.remove(); spots.forEach((o) => o.scene.traverse((m) => { m.geometry?.dispose(); for (const x of [m.material].flat()) { x?.uniforms?.map?.value?.dispose?.(); x?.dispose(); } })); gl.dispose(); gl.forceContextLoss(); kept = null; }, get busy() { return !!trip; },
  };
  await kept.mount(home, stills, relay);
  if (location.hostname === 'localhost') canvas.test = { gl, spots, at: (s) => { t = born + 5; spots.forEach((o) => { o.clock = s; }); draw(0); }, hold: (go) => { trip.way = 1; trip.ready = trip.swapped = true; trip.at = go; trip.pose = 1; trip.open = 1; cancelAnimationFrame(raf); raf = -1; flight(trip.o, Math.max(0.0001, swift(go)), 0); }, freeze: () => { cancelAnimationFrame(raf); raf = -1; }, get dpr() { return dpr; }, get trip() { return trip; },      // only on your own computer, for testing
    // the still of a poster, without its name: see the note in js/home.js
    still(i, w = 920) { const o = spots[i], m = 1.24, wide = Math.round(w * m), high = Math.round(w / SHEET.w * SHEET.h * m), old = [o.x, o.y, o.w]; cancelAnimationFrame(raf); raf = -1; dpr = 1; size(wide, high); gl.setScissorTest(false); gl.setClearColor(PAGE, 0); gl.setViewport(0, 0, W, H); gl.clear(); Object.assign(o, { x: W / 2, y: H / 2, w, on: 0 }); o.name.visible = false; o.art.tick(STILL, { x: 0, y: 0 }, 0, false); shoot(o); const url = canvas.toDataURL('image/webp', 0.86); [o.x, o.y, o.w] = old; o.name.visible = true; return url; } };
}
export const passage = () => kept;
