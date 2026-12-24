// LangChain & LangGraph, level 6: middleware. The belt on this page is a small copy of ours with the rules from docs.langchain.com: before from first to last, around like an onion, after from last to first.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble, carry } from '../parts.js';
import { says, bar, slip, pieces } from '../bits.js';
import { pic, room, tag, pipe } from '../draw.js';

const DESK = {
  black: { name: 'The black pen', does: 'blacks out phone numbers', real: 'PIIMiddleware', art: 'proofers' }, count: { name: 'The counter', does: 'stops after 5 questions to the writer', real: 'ModelCallLimitMiddleware', art: 'bell' },
  short: { name: 'The shortener', does: 'has another model shorten a long pile', real: 'SummarizationMiddleware', art: 'puppet' }, spare: { name: 'The spare writer', does: 'steps in if the writer is ill', real: 'ModelFallbackMiddleware', art: 'writers' },
  frame: { name: 'The frame', does: 'on the way back: cuts to 30 characters', real: '@after_model', art: 'frame' }, greet: { name: 'The greeter', does: 'on the way back: adds “Yours, Folio”', real: '@after_model', art: 'signature' },
};

export async function build(root) {
  root.append(top('proofers', { title: ['Past every', 'desk'], lede: 'Before a letter gets to the writer, it passes several desks. And on the way back, it passes them again. Every desk can check something, change something, or stop everything.', who: ['bold', 'Mrs. Bold'], quote: 'Nothing gets past my desks. Not on the way in, and not on the way out.', inside: tryIt() }), sheet(
    newWords('middleware', 'pii', 'fallback model', 'summarisation'), movie('proofers', 20),
    block('Desks around the writer', ['With `create_agent` you don’t see the loop with the model any more. But you often want to step in: hide private data, limit the costs, take another model in an emergency. For this there are desks around the model, called [[middleware]].'], flow('Three moments when a desk can step in', [
      ['**Before** the model: read the pile, shorten it, black things out', pic('On the way in', tag(66, 84, 'letter', false, 22) + pipe('M104 84L176 84') + room(232, 80, 'proofers', 'before', 96))],
      ['**Around** the model: try again, take a spare one, or don’t ask it at all', pic('Around it', '<rect x="66" y="22" width="168" height="124" fill="none" stroke="#d8232a" stroke-width="7" stroke-dasharray="13 8"/>' + room(150, 80, 'writers', 'model', 106))],
      ['**After** the model: check the answer, before anything happens with it', pic('On the way back', room(68, 80, 'proofers', 'after', 96) + pipe('M126 84L196 84') + tag(236, 84, 'answer', true, 22))],
    ])),
    game({ id: 'proofers-flood', title: 'The flood of letters', how: 'You decide which desks stand in the hall, and in which order. Then the letters come: private ones, endless ones, and some at the worst possible moment.', start: flood }),
    block('The same thing in code', ['The desks are a list, and the order in the list counts. Most of them are ready-made. A desk of your own is a function with a label that says when it’s called.'], code({
      py: `from langchain.agents import create_agent
from langchain.agents.middleware import (
    PIIMiddleware, SummarizationMiddleware, ModelCallLimitMiddleware,
    ModelFallbackMiddleware, after_model,
)

@after_model                                   # a desk of your own
def log_answer(state, runtime):
    print("the writer said:", state["messages"][-1].text)

helper = create_agent(
    model="ollama:llama3.1",
    tools=[search_archive],
    middleware=[
        PIIMiddleware("phone", detector=r"\\d{3}-\\d{4}", strategy="redact",
                      apply_to_input=True),
        SummarizationMiddleware(model="ollama:qwen2.5-coder",
                                trigger=("tokens", 4000)),
        ModelCallLimitMiddleware(run_limit=5),
        ModelFallbackMiddleware("ollama:qwen2.5-coder"),
        log_answer,
    ],
)`,
      ts: `import {
  createAgent, createMiddleware, piiMiddleware, summarizationMiddleware,
  modelCallLimitMiddleware, modelFallbackMiddleware,
} from "langchain";

const logAnswer = createMiddleware({           // a desk of your own
  name: "logAnswer",
  afterModel: (state) => {
    console.log("the writer said:", state.messages.at(-1).text);
  },
});

const helper = createAgent({
  model: "ollama:llama3.1",
  tools: [searchArchive],
  middleware: [
    piiMiddleware("phone", { detector: /\\d{3}-\\d{4}/, strategy: "redact",
                             applyToInput: true }),
    summarizationMiddleware({ model: "ollama:qwen2.5-coder",
                              trigger: { tokens: 4000 } }),
    modelCallLimitMiddleware({ runLimit: 5 }),
    modelFallbackMiddleware("ollama:qwen2.5-coder"),
    logAnswer,
  ],
});`,
    }, 'The desks')),
    block('In which order?', null, table(['Moment', 'Order', 'Think of it like this'], [
      ['`before_model`', 'From the first desk to the last', 'Down the hall to the writer'], ['`wrap_model_call`', 'One inside the other. The first desk is the outermost', 'An onion with the writer in the middle'], ['`after_model`', 'From the **last** desk to the first', 'Back up the same hall'],
    ])),
    block('Three quick questions', null, questions('proofers', [
      { q: 'One desk shortens long piles with the help of a second model. Another one blacks out phone numbers. Which one has to stand first?', a: 1, pic: pic('Two desks', room(90, 76, 'puppet', 'shorten', 92) + room(212, 76, 'proofers', 'black out', 92)), o: ['The shortener, because it saves money', 'The black pen, or the second model gets to read the numbers', 'It doesn’t matter'], why: 'Desks can ask models, too. Private data has to be gone **before** the first model reads it.' },
      { q: 'Your helper is caught in a loop at night and asks the model 4,000 times. Which desk would have helped?', a: 0, pic: pic('A counter', tag(150, 84, '4000 ×', true, 44)), o: ['A limit for model calls', 'The spare writer', 'The shortener'], why: '`ModelCallLimitMiddleware` stops after as many calls as you allow. It belongs in every app that costs money.' },
      { q: 'Two desks of yours work after the model: A stands first in the list, B second. Which one gets the answer first?', a: 2, pic: pic('On the way back', tag(70, 84, 'A', false, 34) + tag(150, 84, 'B', false, 34) + tag(238, 84, 'model', true, 26)), o: ['A', 'Both at the same time', 'B'], why: 'On the way back, it goes from the last to the first. B stands closer to the model.' },
    ])), source('The desks are real middleware of LangChain, and the order comes from its documentation (December 2026). The belt here only plays it: `create_agent` itself doesn’t run in this page.')));
}

