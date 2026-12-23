// Draws an iris from its four real measurements, seen from above: three sepals, and three petals between them. Colours come from css/learn.css.
export const KINDS = ['setosa', 'versicolor', 'virginica'];
export const leaf = (l, w) => { const f = (x, y) => `${(w * x).toFixed(1)} ${(-l * y).toFixed(1)}`; return `M0 0C${f(0.16, 0.2)} ${f(0.62, 0.45)} ${f(0.5, 0.76)}C${f(0.4, 1.08)} ${f(-0.4, 1.08)} ${f(-0.5, 0.76)}C${f(-0.62, 0.45)} ${f(-0.16, 0.2)} 0 0Z`; };
const half = (l, w) => { const f = (x, y) => `${(w * x).toFixed(1)} ${(-l * y).toFixed(1)}`; return `M0 0C${f(0.16, 0.2)} ${f(0.62, 0.45)} ${f(0.5, 0.76)}C${f(0.42, 1)} ${f(0.12, 1.02)} ${f(0.06, 0.98)}C${f(0.3, 0.7)} ${f(0.02, 0.4)} 0 0Z`; };      // the side in the shade
const veins = (l, w) => [-0.24, 0, 0.24].map((k) => `<path class="gh-vein" d="M0 ${(-l * 0.22).toFixed(1)}Q${(w * k * 1.5).toFixed(1)} ${(-l * 0.5).toFixed(1)} ${(w * k * 1.2).toFixed(1)} ${(-l * (0.86 - Math.abs(k) * 0.3)).toFixed(1)}"/>`).join('');

// f: [sepal length, sepal width, petal length, petal width, kind]. cm: how many units one centimetre gets. fine: with veins
export function flower([sl, sw, pl, pw, kind], cm, { fine = false, turn = 0 } = {}) {
  const s = [sl * cm, sw * cm], p = [pl * cm, pw * cm], at = (a, inside) => `<g transform="rotate(${a + turn})">${inside}</g>`;
  return `<g class="gh-flower k${kind}">${[0, 120, 240].map((a) => at(a, `<path class="gh-sepal" d="${leaf(...s)}"/>${fine ? `<path class="gh-side-shade" d="${half(...s)}"/>${veins(...s)}<path class="gh-signal" d="${leaf(s[0] * 0.4, s[1] * 0.34)}"/>` : ''}`)).join('')}${[60, 180, 300].map((a) => at(a, `<path class="gh-petal" d="${leaf(...p)}"/>${fine ? `<path class="gh-side-shade" d="${half(...p)}"/>` : ''}${fine && p[1] > cm * 0.6 ? veins(...p) : ''}`)).join('')}<circle class="gh-eye" r="${(cm * (fine ? 0.34 : 0.6)).toFixed(1)}"/></g>`;
}
// a bud that is still closed. open: 0 shut, 1 about to open
export const bud = (size, open = 0) => `<g class="gh-bud">${open ? `<path class="gh-peek" d="${leaf(size, size * 0.62)}"/><path class="gh-side-shade" d="${half(size, size * 0.62)}"/>` : ''}<path class="gh-calyx" d="${leaf(size * (open ? 0.66 : 0.9), size * 0.56)}"/><path class="gh-side-shade" d="${half(size * (open ? 0.66 : 0.9), size * 0.56)}"/><path class="gh-fold" d="M0 0V${(-size * (open ? 0.5 : 0.7)).toFixed(1)}"/></g>`;
