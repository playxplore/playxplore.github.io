// The animal from our sentence: a hedgehog in a scarf of red thread. Our own character, drawn in flat shapes.
// hedgehog('scared' | 'curious' | 'proud') returns an SVG string.
const SPIKE = '#5a4038', SPIKE2 = '#7a584c', FACE = '#ffe3c2', SHADE = '#f3c99c', INK = '#2f2a2a', RED = '#ee2f4b', RED2 = '#c01e38';
const el = (cx, cy, rx, ry, f) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const l = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// a ring of rounded spikes round the head and back
const spikes = (cx, cy, r, len, n, c) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, w = Math.PI / n * 1.15, at = (ang, rad) => `${(cx + Math.cos(ang) * rad).toFixed(1)} ${(cy + Math.sin(ang) * rad * 0.94).toFixed(1)}`;
    d += `M${at(a - w, r)}L${at(a, r + len)}L${at(a + w, r)}Z`;
  }
  return `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`;
};
const MOODS = {
  scared: { look: [3, 2], pupil: 6, brows: 'M50 62l17-6M110 62l-17-6', mouth: l('M69 121q4-5 7.3 0t7.3 0 7.3 0', INK, 4), arms: [l('M48 146Q50 130 64 128', SPIKE2, 13), l('M112 146Q110 130 96 128', SPIKE2, 13)] },
  curious: { look: [-5, 1], pupil: 9, brows: 'M50 57l16 0M95 52l15 4', mouth: l('M72 119q8 6 16 0', INK, 4), arms: [l('M46 146Q36 152 34 160', SPIKE2, 13), l('M114 146Q124 152 126 160', SPIKE2, 13)] },
  proud: { look: [0, -1], pupil: 9, brows: 'M50 56q8-7 16-2M110 56q-8-7-16-2', mouth: p('M66 115h28q-1 15-14 15t-14-15z', INK) + p('M72 126q8-6 16 0-3 4-8 4t-8-4z', RED), arms: [l('M44 142Q24 134 20 112', SPIKE2, 13), l('M116 142Q136 134 140 112', SPIKE2, 13)] },
};
export function hedgehog(mood) {
  const m = MOODS[mood], eye = (x) => el(x, 84, 15, 17, '#fff') + el(x + m.look[0], 85 + m.look[1], m.pupil, m.pupil + 1, INK) + el(x + m.look[0] + 2.5, 81 + m.look[1], 2.6, 2.6, '#fff');
  return `<svg viewBox="0 0 160 190" aria-hidden="true">${el(80, 182, 52, 6, '#e9ecef')}
    ${el(62, 177, 15, 8, SPIKE2)}${el(98, 177, 15, 8, SPIKE2)}
    ${spikes(80, 82, 56, 15, 17, SPIKE)}${el(80, 82, 58, 54, SPIKE)}${p('M36 132h88q6 46-44 46t-44-46z', SPIKE)}
    ${el(80, 153, 29, 24, FACE)}
    ${el(38, 54, 13, 13, SPIKE2)}${el(122, 54, 13, 13, SPIKE2)}${el(39, 56, 7, 7, SHADE)}${el(121, 56, 7, 7, SHADE)}
    ${p('M80 66C74 48 34 50 34 86c0 30 22 46 46 46s46-16 46-46c0-36-40-38-46-20z', FACE)}${p('M36.5 98c5 22 23 34 43.5 34s38.5-12 43.5-34c-8 15-24 23-43.5 23S44.5 113 36.5 98z', SHADE)}
    ${eye(61)}${eye(99)}${l(m.brows, SPIKE, 5)}${el(80, 104, 9, 6.5, INK)}${el(77, 102, 2.6, 1.6, '#8b8181')}${m.mouth}
    ${p('M40 127q40 19 80 0l4 13q-44 21-88 0z', RED)}${p('M36 140q44 21 88 0l-1-4q-43 19-86 0z', RED2)}${p('M100 141l15-3 7 30-9-4-7 6z', RED)}
    ${m.arms.join('')}</svg>`;
}
