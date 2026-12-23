// What happens in the tool loop of level 15: four kinds of nights, and the nets that are up. A fixed script, worked out here.
// talk: [who, what, look]. good: the guest got an answer or an honest word. short: one word for the display
const FIND = ['ai', 'find_order("Ben")'], ORDER = ['tool', '2 x ramen'], BIG = ['ai', 'price("Ramen")'], SMALL = ['ai', 'price("ramen")'], NINE = ['tool', '9'], DONE = ['ai', 'Ben pays 18.', 'ok'];
export function nights(night, nets) {
  const back = nets.has('back');
  if (night === 'calm') return { talk: [FIND, ORDER, SMALL, NINE, DONE], good: true, short: 'Answer', says: 'Two tools, one answer. On a calm night, every loop looks good. Now try the others.' };
  if (night === 'broken') return back
    ? { talk: [FIND, ORDER, BIG, ['tool', 'Error: Ramen is not on the menu. There is: ramen, udon', 'bad'], SMALL, NINE, DONE], good: true, short: 'Answer', says: 'The AI read the error, and repaired its own mistake. One more step, and the guest noticed nothing.' }
    : { talk: [FIND, ORDER, BIG, ['tool', 'ValueError: Ramen is not on the menu', 'bad'], ['code', 'The program has stopped.', 'end']], good: false, short: 'Crash', says: 'One capital letter, and the whole program is gone. Which net would have helped?' };
  if (night === 'hangs') {
    if (!nets.has('time')) return { talk: [FIND, ORDER, SMALL, ['wait', 'The price list doesn’t answer …'], ['wait', 'Still nothing …'], ['wait', 'The guest is getting nervous …'], ['code', '… still waiting', 'end']], good: false, short: 'Hangs', says: 'No error, no answer, nothing. The program would wait here all night. Give each tool a time limit.' };
    return back
      ? { talk: [FIND, ORDER, SMALL, ['wait', 'Two seconds are over.'], ['tool', 'Error: price took longer than 2 seconds', 'bad'], ['ai', 'Ben had 2 x ramen. I can’t get the price at the moment. Please ask at the counter.', 'ok']], good: true, short: 'Honest', says: 'The tool didn’t come back, but the guest got an honest answer. Two nets worked together here.' }
      : { talk: [FIND, ORDER, SMALL, ['wait', 'Two seconds are over.'], ['tool', 'TimeoutError', 'bad'], ['code', 'The program has stopped.', 'end']], good: false, short: 'Crash', says: 'Better than hanging: at least you hear about it. But if the error went back to the AI, it could still say something to the guest.' };
  }
  const round = (n) => Array.from({ length: n }, () => [FIND, ORDER]).flat();
  return nets.has('steps')
    ? { talk: [...round(5), ['code', 'Error: no answer after 5 steps', 'end']], good: true, short: 'Stopped', says: 'After five steps, it’s over, with a clear error. The guest gets no answer tonight, but you know about it, and it was cheap.' }
    : { talk: [...round(9), ['code', '… and so on, all night', 'end']], good: false, short: 'Endless', says: 'It would go round like this for ever, and every round costs money. Only a limit for the steps helps here.' };
}
