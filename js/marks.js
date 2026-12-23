// One drawing for every station, shown on its coin on the course path. Flat shapes on a 64 x 64 grid.
// "currentColor" is the main ink; var(--k) is the coin's own colour, for cut-outs; var(--m) is the accent.
const wrap = (inside) => `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${inside}</svg>`;
const line = (d, w = 5, c = 'currentColor') => `<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
const fill = (d, c = 'currentColor') => `<path d="${d}" fill="${c}"/>`;
const dot = (x, y, r, c = 'currentColor') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

export const MARKS = {
  // a sentence that breaks off: two beads and an empty one
  problem: wrap(line('M2 32H62', 4) + dot(12, 32, 9) + dot(32, 32, 9) + '<circle cx="52" cy="32" r="8" fill="var(--k)" stroke="currentColor" stroke-width="4"/>'),
  // two arrows from one point, and the angle between them
  basics: wrap(line('M14 50L48 14M14 50H54') + fill('M53 8l-2 15-12-11z') + fill('M61 50l-13 7.5V42.5z') + line('M31 50a17 17 0 0 0-5.2-12.3', 4, 'var(--m)')),
  // scissors, open, about to cut
  tokens: wrap(line('M22 41L46 8M42 41L18 8', 6) + '<circle cx="18" cy="48" r="8" stroke="currentColor" stroke-width="5"/><circle cx="46" cy="48" r="8" stroke="currentColor" stroke-width="5"/>' + dot(32, 27.5, 2.6, 'var(--k)')),
  // words as places: one close group, one far away
  embeddings: wrap(line('M14 18l13-6 4 14zM44 50l8-10', 3) + dot(14, 18, 7) + dot(28, 11, 5.5) + dot(31, 27, 6.5, 'var(--m)') + dot(43, 51, 7) + dot(53, 38, 5)),
  // seats in a row: first, second, third
  position: wrap(fill('M6 40h16v16H6z') + fill('M24 26h16v30H24z') + fill('M42 10h16v46H42z', 'var(--m)')),
  // one word pulling threads to four others, one thread thicker
  attention: wrap(line('M32 52L8 16M32 52L48 13M32 52L58 24', 3) + line('M32 52L27 12', 8, 'var(--m)') + dot(8, 15, 6) + dot(27, 11, 7) + dot(47, 12, 6) + dot(57, 25, 6) + dot(32, 52, 9)),
  // three threads woven into one cloth
  heads: wrap(line('M12 6C12 26 52 24 52 58', 7) + line('M52 6C52 26 12 24 12 58', 11, 'var(--k)') + line('M52 6C52 26 12 24 12 58', 7, 'var(--m)') + line('M32 6V20M32 44V58', 7)),
  // floors of a tower, seen from the corner: a lit top, and two walls
  block: wrap(fill('M32 60L8 48V20l24 12z') + fill('M32 60l24-12V20L32 32z') + fill('M32 4l24 13-24 13L8 17z', 'var(--m)') + line('M8 30.5l24 12 24-12M8 41l24 12 24-12M32 31V60', 3, 'var(--k)')),
  // a wheel: one big slice, many small ones
  predict: wrap(dot(32, 34, 25) + fill('M32 34V9a25 25 0 0 1 23.5 33.5z', 'var(--m)') + line('M32 34V9M32 34l23.5 8.5M32 34L15 52M32 34L7.5 30', 3, 'var(--k)') + fill('M25 1h14l-7 12z')),
  // a ball on its way down into the valley
  training: wrap(fill('M6 20C18 20 22 48 34 48S48 28 58 28a4 4 0 0 1 4 4V54a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V24a4 4 0 0 1 4-4z') + dot(25, 18, 8, 'var(--m)')),
  // text in at the top, one bead out at the bottom
  machine: wrap(fill('M14 4h36l-9 14H23z') + fill('M8 20h48v26H8z') + dot(22, 33, 6, 'var(--k)') + line('M36 28h12M36 37h12', 4, 'var(--k)') + line('M32 46v6', 5) + dot(32, 56, 7, 'var(--m)')),
  // a question and an answer
  interview: wrap(fill('M4 8h36v24H20l-9 9v-9H4z') + fill('M26 26h34v22h-6v10L43 48H26z', 'var(--k)') + fill('M29 29h28v16h-6v7l-8-7H29z', 'var(--m)')),

  // the final boss: a padlock while it's shut, a crown once it's open
  lock: wrap(line('M20 30V20a12 12 0 0 1 24 0v10', 6) + fill('M10 28h44v30H10z') + dot(32, 40, 5, 'var(--k)') + line('M32 41v8', 4, 'var(--k)')),
  boss: wrap(fill('M6 16l13 13L32 8l13 21 13-13-5 30H11z') + fill('M11 50h42v8H11z', 'var(--m)') + dot(32, 36, 4.500, 'var(--m)')),

  /* ---- How RAG works ---- */
  // a head with a gap in it
  memory: wrap(line('M12 34a20 20 0 1 1 40 0c0 8-5 11-7 16H25', 5) + line('M27 26a6 6 0 1 1 8 5.600c-2 1-3 2-3 4.400', 4, 'var(--m)') + dot(32, 43, 2.600, 'var(--m)')),
  // find, add, write
  recipe: wrap(dot(12, 32, 9) + fill('M25 23h14v18H25z', 'var(--m)') + line('M46 42l12-20', 6) + line('M21 32h4M39 32h6', 3)),
  chunks: wrap(fill('M14 6h36v14H14zM14 25h36v14H14z') + fill('M14 44h36v14H14z', 'var(--m)')),
  vectors: wrap(line('M12 8v48M52 8v48', 4) + line('M22 18h20M22 32h12M22 46h16', 6, 'var(--m)')),
  index: wrap(fill('M6 10h52v12H6zM6 42h52v12H6z') + fill('M6 26h52v12H6z', 'var(--m)') + dot(14, 16, 2.500, 'var(--k)') + dot(14, 32, 2.500, 'var(--k)') + dot(14, 48, 2.500, 'var(--k)')),
  search: wrap('<circle cx="27" cy="27" r="17" stroke="currentColor" stroke-width="6"/>' + line('M40 40l16 16', 7) + dot(27, 27, 6, 'var(--m)')),
  keywords: wrap(line('M6 48L18 14l12 34M10 38h16', 5) + '<circle cx="48" cy="34" r="12" fill="var(--m)"/>'),
  rerank: wrap(line('M10 14h30M10 32h20M10 50h12', 7) + line('M50 52V14M42 22l8-9 8 9', 5, 'var(--m)')),
  augment: wrap(line('M10 8h44v48H10z', 5) + fill('M18 17h28v12H18z', 'var(--m)') + line('M20 38h24M20 47h14', 4)),
  answer: wrap(fill('M6 10h52v34H30L16 56V44H6z') + line('M16 22h32M16 32h18', 4, 'var(--m)')),
  checks: wrap(line('M10 34l14 14 30-34', 8) + dot(50, 48, 7, 'var(--m)')),
  exam: wrap(fill('M4 12h36v24H20L10 45v-9H4z') + fill('M26 40h16l10 9v-9h8V22H46v18z', 'var(--m)')),
};
