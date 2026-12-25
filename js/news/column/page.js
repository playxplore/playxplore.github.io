// LangChain & LangGraph, level 9: reducers. Two rooms write into the same pocket at the same time. What happens then is decided by the real LangGraph.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, T, play, flutterAt, hold, carry, press, from, tremble } from '../parts.js';
import { lib } from '../board.js';
import { pic, room, pipe, tag, cross } from '../draw.js';

const WHO = [['ida', 'Ida'], ['otto', 'Otto']];
// both rooms write into one pocket at once. rule: { reducer, default } or null. slips: [Ida's, Otto's], undefined: hands back nothing
async function both(rule, start, slips) {
  const { StateGraph, Annotation, START, END } = await lib(), g = new StateGraph(Annotation.Root({ headlines: rule ? Annotation(rule) : Annotation() })); slips.forEach((v, i) => g.addNode(WHO[i][0], () => (v === undefined ? {} : { headlines: v })).addEdge(START, WHO[i][0]).addEdge(WHO[i][0], END));
  try { return { value: (await g.compile().invoke({ headlines: start })).headlines }; } catch (error) { return { error }; }
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), listed = (v) => (Array.isArray(v) ? v : [v]);

/* ---------- the column on the wall, with somebody on both sides ---------- */
function wall(title) {
  const strips = h('ol', { class: 'nw-colstrips' }), column = h('div', { class: 'nw-column' }, h('b', { text: title }), strips), sides = WHO.map(([id, name]) => { const slip = h('div', { class: 'nw-hand' }), el = h('div', { class: `nw-side ${id}` }, h('img', { src: `art/news/${id}.webp`, alt: name, draggable: 'false' }), slip); return { el, slip }; }), root = h('div', { class: 'nw-wall no-voice' }, sides[0].el, column, sides[1].el);
  const strip = (text) => h('li', {}, h('span', { text: String(text) }));
  return { root, name(t) { column.querySelector('b').textContent = t; }, set(v) { strips.replaceChildren(...listed(v).map(strip)); },
    offer(slips) { slips.forEach((v, i) => { sides[i].slip.replaceChildren(...(v === undefined ? [] : listed(v).map((x) => h('span', { text: String(x) })))); sides[i].el.classList.toggle('quiet', v === undefined); }); },
    // plays what LangGraph did: both slips are carried to the column at the same moment
    async show(start, slips, r) {
      const fly = sides.flatMap((s, i) => [...s.slip.children].map((e, k) => ({ e, i, k }))), box = column.getBoundingClientRect(), crash = !!r.error; play('tap');
      await Promise.all(fly.map(({ e, i, k }) => { const q = e.getBoundingClientRect(), x = box.left + box.width / 2 - q.left - q.width / 2, y = Math.min(box.bottom, box.top + 60 + strips.children.length * 38) - q.top + k * 8; return carry(e, [0, 0, 0], [crash ? x * 0.86 : x, y, i ? 5 : -5], { pictures: 9, high: 30, stay: true }); }));
      if (crash) { play('bad'); fly.forEach(({ e }) => flutterAt(e, 5, 0.8)); await Promise.all([tremble(column, 7, 7), ...fly.map(({ e }) => tremble(e, 7, 9))]); await Promise.all(fly.map(({ e, i }) => carry(e, [0, 0, 0], [(i ? 1 : -1) * 60, 240, (i ? 1 : -1) * 50], { pictures: 6, high: 10, stay: true }))); fly.forEach(({ e }) => e.remove()); return; }
      const now = listed(r.value), was = listed(start); fly.forEach(({ e }) => e.remove()); strips.replaceChildren(...now.map(strip)); const fresh = [...strips.children].filter((_, k) => !(k < was.length && same(now[k], was[k]))); await Promise.all(fresh.map((li, k) => press(li, k % 2 ? 1 : -1)));
    } };
}
const slipOf = (error) => h('div', { class: 'nw-slip' }, h('small', { text: 'LangGraph says' }), h('code', { text: error.message.split('\n')[0] }), T('Two nodes wrote to the field `headlines` in the same step, and the field has no reducer. LangGraph doesn’t guess. It stops.'));

