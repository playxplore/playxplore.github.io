// Level 19: Is it really better? Two trained models take tests of different sizes, and small tests lie
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { opening, sheet, words, cinema, block, notes, table, T, real, pic, slab, label } from '../kit.js';
import { bars, slider, LOST } from '../trial.js';
import { pair, exam } from './exam.js';
import { release } from './game.js';

function desk() {
  const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }, T('Model A was trained with 60 examples, model B with 120. Which one is better? Press **Train both**, then let them take a test.')), at = h('p', { class: 'ft-key2', role: 'status' }, 'Not trained yet'), res = bars('wide'), size = slider('Messages in the test', [5, 10, 20, 50, 100, 200, 300]); let two = null;
  const test = btn('Take a new test', () => { play('tap'); const n = size.value, e = exam(two, n), all = Array.from({ length: 50 }, () => exam(two, n)), wrong = all.filter((x) => x.a >= x.b).length; res.put([{ name: 'Model A', n: e.a, of: n, text: `${e.a} of ${n}` }, { name: 'Model B', n: e.b, of: n, text: `${e.b} of ${n}`, ok: e.b > e.a }]); says.replaceChildren(T(`${e.a === e.b ? '**The same.**' : e.a > e.b ? '**Model A looks better!** But is it?' : 'Model B looks better.'} We drew 50 more tests with ${n} messages: in **${wrong}** of them, A was as good as B or better.${wrong > 5 ? ' This test is too small to tell.' : ' This test is big enough.'}`)); }, 'go'); test.hidden = true;
  const go = btn('Train both', async () => { play('tap'); go.disabled = true; try { two = await pair((k, s) => { at.textContent = `Model ${k ? 'B' : 'A'}: step ${s} of 100`; }); go.hidden = true; test.hidden = false; at.textContent = 'Both are trained. Every test has messages that they’ve never seen.'; test.click(); } catch { at.textContent = LOST; } go.disabled = false; }, 'go');
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, size.el, h('div', { class: 'row' }, go, test), at, res.el));
}
const CODE = `import json

def share_right(model, cases):
    right = 0
    for case in cases:
        if model(case["message"]) == case["ticket"]:
            right += 1
    return right / len(cases)

with open("test.jsonl") as f:
    cases = [json.loads(line) for line in f]

for name, model in candidates.items():
    print(name, share_right(model, cases))`;
export async function build(root) {
  root.append(opening({ title: 'Is it really better?', lede: 'The loss went down, and the first answers look great. That proves nothing yet.', desk: desk() }), sheet(
    words('baseline', 'heldout', 'chance'),
    cinema('ftevals', 'Is it really better?', 35),
    block('What to compare', 'All of them take the same test, with examples that weren’t in any training.', table('Candidates to compare', ['Candidate', 'What it tells you'], [['The base model', 'What it could do before'], ['The base model with your best prompt', 'Whether you need fine-tuning at all. That’s your **baseline**'], ['The fine-tuned model', 'What the training really brought'], ['The big model that you want to replace', 'What you give up, and what you save']])),
    block('Give the prompt a fair chance', 'We tried it for our tickets with a big open model, Qwen2.5 with 7 billion numbers. With our first, quickly written prompt, **48 of 100** tickets were exactly right. Most of the others only had the wrong form. We spent ten more minutes on the prompt: a clear form, one line for each problem, four examples. Then it was **100 of 100**. If you compare your fine-tuned model with a lazy prompt, you only fool yourself.'),
    block('What to measure', null, h('ol', { class: 'ft-steps' }, [['The task', 'How many of the held-out examples are right? For free texts, a checklist, people, or a model as a judge.'], ['The old skills', 'Can it still do what it could do before?'], ['Safety', 'Does it still refuse what it should refuse, and does it give away training data?'], ['Cost and speed', 'What does an answer cost, and how long does it take?']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))))),
    block('How big must a test be?', 'As a rule of thumb: with 100 cases, a result can easily be off by 5 to 10 points, just by chance. To see a small difference, you need more cases. Let both models answer the **same** cases, and look at the ones where they differ.'),
    block('A small eval', '`candidates` is a dictionary with a name and a function for each model.', notes(CODE, [[3, 'The same function tests every candidate.'], [6, 'For tickets, a simple comparison is enough.'], [10, 'These cases never go into a training file.'], [13, 'The base model with a prompt is one of the candidates, too.']])),
    h('div', { class: 'block' }, release()),
    block('Three quick questions', null, questions('ftevals', [
      { q: 'What’s the most important comparison?', a: 2, pic: pic('Two columns', slab(50, 40, 90, 'prompt', '#d5e0e2', '#26301f', 100) + slab(180, 30, 90, 'tuned', '#f3cdb6', '#26301f', 110)), o: ['With random answers', 'With the loss at the start', 'With the base model and your best prompt'], why: 'If a good prompt does the same, you save yourself the training and everything that comes after it.' },
      { q: '9 of 10 against 8 of 10. Which model is better?', a: 1, pic: pic('Two rows with ten boxes', [0, 1].map((r) => Array.from({ length: 10 }, (_, i) => slab(20 + i * 28, 50 + r * 46, 24, '', i < 9 - r ? '#7fa05f' : '#f6d9cc', '#fff', 30)).join('')).join('')), o: ['The first one', 'Nobody can tell from this', 'The second one'], why: 'One case more or less can be pure luck. Test with many more.' },
      { q: 'Some test cases were in the training data, too. What happens?', a: 0, pic: pic('Two overlapping circles', '<circle cx="130" cy="90" r="58" fill="#f3cdb6"/><circle cx="196" cy="90" r="58" fill="#d5e0e2" fill-opacity=".8"/>'), o: ['The score is too good', 'The score is too bad', 'Nothing'], why: 'It knows these answers by heart. You find out how good it is at remembering, not at new messages.' },
    ])), real('Both models on this page are really trained in your browser, and every test is drawn from 300 new messages. The four models in the last part of the game were trained and tested by us beforehand, with the same program (tools/tune/candidates.mjs). The answers of Qwen2.5 were recorded with the same 100 messages (tools/tune/record.mjs). The shop is made up.')));
}
