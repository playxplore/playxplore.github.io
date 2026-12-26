// Context engineering, level 11: instructions only when needed. Our own test: tools/context_filters.py (labels, packs). Numbers about Agent Skills: Claude documentation. The 200 lines: documentation of Claude Code. Both read on 26 December 2026.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, slider, meter, load } from '../parts.js';
import { play11 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  const d = await load('skillbook'), hits = (k) => d.a[k][1].filter((x, i) => x === d.needs[i][1]).length, f = d.follow;
  root.append(top('skillbook', { lede: 'Every mistake adds a paragraph to the system prompt. After a year, it’s a book. But each request only needs one chapter.', inside: tryit(d) }), sheet(
    movie('skillbook', 'Instructions only when needed', 46),
    newWords('progressive disclosure', 'agent skill', 'router', 'system prompt'),
    block('First the list, then the chapter', ['The model always sees a short **list**: a name and one line for each set of instructions. It loads the full text only when it needs it. That’s called **progressive disclosure**.'], props('The three steps', [
      ['script', '1. The list', 'It’s always in the context, and it’s short.', 'Exchange: a guest wants to come on another evening'],
      ['book', '2. The instructions', 'They’re loaded when a request fits. The other chapters stay closed.', 'Ask for the order number first …'],
      ['drawer', '3. Details', 'Tables, templates, programs. They’re only opened if the instructions point to them.', 'the seating plan, a form letter'],
    ]), P('**Agent Skills** work like this. According to Anthropic, name and description need about 100 tokens for each skill, and the instructions should have fewer than 5,000.')),
    block('The label decides', ['The instructions can be perfect: if the label says nothing, nobody opens them. We changed only four of eight labels, and Llama 3.1 (8B) had to choose for eight requests:'], table(['The four labels', 'Right instructions loaded'], [['“Module 7”, “General”, “EDU-2”, “Section 4b”', `**${hits('0000')} of 8**`], ['“Everything about tickets”, “Feedback”, “Children”, “The building”', `${hits('1111')} of 8`], ['“Exchange: a guest wants to come on another evening”, and three more like this', `**${hits('2222')} of 8**`]]), P('A good label says **when** the instructions are needed, in words that a request would use.')),
    block('Do the instructions help at all?', ['Each set has one rule that nobody can guess, such as “ask for the number at the bottom left”. We checked whether the answer follows it:'], table(['In the context', 'Tokens', 'Followed the rule'], [['No instructions', String(f.none[0]), `${f.none[1]} of 24`], ['All eight sets', String(f.full[0]), `${f.full[1]} of 24`], ['Only the set that fits', String(f.one[0]), `**${f.one[1]} of 24**`]]), P(`One fitting set worked about as well as all eight, with far fewer tokens. But that isn’t free: choosing from the list was an extra call with ${d.a['2222'][0]} tokens. So it pays off when you have many sets, or long ones.`)),
    block('Files that are always loaded', ['Coding assistants read a file with notes about the project in every session, for example `CLAUDE.md` or `AGENTS.md`. It’s part of a system prompt that you write yourself. The documentation of Claude Code recommends fewer than 200 lines for each file.'], table(['Line in the file', 'Better'], [
      ['Commands and rules that nobody can guess', '**Keep them.** That’s what the file is for'],
      ['Long steps for a rare job, such as a release', '**Move them** into a skill'],
      ['What everybody sees in the folder, or knows anyway', '**Delete it**'],
      ['Something that must never go wrong', '**Put it into code**, for example a check before each commit'],
    ])),
    block('How it looks in code', ['A small **router**: first the model chooses from the list, then the program loads the text.'], code({ py: PY, ts: TS }, 'Choose from the list, then load')),
    play11(),
    block('Three quick questions', null, questions('skillbook', [
      { q: 'Your system prompt has 30 pages. What do you do first?', pic: svg('The machine in front of a very thick book', robot(76, 164, 146, 'puzzled'), thing('bigbook', 220, 162, 96, 140)), o: ['Print it smaller', 'Keep what’s always true, and move the rest into sets that are loaded when needed', 'Add a page that explains the others'], a: 1, why: 'Each request only gets what it needs. And small parts are easier to test.' },
      { q: 'Your instructions for refunds are perfect, but they’re never loaded. Where’s the mistake?', pic: svg('A closed book with a sign', thing('book', 160, 162, 90), sign(160, 40, 'Module 12', 112, false)), o: ['Probably in the label', 'In the paper', 'The instructions are too short'], a: 0, why: 'Before loading, the model sees only the label. “Refund: a show was cancelled” would be found.' },
      { q: 'Which line belongs in a file that’s always loaded?', pic: svg('The machine reads a script', robot(94, 164, 150, 'read'), thing('script', 220, 160, 90)), o: ['“JavaScript is a programming language.”', 'The 14 steps of a release', '“Never change files in legacy/. They’re generated.”'], a: 2, why: 'It counts in every session, and nobody can guess it. The release steps are rare, so they’re better in a skill.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, December 2026. All 81 mixes of labels were tried once at temperature 0, and the test with the rules had three runs. The file with project notes in the game is made up, and its results are a simulation. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: the book grows, and what one request really needs stays the same */
function tryit(d) {
  const S = stage(), M = meter(4000, 'Tokens for one request'), says = h('p', { class: 'ce-hint', role: 'status' }), avg = Math.round(d.packs.reduce((s, p) => s + p[3], 0) / d.packs.length), LABEL = d.labelsize; let many = 8, all = true;
  const tabs = [[true, 'Everything in the prompt'], [false, 'A list, and one set']].map(([v, t]) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => { all = v; draw(); } }));
  const draw = () => { tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(all === !i))); const n = all ? many * avg : many * LABEL + avg; M.set(all ? [['sys', 'Always true', 60], ['data', `${many} sets of instructions`, many * avg]] : [['sys', 'Always true', 60], ['tool', `List with ${many} labels`, many * LABEL], ['data', 'One set of instructions', avg]], { room: false }); S.count(`${(n + 60).toLocaleString('en')} tokens`); [0, 1, 2, 3].forEach((i) => S.put(`b${i}`, all && many > i * 6, { pic: i ? 'book' : 'bigbook', name: ['Exchange', 'Schools', 'Vouchers', 'Press'][i], place: [0, 1, 3, 4][i] })); S.put('list', !all, { pic: 'script', name: 'The list', place: 0 }); S.put('one', !all, { pic: 'book', name: 'Exchange', place: 1 }); S.pose(all && many > 20 ? 'puzzled' : 'read'); says.textContent = all ? `The guest only asks about an exchange, and the model reads ${many} sets of instructions, in every call.` : `The model reads ${many} labels and one set. The price: one more call to choose.`; };
  const dial = slider('How many sets?', 4, 40, 4, 8, (v) => `${v} sets`, (v) => { many = v; draw(); }); draw();
  return [S, h('div', { class: 'ce-panel' }, h('p', { class: 'ce-lead', text: 'Let the prompt grow, and compare the two ways. We calculate with the average size of our own eight sets.' }), dial, h('div', { class: 'ce-ways no-voice' }, h('div', {}, tabs)), M, says)];
}

const PY = `SKILLS = {
    "exchange": "a guest wants to come on another evening",
    "schools": "a teacher wants to come with a class",
    "access": "wheelchair, stairs, lift, hearing",
}

def answer(message):
    # 1. the model sees only the list
    listing = "\\n".join(f"- {name}: {when}" for name, when in SKILLS.items())
    name = ask_model(f"Which instructions fit? Name only, or 'none'.\\n{listing}\\n\\n{message}")

    # 2. the program loads one text. An unknown name loads nothing
    text = read_file(f"skills/{name}.md") if name in SKILLS else ""

    # 3. what's always true, plus the one chapter
    return ask_model(message, system=ALWAYS + "\\n\\n" + text)`;
const TS = `const SKILLS = {
  exchange: "a guest wants to come on another evening",
  schools: "a teacher wants to come with a class",
  access: "wheelchair, stairs, lift, hearing",
};

async function answer(message) {
  // 1. the model sees only the list
  const listing = Object.entries(SKILLS).map(([n, when]) => \`- \${n}: \${when}\`).join("\\n");
  const name = await askModel(\`Which instructions fit? Name only, or 'none'.\\n\${listing}\\n\\n\${message}\`);

  // 2. the program loads one text. An unknown name loads nothing
  const text = Object.hasOwn(SKILLS, name) ? await readFile(\`skills/\${name}.md\`) : "";

  // 3. what's always true, plus the one chapter
  return askModel(message, { system: ALWAYS + "\\n\\n" + text });
}`;
