// The small world of the tiny model: messages to a made-up shop, and the answers. The words are few, so a very small model can learn them.
export const ITEMS = ['lamp', 'mug', 'chair', 'scarf', 'clock', 'plate', 'bag', 'book', 'ring', 'vase', 'table', 'kettle', 'pillow', 'blanket', 'mirror', 'basket', 'jacket', 'candle', 'teapot', 'wallet', 'umbrella', 'notebook', 'bottle', 'carpet'];
// problem: how customers say it. The first word is the name that our shop uses
export const PROBLEMS = { broken: ['is broken', 'arrived in pieces', 'has a crack', 'does not work'], late: ['is still not here', 'has not arrived', 'is late', 'should be here since monday'], wrong: ['is the wrong one', 'is not what i ordered', 'has the wrong color'], small: ['is too small', 'does not fit me'], unwanted: ['is not for me', 'is a gift i do not need', 'i want to give it back'] };
const OPEN = ['', 'hello', 'hi', 'good morning', 'sorry but', 'hey'], WHO = ['my', 'the', 'my new', 'this'], CLOSE = ['', 'please help', 'what now ?', 'thank you', 'can you help me ?'];
const pick = (r, l) => l[Math.floor(r() * l.length)], join = (...x) => x.filter(Boolean).join(' ');
export function message(r, held = false) {      // held: only pairs of thing and problem that never appear in the training examples
  for (;;) { const i = Math.floor(r() * ITEMS.length), names = Object.keys(PROBLEMS), k = Math.floor(r() * names.length); if (((i * 5 + k * 3) % 7 === 0) !== held) continue; return { item: ITEMS[i], problem: names[k], text: join(pick(r, OPEN), pick(r, WHO), ITEMS[i], pick(r, PROBLEMS[names[k]]), pick(r, CLOSE)) }; }
}
export const ask = (m) => `.user ${m.text} .shop`;
// what the model could do from the beginning, and what it learns in the course
export const JOBS = {
  reply: (m) => `we are so sorry about your ${m.item} . we will help you .`,
  json: (m) => `{ "item": "${m.item}" , "problem": "${m.problem}" }`,
  short: (m) => `${m.problem} : ${m.item}`,
  pirate: (m) => `arr ! yer ${m.item} be ${m.problem} , matey !`,
};
// tokens are whole words here, so the JSON has to be cut into words
export const cut = (t) => t.replace(/"(item|problem)": "(\w+)"/g, '"$1": " $2 "'), glue = (t) => t.replace(/": " (\w+) "/g, '": "$1"').replace(/\{ /, '{').replace(/ \}/, '}').replace(/ ,/g, ',').replace(/ ([.!:])(?!\w)/g, '$1');
