// LangChain & LangGraph, level 5: structured output. A real model filled in every one of the 27 possible forms for four tips (tools/make_news_talk.py). Plain code checked them.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble } from '../parts.js';
import { choice, says, bar, slip } from '../bits.js';
import { pic, room, tag, cross } from '../draw.js';

const load = () => (load.once ||= fetch('data/news-frame.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { load.once = null; throw e; }));
const FIELDS = ['time', 'place', 'sure'], TYPES = { time: [['any text', 'str'], ['HH:MM', '"HH:MM"'], ['HH:MM or empty', '"HH:MM" | None']], place: [['any text', 'str'], ['one of 4 places', 'Place'], ['one of 4, or empty', 'Place | None']], sure: [['any text', 'str'], ['a whole number', 'int'], ['a number from 1 to 5', '1 to 5']] };
const shown = (v) => (v === null ? 'empty' : v === undefined ? '–' : String(v));

/* ---------- a form in its metal frame ---------- */
function form(tip) {
  const cells = Object.fromEntries(FIELDS.map((f) => [f, h('b')])), note = h('p', { class: 'err' }), root = h('li', { class: 'nw-form' }, h('p', { class: 'tip', text: `“${tip}”` }), h('dl', {}, FIELDS.map((f) => h('div', { 'data-f': f }, h('dt', { text: f }), h('dd', {}, cells[f])))), note);
  return { root, cells, clear() { FIELDS.forEach((f) => { cells[f].textContent = ''; cells[f].className = ''; cells[f].parentElement.parentElement.className = ''; }); note.textContent = ''; root.classList.remove('good', 'never'); }, async run(tries) {
    for (const [i, [data, bad]] of tries.entries()) { if (!root.isConnected) return; for (const f of FIELDS) { const v = data?.[f], b = cells[f], no = bad.some((x) => x.startsWith(f)); b.textContent = shown(v); b.className = v === null ? 'none' : ''; b.parentElement.parentElement.className = no ? 'bad' : ''; } play(bad.length ? 'bad' : 'tap'); await press(root.querySelector('dl'), 0); if (bad.length) { note.textContent = `Try ${i + 1}: ${bad.join(' ')}`; await tremble(root, 3, 4); await hold(7); } }
    const last = tries.at(-1)[1]; root.classList.add(last.length ? 'never' : 'good'); if (last.length) note.textContent = `Given up after ${tries.length} tries. ${last[0]}`; else note.textContent = tries.length > 1 ? `It fits on try ${tries.length}.` : '';
  } };
}
// what the machines in the printing room can do with it
const MACHINE = { time: (v) => (v === null ? ['no clock time, left out', 'ok'] : /^\d\d:\d\d$/.test(v) ? [v, 'ok'] : [`“${v}”?`, 'jam']), place: (v, places) => (v === null ? ['no pin', 'ok'] : places.includes(v) ? [`pin: ${v}`, 'ok'] : [`“${v}”?`, 'jam']), sure: (v) => (Number.isInteger(v) && v >= 1 && v <= 5 ? ['★'.repeat(v) + '☆'.repeat(5 - v), 'ok'] : Number.isInteger(v) ? [`${v} of 5 stars?`, 'jam'] : [`“${String(v).slice(0, 26)}”?`, 'jam']) };

export async function build(root) {
  const d = await load();
  root.append(top('frame', { title: ['Structured', 'output'], lede: 'Structured output means that the model doesn’t answer with a text, but with fixed fields that your program can use.', who: ['otto', 'Otto Block'], quote: 'My program can’t do anything with “maybe a bit later”.', brief: [
    ['What does it do?', 'You say which fields you want, for example a time, a place and a number from 1 to 5. The model fills them in, and LangChain checks if they’re allowed.'],
    ['Why do we use it?', 'A program can’t save “around eleven, near the harbour, I think”. It needs `time: 22:55` and `place: Harbour`, and it needs them in the same form every time.'],
    ['How do we use it?', 'Describe the fields in a class, with Pydantic in Python or Zod in TypeScript. Give it to `create_agent` as `response_format`. If a field is wrong, the model gets the error and tries again.'],
  ], tryit: 'Readers write what they saw. Let the model answer once in sentences and once in fields, and compare.', inside: tryIt(d) }), sheet(
    newWords('structured output', 'schema', 'validation', 'json text'), movie('frame', 37),
    block('Fields instead of sentences', ['A model likes to answer in sentences. That’s nice for people and useless for a program. With [[structured output]], you get exactly the fields you asked for.'], flow('How the fields get filled in', [
      ['You describe the fields: the name, the type, and which values are allowed. That’s the [[schema]]', pic('A form', tag(82, 50, 'time', false, 20) + tag(204, 50, 'HH:MM', true, 20) + tag(82, 88, 'place', false, 20) + tag(204, 88, 'one of 4', true, 20) + tag(82, 126, 'sure', false, 20) + tag(204, 126, '1 to 5', true, 20))],
      ['The model fills them in, and **plain code** checks every field', pic('The check', room(150, 78, 'frame', 'does it fit?', 122))],
      ['If a value isn’t allowed, the model gets the error message and tries again', pic('Once more', tag(150, 56, 'must be from 1 to 5, but it is 10', false, 16) + tag(150, 114, 'sure: 5', true, 28))],
    ])),
    game({ id: 'frame-type', title: 'Set the rules for each field', how: 'Decide what each field allows. Then four real messages go through. All answers are recorded, with every failed try.', start: (api) => type(api, d) }),
    block('The same thing in code', ['You write the schema once, as a class (Python) or with Zod (TypeScript). `create_agent` does the rest: it tells the model about the fields, checks the answer, and sends errors back.'], code({
      py: `from typing import Literal
from pydantic import BaseModel, Field
from langchain.agents import create_agent

class Tip(BaseModel):
    time: str | None = Field(description="HH:MM, or empty if the tip doesn't say",
                             pattern=r"^\\d\\d:\\d\\d$")
    place: Literal["Fold Street", "Harbour", "Glue factory", "School"] | None
    sure: int = Field(ge=1, le=5, description="How sure the reader is")

reader = create_agent(model="ollama:llama3.1", response_format=Tip)

result = reader.invoke({"messages": [{"role": "user", "content": letter}]})
tip = result["structured_response"]        # a real Tip, not a text
print(tip.place)`,
      ts: `import { z } from "zod";
import { createAgent } from "langchain";

const Tip = z.object({
  time: z.string().regex(/^\\d\\d:\\d\\d$/).nullable()
    .describe("HH:MM, or null if the tip doesn't say"),
  place: z.enum(["Fold Street", "Harbour", "Glue factory", "School"]).nullable(),
  sure: z.number().int().min(1).max(5).describe("How sure the reader is"),
});

const reader = createAgent({ model: "ollama:llama3.1", responseFormat: Tip });

const result = await reader.invoke({ messages: [{ role: "user", content: letter }] });
const tip = result.structuredResponse;     // a real object, not a text
console.log(tip.place);`,
    }, 'The schema')),
    block('Two ways to get there', null, table(['', 'What it does', 'When'], [
      ['`ProviderStrategy`', 'The maker of the model makes sure that only fitting answers can come out', 'If the model can do it. LangChain chooses it by itself then'], ['`ToolStrategy`', 'The schema is offered to the model like a tool. If something is wrong, it gets the error and tries again', 'For all other models that can use tools'],
    ]), 'Both only make sure that the form is right. Whether the content is true is a different question.'),
    interviewed('frame'), block('Three quick questions', null, questions('frame', [
      { q: 'A message names no place. But your schema says: “place: one of these four”, and empty isn’t allowed. What will the model do?', a: 1, pic: pic('Four places', tag(84, 60, 'Fold Street', false, 18) + tag(222, 60, 'Harbour', false, 18) + tag(84, 112, 'School', false, 18) + tag(222, 112, 'Glue factory', false, 18)), o: ['Leave the field empty', 'Probably choose one that nobody named', 'Stop with an error'], why: 'In our recording, it wrote “Fold Street”. If you don’t allow “I don’t know”, you get something made up.' },
      { q: 'The answer fits the schema perfectly. Is it right, then?', a: 2, pic: pic('A time', tag(150, 84, '10:55', true, 44)), o: ['Yes, that’s what the schema is for', 'Yes, if the model is big enough', 'Not necessarily. Only the form was checked'], why: '10:55 fits into “HH:MM”. But the reader meant the evening. You have to check the content separately.' },
      { q: 'The model fails at one field again and again. What do you look at first?', a: 0, pic: pic('A box', tag(150, 60, 'sure: ???', true, 28) + cross(150, 122, 0.7)), o: ['Whether the message contains this information at all', 'Whether three tries are enough, or thirty', 'Whether the model needs a firmer tone'], why: 'If nobody said how sure they are, no number fits. Allow “empty”, or explain the field better in `description`.' },
    ])), source(`The tips are made up. The answers are real: ${d.model} filled in all 27 forms on our own computer. Up to three tries each, with plain code as the checker.`)));
}

/* ---------- try it: a sentence or a form ---------- */
function tryIt(d) {
  const ids = Object.keys(d.tips), names = { roof: 'Fold Street', tram: 'The tram', dream: 'The scissors', guard: 'The guard' }, s = says('Choose a message, and let the model read it for your program.'), out = h('div', { class: 'nw-machine no-voice' }), box = h('ol', { class: 'nw-forms one no-voice' }); let busy = false; const reset = () => { out.replaceChildren(); box.replaceChildren(); }, tip = choice('Which message?', ids.map((i) => [i, names[i]]), 'tram', () => { reset(); s.say(`“${d.tips[tip.value]}”`); }), how = choice('How does the model answer?', [['free', 'In sentences'], ['form', 'In fields']], 'free', reset);
  const go = btn('Read the message', async () => {
    if (busy) return; busy = true; go.disabled = true; reset(); const id = tip.value; if (how.value === 'free') { const t = h('p', { class: 'nw-free', text: d.free[id].replace(/\*\*?/g, '').replace(/\s+/g, ' ') }); box.append(h('li', {}, t)); await press(t, -0.4); await hold(5); const e = h('p', { class: 'jam', text: 'ERROR! The program found a sentence and stopped.' }); out.append(e); play('bad'); await tremble(out, 7, 5); s.say('A person understands it at once. A program would have to guess where the time is in all these words, and the sentence looks different every time.'); } else { const f = form(d.tips[id]); box.append(f.root); await f.run(d.runs[`222-${id}`]); if (!f.root.isConnected) return; const last = d.runs[`222-${id}`].at(-1)[0]; for (const k of FIELDS) { const e = h('p', { class: 'fine', text: `${k}: ${MACHINE[k](last[k], d.places)[0]}` }); out.append(e); play('tap'); await press(e, 0); } s.say(d.runs[`222-${id}`].length > 1 ? '“Ten out of ten” didn’t fit at first: only 1 to 5 is allowed. The model got the error message and repaired it.' : id === 'dream' ? 'No time, no place: two fields stay empty, and that’s right. The reader didn’t say anything about them.' : 'Three fields, three values. The program doesn’t have to guess.'); } if (!box.isConnected) return; busy = false; go.disabled = false;
  }, 'go'); s.say(`“${d.tips.tram}”`); return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-two' }, tip.root, how.root), bar(go), h('div', { class: 'nw-two' }, box, out), s.root);
}

/* ---------- the game ---------- */
function type(api, d) {
  const r = rounds(api, 3), ids = Object.keys(d.tips);
  const drums = (pick, open, change) => { const root = h('div', { class: 'nw-drums no-voice' }); root.append(...FIELDS.map((f, i) => { const b = h('button', { type: 'button', disabled: !open.includes(f), 'aria-label': `${f}: ${TYPES[f][pick[i]][0]}. Tap to change`, onclick: async () => { if (root.lock) return; pick[i] = (pick[i] + 1) % 3; play('tap'); label.textContent = TYPES[f][pick[i]][0]; b.setAttribute('aria-label', `${f}: ${TYPES[f][pick[i]][0]}. Tap to change`); change(); await press(label, 0); } }), label = h('span', { text: TYPES[f][pick[i]][0] }); b.append(h('small', { text: f }), label); root[f] = (n) => { pick[i] = n; label.textContent = TYPES[f][n][0]; }; return b; })); return root; };
  const night = ({ n, name, text, start, open, machines, check, good, next }) => {
    r.part(n, name, text); const pick = [...start]; let falls = 0, busy = false; const F = Object.fromEntries(ids.map((i) => [i, form(d.tips[i])])), out = slip(), results = h('ul', { class: 'nw-results no-voice' }), D = drums(pick, open, () => { out.hide(); results.replaceChildren(); ids.forEach((i) => F[i].clear()); });
    const go = btn('Send the four messages', async () => {
      if (busy) return; busy = D.lock = true; go.disabled = true; out.hide(); results.replaceChildren(); ids.forEach((i) => F[i].clear()); const key = pick.join(''); for (const i of ids) await F[i].run(d.runs[`${key}-${i}`]); if (!results.isConnected) return; const data = Object.fromEntries(ids.map((i) => [i, d.runs[`${key}-${i}`].at(-1)])); let jams = 0;
      for (const i of ids) for (const f of machines) { const [v, bad] = data[i]; const [t, st] = bad.length ? ['nothing arrived', 'jam'] : MACHINE[f](v[f], d.places); if (st === 'jam') jams++; const li = h('li', { class: st, text: t }); results.append(li); play(st === 'jam' ? 'bad' : 'tap'); await press(li, 0); }
      const e = check(data, jams, pick); if (!e) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(results, 9, 0.8); r.say(good); r.next(n < 3 ? 'Next part' : 'Finish', next); return; } falls++; r.wrong(); out.show('Not yet', e[0], e[1]); busy = D.lock = false; go.disabled = false;
    }, 'go'); r.show(h('div', { class: 'nw-lay' }, D, bar(go), h('ol', { class: 'nw-forms no-voice' }, ids.map((i) => F[i].root)), results, out.root)); r.stage.solve = (list) => { FIELDS.forEach((f, i) => D[f](list[i])); go.click(); };
  };
  const one = () => night({ n: 1, name: 'Part 1: a number', text: 'The first program shows one to five stars: how sure is the reader? Only the rule for `sure` can be changed now. Which one works?', start: [2, 2, 0], open: ['sure'], machines: ['sure'],
    check: (x, jams, p) => (!jams ? null : p[2] === 0 ? ['“I would bet my hat on it.”', 'Any text is allowed, so the model simply copies the sentence. The program can’t turn a hat into stars.'] : ['100 of 5 stars', 'They are numbers, but everybody uses another scale: 5, 10 or 100. Say how far it goes.']), good: 'One reader said “ten out of ten”. The check sent it back, and on the second try it was a 5.', next: two });
  const two = () => night({ n: 2, name: 'Part 2: a time and a place', text: 'Now the program also needs a time and a place on the map. Set the rules for `time` and `place`. **Read what comes out.** One reader named neither a time nor a place.', start: [0, 0, 2], open: ['time', 'place'], machines: ['time', 'place'],
    check: (x, jams, p) => { const v = x.dream; if (v[1].length) return ['Three tries, and it still doesn’t fit', 'The reader with the scissors named no time. Your schema demands one anyway.']; if (jams) return ['The program has stopped', 'Somewhere there’s still a sentence where a time or one of the four places should be.']; if (v[0].place) return [`A pin in “${v[0].place}”?`, 'Look at the message with the huge scissors: **nobody named a place there.** The schema didn’t allow an empty field, so the model made something up.']; if (!/^\d\d:\d\d$/.test(x.roof[0].time)) return ['Not a time', 'The program needs HH:MM.']; return null; }, good: 'Everything fits, and what nobody knows stays **empty**. An honest gap is better than an invented place.', next: three });
  const three = () => {
    r.part(3, 'Part 3: it fits, but is it true?', 'Best rules, all four messages fit. But the check only looks at the **form**. Compare every field with its message. **Two fields are wrong.** Tap them.'); const F = Object.fromEntries(ids.map((i) => [i, form(d.tips[i])])), out = slip(), found = new Set(); let falls = 0; const WRONG = { 'roof-time': ['10:55', 'The reader meant the evening: 22:55. The schema allows both, so nobody noticed.'], 'dream-sure': ['A number out of nowhere', 'The reader never said how sure they are. This field isn’t allowed to stay empty, so the model chose something.'] };
    const tap = async (id, f, cell) => { const k = `${id}-${f}`; if (found.has(k) || found.size === 2) return; if (WRONG[k]) { found.add(k); cell.className = 'caught'; r.right(); out.show('Caught!', WRONG[k][0], WRONG[k][1]); if (found.size === 2) { r.add(Math.max(1, 3 - falls)); flutterAt(out.root, 9, 0.8); r.say('You can check some of it with a line of your own code, for example: “messages about tonight are later than 18:00”. The rest is for a person, or for tests.'); r.next('Finish', () => r.end(9, 'It fits, and it’s true!', 'The program runs', 'Give the model a schema, allow “I don’t know”, and remember: the form can be right and the content wrong.')); } return; } falls++; r.wrong(); await tremble(cell, 3, 3); out.show('This one is right', `${f}: ${shown(d.runs[`222-${id}`].at(-1)[0][f])}`, 'Read the message again: it says just that.'); };
    r.show(h('div', { class: 'nw-lay' }, h('ol', { class: 'nw-forms tap no-voice' }, ids.map((i) => F[i].root)), out.root)); ids.forEach((i) => { const data = d.runs[`222-${i}`].at(-1)[0]; F[i].root.classList.add('good'); F[i].root.querySelectorAll('dl > div').forEach((c) => { const f = c.dataset.f; F[i].cells[f].textContent = shown(data[f]); if (data[f] === null) F[i].cells[f].className = 'none'; c.tabIndex = 0; c.setAttribute('role', 'button'); c.addEventListener('click', () => tap(i, f, c)); c.addEventListener('keydown', (e) => { if (e.key === 'Enter') tap(i, f, c); }); }); }); r.stage.solve = (k) => { const [i, f] = k.split('-'); tap(i, f, F[i].root.querySelector(`[data-f=${f}]`)); };
  };
  one();
}
