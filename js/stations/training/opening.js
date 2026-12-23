// The opening: drag through the training of our tiny model, and watch its writing get better.
import { h } from '../../lib/ui.js';
import { lab } from '../../transformer/parts.js';

export function opening(d) {
  const run = d.runs.good, at = run.samples, W = 320, H = 130, top = 5.2, X = (s) => 8 + s / d.steps * (W - 20), Y = (v) => 8 + (1 - v / top) * (H - 16);
  const slider = h('input', { type: 'range', id: 'when', min: 0, max: at.length - 1, step: 1, value: 0 }), label = h('b'), text = h('p', { class: 'typed', 'aria-live': 'polite' }), note = h('p', { class: 'small' }), art = h('div', { 'aria-hidden': 'true' });
  const line = run.curve.map(([s, v]) => `${X(s).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');      // our own numbers only
  art.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="display:block;width:100%;overflow:visible"><path d="M8,8V${H - 8}H${W - 8}" fill="none" stroke="#9397e6" stroke-width="1.5"/><polyline points="${line}" fill="none" stroke="#70efff" stroke-width="2.5" stroke-linejoin="round"/><circle r="6" fill="#ffcf53" stroke="#171942" stroke-width="2"/></svg>`;
  const dot = art.querySelector('circle');
  const show = () => {
    const s = at[+slider.value], c = run.curve.find(([st]) => st === s.step); label.textContent = `step ${s.step.toLocaleString('en')}`; slider.setAttribute('aria-valuetext', label.textContent); text.textContent = s.text;
    dot.setAttribute('cx', X(s.step)); dot.setAttribute('cy', Y(c[1])); note.textContent = `Loss: ${c[1].toFixed(2)}. The lower, the better its guesses.`;
  };
  slider.addEventListener('input', show); show();
  return lab({ title: 'Watch it learn to write', text: 'This is our own tiny model. It starts with random numbers. Drag the slider to train it.', tools: [h('label', { for: 'when' }, 'Trained so far: ', label), slider, art, note], plot: h('div', {}, h('p', { class: 'small', text: 'We give it “The Fox ”. It writes:' }), text) });
}
