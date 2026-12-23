// The glasshouse of the bee: a map of cells, seen from above. The learning itself is js/learn/bee.js.
import { WAYS, ends } from '../bee.js';
import { flower } from '../flower.js';
import { drawn, wait } from '../kit.js';

const C = 84;
export const bee = '<ellipse class="gh-wing" cx="-3" cy="-13" rx="8" ry="11" transform="rotate(-24 -3 -13)"/><ellipse class="gh-wing" cx="8" cy="-12" rx="7" ry="10" transform="rotate(18 8 -12)"/><ellipse class="gh-bee" rx="18" ry="12"/><path class="gh-stripe" d="M-5 -11V11M4 -11V11"/><circle class="gh-eye" cx="13" cy="-3" r="2.4"/>';
const web = `<g class="gh-web">${[0, 45, 90, 135].map((a) => `<path d="M-32 0H32" transform="rotate(${a})"/>`).join('')}${[10, 20, 30].map((r) => `<polygon points="${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `${(Math.cos(i * Math.PI / 4) * r).toFixed(1)},${(Math.sin(i * Math.PI / 4) * r).toFixed(1)}`).join(' ')}"/>`).join('')}</g>`;
const pot = '<path class="gh-pot" d="M-24 -14H24L17 26H-17Z"/><rect class="gh-pot rim" x="-28" y="-24" width="56" height="12" rx="3"/><path class="gh-leaf" d="M0 -24C-20 -30 -18 -40 -8 -40C0 -40 0 -32 0 -24C2 -36 10 -42 18 -36C22 -30 10 -26 0 -24Z"/>', drop = '<path class="gh-drop" d="M0 -22C10 -6 16 0 16 10A16 16 0 0 1 -16 10C-16 0 -10 -6 0 -22Z"/>';

export function board(m, label) {
  const at = (i) => [(i % m.w + 0.5) * C, (Math.floor(i / m.w) + 0.5) * C], thing = { N: flower([5.4, 3.2, 4.6, 2, 2], 5.6), W: web, D: drop, '#': pot };
  const box = drawn('gh-plot gh-board', `<svg viewBox="-4 -4 ${m.w * C + 8} ${m.h * C + 8}" role="img" aria-label="${label}">${m.cells.map((c, i) => { const [x, y] = at(i); return `<rect class="gh-cell${(i % m.w + Math.floor(i / m.w)) % 2 ? ' odd' : ''}" x="${x - C / 2}" y="${y - C / 2}" width="${C}" height="${C}"/>`; }).join('')}<g class="signs"></g><path class="gh-flight"/>${m.cells.map((c, i) => (thing[c] ? `<g transform="translate(${at(i).join(' ')})">${thing[c]}</g>` : '')).join('')}<g class="fog"></g><g class="gh-flyer">${bee}</g></svg>`), svg = box.firstChild, flyer = svg.querySelector('.gh-flyer'), line = svg.querySelector('.gh-flight');
  const put = (i) => flyer.setAttribute('transform', `translate(${at(i).join(' ')})`); put(m.start);
  return {
    box, put,
    trace: (way) => line.setAttribute('d', way.length < 2 ? '' : `M${way.map((i) => at(i).join(' ')).join('L')}`),
    // small arrows: where it would go from each cell. The darker, the more it expects
    signs(q) { const top = Math.max(1, ...q.flat()); svg.querySelector('.signs').innerHTML = q.map((v, i) => { const b = Math.max(...v), c = m.cells[i]; if (c === '#' || ends(c) || v.every((x) => x === 0) || b <= -9) return ''; const [x, y] = at(i), d = WAYS[v.indexOf(b)]; return `<path class="gh-sign" style="opacity:${(0.22 + 0.68 * Math.max(0, b) / top).toFixed(2)}" transform="translate(${x + d[0] * 25} ${y + d[1] * 25}) rotate(${Math.atan2(d[1], d[0]) * 180 / Math.PI})" d="M-7 -8L7 0L-7 8Z"/>`; }).join(''); },
    // cells nobody has visited yet stay covered
    fog(seen) { svg.querySelector('.fog').innerHTML = m.cells.map((c, i) => { const [x, y] = at(i); return seen.has(i) ? '' : `<rect class="gh-fog" x="${x - C / 2}" y="${y - C / 2}" width="${C}" height="${C}"/>`; }).join(''); },
    async fly(way, ms = 110) { for (let i = 0; i < way.length; i++) { put(way[i]); this.trace(way.slice(0, i + 1)); await wait(ms); if (!box.isConnected) return; } },
  };
}
export const MAPS = { plain: ['B....W', '.##...', '....#.', '.W....', '...W.N'], drop: ['B.....', '.##.#.', '...D..', '.W..#.', '...W.N'] };