/* ---------- a hall with desks: down one side, the writer at the end, and back ---------- */
function hall(ids, writer = 'The writer') {
  const spots = ids.map((id) => h('li', { 'data-id': id }, h('img', { src: `art/news/${DESK[id].art}.webp`, alt: '', draggable: 'false' }), h('b', { text: DESK[id].name }), h('div', { class: 'marks' }))), end = h('li', { class: 'writer' }, h('img', { src: 'art/news/folio.webp', alt: '', draggable: 'false' }), h('b', { text: writer }), h('div', { class: 'marks' })), letter = h('i', { class: 'mail', 'aria-hidden': 'true' }), root = h('div', { class: 'nw-hallway no-voice' }, h('ol', { style: `--n:${ids.length + 1}` }, spots, end), letter);
  const at = (el, back) => { const a = root.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - a.left + b.width / 2 - 24, b.top - a.top + (back ? b.height - 34 : 8)]; }; let was = null;
  return { root, spots, end, reset() { was = null; letter.style.visibility = 'hidden'; [...spots, end].forEach((s) => { s.lastChild.replaceChildren(); s.className = s === end ? 'writer' : ''; }); }, async go(i, back = false, cls = '') { const el = i === ids.length ? end : spots[i], [x, y] = at(el, back); letter.className = `mail ${cls}`; letter.style.visibility = 'visible'; await carry(letter, was || [x - 60, y - 20, -9], [x, y, back ? 4 : -4], { pictures: was ? 5 : 3, high: 16, stay: true }); was = [x, y, 0]; }, async mark(i, text, cls = '') { const el = i === ids.length ? end : spots[i], m = h('span', { class: cls, text }); el.lastChild.append(m); play(cls === 'bad' ? 'bad' : 'tap'); await press(m, 0); } };
}

