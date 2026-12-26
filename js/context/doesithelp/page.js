// Context engineering, level 23: ablation. Our own test: tools/context_real.py (parts, other). Test sets, variance and "measure again after a change of model": Anthropic, "Demystifying evals for AI agents" and "Effective context engineering for AI agents".
import { h, P, top, sheet, newWords, movie, block, table, code, questions, source, stage, load } from '../parts.js';
import { play23, NAME, result, tokens, testboard } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  const d = await load('doesithelp'), all = d.parts.map(([k]) => k), on = (...out) => new Set(all.filter((k) => !out.includes(k))), sc = (m, ...out) => { const r = result(d, m, on(...out)); return r ? `${r.score} of 8` : '–'; };
  root.append(top('doesithelp', { lede: 'A soup tastes good, and there are twelve spices in it. Which ones does it need? You find out by leaving out one at a time.', inside: tryit(d) }), sheet(
    movie('doesithelp', 'Does it help?', 41),
    newWords('ablation test', 'test set', 'baseline run', 'chance difference'),
    block('Leave out one part at a time', ['Prompts only ever grow: somebody adds a sentence, and nobody dares to take one out. An **ablation** answers the question whether a part is needed: you leave it out, run the same tests again, and compare with the **baseline**, the result with all parts.', 'If nothing gets worse, the part goes. It costs tokens with every single request, and it takes attention away from the rest.']),
    block('What we measured', [`Seven parts, eight test questions, two models. An answer counts as right if the fact is right and it isn’t longer than 20 words. This is what happened when **one part** was missing:`], table(['Left out', 'Tokens saved', 'Llama 3.1 (8B)', 'Qwen 2.5 Coder (7B)'], [
      ['**Nothing** (baseline)', '0', `**${sc('llama')}**`, `**${sc('qwen')}**`], ...d.parts.map(([k, , n]) => [NAME[k], String(n), sc('llama', k), sc('qwen', k)])]), ...d.says.page.map((t) => P(t))),
    block('What’s to blame, the context or the model?', ['If an answer is wrong, first look whether the necessary fact was in the context at all. That decides what you have to repair.'], table(['Fact in the context?', 'Answer', 'So the mistake is in …'], [
      ['No', 'Wrong', 'the **retrieval**: search, filters, tools, memory'],
      ['Yes', 'Wrong', 'the **use** of it: order, amount, instruction, or the model is too weak'],
      ['No', 'Right', 'nothing you can rely on: it was guessed, or known from training'],
    ])),
    block('Real, or only chance?', ['With 8 or 10 tests, one more right answer proves nothing. The same prompt gives different results from run to run. So use more test cases, repeat each of them, and look at **how much the result jumps when you change nothing**. Only a difference that’s clearly larger counts.', 'And don’t only compare the totals. Look at which cases got better and which got worse.']),
    block('How it looks in code', null, code({ py: PY, ts: TS }, 'An ablation with one loop')),
    play23(),
    block('Three quick questions', null, questions('doesithelp', [
      { q: 'You leave out a paragraph, and the result stays the same in 200 tests. What do you do?', pic: svg('A book and a sheet', thing('bigbook', 92, 162, 92, 134), thing('sheet', 236, 158, 62)), o: ['Take it out for good', 'Write it twice', 'Print it in bold'], a: 0, why: 'It costs tokens with every request and doesn’t change anything.' },
      { q: 'The new prompt gets 9 of 10, and the old one 8 of 10. What do you know now?', pic: svg('Two signs', sign(88, 80, '8 of 10', 104), sign(230, 80, '9 of 10', 104)), o: ['The new one is better', 'Hardly anything: it could be chance', 'The tests are wrong'], a: 1, why: 'One case out of ten. Run more tests before you decide.' },
      { q: 'You change to a new model. What happens with your prompt?', pic: svg('Two machines', robot(80, 164, 146, 'stand'), robot(236, 164, 146, 'speak')), o: ['It stays, it was tested', 'You throw everything away', 'You measure again which parts it needs'], a: 2, why: 'A different model needs different help. Some old tricks aren’t needed anymore.' },
    ])),
    source('Llama 3.1 with 8 and Qwen 2.5 Coder with 7 billion parameters, 64 combinations with eight questions for each model, without chance (temperature 0), December 2026. A small program marked the answers, and Claude checked them by reading. Part 2 of the game is a simulation. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: leave out one part, and see which answers change */
function tryit(d) {
  const S = stage({ sign: 'System prompt' }), all = d.parts.map(([k]) => k), board = testboard(d), says = h('p', { class: 'ce-hint', role: 'status' }), WAYS = [null, 'date', 'form', 'praise', 'story'], PIC = { date: 'sheet', form: 'seal', praise: 'script', story: 'bigbook', rules: 'book', sample: 'oldscroll' }, PLACE = { rules: 0, date: 1, form: 2, sample: 3, praise: 4, story: 5 };
  const tabs = WAYS.map((k, i) => h('button', { type: 'button', class: 'ce-way', text: k ? NAME[k] : 'Nothing', onclick: () => show(i) }));
  const show = (i) => { const out = WAYS[i], set = new Set(all.filter((k) => k !== out)), r = result(d, 'llama', set); tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); for (const k in PLACE) S.put(k, k !== out, { pic: PIC[k], name: { date: 'Date', rules: 'Rules', form: 'Length', praise: 'Praise', story: 'History', sample: 'Example' }[k], place: PLACE[k] }); S.count(`${r.score} of 8 right`); S.pose(r.score < 8 ? 'puzzled' : 'speak'); board.show(r); says.textContent = out ? (r.score < 8 ? 'The marked answers have changed. This part helps.' : `Nothing got worse, and it saves ${d.parts.find(([k]) => k === out)[2]} tokens with every request.`) : `The baseline: all seven parts, ${tokens(d, set)} tokens.`; };
  show(0); return [S, h('div', { class: 'ce-panel' }, h('p', { class: 'ce-lead', text: 'Eight test questions for the same system prompt. What happens if one part is missing?' }), h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'Leave out:' }), h('div', {}, tabs)), says, board)];
}

const PY = `def score(parts, repeat=5):
    """The share of right answers, over all test cases and several runs."""
    prompt = "\\n\\n".join(parts.values())
    right = [is_right(case, ask_model(prompt, case.question))
             for case in TEST_CASES for _ in range(repeat)]
    return sum(right) / len(right)

baseline = score(PARTS)
print(f"baseline: {baseline:.0%}, again: {score(PARTS):.0%}")   # how much does it jump by itself?

for name in PARTS:
    rest = {k: v for k, v in PARTS.items() if k != name}
    print(f"without {name}: {score(rest):.0%}, saves {count_tokens(PARTS[name])} tokens")`;
const TS = `/** The share of right answers, over all test cases and several runs. */
async function score(parts: Record<string, string>, repeat = 5) {
  const prompt = Object.values(parts).join("\\n\\n");
  let right = 0;
  for (const c of TEST_CASES)
    for (let i = 0; i < repeat; i++) if (isRight(c, await askModel(prompt, c.question))) right++;
  return Math.round((right / (TEST_CASES.length * repeat)) * 100);
}

console.log("baseline:", await score(PARTS), "again:", await score(PARTS));   // how much does it jump by itself?

for (const name of Object.keys(PARTS)) {
  const { [name]: part, ...rest } = PARTS;
  console.log(\`without \${name}: \${await score(rest)} %, saves \${countTokens(part)} tokens\`);
}`;
