// Context engineering, level 7: examples in a prompt. Our own test: tools/context_samples.py. The advice: the prompting guide of Anthropic, read on 26 December 2026.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, mark, load, calm } from '../parts.js';
import { play7 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  const d = await load('samples'), right = (k) => [...d.a[k][1]].filter((x) => x === '1').length, threes = Object.keys(d.a).filter((k) => k.split(',').length === 3), avg = (f) => { const l = threes.filter((k) => f(k.split(',').map(Number))).map(right); return (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1); }, tricky = (x) => x.filter((i) => i >= 4 && i <= 7).length, fine = (x) => !x.includes(8);
  root.append(top('samples', { lede: 'You can explain to somebody for ten minutes how you want it. Or you show them three good examples.', inside: tryit(d) }), sheet(
    movie('samples', 'Examples', 42),
    newWords('few-shot', 'edge case', 'ground truth', 'context token'),
    block('What an example shows better than a rule', ['An example is a small pair: an input, and exactly the output you want. The model picks up the pattern. That’s called **few-shot prompting**: “shot” is another word for example, and few means a handful. Without any examples, it’s zero-shot.'], props('What examples are good for', [
      ['sheet', 'The form', 'Length, order, punctuation, tone. A pattern says more than a paragraph about it.', 'LOST | gallery | blue scarf'],
      ['oldscroll', 'The tricky cases', 'Cases in which your rule surprises people. They’re called edge cases.', '“I can’t find my ticket.” → TICKETS, not LOST'],
      ['book', 'The border between two boxes', 'Where does one end and the other begin? Two examples side by side make it clear.', 'A complaint: OPINION. With a refund: TICKETS'],
    ])),
    block('What we measured', ['Qwen 2.5 Coder (7B) sorted twelve new messages into four boxes. Only the three examples in the prompt changed:'], table(['Examples in the prompt', 'Right, on average'], [['None', `**${right('')} of 12**`], ['Three easy ones: scarves, gloves, the price of a seat', `${avg((x) => fine(x) && !tricky(x))} of 12`], ['One tricky one among them', `${avg((x) => fine(x) && tricky(x) === 1)} of 12`], ['Two tricky ones', `${avg((x) => fine(x) && tricky(x) === 2)} of 12`], ['Three tricky ones: a lost ticket, a lost medicine, a refund', `**${avg((x) => tricky(x) === 3)} of 12**`]]), P(`We tried all 84 ways to choose three out of nine examples. One of the nine is sorted wrongly on purpose. In this small test, it made no difference on average, but don’t rely on that. And with another model, Llama 3.1, three tricky examples didn’t help at all: ${d.llama['4,5,7']} of 12, and ${d.llama['']} without any. So try it with your model.`)),
    block('How to choose them', null, table(['Good examples are …', 'Because'], [
      ['**few**', 'Each one costs tokens in every call. Anthropic recommends three to five'],
      ['**typical**', 'The model takes them for normal. A strange example leads to strange answers'],
      ['**different from each other**', 'If all three are about scarves, the model learns something about scarves'],
      ['**right**', 'The model takes them as the truth. Check examples like you check code'],
      ['**marked**', 'Tags such as `<example>` separate them from the instruction and from the real message'],
    ])),
    block('How it looks in code', ['The examples stand in the prompt, clearly marked. With many kinds of messages, you can also choose them while the app is running: search a collection for the three that are most similar to the new message.'], code({ py: PY, ts: TS }, 'Examples in a prompt')),
    play7(),
    block('Three quick questions', null, questions('samples', [
      { q: 'You have room for three examples. Which ones do you take?', pic: svg('Three sheets on the stage', robot(62, 164, 140, 'read'), thing('sheet', 152, 160, 70), thing('oldscroll', 218, 160, 70), thing('script', 284, 160, 70)), o: ['Three that are almost the same', 'Three different ones, with the tricky cases', 'The three longest'], a: 1, why: 'Different examples show the borders. Similar ones repeat the same lesson and cost tokens.' },
      { q: 'One of your examples has a mistake in it. What happens?', pic: svg('The machine is puzzled by a sheet with a mistake', robot(88, 164, 150, 'puzzled'), thing('sheet', 224, 160, 84), sign(224, 44, 'Hat = OPINION', 146, false)), o: ['The model corrects it by itself', 'Nothing, models ignore mistakes', 'The model may copy the mistake'], a: 2, why: 'It takes examples as the truth. Sometimes a mistake does no harm, but you can’t rely on that.' },
      { q: 'Your prompt already has 40 examples. What’s a better idea?', pic: svg('A pile of papers', robot(74, 164, 144, 'puzzled'), thing('drawer', 220, 162, 110, 150)), o: ['Pick the few that fit the new message while the app is running', 'Add 40 more', 'Make them shorter by leaving out the answers'], a: 0, why: 'A search finds the most similar examples for each message. Every call stays short, and the examples fit.' },
    ])),
    source('Qwen 2.5 Coder with 7 billion parameters, twelve new messages for each choice of examples, temperature 0, December 2026. A small program checked the answers. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: no examples, easy ones, tricky ones */
function tryit(d) {
  const S = stage(), list = h('ul', { class: 'ce-exs' }), dots = h('div', { class: 'ce-dots six', role: 'img' }), head = h('p', { class: 'ce-room', role: 'status' }), WAYS = [['', 'No examples', []], ['0,1,2', 'Three easy ones', [0, 1, 2]], ['4,5,7', 'Three tricky ones', [4, 5, 7]]]; let mine = 0;
  const tabs = WAYS.map(([, t], i) => h('button', { type: 'button', class: 'ce-way', 'aria-pressed': 'false', text: t, onclick: () => pick(i) }));
  const pick = async (i, quick) => { const me = ++mine, [k, , ex] = WAYS[i], [n, marks] = d.a[k], c = [...marks].filter((x) => x === '1').length; tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); list.replaceChildren(...(ex.length ? ex.map((x) => h('li', {}, h('span', { text: `“${d.ex[x][0]}”` }), h('b', { text: d.ex[x][1] }))) : [h('li', { class: 'none' }, h('span', { text: 'Only the instruction: “Sort the message. Answer with one word: LOST, TICKETS, OPINION or URGENT.”' }))])); [0, 1, 2].forEach((j) => S.put(`e${j}`, !!ex.length, { pic: i === 2 ? 'oldscroll' : 'sheet', name: `Example ${j + 1}`, place: j })); S.count(`${n} tokens`); S.pose('read'); dots.replaceChildren(); dots.setAttribute('aria-label', `${c} of 12 are in the right box`); head.textContent = 'The model sorts …'; for (const x of marks) { dots.append(mark(x === '1' ? 'r' : 'w')); if (!quick && !calm()) { await new Promise((ok) => setTimeout(ok, 60)); if (me !== mine) return; } } head.textContent = `${c} of 12 new messages are in the right box`; head.className = `ce-room ${c < 8 ? 'bad' : ''}`; S.pose(c < 8 ? 'puzzled' : 'speak'); };
  pick(0, true); return [S, h('div', { class: 'ce-panel' }, h('p', { class: 'ce-lead', text: 'A model sorts the messages of a theatre. What’s in its prompt?' }), h('div', { class: 'ce-ways no-voice' }, h('div', {}, tabs)), list, h('div', { class: 'ce-talk' }, h('small', { text: 'Twelve new messages' }), dots, head))];
}

const PY = `EXAMPLES = [
    ("I can't find my ticket for tonight.", "TICKETS"),   # a tricky case
    ("I left my heart medicine in row C.", "URGENT"),     # another one
    ("What a wonderful evening!", "OPINION"),             # a normal one
]

def sort_message(message):
    shown = "\\n".join(
        f"<example>\\nMessage: {m}\\nAnswer: {a}\\n</example>" for m, a in EXAMPLES)
    prompt = f"""Sort the message. Answer with one word: LOST, TICKETS, OPINION or URGENT.

<examples>
{shown}
</examples>

Message: {message}
Answer:"""
    return ask_model(prompt)`;
const TS = `const EXAMPLES = [
  ["I can't find my ticket for tonight.", "TICKETS"],   // a tricky case
  ["I left my heart medicine in row C.", "URGENT"],     // another one
  ["What a wonderful evening!", "OPINION"],             // a normal one
];

async function sortMessage(message) {
  const shown = EXAMPLES
    .map(([m, a]) => \`<example>\\nMessage: \${m}\\nAnswer: \${a}\\n</example>\`)
    .join("\\n");
  const prompt = \`Sort the message. Answer with one word: LOST, TICKETS, OPINION or URGENT.

<examples>
\${shown}
</examples>

Message: \${message}
Answer:\`;
  return askModel(prompt);
}`;
