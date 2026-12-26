// Context engineering, level 4: does it matter where something stands? Our own test: tools/context_long.py. Others: Liu and others, "Lost in the Middle" (2023), Chroma, "Context rot" (2025), and the prompting guide of Anthropic (read on 26 December 2026).
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, slider, mark, load } from '../parts.js';
import { play4 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

const count = (marks) => [...marks].filter((x) => x === '1').length;
export async function build(root) {
  const d = await load('whatfirst'), at = (k) => `${count(d.place[k][1])} of 20`;
  root.append(top('whatfirst', { lede: 'The same facts, the same question, only in another order. Does that change the answer? Sometimes yes, and sometimes less than people say.', inside: tryit() }), sheet(
    movie('whatfirst', 'Order: what stands where', 46),
    newWords('lost in the middle', 'system prompt', 'distractor', 'prompt prefix'),
    block('An order that has proved itself', ['There’s no order that’s best for every model. But this one is a good start. Anthropic’s guide, for example, also recommends long documents at the top and the question at the end:'], props('A good order for a context', [
      ['seal', '1. System prompt and tools', 'What always stays the same comes first. Then it can be cached, which saves money.', 'Level 21 is about that'],
      ['bigbook', '2. Long documents', 'Long texts stand above the question, not below it.', 'Handbook, search results, files'],
      ['script', '3. Message history', 'In the order in which it was said, the newest at the bottom.', '“Can I move my tickets?” …'],
      ['sheet', '4. The question, and the most important rule', 'What the model has to do right now stands at the very end. A short reminder of an important rule fits here, too.', 'Answer with the number only.'],
    ])),
    block('“Lost in the middle”', ['In 2023, researchers hid one fact in a long input and moved it around. The models found it best at the beginning and at the end, and worst in the middle. This became known as **lost in the middle**.', 'Those were models from 2023. In 2025, Chroma found no clear effect of the place in its own search test. And in our test, the very beginning was best and the very end was worst. So don’t learn it as a law. Learn it as something you test.']),
    block('What we measured', ['Llama 3.1 (8B) had to find one note in about 4,500 tokens. We put it in five places, once without and once with four similar notes in the text:'], table(['Place of the right note', 'Without similar notes', 'With similar notes'], [['At the very beginning', at('0|0'), at('4|0')], ['After a quarter', at('0|0.25'), at('4|0.25')], ['In the middle', at('0|0.5'), at('4|0.5')], ['After three quarters', at('0|0.75'), at('4|0.75')], ['At the very end', at('0|1'), at('4|1')]]), P('Without similar notes, the place made no difference. With them, only the very beginning was safe. The wrong answers came most often from the **first similar note** in the text. So this model seems to prefer what it reads first. The differences between the other four places are small, and with 20 questions they can be chance.')),
    block('How it looks in code', ['The function puts the parts together, always in the same order. The question comes last, so nothing stands between it and the answer.'], code({ py: PY, ts: TS }, 'A context in a fixed order')),
    play4(),
    block('Three quick questions', null, questions('whatfirst', [
      { q: 'You send a report of 60 pages and one question. Where does the question go?', pic: svg('A big book and a sheet', thing('bigbook', 98, 164, 118, 170), thing('sheet', 250, 160, 78), sign(250, 50, 'Question', 104, false)), o: ['At the end, after the report', 'In the middle of the report', 'It doesn’t need a place'], a: 0, why: 'Most guides recommend long documents first and the question at the end. Then it’s close to where the answer begins.' },
      { q: 'Somebody says: “Models always ignore the middle.” What do you say?', pic: svg('The machine scratches its head next to a big book', robot(82, 164, 150, 'puzzled'), thing('bigbook', 226, 164, 104, 160)), o: ['That’s true for every model', 'It was measured in 2023, and it depends on the model and the task', 'Models only read the middle'], a: 1, why: 'Newer models are often much better at this. Test it with your model and your texts.' },
      { q: 'An important rule keeps getting ignored in long conversations. What can you try?', pic: svg('The rule and a long history', thing('seal', 76, 160, 84), thing('script', 164, 160, 76), thing('script', 248, 160, 76), sign(76, 52, 'Rule', 84, false)), o: ['Write it in capital letters ten times', 'Delete the rule', 'Repeat it briefly near the end, and measure whether that helps'], a: 2, why: 'After a long history, the rule at the beginning is far away. A short reminder close to the question often helps, and a test shows whether it does.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, 20 questions for each arrangement, temperature 0, December 2026. A small program checked the answers. The studies: Liu and others, “Lost in the Middle” (2023), and Chroma, “Context Rot” (2025). The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: one note moves through a long text */
function tryit() {
  const AT = [0, 0.25, 0.5, 0.75, 1], WORD = ['At the very beginning', 'After a quarter', 'In the middle', 'After three quarters', 'At the very end'], S = stage(), dots = h('div', { class: 'ce-dots', role: 'img' }), head = h('p', { class: 'ce-room', role: 'status' }), strip = h('div', { class: 'ce-text', 'aria-hidden': 'true' }), pin = h('b'); strip.append(...Array.from({ length: 34 }, (_, k) => h('i', { style: `width:${58 + ((k * 37) % 41)}%` })), pin); let similar = 0, i = 2;
  const show = async () => { pin.style.top = `${4 + AT[i] * 92}%`; const d = await load('whatfirst'), [n, marks] = d.place[`${similar}|${AT[i]}`], k = count(marks); dots.replaceChildren(...[...marks].map((x) => mark(x === '1' ? 'r' : 'w'))); dots.setAttribute('aria-label', `${k} of 20 answers are right`); head.textContent = `${k} of 20 answers are right`; head.className = `ce-room ${k < 14 ? 'bad' : ''}`; S.count(`${n.toLocaleString('en')} tokens`); S.pose(k < 14 ? 'puzzled' : 'speak'); };
  S.put('b', true, { pic: 'bigbook', name: 'Long text', place: 1 }); S.put('n', true, { pic: 'sheet', name: 'Right note', place: 4 });
  const tabs = [[0, 'Only reports around it'], [4, 'Four similar notes, too']].map(([v, t]) => h('button', { type: 'button', class: 'ce-way', 'aria-pressed': String(v === similar), text: t, onclick: (e) => { similar = v; tabs.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); S.put('x', v > 0, { pic: 'oldscroll', name: 'Similar', place: 5 }); show(); } }));
  show().catch((e) => console.warn('answers', e)); return [S, h('div', { class: 'ce-panel' }, h('div', { class: 'ce-where' }, strip, h('div', {}, slider('Place of the right note', 0, 4, 1, 2, (v) => WORD[v], (v) => { i = v; show(); }), h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'What else is in the text?' }), h('div', {}, tabs)))), h('div', { class: 'ce-talk' }, h('small', { text: '20 questions' }), dots, head))];
}

const PY = `def build_context(question, history, documents):
    # 1. what never changes comes first, 2. then the long documents
    docs = "\\n\\n".join(f"<doc title='{d.title}'>\\n{d.text}\\n</doc>" for d in documents)
    system = f"{RULES}\\n\\n{docs}"

    # 3. the history, in its own order
    # 4. the question at the end, with a short reminder of the most important rule
    last = f"{question}\\n\\nAnswer only from the documents."

    return system, history + [{"role": "user", "content": last}]`;
const TS = `function buildContext(question, history, documents) {
  // 1. what never changes comes first, 2. then the long documents
  const docs = documents
    .map((d) => \`<doc title="\${d.title}">\\n\${d.text}\\n</doc>\`).join("\\n\\n");
  const system = \`\${RULES}\\n\\n\${docs}\`;

  // 3. the history, in its own order
  // 4. the question at the end, with a short reminder of the most important rule
  const last = \`\${question}\\n\\nAnswer only from the documents.\`;

  return { system, messages: [...history, { role: "user", content: last }] };
}`;