export async function build(root) {
  lib().catch(() => {});
  root.append(top('column', { title: ['Reducers'], lede: 'A reducer is a small rule. It says what happens when a step writes to a field of the state that already has a value.', who: ['otto', 'Otto Block'], quote: 'Otto and I finished at the same moment. Whose text counts now?', brief: [
    ['What does it do?', 'Normally a new value **replaces** the old one. With a reducer, LangGraph joins the two instead: it puts two lists together, adds two numbers, or keeps the bigger one.'],
    ['Why do we use it?', 'If two steps run at the same time and write to the same field, LangGraph can’t know which value to keep. It stops with an `InvalidUpdateError`. And in a chat, a new message should be **added**, not replace the old ones.'],
    ['How do we use it?', 'Write the rule next to the field: `headlines: Annotated[list, operator.add]`. A rule is a function that gets the old and the new value and returns the result.'],
  ], tryit: 'Two steps run at the same time, and both write a headline into the field `headlines`. Choose a rule, run it, and see what’s in the field afterwards.', inside: tryIt() }), sheet(
    newWords('state reducer', 'graph state', 'parallel steps'), movie('column', 38),
    block('When does a field need a rule?', ['If nodes run one after the other, a simple field is enough: the last value wins. But if two nodes run [[parallel steps|at the same time]], there’s no “last” one. Then the field needs a small function that joins the old and the new value. That’s the [[state reducer|reducer]].'], flow('Three kinds of fields', [
      ['**No reducer:** one after the other is fine, at the same time is an error', pic('Two values crash', tag(92, 84, 'HOLE!', true, 27, -14) + tag(206, 84, 'KITE!', false, 27, 12) + cross(150, 130))],
      ['**Add to a list:** the list gets longer, and nothing is lost', pic('Three headlines in one list', tag(150, 44, 'night bus', false, 23, -1) + tag(150, 84, 'hole in the sky', true, 23, 1) + tag(150, 124, 'kite on roof', true, 23, -1))],
      ['**Your own function:** add up, keep the bigger one, remove doubles', pic('A sum', tag(80, 84, '12', false, 38, -4) + tag(150, 84, '+ 3', true, 30, 3) + tag(222, 84, '+ 5', true, 30, -2))],
    ])),
    game({ id: 'column-rules', title: 'Choose the reducer', how: 'Every field of the state can have its own rule. Choose one, let two nodes write at the same time, and check if the field looks as it should.', start: machine }),
    block('The same thing in code', ['The rule stands right next to the field. In Python you write it with `Annotated`, in TypeScript as `reducer`. LangGraph calls it with the value in the state and with the value that a node returned.'], code({
      py: `import operator
from typing import Annotated, TypedDict

def louder(old: int, new: int) -> int:
    return max(old, new)

class State(TypedDict):
    signed_by: str                                 # no rule: the last one wins
    headlines: Annotated[list[str], operator.add]  # glue lists together
    letters: Annotated[int, operator.add]          # add up
    noise: Annotated[int, louder]                  # our own rule`,
      ts: `import { Annotation } from "@langchain/langgraph";

const State = Annotation.Root({
  signedBy: Annotation<string>(),            // no rule: the last one wins
  headlines: Annotation<string[]>({          // glue lists together
    reducer: (old, fresh) => old.concat(fresh),
    default: () => [],
  }),
  letters: Annotation<number>({              // add up
    reducer: (old, fresh) => old + fresh,
    default: () => 0,
  }),
  noise: Annotation<number>({                // our own rule
    reducer: (old, fresh) => Math.max(old, fresh),
    default: () => 0,
  }),
});`,
    }, 'pockets'), T('For the messages of a chat there’s a ready-made reducer, `add_messages`. It adds new messages to the list, and if one has the same id as an old one, it replaces it.')),
    block('Which reducer for which field?', null, table(['The field', 'A good reducer'], [
      ['Only one node ever writes to it', 'None. Keep it simple'], ['Several nodes collect something: results, answers, errors', 'Add lists together. Every node returns a **list**, even with one entry'], ['Something is counted: tries, costs, words', 'Add up. Every node returns only what is **new**, not the total'], ['You want to empty a list again', 'Not by returning an empty list: adding nothing changes nothing. Return `Overwrite([])`'],
    ])),
    interviewed('column'), block('Three quick questions', null, questions('column', [
      { q: 'Two nodes return “headline” in the same step. The field has no reducer. What happens?', a: 2, pic: pic('Two nodes, one field', pipe('M88 42C150 42 150 86 206 86') + pipe('M88 130C150 130 150 86 206 86') + room(56, 42, 'runners', '', 66) + room(56, 130, 'writers', '', 66) + room(242, 86, 'column', '', 78)), o: ['The faster node wins', 'Both headlines are kept', 'LangGraph stops with an error'], why: 'It would be luck who comes first. An error is better than a result that’s different every time.' },
      { q: 'The field `messages_today` adds up. It says 20, and a node found 3 more. What does it return?', a: 0, pic: pic('A number in a field', tag(110, 84, '20', false, 46, -3) + tag(206, 84, '+ ?', true, 40, 4)), o: ['3', '23', 'Nothing'], why: 'The reducer does the adding. If the node returns 23, the field says 43.' },
      { q: 'A field adds lists together. How do you empty it?', a: 1, pic: pic('A long list', [28, 56, 84, 112, 140].map((y, i) => tag(150, y, ['gold', 'kite', 'ladder', 'glue', 'clock'][i], i % 2 === 0, 18, i % 2 ? 1 : -1)).join('')), o: ['Return an empty list', 'Return `Overwrite([])`'.replace(/`/g, ''), 'You can’t'], why: 'An empty list is added, and nothing changes. `Overwrite` goes past the reducer.' },
    ])),
    source('What happens to the field is decided by the real LangGraph in your browser. The headlines are made up.')));
}

const GLUE = { reducer: (a, b) => a.concat(b), default: () => [] }, ADD = { reducer: (a, b) => a + b, default: () => 0 }, BIG = { reducer: (a, b) => (String(b).length > String(a).length ? b : a), default: () => '' }, MAX = { reducer: (a, b) => Math.max(a, b), default: () => 0 };
function tryIt() {
  const START = 'NIGHT BUS ON TIME', SLIPS = ['HOLE IN THE SKY', 'KITE FOUND ON ROOF'], W = wall('headline'), says = h('p', { class: 'nw-says', role: 'status' }), say = (t) => says.replaceChildren(...T(t).childNodes), note = h('div'); let rule = 'none', busy = false; const seen = new Set();
  const RULES = [['none', 'No reducer'], ['glue', 'Add to the list'], ['big', 'Keep the longer one']], make = { none: () => both(null, START, SLIPS), glue: () => both(GLUE, [START], SLIPS.map((x) => [x])), big: () => both(BIG, START, SLIPS) }, reset = () => { W.set(START); W.offer(SLIPS); note.replaceChildren(); };
  const picks = RULES.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(k === rule), onclick: () => { if (busy) return; rule = k; picks.forEach((p, i) => p.setAttribute('aria-pressed', String(RULES[i][0] === k))); play('tap'); reset(); say('Ready. Run both nodes at the same time.'); } }, t));
  const go = btn('Run both nodes', async () => {
    if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => { p.disabled = true; }); reset(); say('Both nodes are running …'); await hold(4); const r = await make[rule](); await W.show(START, SLIPS, r); if (!W.root.isConnected) return; busy = false; go.disabled = false; picks.forEach((p) => { p.disabled = false; }); seen.add(rule);
    if (r.error) { if (!/InvalidUpdate/.test(r.error.name)) console.error(r.error); const s = slipOf(r.error); note.replaceChildren(s); press(s, -0.5); say('An error, and the field is as it was before. LangGraph can’t know which headline you want, so it doesn’t choose one.'); } else { play('good'); say(rule === 'glue' ? 'All three are in the list. Nothing was replaced. You’ll need this reducer most often.' : 'The longest headline stays, the others are dropped. A strange rule, but it’s yours: any function will do.'); }
    if (seen.size === 3) say('You’ve seen all three. A field without a reducer is fine, as long as only one node writes to it at a time.');
  }, 'go'); reset(); say('There’s an old headline in the field `headlines`. Two nodes each bring a new one. The field has no reducer yet.');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': 'Which reducer does the field get?' }, h('small', { text: 'Which reducer does the field get?' }), h('div', {}, picks)), W.root, h('div', { class: 'row', style: 'margin:0' }, go), says, note);
}

/* ---------- the game ---------- */
const JOBS = [
  { pocket: 'headlines', now: ['NIGHT BUS ON TIME'], slips: [['HOLE IN THE SKY'], ['SCISSORS GONE']], want: ['NIGHT BUS ON TIME', 'HOLE IN THE SKY', 'SCISSORS GONE'], ok: 'glue', ask: 'All headlines of the evening, none may be lost.', yes: 'Both nodes returned a list with one headline, and the reducer added them to the list.' },
  { pocket: 'letters', now: 12, slips: [3, 5], want: 20, ok: 'add', ask: 'How many messages came in? One node counted 3 new ones, the other one 5.', yes: '12 and 3 and 5. Each node only returns what’s new, and the reducer adds it up.' },
  { pocket: 'noise', now: 40, slips: [62, 55], want: 62, ok: 'max', ask: 'The loudest noise of the evening, in decibels.', yes: 'The bigger number stays. It doesn’t matter who comes first.' },
  { pocket: 'signed_by', now: 'nobody', slips: [undefined, 'Mrs. Bold'], want: 'Mrs. Bold', ok: 'none', ask: 'Who has approved it? Only one node knows, and only this one writes here.', yes: 'Only one node writes here, so the field needs no reducer. Keep it simple.' },
];
const RULES = [['none', 'No reducer'], ['glue', 'Add to the list'], ['add', 'Add up'], ['max', 'Keep the bigger']], REAL = { none: null, glue: { reducer: (a, b) => [].concat(a, b), default: () => [] }, add: ADD, max: MAX };
const PARTS = [['glue', 'Add what’s new'], ['once', 'Remove doubles'], ['three', 'Keep only the last three']];
const OWN = [
  { pocket: 'finds', now: ['gold paper', 'kite'], slips: [['kite'], ['ladder']], want: ['gold paper', 'kite', 'ladder'], ok: ['glue', 'once'], ask: 'A list of everything that was found. Two nodes often find the same thing, but it should be there only once.' },
  { pocket: 'ticker', now: ['23:10 dark', '23:40 still dark', '00:15 very dark'], slips: [['01:05 kite!'], ['01:06 ladder!']], want: ['00:15 very dark', '01:05 kite!', '01:06 ladder!'], ok: ['glue', 'three'], ask: 'The screen has room for three lines. The newest ones should stay.' },
];
const ownRule = (on) => ({ reducer: (a, b) => { let l = on.has('glue') ? a.concat(b) : [...b]; if (on.has('once')) l = [...new Set(l)]; if (on.has('three')) l = l.slice(-3); return l; }, default: () => [] });
const ownCode = (on) => ({ py: ['def rule(old, new):', `    items = ${on.has('glue') ? 'old + new' : 'new'}`, ...(on.has('once') ? ['    items = list(dict.fromkeys(items))'] : []), ...(on.has('three') ? ['    items = items[-3:]'] : []), '    return items'].join('\n'), ts: ['const rule = (old, fresh) => {', `  let items = ${on.has('glue') ? '[...old, ...fresh]' : '[...fresh]'};`, ...(on.has('once') ? ['  items = [...new Set(items)];'] : []), ...(on.has('three') ? ['  items = items.slice(-3);'] : []), '  return items;', '};'].join('\n') });
function machine(api) {
  const r = rounds(api, 2);
  const wanted = (v) => h('div', { class: 'nw-want no-voice' }, h('small', { text: 'What we want' }), h('ol', {}, listed(v).map((x) => h('li', { text: String(x) }))));
  const job = (n) => {
    const J = JOBS[n], W = wall(J.pocket), note = h('div'), stampAt = h('p', { class: 'nw-count no-voice', text: `Field ${n + 1} of ${JOBS.length}` }); let rule = '', falls = 0, busy = false; r.part(1, 'Part 1: four fields, four reducers', J.ask); W.set(J.now); W.offer(J.slips);
    const lever = RULES.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': 'false', onclick: () => { if (busy) return; rule = k; lever.forEach((b, i) => b.setAttribute('aria-pressed', String(RULES[i][0] === k))); go.disabled = false; play('tap'); } }, t));
    const go = btn('Run both nodes', async () => {
      if (busy || !rule) return; busy = true; go.disabled = true; note.replaceChildren(); W.set(J.now); W.offer(J.slips); const x = await both(REAL[rule], J.now, J.slips).catch((error) => ({ error })); await W.show(J.now, J.slips, x); if (!W.root.isConnected) return; busy = false; go.disabled = false;
      if (!x.error && same(x.value, J.want)) { r.right(); r.add(falls ? 1 : 2); flutterAt(W.root.querySelector('.nw-column'), 8, 0.8); r.say(J.yes); lever.forEach((b) => { b.disabled = true; }); go.disabled = true; return r.next(n + 1 < JOBS.length ? 'Next field' : 'Go on', () => (n + 1 < JOBS.length ? job(n + 1) : own(0))); }
      falls++; r.wrong(); if (x.error) { const s = slipOf(x.error); note.replaceChildren(s); press(s, -0.5); r.say('An `InvalidUpdateError`. This field needs a reducer.'); } else r.say(`Now the field says “${listed(x.value).join(', ')}”. It should be “${listed(J.want).join(', ')}”. Try another reducer.`);
    }, 'go'); go.disabled = true; r.show(stampAt, h('div', { class: 'nw-pack' }, h('div', { class: 'nw-choice', role: 'group', 'aria-label': 'Rule' }, h('div', {}, lever)), W.root, wanted(J.want), h('div', { class: 'row', style: 'margin:0' }, go), note)); r.stage.solve = (k) => { lever[RULES.findIndex(([x]) => x === k)].click(); go.click(); };
  };
  const own = (n) => {
    const J = OWN[n], W = wall(J.pocket), on = new Set(), page = code(ownCode(on), 'Your reducer'); let falls = 0, busy = false; r.part(2, 'Part 2: write your own reducer', J.ask); W.set(J.now); W.offer(J.slips);
    const sw = PARTS.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': 'false', onclick: (e) => { if (busy) return; if (on.has(k)) on.delete(k); else on.add(k); e.currentTarget.setAttribute('aria-pressed', String(on.has(k))); page.show(ownCode(on)); play('tap'); } }, t));
    const go = btn('Run both nodes', async () => {
      if (busy) return; busy = true; go.disabled = true; W.set(J.now); W.offer(J.slips); const x = await both(ownRule(on), J.now, J.slips); await W.show(J.now, J.slips, x); if (!W.root.isConnected) return; busy = false; go.disabled = false;
      if (!x.error && same(x.value, J.want)) { r.right(); r.add(falls ? 1 : 2); flutterAt(W.root.querySelector('.nw-column'), 8, 0.8); r.say('Exactly. That’s your own reducer: a small function that’s called every time a node returns something for this field.'); sw.forEach((b) => { b.disabled = true; }); go.disabled = true; return r.next(n + 1 < OWN.length ? 'Next field' : 'Finish', () => (n + 1 < OWN.length ? own(n + 1) : r.end(12, 'You know your reducers!', 'No more errors', 'If several nodes write to one field at the same time, the field needs a reducer. Add to a list, add up, compare, or write your own function.'))); }
      falls++; r.wrong(); r.say(!on.has('glue') ? 'The old lines are gone. Without adding, only what’s new stays.' : x.error ? 'An error. Look at the rule again.' : `Now it says: ${listed(x.value).map((t) => `“${t}”`).join(', ')}. ${new Set(x.value).size < x.value.length ? 'Something is there twice.' : x.value.length > J.want.length ? 'That’s too much for the screen.' : 'Something is missing.'}`);
    }, 'go'); r.show(h('div', { class: 'nw-pack' }, h('div', { class: 'nw-choice', role: 'group', 'aria-label': 'Parts of your reducer' }, h('small', { text: 'What should your reducer do? You can switch on several things.' }), h('div', {}, sw)), W.root, wanted(J.want), h('div', { class: 'row', style: 'margin:0' }, go), page)); r.stage.solve = (keys) => { PARTS.forEach(([k], i) => { if (on.has(k) !== keys.includes(k)) sw[i].click(); }); go.click(); };
  };
  job(0);
}
