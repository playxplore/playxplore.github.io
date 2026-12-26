// The pictures of the picture questions in "Context engineering", put together from the paintings in art/stage/. 320 × 170 each.
const at = (n) => `art/stage/${n}.webp`, INK = '#2b1a10';
// a piece of the painted stage behind everything. x, y: which part of it
export const svg = (alt, ...parts) => `<svg viewBox="0 0 320 170" role="img" aria-label="${alt}" font-family="Garamond, 'Times New Roman', serif" font-weight="700" text-anchor="middle"><image href="${at('empty')}" x="-168" y="-112" width="640" height="360"/><rect width="320" height="170" fill="#160e08" opacity=".12"/>${parts.join('')}</svg>`;
export const text = (x, y, t, s = 19, f = INK) => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}">${t}</text>`;
export const thing = (n, x, y, h, w = h * 1.2) => `<image href="${at(n)}" x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/>`;
// a cream sign, on two ropes if hang is true
export const sign = (x, y, t, w = 104, hang = true) => `${hang ? `<path d="M${x - w / 2 + 12} 0V${y - 17}M${x + w / 2 - 12} 0V${y - 17}" stroke="#caa76a" stroke-width="2.4"/>` : ''}<rect x="${x - w / 2 - 3}" y="${y - 20}" width="${w + 6}" height="40" rx="4" fill="#8b6524"/><rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="2" fill="#f7e9c4"/>${text(x, y + 7, t, 20)}`;
export const robot = (x, y, h, pose = 'puzzled') => thing(`ai-${pose}`, x, y, h, h * 0.7);
