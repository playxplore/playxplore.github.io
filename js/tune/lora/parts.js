// The drawings of the level "LoRA": real matrices, one layer step by step, and how many numbers a LoRA needs
import { h } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { ask, many } from '../model.js';
import { T, matrix, picks } from '../kit.js';

/* ---------- the real numbers of one layer, before and after ---------- */
export function inside() {
  const stage = h('div', { class: 'ft-inside' }, h('p', { class: 'soft', text: 'The numbers are on their way …' }));
  const box = (name, size, el, cls = '') => h('figure', { class: cls }, el, h('figcaption', {}, h('b', { text: name }), ` ${size}`)), sign = (t) => h('span', { class: 'ft-sign', 'aria-hidden': 'true', text: t });
  new IntersectionObserver((e, o) => { if (!e.some((x) => x.isIntersecting)) return; o.disconnect(); ask('peek', { job: 'short', layer: '0.out' }).then(({ n, m, rank, W, A, B, D }) => {
    let top = 0; for (const v of W) top = Math.max(top, Math.abs(v));
    // the model keeps its matrices as in × out. In the text and in papers it's out × in, so everything is turned here
    stage.replaceChildren(box('W', `${m} × ${n}, frozen`, matrix(W, n, m, { flip: true, top, label: `The weights W of one layer, ${m} times ${n} coloured cells` }), 'frozen'), sign('+'), box('B', `${m} × ${rank}`, matrix(B, rank, m, { flip: true, size: 4, label: `The matrix B, ${m} rows and ${rank} columns` })), sign('×'), box('A', `${rank} × ${n}`, matrix(A, n, rank, { flip: true, label: `The matrix A, ${rank} rows and ${n} columns` })), sign('='), box('B·A', `${m} × ${n}, the change`, matrix(D, n, m, { flip: true, label: 'The product of B and A, as big as W, with clear stripes' })));
  }).catch(() => { stage.replaceChildren(h('p', { text: 'The numbers didn’t load. Please reload the page.' })); }); }, { rootMargin: '300px' }).observe(stage);
  return stage;
}

/* ---------- one layer with four inputs, step by step ---------- */
const X = [1, 0, 2, 1], W = [[1, 0, 0, 0], [0.1, 0.5, 0.1, 0], [0, 1, 0.2, 0.4], [0.2, 0, -0.3, 0.2]], A = [0.5, 0, 0.5, -1], B1 = [0.4, 0, -0.2, 0.6], dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), nice = (v) => (Math.round(v * 100) / 100).toString().replace('-', '−');
export function layer() {
  let step = 0, trained = true; const says = h('div', { class: 'ft-says', 'aria-live': 'polite' }), art = h('div', { class: 'ft-layer' });
  const vec = (v, name, cls = '') => h('div', { class: `ft-vec ${cls}` }, h('b', { text: name }), h('div', {}, v.map((x) => h('i', { text: nice(x) })))), mat = (m, name, cls) => h('div', { class: `ft-mat ${cls}` }, h('b', { text: name }), h('div', { style: `--n:${m[0].length}` }, m.flat().map((x) => h('i', { text: nice(x) }))));
  const draw = () => {
    const B = trained ? B1 : [0, 0, 0, 0], wx = W.map((r) => dot(r, X)), ax = [dot(A, X)], bax = B.map((b) => b * ax[0]), sum = wx.map((v, i) => v + bax[i]);
    const SAY = ['Four numbers come into the layer. Together, they’re called `x`.', `The big matrix W is frozen. It does what it always did, and gives \`W·x\`: ${wx.map(nice).join(', ')}.`, `At the same time, A squeezes the four numbers into a single one: ${nice(ax[0])}. There’s only one, because the **rank** is 1 here.`, trained ? `B turns it back into four numbers. That’s the correction \`B·A·x\`: ${bax.map(nice).join(', ')}.` : 'B is still full of zeros, so the correction is zero, too. That’s how every LoRA starts.', trained ? 'Both results are added. The next layer gets the old answer with a small correction.' : 'Adding zero changes nothing. At the beginning, the model answers exactly as it did without the LoRA.'];
    art.replaceChildren(vec(X, 'x', step === 0 ? 'on' : ''), h('i', { class: 'ft-link' }), h('div', { class: 'ft-ways' }, h('div', { class: step === 1 ? 'on' : step < 1 ? 'off' : '' }, mat(W, 'W, frozen', 'cold'), vec(wx, 'W·x')), h('div', { class: step === 2 || step === 3 ? 'on' : step < 2 ? 'off' : '' }, mat([A], 'A', 'warm'), vec(ax, 'A·x'), h('div', { class: `ft-pair ${step < 3 ? 'off' : ''}` }, mat(B.map((v) => [v]), 'B', 'warm'), vec(bax, 'B·A·x')))), h('i', { class: 'ft-link' }), vec(sum, 'W·x + B·A·x', step === 4 ? 'on' : 'off')); says.replaceChildren(T(SAY[step])); back.disabled = step === 0; next.textContent = step === 4 ? 'From the start' : 'Next step';
  };
  const next = h('button', { type: 'button', class: 'btn go', onclick: () => { play('tap'); step = (step + 1) % 5; draw(); } }), back = h('button', { type: 'button', class: 'btn', text: 'Back', onclick: () => { play('tap'); step--; draw(); } }); draw();
  return h('div', { class: 'ft-walk' }, picks('Before or after the training', ['After the training', 'Before the training'], (i) => { trained = i === 0; if (step < 3) step = 3; draw(); }), art, says, h('div', { class: 'row' }, back, next));
}

