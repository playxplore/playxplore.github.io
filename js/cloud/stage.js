// The pieces of the films' stage: how big each picture is, in metres, and where a point of a piece stands in it. For tools/light/cloud.js, which computes them, and for films/cloud/kit.js, which moves them.
// Everything is seen from the front, a little from the right and from above. w, h: the size of the picture, mid: which height of the piece is in the middle of it
export const VIEW = [7, 5.4, 30], PIECES = { cabinet: { w: 1.7, h: 2.9, mid: 1.17 }, center: { w: 5.0, h: 3.6, mid: 1.35 }, floor: { w: 17.4, h: 3.8, mid: -0.45 }, beam: { w: 17.4, h: 2.2, mid: 0 }, hook: { w: 1.8, h: 1.0, mid: 0.2 } };
const long = Math.hypot(...VIEW), D = VIEW.map((v) => v / long), flat = Math.hypot(D[0], D[2]), R = [D[2] / flat, 0, -D[0] / flat], U = [D[1] * R[2], D[2] * R[0] - D[0] * R[2], -D[1] * R[0]];
// The pictures lean a little, because the view comes from the right. LEAN sets them straight again: the picture is pushed up by LEAN for every step to the right
export const LEAN = U[0] / R[0];
// where a point of a piece stands in the straight picture: metres to the right of its foot, and above it
export const seen = (x, y, z = 0) => { const a = x * R[0] + z * R[2]; return [a, x * U[0] + y * U[1] + z * U[2] - a * LEAN]; };
export const UNITS = 8, unit = (i) => 0.235 + i * 0.262;      // the drawers of a cabinet, from below
