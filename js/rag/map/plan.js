// Where everything is on the map. Three layouts, one for each shape of screen. All numbers are in units of the map as you see it:
// x to the right, y down, 0,0 in the middle. A station's place is its number, which floats in front of its island.
const wide = {
  name: 'wide', W: 36, H: 22.8, sign: 'below',
  stops: [[-14.3, -3.7], [-8.6, -4.5], [-13.5, 3.8], [-7.9, 7.7], [-2.7, 5.2], [-3.1, -2.1], [2.7, -4.7], [2.4, 2.8], [6.2, 8.1], [9.5, 2.3], [8.8, -4.8], [14.4, -3.7], [14.2, 6.9]],
  // the sea route between two stations: extra points, so that it goes round the islands
  via: [[[-11.4, -2.6]], [[-6.1, -3], [-7.4, -0.8], [-10.4, 0.8], [-10.5, 3.5]], [[-13, 6.3], [-10.8, 8]], [[-5.1, 7.7]], [[-5.3, 3.4], [-5.8, 0.4], [-5.2, -1.8]], [[-0.6, -2.5]], [[5.3, -3.7], [5.7, -0.8], [4.9, 2.2]], [[1.6, 4.4], [2.6, 7], [4.3, 8.3]], [[9.4, 7.9], [11.4, 5.4], [11.2, 3.3]], [[12, 1.2], [12.2, -1.7], [10.5, -3.6]], [[11.5, -4.7]], [[16.6, -2.6], [17.3, 1.2], [17, 5.2]]],
  heads: [[-17.4, -12.1], [-5.8, -12.1], [6.7, -12.1]], rose: [1.2, 8.6, 1.75], arch: [-0.35, -7.3], bridges: [[0, 1], [10, 11]], more: 26,
};
// a phone held upright, or any tall window: down the page, islands left and right in turn, and their signs beside them
const tall = (w) => { const W = Math.max(11.6, w / 46), a = W * 0.25, gap = 5.5, stops = [], heads = []; let y = 0; for (let i = 0; i < 13; i++) { if (i % 4 === 0 && i < 12) { heads.push([-W / 2 + 0.45, y + 0.5]); y += 2.9; } y += gap; stops.push([(i % 2 ? 1 : -1) * a, y]); } const H = y + 1.9, up = (p) => [p[0], p[1] - H / 2]; return { name: 'tall', W, H, sign: 'beside', stops: stops.map(up), heads: heads.map(up), via: stops.slice(0, -1).map(([x, y0], i) => { const y1 = stops[i + 1][1]; return [up([x * 0.45, y0 + 0.9]), up([-x * 0.05, y1 - 1.6]), up([-x * 0.35, y1 - 0.1])]; }), rose: null, arch: null, bridges: [], more: 34 }; };
// a phone on its side: a long strip that you swipe from left to right
const strip = (h) => { const H = 13.6, gap = 5.5, stops = [], heads = []; let x = 0.4; for (let i = 0; i < 13; i++) { if (i % 4 === 0 && i < 12) heads.push([x + 0.5, -H / 2 + 0.3]); x += i ? gap - (i % 2 ? 0.5 : 0) : 2.9; stops.push([x, i % 2 ? 3.95 : 0.1]); } const W = x + 3.6, over = (p) => [p[0] - W / 2, p[1]]; return { name: 'strip', W, H, sign: 'below', px: h / H, stops: stops.map(over), heads: heads.map(over), via: stops.slice(0, -1).map(([a, b], i) => { const [c, d] = stops[i + 1]; return i % 2 ? [over([a + 2.8, b - 0.1]), over([a + 2.95, d + 1])] : [over([a + 2.6, b + 0.7]), over([a + 2.5, d - 0.5])]; }), rose: null, arch: null, bridges: [], more: 22 }; };
export function plan(w, vw = innerWidth, vh = innerHeight) {
  if (vh > vw || w < 560) return tall(w);
  return vh < 560 || w < 860 ? strip(Math.max(300, Math.min(460, vh - 24))) : wide;
}
// room for the chapter signs above the first row
for (const p of [...wide.stops, ...wide.via.flat(), ...wide.heads, wide.rose, wide.arch]) p[1] += 0.8;
