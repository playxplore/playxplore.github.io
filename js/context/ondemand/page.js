// Context engineering, level 9: load it when it's needed. Our own test: tools/context_filters.py (open, agent). The term "just in time" and the mix of both: Anthropic, "Effective context engineering for AI agents", 2025.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, load } from '../parts.js';
import { play9 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

const n = (x) => Math.round(x).toLocaleString('en');
export async function build(root) {
  const d = await load('ondemand'), w = d.ways, row = (name, k) => [name, n(w[k][0]), `**${w[k][1]} of 24**`];
  root.append(top('ondemand', { lede: 'You don’t carry the whole library around with you. You know where the books stand, and you fetch the one you need.', inside: tryit(d) }), sheet(
    movie('ondemand', 'Load it when it’s needed', 47),
    newWords('just in time', 'reference', 'context rot', 'context token'),
    block('Two ways to give a model data', null, props('Two ways to give a model data', [
      ['bigbook', 'Up front', 'Everything is in the context before the first question comes. That’s fast and simple, and good for small things that are needed all the time.', 'opening hours, prices, today’s date'],
      ['drawer', 'On demand', 'The context only has a **reference**: a file name, a link, a search query. The content is loaded when a step needs it. That’s called **just-in-time retrieval**.', 'the order list, next year’s programme, seats left'],
    ])),
    block('A name isn’t the content', [`We gave Llama 3.1 (8B) only the names of ten files, and told it to ask for a file if it needs one. In **${d.unopened} of 24** runs, it answered without opening any. For example, it wrote:`], h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), h('p', { text: '“According to our opening hours, the box office opens at 10am every day, including Wednesdays.”' }), h('span', { class: 'ce-verdict w', text: 'Made up' })), P('In the file, it says 14:00. The name “opening-hours.md” was enough to make an invented answer look well founded. So don’t only hope that the model opens the file: let your program check it.')),
    block('What we measured', ['Eight requests, three runs each, always the same ten files:'], table(['What the model gets', 'Tokens read, on average', 'Right answers'], [row('All ten files up front', 'front'), row('Only the names, and it may ask for a file', 'demand'), row('It has to choose first, then the program opens the files', 'first')]), P('With everything up front, the model mixed up two lines in a long list of orders. With the files it chose itself, it sometimes took a wrong one. Neither way is perfect. And this is a small model: test it with yours.')),
    block('Which one is right?', null, table(['Better up front', 'Better on demand'], [
      ['Small, and needed in nearly every call', 'Large, or rarely needed'],
      ['Doesn’t change during the day', 'Changes all the time, such as seats left. Otherwise the model has old data'],
      ['The answer has to come fast', 'An extra step is fine'],
    ]), P('Most real systems **mix both**. Claude Code, for example, reads the project’s notes at the start, and searches and opens all other files only when it needs them.')),
    block('How it looks in code', ['Give the references good names, and say what’s behind them. The program opens the file, not the model.'], code({ py: PY, ts: TS }, 'References first, content later')),
    play9(),
    block('Three quick questions', null, questions('ondemand', [
      { q: 'An assistant needs the number of seats left. It changes every minute. Up front, or on demand?', pic: svg('A plan of seats', thing('seats', 160, 164, 112, 150), sign(160, 38, 'Seats left: ?', 128, false)), o: ['Up front, then it’s fast', 'On demand, otherwise it’s out of date', 'In the training data'], a: 1, why: 'What’s loaded in the morning is wrong at noon. On demand, the model gets the current number.' },
      { q: 'What does a model know if only the name “prices.md” is in its context?', pic: svg('The machine with a closed drawer', robot(76, 164, 146, 'puzzled'), thing('drawer', 214, 160, 84, 120), sign(214, 40, 'prices.md', 112, false)), o: ['The prices', 'That there’s a file with this name', 'Nothing at all'], a: 1, why: 'It’s a reference. If the model still names a price, it made it up.' },
      { q: 'An agent opens the wrong files again and again. What helps first?', pic: svg('Three drawers', thing('drawer', 66, 160, 66, 96), thing('drawer', 160, 160, 66, 96), thing('drawer', 254, 160, 66, 96), sign(66, 50, 'doc1', 70, false), sign(160, 50, 'new', 70, false), sign(254, 50, 'final2', 76, false)), o: ['Clear names, and one line about what’s inside', 'Load all files up front', 'Tell it to be more careful'], a: 0, why: 'The name is all it sees before it opens something. “doc1” says nothing.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, December 2026. In the game, each choice of files was run once at temperature 0, and each choice with the right files five times: there, the majority counts. The comparison had three runs per request, and Claude read those answers. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: the same request with everything, with names only, and with a chosen file */
function tryit(d) {
  const S = stage(), WAYS = [['front', 'All ten files'], ['demand', 'Only their names'], ['first', 'Choose, then load']]; let q = 0, way = 'demand', mine = 0;
  const says = h('p', { class: 'ce-says' }), verdict = h('span', { class: 'ce-verdict' }), read = h('p', { class: 'ce-hint', role: 'status' });
  const show = async () => { const me = ++mine, [tokens, text, ok, files] = d.tries[q][way]; ways.forEach((b, i) => b.setAttribute('aria-pressed', String(WAYS[i][0] === way))); asks.forEach((b, i) => b.setAttribute('aria-pressed', String(i === q)));
    ['a', 'b', 'c'].forEach((id, i) => { S.put(`f${id}`, way === 'front', { pic: 'book', name: ['Prices', 'Orders', 'Rules'][i], place: [0, 1, 3][i] }); S.put(`n${id}`, way === 'demand', { pic: 'drawer', name: 'Only a name', place: [0, 1, 3][i] }); }); S.put('one', way === 'first', { pic: 'book', name: files[0] || 'File', place: 1 });
    S.count(`${tokens.toLocaleString('en')} tokens`); says.textContent = '…'; verdict.textContent = ''; verdict.className = 'ce-verdict'; read.textContent = ''; await S.think(ok ? 'speak' : 'puzzled', 900); if (me !== mine) return; says.textContent = text; verdict.textContent = ok ? 'Right' : way === 'demand' ? 'Made up' : 'Wrong'; verdict.className = `ce-verdict ${ok ? 'r' : 'w'}`; read.textContent = way === 'front' ? 'All ten files were in the context, long lists too.' : files.length ? `Loaded: ${files.join(', ')}` : 'It opened no file at all.'; };
  const ways = WAYS.map(([k, t]) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => { way = k; show(); } })), asks = d.tries.map((x, i) => h('button', { type: 'button', class: 'ce-way', text: x.short, onclick: () => { q = i; show(); } }));
  show(); return [S, h('div', { class: 'ce-panel' }, h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'A guest asks about …' }), h('div', {}, asks)), h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'What the model gets' }), h('div', {}, ways)), h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says, verdict), read)];
}

