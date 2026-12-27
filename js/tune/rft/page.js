// Level 17: Reinforcement fine-tuning. The model tries out answers, a program gives points, and no written answers are needed
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { ask } from '../model.js';
import { opening, sheet, words, cinema, block, notes, table, T, real, pic, slab, label } from '../kit.js';
import { LOST } from '../trial.js';
import { checker } from './game.js';

const ASK = 'the bag is not for me', GOAL = 'unwanted: bag';
function desk() {
  let seed = 5; const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }, T('This model has only learned half of its job. Let it answer the **same** message eight times. A small program checks each answer: 1 point if the ticket is right, 0 if not.')), list = h('ul', { class: 'ft-lines ft-points' }), at = h('p', { class: 'ft-key2', role: 'status' }, 'Not trained with points yet');
  const show = (a) => list.replaceChildren(...a.map((t) => h('li', { class: t === GOAL ? 'ok' : '' }, h('span', { text: t || '(nothing)' }), h('b', { text: t === GOAL ? '1' : '0' })))), tries = btn('Eight answers', async () => { play('tap'); tries.disabled = true; try { const a = await ask('tries', { start: 'half', seed: ++seed, list: Array(8).fill(ASK) }); show(a); const n = a.filter((t) => t === GOAL).length; says.replaceChildren(T(n === 8 ? 'All eight are right this time, so there’s nothing to learn from this message. Try again.' : n ? `**${n} of 8** got a point. These become a little more likely, and the others a little less. That’s the whole idea. Now do it many times: press **Train with points**.` : 'None got a point, so there’s nothing to learn from this message. Try again.')); } catch { at.textContent = LOST; } tries.disabled = false; });
  const go = btn('Train with points', async () => { play('tap'); go.disabled = tries.disabled = true; try { const r = await ask('rft', { rules: ['exact'], show: [ASK] }, (x) => { at.textContent = `Step ${x.step} of 40, ${Math.round(100 * x.points)}% of the answers got a point`; }); if (!r.stopped) { at.textContent = `Before: ${r.first} of 100 right. Now: ${r.right} of 100.`; says.replaceChildren(T(`From **${r.first}** to **${r.right} of 100**, and nobody has written a single answer for it. The program only said “right” or “wrong”.`)); } } catch { at.textContent = LOST; } go.disabled = tries.disabled = false; }, 'go');
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, h('p', { class: 'ft-ask', text: ASK }), list, h('div', { class: 'row' }, tries, go), at));
}
const CODE = `from trl import GRPOConfig, GRPOTrainer

def grader(completions, ticket, **kwargs):
    points = []
    for completion, right in zip(completions, ticket):
        text = completion[0]["content"].strip()
        points.append(1.0 if text == right else 0.0)
    return points

trainer = GRPOTrainer(
    model="Qwen/Qwen3-0.6B",
    reward_funcs=grader,
    args=GRPOConfig(output_dir="tickets", num_generations=8),
    train_dataset=messages,
)
trainer.train()`;
export async function build(root) {
  root.append(opening({ title: 'Reinforcement fine-tuning', lede: 'You can’t write the perfect answer, but a program can check it. That’s enough to train with.', desk: desk() }), sheet(
    words('rft', 'grader', 'sampling', 'hacking'),
    cinema('rft', 'Reinforcement fine-tuning', 36),
    block('One step', null, h('ol', { class: 'ft-steps' }, [['The model writes several answers', 'To the same question, with a little chance in it, so they differ.'], ['The grader gives points', 'A program, not a person: does the test pass, is the number right, is the format valid?'], ['Each answer is compared with the average', 'Better than the average: more likely. Worse: less likely.'], ['The next question', 'After thousands of them, the model has found out by itself how to get points.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b })))), T('A widely used method for this is called **GRPO**. The model DeepSeek-R1 learned to solve hard problems step by step with it.')),
    block('When does it fit?', null, table('When reinforcement fine-tuning fits', ['Task', 'Does it fit?', 'Why'], [['Write code that passes tests', 'Yes', 'The tests are the grader'], ['Solve calculations', 'Yes', 'The result can be compared'], ['Always give valid JSON', 'Yes, but normal fine-tuning is cheaper', 'You can write examples easily'], ['Write friendly letters', 'Hardly', 'No program can check “friendly”. Use preference pairs'], ['A task that it never gets right', 'No', 'Without a single point, there’s nothing to learn from']])),
    block('In Python', 'The grader is a normal function. It gets the answers of the model, and a column of your data with the right tickets.', notes(CODE, [[3, 'TRL gives the function all answers and the column `ticket`.'], [7, '1 point if it’s exactly right, otherwise none.'], [12, 'Here you pass your grader.'], [13, 'Eight answers to each question.'], [14, 'The data have questions, but no written examples of answers to copy.']])),
    h('div', { class: 'block' }, checker()),
    block('Three quick questions', null, questions('rft', [
      { q: 'What do you need instead of written answers?', a: 0, pic: pic('A program that gives points', slab(30, 66, 110, 'answer', '#fffaf0') + label(158, 94, '→', 26) + slab(176, 66, 110, '1 point', '#dfead2')), o: ['A program that checks answers', 'A bigger model', 'More weights'], why: 'It says how good an answer is. The model finds good answers by trying.' },
      { q: 'The grader gives points for short answers. What does the model learn?', a: 2, pic: pic('An empty answer with a point', slab(60, 66, 130, '', '#fffaf0') + slab(206, 66, 54, '1', '#dfead2')), o: ['To be clear', 'To count words', 'To say nothing'], why: 'The shortest answer is no answer. It takes exactly what you reward, not what you meant.' },
      { q: 'Your model gets 0 points for every answer. What do you do first?', a: 1, pic: pic('Eight zeros', Array.from({ length: 8 }, (_, i) => slab(34 + i * 32, 70, 26, '0', '#f6d9cc')).join('')), o: ['Train longer', 'A short normal fine-tuning with a few examples', 'A stricter grader'], why: 'It has to be right sometimes. Otherwise all answers are equally bad, and there’s nothing to choose.' },
    ])), real('The trainings with points are real, with our tiny model. It starts where a normal training was stopped after 45 steps. DeepSeek-R1 is described in a paper from January 2025. The program isn’t run here.')));
}
