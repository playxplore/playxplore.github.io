// One shift in the kitchen, worked out second by second. There is one cook: that's the one thread of your program.
// orders: [{ name, steps: [['work', seconds] or ['wait', seconds], …], at? }]. Work needs the cook. Waiting (boiling) doesn't.
// hands: 'stand' - the cook stays with an order until it's finished, also while it boils (blocking code)
//        'go'    - while something boils, the cook does the next thing that is ready (await)
// Returns { bars: [{ order, kind: work | stand | boil | ready, from, to }], done: [when each order was served], end, idle }
export function shift(orders, hands = 'go', burners = Infinity) {
  const bars = [], done = []; let t = 0, idle = 0;
  if (hands === 'stand') {
    orders.forEach((o, i) => { t = Math.max(t, o.at || 0); for (const [kind, s] of o.steps) { bars.push({ order: i, kind: kind === 'wait' ? 'stand' : 'work', from: t, to: t + s }); if (kind === 'wait') idle += s; t += s; } done[i] = t; });
    return { bars, done, end: t, idle };
  }
  const left = orders.map((o, i) => ({ i, steps: [...o.steps], ready: o.at || 0, pot: false })), open = () => left.filter((o) => o.steps.length);
  while (open().length) {
    const pots = left.filter((o) => o.pot).length, able = open().filter((o) => o.pot || pots < burners), o = able.sort((a, b) => a.ready - b.ready || a.i - b.i)[0];
    if (o.ready > t) { idle += o.ready - t; t = o.ready; } else if (o.ready < t && o.pot) bars.push({ order: o.i, kind: 'ready', from: o.ready, to: t });      // finished boiling, but the cook is busy
    o.pot = true; const [kind, s] = o.steps.shift();
    if (kind === 'ice') { bars.push({ order: o.i, kind, from: t, to: t + s }); t += s; o.ready = t; }      // a line that blocks: the cook is frozen, and everybody waits
    if (kind === 'work') { bars.push({ order: o.i, kind, from: t, to: t + s }); t += s; o.ready = t; }
    if (o.steps[0]?.[0] === 'wait') { const w = o.steps.shift()[1]; bars.push({ order: o.i, kind: 'boil', from: t, to: t + w }); o.ready = t + w; }
    if (!o.steps.length) { done[o.i] = o.ready; o.pot = false; }
  }
  return { bars, done, end: Math.max(...done), idle };
}
export const RAMEN = [['work', 0.5], ['wait', 3], ['work', 0.5]];