const PY = `FILES = {
    "exchange-rules.md": "fees and deadlines for moving tickets",
    "gala-evenings.md": "dates and special fees of gala evenings",
    "seats-left.csv": "seats still available, updated every minute",
}

def answer(question):
    # step 1: the model only sees names and one line about each file
    listing = "\\n".join(f"- {name}: {says}" for name, says in FILES.items())
    wanted = ask_model(f"Which files do you need? Names only.\\n{listing}\\n\\n{question}")

    # step 2: the program opens them, and nothing else
    names = [n for n in FILES if n in wanted][:3]
    if not names:
        return "I have to look that up. A colleague will write to you."
    texts = "\\n\\n".join(f"<file name='{n}'>\\n{read_file(n)}\\n</file>" for n in names)
    return ask_model(f"Use only these files.\\n{texts}\\n\\n{question}")`;
const TS = `const FILES = {
  "exchange-rules.md": "fees and deadlines for moving tickets",
  "gala-evenings.md": "dates and special fees of gala evenings",
  "seats-left.csv": "seats still available, updated every minute",
};

async function answer(question) {
  // step 1: the model only sees names and one line about each file
  const listing = Object.entries(FILES).map(([n, says]) => \`- \${n}: \${says}\`).join("\\n");
  const wanted = await askModel(\`Which files do you need? Names only.\\n\${listing}\\n\\n\${question}\`);

  // step 2: the program opens them, and nothing else
  const names = Object.keys(FILES).filter((n) => wanted.includes(n)).slice(0, 3);
  if (!names.length) return "I have to look that up. A colleague will write to you.";
  const texts = names.map((n) => \`<file name='\${n}'>\\n\${readFile(n)}\\n</file>\`).join("\\n\\n");
  return askModel(\`Use only these files.\\n\${texts}\\n\\n\${question}\`);
}`;
