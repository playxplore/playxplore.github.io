// Where everything stands on the way down into the stepwell. The picture is computed with it (tools/light/scenes.js), and the course page puts the names and the links there (js/python2/well.js).
// A row is one terrace of the well. h1 to h4: the name of a part. A number: a level. b: the final boss. o: an ornament.
// wide: three in a row, for big windows, and the way goes from left to right and back again. tall: one in a row, for phones. parts: which rows are in one picture
// Lengths are in units of the picture, one is about as long as an arm. TH, TW: how high and how deep a terrace is, CC: from one niche to the next, FW, SD: half as wide as the stairs are, and how deep, R: half as thick as the python is, tilt: how much we look down
export const WAY = { TH: 2.3, TW: 1.25, CC: 4.6, FW: 1.5, SD: 0.52, tilt: 0.52, R: 0.17,
  wide: { half: 7.3, rows: [['h1', 1, 2], [5, 4, 3], ['h2', 6, 7], ['o', 9, 8], ['h3', 10, 11], ['o', 13, 12], ['h4', 14, 15], [18, 17, 16], ['o', 'b', 'o']], parts: [[0, 2], [2, 4], [4, 6], [6, 8], [8, 9]] },
  tall: { half: 2.45, rows: ['h1', 1, 2, 3, 4, 5, 'h2', 6, 7, 8, 9, 'h3', 10, 11, 12, 13, 'h4', 14, 15, 16, 17, 18, 'b'].map((x) => [x]), parts: [[0, 6], [6, 11], [11, 16], [16, 22], [22, 23]] } };

// one part of the picture: how wide and high it is, and its things. Everything is measured from its left edge and from its top: [left, top, right, bottom], and the wick of the lamp: [x, y]
export function places(shape, part) {
  const { TH, TW, CC, tilt } = WAY, W = WAY[shape], [a, b] = W.parts[part], c = Math.cos(tilt), s = Math.sin(tilt), pitch = TH * c + TW * s, high = (r) => -r * pitch, top = part === 0 ? 2.02 : high(a) + 0.02, end = part === W.parts.length - 1 ? high(b) - 2.7 : high(b) + 0.02, mid = (W.rows[0].length - 1) / 2;
  const items = []; for (let r = a; r < b; r++) W.rows[r].forEach((what, i) => {
    const x = (i - mid) * CC + W.half, y = (v, z = 0) => top - (-(r + 1) * TH + v) * c + (r * TW + z) * s, [up, down] = what === 'b' ? [2.22, 1.5] : what[0] === 'h' ? [2.2, 0.9] : [2.2, 1.27], boss = what === 'b';
    items.push({ what, r, x, tablet: [x - 1.42, y(up, 0.085), x + 1.42, y(down, 0.085)], niche: [x - 1.15, y(1.22) - 0.1, x + 1.15, y(0) + (boss ? 1.9 : 0.62)], wick: [x + 0.078, y(boss ? 0.12 : 0.25, boss ? -0.41 : -0.16)] });
  });
  return { w: W.half * 2, h: top - end, top, end, items };
}
