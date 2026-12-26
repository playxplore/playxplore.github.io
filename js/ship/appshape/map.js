// The four parts of an app, with the wires between them. A message can travel along a wire
import { h, calm } from '../../lib/ui.js';
export const PARTS = { page: ['Frontend', 'in the browser'], back: ['Backend', 'on your server'], model: ['Model', 'at the provider'], data: ['Database', 'next to the backend'] };
export function map({ wires = [['page', 'back'], ['back', 'model'], ['back', 'data']], tap = null, label = 'The parts of the app' } = {}) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); const boxes = {}, el = h('div', { class: 'sh-map no-voice', role: 'group', 'aria-label': label }), dot = h('i', { class: 'sh-parcel', hidden: true });
  for (const [id, [name, where]] of Object.entries(PARTS)) { const b = h(tap ? 'button' : 'div', { class: `sh-node ${id}`, ...(tap ? { type: 'button', onclick: () => tap(id) } : {}) }, h('b', { text: name }), h('small', { text: where })); boxes[id] = b; el.append(b); } el.prepend(svg); el.append(dot);
  let list = wires.map((w) => [...w]); const mid = (id) => { const b = boxes[id]; return [b.offsetLeft + b.offsetWidth / 2, b.offsetTop + b.offsetHeight / 2]; };
  const draw = () => { svg.replaceChildren(...list.map(([a, b, cls = '']) => { const l = document.createElementNS(NS, 'line'), [x1, y1] = mid(a), [x2, y2] = mid(b); for (const [k, v] of Object.entries({ x1, y1, x2, y2, class: cls })) l.setAttribute(k, v); return l; })); }; new ResizeObserver(draw).observe(el);
  return {
    el, boxes, set(w) { list = w.map((x) => [...x]); draw(); }, has: (a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), get wires() { return list; },
    mark(id, cls = 'on') { for (const b of Object.values(boxes)) b.classList.remove('on', 'bad'); if (id) boxes[id].classList.add(cls); },
    async move(a, b, text = '', ms = 700) { const edge = (p, q) => { const [x, y] = mid(p), [X, Y] = mid(q), far = Math.min(0.46, (boxes[p].offsetHeight / 2 + 12) / Math.max(1, Math.abs(Y - y))); return [x + (X - x) * far, y + (Y - y) * far]; }, [x1, y1] = edge(a, b), [x2, y2] = edge(b, a); dot.hidden = false; dot.textContent = text; dot.getAnimations?.().forEach((x) => x.cancel()); if (calm()) ms = 1; await dot.animate([{ left: `${x1}px`, top: `${y1}px` }, { left: `${x2}px`, top: `${y2}px` }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => 0); }, rest() { dot.hidden = true; },
  };
}
// what a stranger sees in the browser's developer tools. files: { name: [lines] }. find(name, line): tapped
export function tools(files, find = null) {
  const names = Object.keys(files), view = h('div', { class: 'sh-lines2' }), tabs = names.map((n, i) => h('button', { type: 'button', 'aria-pressed': String(!i), text: n, onclick: () => open(n) })), open = (n) => { tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(names[i] === n))); view.replaceChildren(...files[n].map((l, i) => (find ? h('button', { type: 'button', text: l, onclick: (e) => find(n, l, e.currentTarget) }) : h('div', { class: /sk-/.test(l) ? 'hot' : '', text: l })))); }; open(names[0]);
  return h('div', { class: 'sh-tools no-voice' }, h('p', { text: 'Developer tools' }), h('div', { class: 'sh-tabs' }, tabs), view);
}
