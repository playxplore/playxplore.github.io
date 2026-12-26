// Level 7: Synthetic data. A bigger model writes the examples: with one prompt they're all alike, with varied ones they aren't
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, picks, table, T, real, pic, slab, label } from '../kit.js';
import { factory } from './game.js';
import { load, starts, seen, long } from './data.js';

const PROMPTS = ['Write one short message from a customer to the support of an online shop.', 'Write one short message … It’s about a [lamp]: [it is broken]. The customer is [angry and very short].'];
function desk() {
  const seenIt = new Set([0]), says = h('div', { class: 'ft-task', 'aria-live': 'polite' }), list = h('ol', { class: 'ft-msgs', tabindex: 0, 'aria-label': 'The messages' }), prompt = h('p', { class: 'ft-answer ft-alone' }), nums = ['Different beginnings', 'Repeated word for word', 'Words in a message'].map((t) => { const b = h('b', {}, '–'), bar = h('i', {}); return { b, bar, el: h('div', {}, h('dt', { text: t }), h('dd', {}, b, h('span', { class: 'ft-meter', 'aria-hidden': 'true' }, bar))) }; });
  const show = async (i) => {
    seenIt.add(i); says.replaceChildren(T(!i ? 'A big model wrote 24 customer messages, all with the **same prompt**. Read a few of them. What do you notice?' : 'Now the prompt changes each time: another **thing**, another **problem**, another **tone**. It’s the same model.')); prompt.textContent = PROMPTS[i]; let d; try { d = await load(); } catch { says.replaceChildren(T('The messages didn’t load. Please reload the page.')); return; }
    const m = i ? d.varied.map((x) => x.text) : d.same, first = (t) => { const w = t.replace(/\s+/g, ' ').split(' '); return [w.slice(0, 3).join(' '), ` ${w.slice(3).join(' ')}`]; }; list.replaceChildren(...m.map((t) => { const [a, b] = first(t); return h('li', {}, h('b', { text: a }), b); })); list.scrollTop = 0;
    const s = starts(m), r = seen(m), l = long(m); [[`${s} of 24`, s / 24], [`${Math.round(100 * r)}%`, r], [String(l), l / 50]].forEach(([t, p], k) => { nums[k].b.textContent = t; nums[k].bar.style.width = `${100 * p}%`; });
  }; show(0);
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, picks('Prompt', ['The same prompt 24 times', 'A varied prompt'], show), prompt, list), h('dl', { class: 'ft-facts' }, nums.map((n) => n.el)));
}
const CODE = `import json
import random
from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1", api_key="none")
THINGS = ["lamp", "mug", "scarf", "clock"]
PROBLEMS = {"broken": "it is broken", "late": "it has not arrived"}
TONES = ["angry and very short", "polite", "with typing mistakes"]

for _ in range(300):
    thing = random.choice(THINGS)
    word, problem = random.choice(list(PROBLEMS.items()))
    prompt = (
        "Write one short message from a customer to a shop. "
        f"It's about a {thing}: {problem}. "
        f"The customer is {random.choice(TONES)}."
    )
    reply = client.chat.completions.create(
        model="qwen2.5:7b", temperature=0.8,
        messages=[{"role": "user", "content": prompt}],
    )
    text = reply.choices[0].message.content.strip()
    if thing in text.lower():
        print(json.dumps({"messages": [
            {"role": "user", "content": text},
            {"role": "assistant", "content": f"{word}: {thing}"},
        ]}))`;
export async function build(root) {
  root.append(opening({ title: 'Synthetic data', lede: 'You have no examples? A bigger model can write some. But look closely at what it writes.', desk: desk() }), sheet(
    words('synthetic', 'diversity', 'filter', 'temperature'),
    cinema('syntheticdata', 'Synthetic data', 33),
    block('Vary the starting point', 'Don’t just ask for “a message”. Build each prompt from parts, and mix them by chance.', table('What you can vary', ['What you vary', 'For example', 'Why'], [['The case', 'broken, late, wrong, too small', 'So that every kind occurs'], ['The person', 'in a hurry, polite, angry, confused', 'People write in different ways'], ['The length', 'three words, or a whole story', 'Real messages have both'], ['The difficulty', 'two problems at once, or none', 'So that the model learns the strange cases, too']])),
    block('A small generator', 'Here you know the right answer **before** the message is written, because you’ve chosen the thing and the problem yourself.', notes(CODE, [[10, 'A few hundred are a good start.'], [15, 'The prompt is new each time.'], [19, 'A higher temperature gives more variety, and also more mistakes.'], [23, 'The first filter: is the thing in the text at all?'], [26, 'The answer comes from us, not from the model.']])),
    block('Three rules', null, h('ol', { class: 'ft-steps' }, [['The test set stays real', 'Otherwise you only measure how well your model copies the big one.'], ['Read a sample yourself', 'Filters find what you’ve thought of. You find the rest.'], ['Read the terms of use', 'Some providers don’t allow you to train other models with the answers of theirs.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))))),
    h('div', { class: 'block' }, factory()),
    block('Three quick questions', null, questions('syntheticdata', [
      { q: 'All generated messages begin with “Hi there! I recently ordered …”. What helps most?', a: 2, pic: pic('Three almost equal messages', [0, 1, 2].map((i) => slab(50, 24 + i * 46, 220, 'Hi there! I recently …', '#fffaf0', '#26301f', 38)).join('')), o: ['Generate more of them', 'A longer training', 'Vary the prompt'], why: 'More of the same stays the same. Another thing, problem and tone in each prompt gives other messages.' },
      { q: 'What should the test set contain?', a: 1, pic: pic('A pile of real letters and a pile of generated ones', slab(40, 60, 105, 'real', '#dfead2', '#26301f', 60) + slab(175, 60, 105, 'generated', '#f3cdb6', '#26301f', 60)), o: ['Generated messages', 'Real messages from customers', 'Half and half'], why: 'You want to know how the model does with real people. The generated ones are only for the training.' },
      { q: 'A second model throws out bad examples. What should you still do?', a: 0, pic: pic('A sieve between two piles', slab(30, 70, 80, '300', '#fffaf0') + label(135, 97, '→', 26) + slab(155, 70, 70, 'judge', '#26301f', '#fffaf0') + label(247, 97, '→', 26) + label(284, 97, '240', 18)), o: ['Read a sample myself', 'Nothing, the judge is a model, too', 'Ask it twice'], why: 'The judge also makes mistakes. A sample shows you which ones, and how often.' },
    ])), real('The 48 messages were really written by the open model Qwen2.5 7B on a computer of ours in December 2026, and we haven’t changed them. The checks of the “second model” are really from this model, too. The trainings in the game are real, with our tiny model. The program isn’t run here.')));
}
