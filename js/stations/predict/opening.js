// The opening: a wheel with GPT-2's real chances. Spin it, and the pick fills the gap.
import { h, P, percent, calm } from '../../lib/ui.js';
import { lab } from '../../transformer/parts.js';
import { C } from '../../lib/draw.js';

const COLS = [C.gold, C.cyan, C.violet, C.pink, '#4bbfe6', '#8468ee', C.cyan, C.violet, C.pink, '#4bbfe6', C.pale];
export function opening({ top, rest }) {
  const parts = [...top.map(([w, v]) => [w.trim(), v]), ['something else', rest]], total = parts.reduce((a, p) => a + p[1], 0);
  let from = 0; const at = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r].map((x) => x.toFixed(2)).join(',');
  const slices = parts.map(([w, v], i) => { const a = from, b = a + v / total * 360; from = b; return { w, v, a, b, art: `<path d="M0,0L${at(a, 100)}A100,100 0 ${b - a > 180 ? 1 : 0} 1 ${at(b, 100)}Z" fill="${COLS[i]}" stroke="#171942" stroke-width="1.6"/>${v > 5.5 ? `<text transform="rotate(${(a + b) / 2 - 90}) translate(${i === 10 ? 58 : 62} 4)" fill="${i === 10 ? '#fff' : '#171942'}">${w}</text>` : ''}` }; });
  const art = h('div', { class: 'spin-wheel', 'aria-hidden': 'true' });      // our own drawing, with GPT-2's own words
  art.innerHTML = `<svg viewBox="-118 -122 236 240" font-family="Orbit, sans-serif" font-weight="600" font-size="11" text-anchor="middle"><circle r="110" fill="#ffffff1c"/><g class="disc">${slices.map((s) => s.art).join('')}</g><circle r="13" fill="#fff"/><path d="M-10,-119H10L0,-94Z" fill="#fff"/></svg>`;
  const disc = art.querySelector('.disc'), gap = h('span', { text: '____' }), say = h('p', { class: 'say', role: 'status', text: 'The wider the slice, the more likely the word.' });
  let turn = 0;
  const go = h('button', { type: 'button', class: 'btn go', text: 'Spin the wheel', onclick: async () => {
    go.disabled = true; gap.textContent = '…'; const hit = Math.random() * 360, s = slices.find((x) => hit < x.b) || slices.at(-1);
    turn += 1440 + ((360 - hit - turn % 360) + 360) % 360; disc.style.transform = `rotate(${turn}deg)`;
    if (!calm()) await new Promise((ok) => setTimeout(ok, 2700));
    gap.textContent = s === slices.at(-1) ? '?' : s.w; go.disabled = false; go.textContent = 'Spin again';
    say.textContent = s === slices.at(-1) ? `One of the other 50,247 tokens. Together they have ${percent(s.v)}.` : `“${s.w}” had a chance of ${percent(s.v)}.`;
  } });
  return lab({ title: 'Spin for the next word', text: 'GPT-2 gives every word a chance. Then one is picked at random, like this.', tools: [h('p', { class: 'sentence' }, '… because it was too ', gap), go, say], plot: art });
}