/* ---------- try it ---------- */
function tryIt() {
  const ids = ['black', 'count', 'greet']; let busy = false, H = hall(ids); const box = h('div', {}, H.root), s = says('Send a letter down the hall, and count the stamps.'), swap = btn('Change the order', () => { if (busy) return; ids.push(ids.shift()); H = hall(ids); box.replaceChildren(H.root); play('tap'); s.say('Another order. Send the letter again.'); }, 'quiet');
  const go = btn('Send a letter', async () => { if (busy) return; busy = true; go.disabled = swap.disabled = true; H.reset(); let n = 0; for (let i = 0; i < 3; i++) { await H.go(i); await H.mark(i, `${++n}. before`); if (!H.root.isConnected) return; } await H.go(3); await H.mark(3, `${++n}. writes`, 'hot'); await hold(4); for (let i = 2; i >= 0; i--) { await H.go(i, true, 'back'); await H.mark(i, `${++n}. after`, 'back'); if (!H.root.isConnected) return; } flutterAt(H.spots[0], 7, 0.7); busy = false; go.disabled = swap.disabled = false; s.say(`Look at “${DESK[ids[0]].name}”, the first desk: it stamped as number 1 **and** as number 7. Who comes first on the way in comes last on the way out.`); }, 'go');
  return h('div', { class: 'nw-desk' }, box, bar(go, swap), s.root);
}

