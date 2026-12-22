// The home page's picture, and it's real: tap a word to see which words one part of GPT-2 looks at (head 5.4, from
// data/attention.json), and what GPT-2 guesses next (data/problem.json). Shares are GPT-2's own.
import { h } from './lib/ui.js';
import { load } from './lib/data.js';

const NS = 'http://www.w3.org/2000/svg';
export function look() {
  const svg = document.createElementNS(NS, 'svg'), row = h('div', { class: 'f-words' }), say = h('p', { class: 'f-say', role: 'status' }), bars = h('ol', { class: 'f-bars' });
  svg.setAttribute('aria-hidden', 'true');
  const box = h('section', { class: 'f-look', 'aria-label': 'What GPT-2 looks at' }, h('h2', { text: 'Tap a word to see where GPT-2 looks' }), h('p', { class: 'f-note', text: 'Real results from one of its 144 attention heads.' }), h('div', { class: 'f-arcs' }, svg, row), say, h('h3', { text: 'Then it guesses the next word:' }), bars);
  Promise.all([load('attention'), load('problem')]).then(([a, p]) => {
    const { text, from, grid } = a.looks[0], words = text.replace("'", '’').split(' ');
    let on = from;
    const btns = words.map((w, i) => h('button', { type: 'button', text: w, onclick: () => { on = i; draw(); } }));
    row.replaceChildren(...btns);
    const draw = () => {
      const W = svg.parentElement.clientWidth, H = row.offsetTop; if (!W) return;
      const mid = (b) => b.offsetLeft + b.offsetWidth / 2, shares = grid[on], best = shares.slice(0, on + 1).reduce((m, v, i, all) => (v > all[m] ? i : m), 0), span = Math.max(1, mid(btns[words.length - 1]) - mid(btns[0]));
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.replaceChildren(...btns.slice(0, on).map((b, i) => {
        const x1 = mid(btns[on]), x2 = mid(b), top = H - 14 - (H - 26) * Math.sqrt(Math.abs(x1 - x2) / span) * 1.333, el = document.createElementNS(NS, 'path');
        el.setAttribute('d', `M${x1} ${H}C${x1} ${top} ${x2} ${top} ${x2} ${H}`); el.setAttribute('stroke-width', Math.max(1.5, shares[i] * 0.12)); if (i === best) el.setAttribute('class', 'f-best');
        return el;
      }).sort((x) => (x.getAttribute('class') ? 1 : -1)));
      btns.forEach((b, i) => { b.className = i === on ? 'f-on' : i === best ? 'f-hit' : i > on ? 'f-ahead' : ''; b.setAttribute('aria-pressed', String(i === on)); });
      say.replaceChildren(...(on === 0 ? ['“The” is the first word, so it can only look at itself.'] : ['“', words[on], '” looks ', h('b', { text: `${Math.round(shares[best])}%` }), ' at “', words[best], '”. ', on < words.length - 1 ? 'It can’t see the words after it.' : 'It’s the last word, so it can see them all.']));
    };
    bars.replaceChildren(...p.compare.all.map(([w, v]) => h('li', {}, h('span', { text: w }), h('i', { style: `width:${(v / p.compare.all[0][1]) * 100}%` }), h('b', { text: `${v.toFixed(1)}%` }))));
    new ResizeObserver(draw).observe(svg.parentElement); document.fonts.ready.then(draw);
  }).catch((e) => { console.warn('look', e); say.textContent = 'This picture didn’t load. Please reload the page.'; });
  return box;
}
