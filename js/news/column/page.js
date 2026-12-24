// LangChain & LangGraph, level 9: reducers. Two rooms write into the same pocket at the same time. What happens then is decided by the real LangGraph.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, T, play, flutterAt, hold, carry, press, from, tremble } from '../parts.js';
import { lib } from '../board.js';
import { pic, room, pipe, tag, cross } from '../draw.js';

const WHO = [['ida', 'Ida'], ['otto', 'Otto']];
// both rooms write into one pocket at once. rule: { reducer, default } or null. slips: [Ida's, Otto's], undefined: hands back nothing
async function both(rule, start, slips) {
  const { StateGraph, Annotation, START, END } = await lib(), g = new StateGraph(Annotation.Root({ column: rule ? Annotation(rule) : Annotation() })); slips.forEach((v, i) => g.addNode(WHO[i][0], () => (v === undefined ? {} : { column: v })).addEdge(START, WHO[i][0]).addEdge(WHO[i][0], END));
  try { return { value: (await g.compile().invoke({ column: start })).column }; } catch (error) { return { error }; }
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
const slipOf = (error) => h('div', { class: 'nw-slip' }, h('small', { text: 'LangGraph says' }), h('code', { text: error.message.split('\n')[0] }), T('Two rooms wrote into `column` in the same step, and the pocket has no rule for that. LangGraph doesn’t guess. It stops.'));

export async function build(root) {
  lib().catch(() => {});
  root.append(top('column', { title: ['Two stories,', 'one column'], lede: 'Ida and Otto finish at the same moment. Both run to the wall, and both want the same column. Who wins?', who: ['otto', 'Otto Block'], quote: 'One column. Two headlines. And nobody told me what to do.', inside: tryIt() }), sheet(
    newWords('state reducer', 'graph state', 'parallel steps'), movie('column', 19),
    block('A pocket needs a rule', ['As long as rooms work one after the other, a simple pocket is enough: the last one wins. But if two rooms work [[parallel steps|at the same time]], there is no last one. Then the pocket needs a small function that says how old and new come together. It’s called a [[state reducer|reducer]].'], flow('What a pocket can do', [
      ['**No rule:** one after the other is fine, at the same time is an error', pic('Two slips crash', tag(92, 84, 'HOLE!', true, 27, -14) + tag(206, 84, 'KITE!', false, 27, 12) + cross(150, 130))],
      ['**Glue it on:** the list gets longer, and nothing is lost', pic('Three strips in a column', tag(150, 44, 'night bus', false, 23, -1) + tag(150, 84, 'hole in the sky', true, 23, 1) + tag(150, 124, 'kite on roof', true, 23, -1))],
      ['**Your own function:** add up, keep the bigger one, throw out doubles', pic('A sum', tag(80, 84, '12', false, 38, -4) + tag(150, 84, '+ 3', true, 30, 3) + tag(222, 84, '+ 5', true, 30, -2))],
    ])),
    game({ id: 'column-rules', title: 'The glue machine', how: 'Every pocket of the folder gets its own rule. Set the machine, let Ida and Otto write at the same time, and see if the column looks as Mrs. Bold wants it.', start: machine }),
    block('The same thing in code', ['The rule stands right next to the pocket. In Python you write it with `Annotated`, in TypeScript as `reducer`. LangGraph calls it with what’s in the pocket, and with what a room hands back.'], code({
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
    }, 'pockets'), T('For the messages of a chat there’s a ready-made rule, `add_messages`. It glues new messages on, and if one has the same id as an old one, it replaces it.')),
    block('Which rule for which pocket?', null, table(['The pocket', 'A good rule'], [
      ['Only one room ever writes in it', 'None. Keep it simple'], ['Several rooms collect something: finds, answers, errors', 'Glue lists together. Every room hands back a **list**, even with one thing in it'], ['Something is counted: tries, costs, words', 'Add up. Every room hands back only what is **new**, not the total'], ['You want to empty a list again', 'Not with an empty list: gluing on nothing changes nothing. Hand back `Overwrite([])`'],
    ])),
    block('Three quick questions', null, questions('column', [
      { q: 'Two rooms write “headline” in the same step. The pocket has no rule. What happens?', a: 2, pic: pic('Two tubes into one room', pipe('M88 42C150 42 150 86 206 86') + pipe('M88 130C150 130 150 86 206 86') + room(56, 42, 'runners', '', 66) + room(56, 130, 'writers', '', 66) + room(242, 86, 'column', '', 78)), o: ['The faster room wins', 'Both headlines are kept', 'LangGraph stops with an error'], why: 'It would be luck who comes first. An error is better than a paper that’s different every night.' },
      { q: 'The pocket “letters” adds up. It says 20, and a room found 3 more. What does it hand back?', a: 0, pic: pic('A number in the pocket', tag(110, 84, '20', false, 46, -3) + tag(206, 84, '+ ?', true, 40, 4)), o: ['3', '23', 'Nothing'], why: 'The rule does the adding. If the room hands back 23, the pocket says 43.' },
      { q: 'A pocket glues lists together. How do you empty it?', a: 1, pic: pic('A long list', [28, 56, 84, 112, 140].map((y, i) => tag(150, y, ['gold', 'kite', 'ladder', 'glue', 'clock'][i], i % 2 === 0, 18, i % 2 ? 1 : -1)).join('')), o: ['Hand back an empty list', 'Hand back `Overwrite([])`'.replace(/`/g, ''), 'You can’t'], why: 'An empty list is glued on, and nothing changes. Overwrite goes past the rule.' },
    ])),
    source('What happens at the column is decided by the real LangGraph in your browser. The headlines are made up.')));
}

const GLUE = { reducer: (a, b) => a.concat(b), default: () => [] }, ADD = { reducer: (a, b) => a + b, default: () => 0 }, BIG = { reducer: (a, b) => (String(b).length > String(a).length ? b : a), default: () => '' }, MAX = { reducer: (a, b) => Math.max(a, b), default: () => 0 };
function tryIt() {
  const START = 'NIGHT BUS ON TIME', SLIPS = ['HOLE IN THE SKY', 'KITE FOUND ON ROOF'], W = wall('headline'), says = h('p', { class: 'nw-says', role: 'status' }), say = (t) => says.replaceChildren(...T(t).childNodes), note = h('div'); let rule = 'none', busy = false; const seen = new Set();
  const RULES = [['none', 'No rule'], ['glue', 'Glue it on'], ['big', 'Keep the longer one']], make = { none: () => both(null, START, SLIPS), glue: () => both(GLUE, [START], SLIPS.map((x) => [x])), big: () => both(BIG, START, SLIPS) }, reset = () => { W.set(START); W.offer(SLIPS); note.replaceChildren(); };
  const picks = RULES.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(k === rule), onclick: () => { if (busy) return; rule = k; picks.forEach((p, i) => p.setAttribute('aria-pressed', String(RULES[i][0] === k))); play('tap'); reset(); say('Ready. Let both write at the same time.'); } }, t));
  const go = btn('Both write now!', async () => {
    if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => { p.disabled = true; }); reset(); say('Ready, steady, …'); await hold(4); const r = await make[rule](); await W.show(START, SLIPS, r); if (!W.root.isConnected) return; busy = false; go.disabled = false; picks.forEach((p) => { p.disabled = false; }); seen.add(rule);
    if (r.error) { if (!/InvalidUpdate/.test(r.error.name)) console.error(r.error); const s = slipOf(r.error); note.replaceChildren(s); press(s, -0.5); say('Both slips are on the floor, and the column looks as it did before. No headline at all is better than one that depends on luck.'); } else { play('good'); say(rule === 'glue' ? 'All three are there. Nobody had to win. That’s the rule you’ll need most often.' : 'The longest headline stays, the others fall down. A strange rule, but it’s yours: any function will do.'); }
    if (seen.size === 3) say('You’ve seen all three. A pocket without a rule is fine, as long as only one room writes at a time.');
  }, 'go'); reset(); say('There’s an old headline in the column. Ida and Otto each bring a new one. The pocket has no rule yet.');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': 'What’s the rule for this pocket?' }, h('small', { text: 'What’s the rule for this pocket?' }), h('div', {}, picks)), W.root, h('div', { class: 'row', style: 'margin:0' }, go), says, note);
}

/* ---------- the game ---------- */
const JOBS = [
  { pocket: 'headlines', now: ['NIGHT BUS ON TIME'], slips: [['HOLE IN THE SKY'], ['SCISSORS GONE']], want: ['NIGHT BUS ON TIME', 'HOLE IN THE SKY', 'SCISSORS GONE'], ok: 'glue', ask: 'All headlines of the night, none may be lost.', yes: 'Glued on. Both rooms handed back a list with one headline, and the rule put the lists together.' },
  { pocket: 'letters', now: 12, slips: [3, 5], want: 20, ok: 'add', ask: 'How many letters came in tonight? Ida has 3 new ones, Otto 5.', yes: '12 and 3 and 5. Each room only says what’s new, and the rule does the sum.' },
  { pocket: 'noise', now: 40, slips: [62, 55], want: 62, ok: 'max', ask: 'The loudest bang of the night, in decibels.', yes: 'Whoever measured more wins. It doesn’t matter who comes first.' },
  { pocket: 'signed_by', now: 'nobody', slips: [undefined, 'Mrs. Bold'], want: 'Mrs. Bold', ok: 'none', ask: 'Who has signed? Only Otto knows, and only he writes in this pocket.', yes: 'Only one room writes here, so the pocket needs no rule. Keep it simple.' },
];
const RULES = [['none', 'No rule'], ['glue', 'Glue lists'], ['add', 'Add up'], ['max', 'Keep the bigger']], REAL = { none: null, glue: { reducer: (a, b) => [].concat(a, b), default: () => [] }, add: ADD, max: MAX };
const PARTS = [['glue', 'Glue new things on'], ['once', 'Throw out doubles'], ['three', 'Keep only the last three']];
const OWN = [
  { pocket: 'finds', now: ['gold paper', 'kite'], slips: [['kite'], ['ladder']], want: ['gold paper', 'kite', 'ladder'], ok: ['glue', 'once'], ask: 'A list of everything that was found. Ida and Otto often find the same thing, but it should be there only once.' },
  { pocket: 'ticker', now: ['23:10 dark', '23:40 still dark', '00:15 very dark'], slips: [['01:05 kite!'], ['01:06 ladder!']], want: ['00:15 very dark', '01:05 kite!', '01:06 ladder!'], ok: ['glue', 'three'], ask: 'The board outside has room for three lines. The newest ones should stay.' },
];
const ownRule = (on) => ({ reducer: (a, b) => { let l = on.has('glue') ? a.concat(b) : [...b]; if (on.has('once')) l = [...new Set(l)]; if (on.has('three')) l = l.slice(-3); return l; }, default: () => [] });
const ownCode = (on) => ({ py: ['def rule(old, new):', `    items = ${on.has('glue') ? 'old + new' : 'new'}`, ...(on.has('once') ? ['    items = list(dict.fromkeys(items))'] : []), ...(on.has('three') ? ['    items = items[-3:]'] : []), '    return items'].join('\n'), ts: ['const rule = (old, fresh) => {', `  let items = ${on.has('glue') ? '[...old, ...fresh]' : '[...fresh]'};`, ...(on.has('once') ? ['  items = [...new Set(items)];'] : []), ...(on.has('three') ? ['  items = items.slice(-3);'] : []), '  return items;', '};'].join('\n') });
function machine(api) {
  const r = rounds(api, 2);
  const wanted = (v) => h('div', { class: 'nw-want no-voice' }, h('small', { text: 'Mrs. Bold wants' }), h('ol', {}, listed(v).map((x) => h('li', { text: String(x) }))));
  const job = (n) => {
    const J = JOBS[n], W = wall(J.pocket), note = h('div'), stampAt = h('p', { class: 'nw-count no-voice', text: `Pocket ${n + 1} of ${JOBS.length}` }); let rule = '', falls = 0, busy = false; r.part(1, 'Part 1: one lever, four rules', J.ask); W.set(J.now); W.offer(J.slips);
    const lever = RULES.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': 'false', onclick: () => { if (busy) return; rule = k; lever.forEach((b, i) => b.setAttribute('aria-pressed', String(RULES[i][0] === k))); go.disabled = false; play('tap'); } }, t));
    const go = btn('Both write now!', async () => {
      if (busy || !rule) return; busy = true; go.disabled = true; note.replaceChildren(); W.set(J.now); W.offer(J.slips); const x = await both(REAL[rule], J.now, J.slips).catch((error) => ({ error })); await W.show(J.now, J.slips, x); if (!W.root.isConnected) return; busy = false; go.disabled = false;
      if (!x.error && same(x.value, J.want)) { r.right(); r.add(falls ? 1 : 2); flutterAt(W.root.querySelector('.nw-column'), 8, 0.8); r.say(J.yes); lever.forEach((b) => { b.disabled = true; }); go.disabled = true; return r.next(n + 1 < JOBS.length ? 'Next pocket' : 'Go on', () => (n + 1 < JOBS.length ? job(n + 1) : own(0))); }
      falls++; r.wrong(); if (x.error) { const s = slipOf(x.error); note.replaceChildren(s); press(s, -0.5); r.say('A crash at the column. This pocket needs a rule.'); } else r.say(`Now the pocket says “${listed(x.value).join(', ')}”. Mrs. Bold wants “${listed(J.want).join(', ')}”. Try another rule.`);
    }, 'go'); go.disabled = true; r.show(stampAt, h('div', { class: 'nw-pack' }, h('div', { class: 'nw-choice', role: 'group', 'aria-label': 'Rule' }, h('div', {}, lever)), W.root, wanted(J.want), h('div', { class: 'row', style: 'margin:0' }, go), note)); r.stage.solve = (k) => { lever[RULES.findIndex(([x]) => x === k)].click(); go.click(); };
  };
  const own = (n) => {
    const J = OWN[n], W = wall(J.pocket), on = new Set(), page = code(ownCode(on), 'Your rule'); let falls = 0, busy = false; r.part(2, 'Part 2: build your own rule', J.ask); W.set(J.now); W.offer(J.slips);
    const sw = PARTS.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': 'false', onclick: (e) => { if (busy) return; if (on.has(k)) on.delete(k); else on.add(k); e.currentTarget.setAttribute('aria-pressed', String(on.has(k))); page.show(ownCode(on)); play('tap'); } }, t));
    const go = btn('Both write now!', async () => {
      if (busy) return; busy = true; go.disabled = true; W.set(J.now); W.offer(J.slips); const x = await both(ownRule(on), J.now, J.slips); await W.show(J.now, J.slips, x); if (!W.root.isConnected) return; busy = false; go.disabled = false;
      if (!x.error && same(x.value, J.want)) { r.right(); r.add(falls ? 1 : 2); flutterAt(W.root.querySelector('.nw-column'), 8, 0.8); r.say('Exactly. That’s your own reducer: a small function, called every time a room hands something back.'); sw.forEach((b) => { b.disabled = true; }); go.disabled = true; return r.next(n + 1 < OWN.length ? 'Next pocket' : 'Finish', () => (n + 1 < OWN.length ? own(n + 1) : r.end(12, 'The machine glues like an expert!', 'No more crashes at the column', 'If several rooms write into one pocket at the same time, the pocket needs a rule. Glue, add, compare, or your own function.'))); }
      falls++; r.wrong(); r.say(!on.has('glue') ? 'The old lines are gone. Without glue, only what’s new stays.' : x.error ? 'A crash. Look at the rule again.' : `Now it says: ${listed(x.value).map((t) => `“${t}”`).join(', ')}. ${new Set(x.value).size < x.value.length ? 'Something is there twice.' : x.value.length > J.want.length ? 'That’s too much for the board.' : 'Something is missing.'}`);
    }, 'go'); r.show(h('div', { class: 'nw-pack' }, h('div', { class: 'nw-choice', role: 'group', 'aria-label': 'Parts of your rule' }, h('small', { text: 'What should your rule do? You can switch on several things.' }), h('div', {}, sw)), W.root, wanted(J.want), h('div', { class: 'row', style: 'margin:0' }, go), page)); r.stage.solve = (keys) => { PARTS.forEach(([k], i) => { if (on.has(k) !== keys.includes(k)) sw[i].click(); }); go.click(); };
  };
  job(0);
}
