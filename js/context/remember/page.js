// Context engineering, level 15: what's worth remembering. Our own test: tools/context_memory.py (remember). The three kinds of memory for agents: Sumers and others, "Cognitive Architectures for Language Agents", 2023.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, load, usual } from '../parts.js';
import { play15 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

const n = (m) => [...m].filter((x) => x === 'r').length;
export async function build(root) {
  const d = await load('remember'), line = (name, g, k, what) => [name, `${n(d.a[`${g}|`][1])} of 3`, `**${n(d.a[`${g}|${k}`][1])} of 3**`, what];
  root.append(top('remember', { lede: 'A good waiter remembers that you can’t eat nuts. That you were wearing a red coat last week, they can safely forget.', inside: tryit(d) }), sheet(
    movie('remember', 'What’s worth remembering', 47),
    newWords('memory across chats', 'fact memory', 'experience memory', 'rule memory'),
    block('Beyond one conversation', ['**Long-term memory** is a store outside the model: a database, or a folder with files. After a conversation, the application saves what will be useful later. At the next one, it loads the entries that fit into the context. The model itself learns nothing from this, it only reads.']),
    block('Three kinds', null, props('Three kinds of long-term memory', [
      ['book', 'Facts (semantic memory)', 'What’s true about somebody or something.', 'Ada Quill needs a wheelchair space.'],
      ['oldscroll', 'Experiences (episodic memory)', 'What happened, and how it turned out.', 'Empty pages: the paper roll was in the wrong way round.'],
      ['seal', 'Rules (procedural memory)', 'How something should be done.', 'End every message with “Your Lantern Theatre”.'],
    ])),
    block('What we measured', ['Llama 3.1 (8B) answered guests who came back a week later, three times each. Once without an entry, and once with it:'], table(['The guest', 'Without', 'With', 'What the entry says'], [line('Ada Quill wants a ticket', 'ada', 'wheel', 'Needs a wheelchair space'), line('Mira Sand asks how the tickets get there', 'mira', 'post', 'By post, there’s no printer'), line('Tess Vale wants to come “as always”', 'tess', 'class', 'Every January, with a class'), line('The printer prints empty pages', 'desk', 'fix', 'The paper roll, shiny side down')]), P(`Bad entries also show. We saved that Tom Reed was late once. A week later, the model wrote: “${d.tardy}”`)),
    block('Four questions before you save', null, table(['Question', 'If not'], [
      ['Is it still true next month?', 'It belongs in the notes for today'],
      ['Will it change an answer?', 'Leave it out. It only makes the right entries harder to find'],
      ['Do we know it, or do we guess?', 'Don’t save guesses. The model treats them as facts'],
      ['May we save it?', 'Health, money and other private things only with a reason and permission. Laws such as the GDPR set limits'],
    ])),
    block('How it looks in code', ['Every entry gets a source and a date. Later, you can check where it comes from, and find it again to delete it.'], code({ py: PY, ts: TS }, 'Save an entry')),
    play15(),
    block('Three quick questions', null, questions('remember', [
      { q: 'Which of these belongs in long-term memory?', pic: svg('A drawer with entries', thing('drawer', 160, 162, 104, 146)), o: ['“Is ten minutes late today”', '“Always needs a wheelchair space”', '“Seems to be in a bad mood”'], a: 1, why: 'It’s still true next time, it changes the answer, and it isn’t a guess.' },
      { q: 'An agent has found out why the printer stops. What kind of memory is that?', pic: svg('An old scroll next to the machine', robot(90, 164, 150, 'speak'), thing('oldscroll', 220, 160, 90)), o: ['An experience, episodic memory', 'It’s part of the training', 'None, it’s only luck'], a: 0, why: 'It happened, and it had a result. Next time, the agent can look it up instead of trying everything again.' },
      { q: 'Does a model get better at its work through long-term memory?', pic: svg('The machine reads', robot(160, 164, 150, 'read')), o: ['Yes, its weights change', 'The model stays the same, it only reads more', 'Only at night'], a: 1, why: 'The entries are loaded into the context. Take them away, and it knows nothing about them.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, three runs for each guest and each choice, December 2026. For each guest, only the entries about them are loaded, and the rule for all. Claude read the answers. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: a guest comes back, with and without an entry */
function tryit(d) {
  const S = stage({ sign: 'Long-term memory' }), says = h('p', { class: 'ce-says' }), verdict = h('span', { class: 'ce-verdict' }), entry = h('p', { class: 'ce-protect' }), LIST = [['ada', 'wheel', 'Ada Quill'], ['mira', 'post', 'Mira Sand'], ['tom', 'late', 'Tom Reed']], ask = h('p'), who = h('small'); let g = 0, on = false, mine = 0;
  const people = LIST.map(([, , t], i) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => { g = i; show(); } })), tabs = [[false, 'Nothing saved'], [true, 'One entry']].map(([v, t]) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => { on = v; show(); } }));
  const show = async () => { const me = ++mine, [p, e, name] = LIST[g], [texts, m] = d.a[`${p}|${on ? e : ''}`]; people.forEach((b, i) => b.setAttribute('aria-pressed', String(i === g))); tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(on === !!i))); who.textContent = `${name} writes, a week later`; ask.textContent = d.visits[p]; entry.textContent = on ? d.saved[e][1] : 'The memory has nothing about this guest.'; S.count(on ? '1 entry' : 'empty'); S.put('e', on, { pic: 'drawer', name: name, place: 1 }); says.textContent = '…'; verdict.textContent = ''; verdict.className = 'ce-verdict'; const ok = n(m) > 1; await S.think(ok ? 'speak' : 'puzzled', 900); if (me !== mine) return; says.textContent = usual(texts, m); verdict.textContent = ok ? 'Good' : p === 'tom' ? 'Rude' : 'Doesn’t help'; verdict.className = `ce-verdict ${ok ? 'r' : 'w'}`; };
  show(); return [S, h('div', { class: 'ce-panel' }, h('div', { class: 'ce-ways no-voice' }, h('div', {}, people)), h('div', { class: 'ce-letter' }, who, ask), h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'What was saved last week' }), h('div', {}, tabs)), entry, h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says, verdict))];
}

const PY = `def remember(about, text, kind, source):
    """kind: 'fact', 'experience' or 'rule'"""
    if contains_private_data(text) and not has_permission(about):
        return "Not saved: private data needs permission."

    db.execute("""
        INSERT INTO memory (about, text, kind, source, saved_on)
        VALUES (?, ?, ?, ?, CURRENT_DATE)
    """, [about, text, kind, source])
    return "Saved."

remember(about="ada.quill",
         text="Uses a wheelchair, always needs a wheelchair space.",
         kind="fact", source="message of 26 December 2026")`;
const TS = `type Kind = "fact" | "experience" | "rule";

async function remember(about: string, text: string, kind: Kind, source: string) {
  if (containsPrivateData(text) && !(await hasPermission(about))) {
    return "Not saved: private data needs permission.";
  }
  await db.query(
    \`INSERT INTO memory (about, text, kind, source, saved_on)
     VALUES ($1, $2, $3, $4, CURRENT_DATE)\`,
    [about, text, kind, source]);
  return "Saved.";
}

await remember("ada.quill",
  "Uses a wheelchair, always needs a wheelchair space.",
  "fact", "message of 26 December 2026");`;
