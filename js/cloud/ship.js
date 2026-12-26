// The ship on the course page of "How AWS, Azure and Google Cloud work": one place for every level. The pictures are computed with these numbers (tools/light/cloud.js), and the page puts the loaded places on top (js/cloud/dock.js).
// wide: ten places next to each other, tall: five, for phones. left, right: how much ship there is beside them, high: how high the picture is. One place is CW long and CH high, the lowest stands on the deck
export const SHIP = { wide: { cols: 10, rows: 4, left: 7.4, right: 9.4, low: 0, high: 10.2 }, tall: { cols: 5, rows: 8, left: 5.4, right: 7.6, low: 0, high: 14.6 }, CW: 5.1, CH: 1.07, deck: 2.62 };
// where place number n is in the picture, in parts of its width and height: [left, top, width, height]. They're loaded from the bow to the bridge, the lowest row first
export function placeOf(shape, n) {
  const S = SHIP[shape], w = S.left + S.cols * SHIP.CW + S.right, c = n % S.cols, r = Math.floor(n / S.cols), long = 4.94;
  return [(S.left + c * SHIP.CW + (SHIP.CW - long) / 2) / w, (S.high - SHIP.deck - 0.05 - (r + 1) * SHIP.CH) / S.high, long / w, (SHIP.CH + 0.02) / S.high];
}
