// A queue with workers, as a picture that moves: files wait, get read, and are ready
import { h, btn, calm } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
const FILES = [['Lease', 12], ['Manual', 30], ['Recipe', 3], ['Insurance', 24], ['Letter', 2], ['Contract', 18], ['Invoice', 4], ['Report', 40]];
export function yard() {
  let run = 0; const col = (t) => { const u = h('ul', {}); return [h('div', {}, h('b', { text: t }), u), u]; }, [a, wait] = col('In the queue'), [b, work] = col('Being read'), [c, done] = col('Ready'), says = h('p', { class: 'sh-says', 'aria-live': 'polite' }, 'Eight people upload a file at the same moment. Choose how many workers read them.');
  const go = async (n) => {
    const mine = ++run; play('tap'); [wait, work, done].forEach((u) => u.replaceChildren()); const cards = FILES.map(([t, p]) => { const bar = h('i', {}), el = h('li', {}, h('span', { text: t }), h('small', { text: `${p} pages` }), bar); wait.append(el); return { el, bar, p, t }; }), scale = 70; let clock = 0; const free = Array(n).fill(0), plan = cards.map((x) => { const k = free.indexOf(Math.min(...free)), from = free[k]; free[k] += x.p; return { ...x, from, to: free[k] }; }), end = Math.max(...free); says.textContent = `${n} worker${n > 1 ? 's' : ''} at work. All eight uploads were answered at once.`;
    const letter = plan.find((x) => x.t === 'Letter'), finish = () => { says.textContent = `Everything was ready after ${end} seconds. The short letter with 2 pages had to wait ${letter.from} seconds until somebody began with it. ${n === 1 ? 'With one worker, a long file holds up all the others.' : n === 2 ? 'Twice as many workers, about half the waiting.' : 'More workers mean more pages at the same time. But they also need more memory, and the provider of the model has limits.'}`; };
    if (calm()) { done.append(...plan.map((x) => x.el)); plan.forEach((x) => { x.bar.style.width = '100%'; }); return finish(); }
    for (; clock <= end; clock++) { if (mine !== run || !wait.isConnected) return; for (const x of plan) { if (clock === x.from) work.append(x.el); if (clock >= x.from && clock <= x.to) x.bar.style.width = `${(100 * (clock - x.from)) / x.p}%`; if (clock === x.to) done.append(x.el); } await new Promise((ok) => setTimeout(ok, scale)); } finish();
  };
  return h('div', {}, h('div', { class: 'sh-yard no-voice' }, a, b, c), h('div', { class: 'row' }, [1, 2, 4].map((n) => btn(`${n} worker${n > 1 ? 's' : ''}`, () => go(n), n === 1 ? 'go' : ''))), says);
}