/* ---------- how many numbers does it need? The shapes are drawn to scale ---------- */
const SIZES = [['Our tiny model', 64], ['GPT-2, small', 768], ['Llama 3, 8B', 4096]], RANKS = [1, 2, 4, 8, 16, 32, 64];
export function counter() {
  let d = 4096, r = 16; const art = h('div', { class: 'ft-scale', role: 'img' }), out = h('p', { class: 'ft-count', 'aria-live': 'polite' }), name = h('output', {}), slide = h('input', { type: 'range', min: 0, max: 6, step: 1, value: 4, 'aria-label': 'Rank', oninput: () => { r = RANKS[+slide.value]; draw(); } });
  const draw = () => { const full = d * d, small = 2 * d * r, thin = Math.max(0.6, 100 * r / d); name.textContent = String(r); slide.setAttribute('aria-valuetext', `rank ${r}`); art.setAttribute('aria-label', `W is a square of ${many(d)} times ${many(d)}. Beside it, B is ${r} wide and A is ${r} high`); art.replaceChildren(h('div', { class: 'big' }, h('span', { text: `W: ${many(d)} × ${many(d)}` })), h('div', { class: 'thin b', style: `width:calc(var(--side) * ${thin / 100})` }, h('b', { text: 'B' })), h('div', { class: 'thin a', style: `height:calc(var(--side) * ${thin / 100})` }, h('b', { text: 'A' }))); const share = 100 * small / full; out.replaceChildren(h('b', { text: many(small) }), ` numbers to train instead of ${many(full)}. That’s ${share >= 100 ? `${share.toFixed(0)}%, so more than before` : `${share < 1 ? share.toFixed(2) : share.toFixed(1)}%`}.`); };
  draw(); return h('div', { class: 'ft-counter' }, art, h('div', {}, picks('Size of the layer', SIZES.map((x) => x[0]), (i) => { d = SIZES[i][1]; draw(); }, 2), h('label', { class: 'ft-slide' }, h('span', {}, 'Rank ', name), slide), out, T('A has the size rank × inputs, and B has outputs × rank. Together: `rank × (inputs + outputs)`. The square is one layer of the model, and A and B are drawn to scale.')));
}
