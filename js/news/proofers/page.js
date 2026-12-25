// LangChain & LangGraph, level 6: middleware. The belt on this page is a small copy of ours with the rules from docs.langchain.com: before from first to last, around like an onion, after from last to first.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble, carry } from '../parts.js';
import { says, bar, slip, pieces } from '../bits.js';
import { pic, room, tag, pipe } from '../draw.js';

const DESK = {
  black: { name: 'Phone filter', does: 'blacks out phone numbers', real: 'PIIMiddleware', art: 'proofers' }, count: { name: 'Call limit', does: 'stops after 5 questions to the writer', real: 'ModelCallLimitMiddleware', art: 'bell' },
  short: { name: 'Summary', does: 'has another model shorten long conversations', real: 'SummarizationMiddleware', art: 'puppet' }, spare: { name: 'Second model', does: 'steps in if the first model is down', real: 'ModelFallbackMiddleware', art: 'writers' },
  frame: { name: 'Length check', does: 'on the way back: cuts to 30 characters', real: '@after_model', art: 'frame' }, greet: { name: 'Greeting', does: 'after the answer: adds “Yours, The Early Bird”', real: '@after_model', art: 'signature' },
};

export async function build(root) {
  root.append(top('proofers', { title: ['Middleware'], lede: 'Middleware is code of yours that runs before and after every call to the model. It can check something, change something, or stop.', who: ['bold', 'Mrs. Bold'], quote: 'Nothing goes to the model unchecked. And nothing comes out unchecked.', brief: [
    ['What does it do?', '`create_agent` runs its loop without asking you. Middleware lets you step in: **before** the model is asked, **around** the call, and **after** the answer.'],
    ['Why do we use it?', 'You want to remove phone numbers before a model reads them. You want to stop after 5 calls, so that a mistake doesn’t get expensive. Or you want a second model for when the first one is down.'],
    ['How do we use it?', 'Give `create_agent` a list: `middleware=[...]`. Many are ready-made, such as `PIIMiddleware` for private data. You can also write your own. Their **order** matters.'],
  ], tryit: 'A message is on its way to the model, and it has to pass three pieces of middleware. Send it, change the order, and see what the model gets.', inside: tryIt() }), sheet(
    newWords('middleware', 'pii', 'fallback model', 'summarisation'), movie('proofers', 40),
    block('Three places to step in', ['`create_agent` runs the loop with the model by itself. With [[middleware]] you step in: to hide private data, to limit the costs, or to use another model in an emergency.'], flow('Where middleware can run', [
      ['**Before** the model: read the messages, shorten them, black something out', pic('Before the model', tag(66, 84, 'letter', false, 22) + pipe('M104 84L176 84') + room(232, 80, 'proofers', 'before', 96))],
      ['**Around** the call: try again, use another model, or don’t ask at all', pic('Around the call', '<rect x="66" y="22" width="168" height="124" fill="none" stroke="#d8232a" stroke-width="7" stroke-dasharray="13 8"/>' + room(150, 80, 'writers', 'model', 106))],
      ['**After** the model: check the answer before anything happens with it', pic('After the model', room(68, 80, 'proofers', 'after', 96) + pipe('M126 84L196 84') + tag(236, 84, 'answer', true, 22))],
    ])),
    game({ id: 'proofers-flood', title: 'Choose the middleware', how: 'Decide which middleware runs, and in which order. Then messages come in: private ones, very long ones, and some at the worst possible moment.', start: flood }),
    block('The same thing in code', ['Middleware is a list, and the order in the list matters. Most of it is ready-made. Your own is a function with a decorator that says when it runs.'], code({
      py: `from langchain.agents import create_agent
from langchain.agents.middleware import (
    PIIMiddleware, SummarizationMiddleware, ModelCallLimitMiddleware,
    ModelFallbackMiddleware, after_model,
)

@after_model                                   # your own middleware
def log_answer(state, runtime):
    print("the model said:", state["messages"][-1].text)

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

const logAnswer = createMiddleware({           // your own middleware
  name: "logAnswer",
  afterModel: (state) => {
    console.log("the model said:", state.messages.at(-1).text);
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
    }, 'Middleware in a list')),
    block('In which order?', null, table(['Moment', 'Order', 'Think of it like this'], [
      ['`before_model`', 'From the first to the last in the list', 'On the way in, the first one comes first'], ['`wrap_model_call`', 'One inside the other. The first one is the outermost', 'Like an onion with the model in the middle'], ['`after_model`', 'From the **last** to the first', 'On the way out, it goes backwards'],
    ])),
    interviewed('proofers'), block('Three quick questions', null, questions('proofers', [
      { q: 'One middleware shortens long conversations with the help of a second model. Another one blacks out phone numbers. Which one has to come first?', a: 1, pic: pic('Two pieces of middleware', room(90, 76, 'puppet', 'shorten', 92) + room(212, 76, 'proofers', 'black out', 92)), o: ['The one that shortens, because it saves money', 'The one that blacks out, or the second model gets to read the numbers', 'It doesn’t matter'], why: 'Middleware can call models, too. Private data has to be gone **before** the first model reads it.' },
      { q: 'Your agent is caught in a loop at night and calls the model 4,000 times. Which middleware would have helped?', a: 0, pic: pic('A counter', tag(150, 84, '4000 ×', true, 44)), o: ['A limit for model calls', 'A second model', 'Shorter conversations'], why: '`ModelCallLimitMiddleware` stops after as many calls as you allow. It belongs in every app that costs money.' },
      { q: 'Two pieces of your own middleware run after the model: A is first in the list, B second. Which one gets the answer first?', a: 2, pic: pic('After the model', tag(70, 84, 'A', false, 34) + tag(150, 84, 'B', false, 34) + tag(238, 84, 'model', true, 26)), o: ['A', 'Both at the same time', 'B'], why: 'After the model, it goes from the last to the first. B is closer to the model.' },
    ])), source('The middleware is real LangChain middleware, and the order comes from its documentation (December 2026). This page only plays it: `create_agent` itself doesn’t run here.')));
}

/* ---------- a hall with desks: down one side, the writer at the end, and back ---------- */
function hall(ids, writer = 'The model') {
  const spots = ids.map((id) => h('li', { 'data-id': id }, h('img', { src: `art/news/${DESK[id].art}.webp`, alt: '', draggable: 'false' }), h('b', { text: DESK[id].name }), h('div', { class: 'marks' }))), end = h('li', { class: 'writer' }, h('img', { src: 'art/news/folio.webp', alt: '', draggable: 'false' }), h('b', { text: writer }), h('div', { class: 'marks' })), letter = h('i', { class: 'mail', 'aria-hidden': 'true' }), root = h('div', { class: 'nw-hallway no-voice' }, h('ol', { style: `--n:${ids.length + 1}` }, spots, end), letter);
  const at = (el, back) => { const a = root.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - a.left + b.width / 2 - 24, b.top - a.top + (back ? b.height - 34 : 8)]; }; let was = null;
  return { root, spots, end, reset() { was = null; letter.style.visibility = 'hidden'; [...spots, end].forEach((s) => { s.lastChild.replaceChildren(); s.className = s === end ? 'writer' : ''; }); }, async go(i, back = false, cls = '') { const el = i === ids.length ? end : spots[i], [x, y] = at(el, back); letter.className = `mail ${cls}`; letter.style.visibility = 'visible'; await carry(letter, was || [x - 60, y - 20, -9], [x, y, back ? 4 : -4], { pictures: was ? 5 : 3, high: 16, stay: true }); was = [x, y, 0]; }, async mark(i, text, cls = '') { const el = i === ids.length ? end : spots[i], m = h('span', { class: cls, text }); el.lastChild.append(m); play(cls === 'bad' ? 'bad' : 'tap'); await press(m, 0); } };
}

/* ---------- try it ---------- */
function tryIt() {
  const ids = ['black', 'count', 'greet']; let busy = false, H = hall(ids); const box = h('div', {}, H.root), s = says('Send a message through the middleware, and count the calls to the model.'), swap = btn('Change the order', () => { if (busy) return; ids.push(ids.shift()); H = hall(ids); box.replaceChildren(H.root); play('tap'); s.say('Another order. Send the message again.'); }, 'quiet');
  const go = btn('Send a message', async () => { if (busy) return; busy = true; go.disabled = swap.disabled = true; H.reset(); let n = 0; for (let i = 0; i < 3; i++) { await H.go(i); await H.mark(i, `${++n}. before`); if (!H.root.isConnected) return; } await H.go(3); await H.mark(3, `${++n}. writes`, 'hot'); await hold(4); for (let i = 2; i >= 0; i--) { await H.go(i, true, 'back'); await H.mark(i, `${++n}. after`, 'back'); if (!H.root.isConnected) return; } flutterAt(H.spots[0], 7, 0.7); busy = false; go.disabled = swap.disabled = false; s.say(`Look at “${DESK[ids[0]].name}”, the first in the list: it ran as number 1 **and** as number 7. What runs first before the model runs last after it.`); }, 'go');
  return h('div', { class: 'nw-desk' }, box, bar(go, swap), s.root);
}

/* ---------- the game: letters with problems, and what the desks do about them ---------- */
const LETTERS = { plain: ['A normal question', {}], phone: ['“Call me: 555-0142!”', { phone: 1 }], loop: ['A riddle on which the agent asks the model again and again', { loop: 1 }], long: ['A message of 90 pages', { long: 1 }], both: ['90 pages, with a phone number on page 40', { long: 1, phone: 1 }], ill: ['It arrives while the model is down', { ill: 1 }], neat: ['The answer has to be short, and it needs a greeting', { neat: 1 }] };
// what happens to one letter. steps: [desk number, text, class], out: null or what went wrong
function pass(id, order) {
  const L = { ...LETTERS[id][1] }, steps = [], n = order.length, has = (d) => order.includes(d); let leak = null;
  order.forEach((d, i) => { if (d === 'black') { if (L.phone) { L.phone = 0; steps.push([i, 'number blacked out']); } else steps.push([i, 'nothing private']); } else if (d === 'short') { if (L.long) { if (L.phone) leak = 'The summary gave the whole conversation to another model, with the phone number in it.'; L.long = 0; steps.push([i, 'shortened to 2 pages', L.phone ? 'bad' : '']); } else steps.push([i, 'short enough']); } else steps.push([i, '']); });
  if (L.long) return { steps: [...steps, [n, 'too long!', 'bad']], out: 'The conversation doesn’t fit into the model. It has to be shortened first.' };
  if (L.phone) { steps.push([n, 'reads the number', 'bad']); leak ||= 'The model got to read the phone number.'; }
  if (L.ill) { if (!has('spare')) return { steps: [...steps, [n, 'is ill', 'bad']], out: 'The model is down, and there’s no second one.' }; steps.push([n, 'down, the second model answers', 'hot']); } else if (L.loop) { if (!has('count')) return { steps: [...steps, [n, 'question 4,000 …', 'bad']], out: 'The agent called the model 4,000 times. That costs as much as a whole month.' }; steps.push([n, '5 questions'], [order.indexOf('count'), 'stop!', 'hot']); } else steps.push([n, 'writes']);
  // the way back: from the last desk to the first
  if (L.neat) { let text = 'THE SUN IS GONE, AND WE LOOK FOR IT', cut = false; [...order].reverse().forEach((d) => { const i = order.indexOf(d); if (d === 'frame') { text = text.slice(0, 30); cut = true; steps.push([i, 'cut to 30', 'back']); } if (d === 'greet') { text += ' Yours, The Early Bird'; steps.push([i, 'greeting added', 'back']); } }); if (!cut || !/Bird$/.test(text)) return { steps, out: cut ? `The greeting was cut off again: “${text}”` : `Too long: “${text}”` }; }
  return { steps, out: leak };
}
function flood(api) {
  const r = rounds(api, 3), NIGHTS = [
    { name: 'Part 1: two pieces', text: 'You can use **two** pieces of middleware. Three messages are on their way. Read what each piece does, and choose.', desks: ['black', 'count', 'short', 'spare'], places: 2, mail: ['plain', 'phone', 'loop'], good: 'Private data hidden, costs limited. These two are nearly always worth it.' },
    { name: 'Part 2: the order matters', text: 'Now you can use **three**, and the messages are harder. It’s not only important which ones you take, but also **which one runs first**.', desks: ['black', 'count', 'short', 'spare'], places: 3, mail: ['long', 'both', 'ill'], good: 'The phone filter runs before the summary, because the summary asks a model, too.' },
    { name: 'Part 3: after the model', text: 'Two of these run **after** the model: one cuts the answer to 30 characters, one adds a greeting. The greeting should **stay on**. Remember the direction after the model.', desks: ['black', 'short', 'frame', 'greet'], places: 4, mail: ['both', 'neat', 'phone'], good: 'The length check is closer to the model, so it cuts first, and the greeting is added afterwards. After the model, the last one in the list comes first.' },
  ];
  const night = (n) => {
    const N = NIGHTS[n]; r.part(n + 1, N.name, N.text); let falls = 0, busy = false; const home = h('div', { class: 'nw-jobs' }), S = Array.from({ length: N.places }, (_, i) => ({ id: `p${i}`, el: h('div', { class: 'stand' }), label: `Place ${i + 1}` })), hold_ = h('div'), out = slip(), list = h('ul', { class: 'nw-asked no-voice' }), P = pieces({ pieces: N.desks.map((id) => ({ id, cls: 'desk', node: [h('span', { text: DESK[id].name }), h('small', { text: DESK[id].does })] })), slots: S, home, change: () => { out.hide(); list.replaceChildren(); hold_.replaceChildren(); go.disabled = P.order().includes(null); } });
    const go = btn('Send the messages', async () => {
      if (busy) return; busy = true; go.disabled = true; P.lock(true); out.hide(); list.replaceChildren(); const order = P.order(), H = hall(order); hold_.replaceChildren(H.root); let first = null;
      for (const id of N.mail) { const res = pass(id, order); H.reset(); let back = false; for (const [i, t, c] of res.steps) { if (c === 'back') back = true; await H.go(i, back, back ? 'back' : ''); if (t) await H.mark(i, t, c || ''); if (!H.root.isConnected) return; } const li = h('li', { class: res.out ? 'no' : 'yes' }, h('span', { text: LETTERS[id][0] }), h('b', { text: res.out ? 'trouble' : 'done' })); list.append(li); await press(li, 0); if (res.out) first ||= [id, res.out]; await hold(4); }
      if (!list.isConnected) return; if (!first) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(list, 9, 0.8); r.say(N.good); if (n < 2) r.next('Next part', () => night(n + 1)); else r.next('Finish', () => r.end(9, 'Nothing gets past your middleware!', 'All messages are through', 'Before the model it goes from the first to the last, after the model it goes backwards. Black out private data first, limit the costs, and have a second model ready.')); return; } falls++; r.wrong(); await tremble(list, 3, 3); out.show(LETTERS[first[0]][0], first[1], ['Which piece on the table is made for this?', 'Is the right piece there? And does it run early enough?', 'After the model, the piece closest to the model comes first. That’s the last one in your list.'][n]); busy = false; go.disabled = false; P.lock(false);
    }, 'go'); go.disabled = true; r.show(h('div', { class: 'nw-lay' }, home, h('div', { class: 'nw-stands', style: `--n:${N.places + 1}` }, S.map((s, i) => h('div', { class: 'one' }, h('small', { text: `${i + 1}.` }), s.el)), h('div', { class: 'one end' }, h('small', { text: 'the end' }), h('b', { text: 'The model' }))), bar(go), hold_, list, out.root)); r.stage.solve = (l) => { l.forEach((id, i) => P.put(id, `p${i}`, true)); go.disabled = false; go.click(); };
  };
  night(0);
}