/* ---------- the game: letters with problems, and what the desks do about them ---------- */
const LETTERS = { plain: ['A normal question', {}], phone: ['“Call me: 555-0142!”', { phone: 1 }], loop: ['A riddle on which the helper asks and asks', { loop: 1 }], long: ['A letter of 90 pages', { long: 1 }], both: ['90 pages, with a phone number on page 40', { long: 1, phone: 1 }], ill: ['It arrives while the writer is ill', { ill: 1 }], neat: ['The answer has to fit the frame, with a greeting', { neat: 1 }] };
// what happens to one letter. steps: [desk number, text, class], out: null or what went wrong
function pass(id, order) {
  const L = { ...LETTERS[id][1] }, steps = [], n = order.length, has = (d) => order.includes(d); let leak = null;
  order.forEach((d, i) => { if (d === 'black') { if (L.phone) { L.phone = 0; steps.push([i, 'number blacked out']); } else steps.push([i, 'nothing private']); } else if (d === 'short') { if (L.long) { if (L.phone) leak = 'The shortener gave the whole pile to another model, with the phone number in it.'; L.long = 0; steps.push([i, 'shortened to 2 pages', L.phone ? 'bad' : '']); } else steps.push([i, 'short enough']); } else steps.push([i, '']); });
  if (L.long) return { steps: [...steps, [n, 'pile too long!', 'bad']], out: 'The pile doesn’t fit into the model. Somebody has to shorten it first.' };
  if (L.phone) { steps.push([n, 'reads the number', 'bad']); leak ||= 'The writer got to read the phone number.'; }
  if (L.ill) { if (!has('spare')) return { steps: [...steps, [n, 'is ill', 'bad']], out: 'The writer is ill, and nobody steps in.' }; steps.push([n, 'ill, the spare one writes', 'hot']); } else if (L.loop) { if (!has('count')) return { steps: [...steps, [n, 'question 4,000 …', 'bad']], out: 'The helper asked the model 4,000 times. That’s the bill for a whole month.' }; steps.push([n, '5 questions'], [order.indexOf('count'), 'stop!', 'hot']); } else steps.push([n, 'writes']);
  // the way back: from the last desk to the first
  if (L.neat) { let text = 'THE SUN IS GONE, AND WE LOOK FOR IT', cut = false; [...order].reverse().forEach((d) => { const i = order.indexOf(d); if (d === 'frame') { text = text.slice(0, 30); cut = true; steps.push([i, 'cut to 30', 'back']); } if (d === 'greet') { text += ' Yours, Folio'; steps.push([i, 'greeting added', 'back']); } }); if (!cut || !/Folio$/.test(text)) return { steps, out: cut ? `The greeting was cut off again: “${text}”` : `Too long: “${text}”` }; }
  return { steps, out: leak };
}
function flood(api) {
  const r = rounds(api, 3), NIGHTS = [
    { name: 'Night 1: two desks', text: 'There’s room for **two** desks. Three letters are on their way. Read what each desk does, and choose.', desks: ['black', 'count', 'short', 'spare'], places: 2, mail: ['plain', 'phone', 'loop'], good: 'Private data hidden, costs limited. These two are nearly always worth it.' },
    { name: 'Night 2: the order counts', text: 'Now **three** desks, and heavier letters. This time it isn’t only important which ones you take, but also **who stands in front**.', desks: ['black', 'count', 'short', 'spare'], places: 3, mail: ['long', 'both', 'ill'], good: 'The black pen stands before the shortener, because the shortener asks a model, too.' },
    { name: 'Night 3: on the way back', text: 'Two of these desks work on the **way back**: one cuts the answer to 30 characters, one adds a greeting. The greeting should **stay on**. Remember which way it goes on the way back.', desks: ['black', 'short', 'frame', 'greet'], places: 4, mail: ['both', 'neat', 'phone'], good: 'The frame is closer to the writer, so it cuts first, and the greeting comes afterwards. On the way back, the last desk is the first.' },
  ];
  const night = (n) => {
    const N = NIGHTS[n]; r.part(n + 1, N.name, N.text); let falls = 0, busy = false; const home = h('div', { class: 'nw-jobs' }), S = Array.from({ length: N.places }, (_, i) => ({ id: `p${i}`, el: h('div', { class: 'stand' }), label: `Place ${i + 1}` })), hold_ = h('div'), out = slip(), list = h('ul', { class: 'nw-asked no-voice' }), P = pieces({ pieces: N.desks.map((id) => ({ id, cls: 'desk', node: [h('span', { text: DESK[id].name }), h('small', { text: DESK[id].does })] })), slots: S, home, change: () => { out.hide(); list.replaceChildren(); hold_.replaceChildren(); go.disabled = P.order().includes(null); } });
    const go = btn('Let the letters come', async () => {
      if (busy) return; busy = true; go.disabled = true; P.lock(true); out.hide(); list.replaceChildren(); const order = P.order(), H = hall(order); hold_.replaceChildren(H.root); let first = null;
      for (const id of N.mail) { const res = pass(id, order); H.reset(); let back = false; for (const [i, t, c] of res.steps) { if (c === 'back') back = true; await H.go(i, back, back ? 'back' : ''); if (t) await H.mark(i, t, c || ''); if (!H.root.isConnected) return; } const li = h('li', { class: res.out ? 'no' : 'yes' }, h('span', { text: LETTERS[id][0] }), h('b', { text: res.out ? 'trouble' : 'done' })); list.append(li); await press(li, 0); if (res.out) first ||= [id, res.out]; await hold(4); }
      if (!list.isConnected) return; if (!first) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(list, 9, 0.8); r.say(N.good); if (n < 2) r.next('Next night', () => night(n + 1)); else r.next('Finish', () => r.end(9, 'Nothing gets past your desks!', 'The flood is over', 'Before the model from the first desk to the last, after it back again. Black out first, limit the costs, and have a spare writer.')); return; } falls++; r.wrong(); await tremble(list, 3, 3); out.show(LETTERS[first[0]][0], first[1], ['Which of the desks on the table is made for this?', 'Is the right desk there? And does it stand far enough in front?', 'On the way back, the desk closest to the writer has its turn first. That’s the last one in your row.'][n]); busy = false; go.disabled = false; P.lock(false);
    }, 'go'); go.disabled = true; r.show(h('div', { class: 'nw-lay' }, home, h('div', { class: 'nw-stands', style: `--n:${N.places + 1}` }, S.map((s, i) => h('div', { class: 'one' }, h('small', { text: `${i + 1}.` }), s.el)), h('div', { class: 'one end' }, h('small', { text: 'the end' }), h('b', { text: 'The writer' }))), bar(go), hold_, list, out.root)); r.stage.solve = (l) => { l.forEach((id, i) => P.put(id, `p${i}`, true)); go.disabled = false; go.click(); };
  };
  night(0);
}
