// Level 16: DPO. The better answer goes up, the worse one goes down, and a frozen copy holds the model back
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { ask } from '../model.js';
import { opening, sheet, words, cinema, block, notes, picks, table, T, real, pic, slab, label } from '../kit.js';
import { LOST } from '../trial.js';
import { pairs } from './game.js';
import { nice, shares } from './shares.js';

function desk() {
  const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }, T('This model has seen two kinds of answers in its training, and mostly writes the **worse** one. Now it gets pairs. Press **Start DPO**, and stop when you’re happy.')), bar = shares(), out = h('p', { class: 'ft-answer' }, '…'), at = h('p', { class: 'ft-key2', role: 'status' }, 'Not started yet'); let running = false;
  ask('dpo', { steps: 0, show: ['my lamp is broken'] }).then((r) => { if (r.stopped || running) return; bar.put(r); out.textContent = nice(r.said[0]); }).catch(() => { at.textContent = LOST; });
  const stop = btn('Stop', () => { play('tap'); ask('knob', { end: true }).catch(() => {}); }), go = btn('Start DPO', async () => { play('tap'); running = true; go.disabled = true; stop.disabled = false; try { const r = await ask('dpo', { beta: 0.05, rate: 0.001, steps: 45, wait: 60, show: ['my lamp is broken'] }, (x) => { bar.put(x); at.textContent = `Step ${x.step} of 45`; if (x.said) out.textContent = nice(x.said[1]); }); if (!r.stopped) { bar.put(r); out.textContent = nice(r.said[0]); says.replaceChildren(T(r.good >= 80 ? `**${r.good} of 100** after ${r.at} steps. The worse answer is gone. Start again, and don’t stop: what happens if DPO goes on for too long?` : r.bad > 20 ? `You stopped after ${r.at} steps. The worse answer still comes in ${r.bad} of 100 cases. Give it a little more time.` : `After ${r.at} steps, only **${r.good} of 100** are fine. The worse answer was gone long ago, but the training kept pushing, until the language broke. Stop earlier.`)); } } catch { at.textContent = LOST; } running = false; go.disabled = false; stop.disabled = true; }, 'go'); stop.disabled = true;
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, h('div', { class: 'row' }, go, stop), bar.el, at, h('p', { class: 'ft-ask', text: 'my lamp is broken' }), out));
}
const DATA = `{
  "prompt": [{"role": "user", "content": "My lamp is broken"}],
  "chosen": [{"role": "assistant",
              "content": "So sorry! You can give it back."}],
  "rejected": [{"role": "assistant",
                "content": "So sorry! It's not broken."}]
}`;
const CODE = `from trl import DPOConfig, DPOTrainer

trainer = DPOTrainer(
    model=model,
    args=DPOConfig(
        output_dir="kinder",
        beta=0.1,
        learning_rate=5e-6,
        num_train_epochs=1,
    ),
    train_dataset=pairs,
    processing_class=tokenizer,
)
trainer.train()`;
export async function build(root) {
  root.append(opening({ title: 'DPO', lede: 'More of the better answer, less of the worse one. And no reward model in between.', desk: desk() }), sheet(
    words('dpo', 'chosen', 'reference', 'beta'),
    cinema('dpo', 'DPO', 36),
    block('What one step does', null, h('ol', { class: 'ft-steps' }, [['It reads one pair', 'The same question, a chosen answer and a rejected one.'], ['It asks both models', 'How likely are the two answers for the model that’s trained, and how likely for its frozen copy, the **reference**?'], ['It compares the difference', 'Has the chosen answer already gained more than the rejected one? Then there’s little left to do for this pair.'], ['It moves the weights', 'The chosen answer becomes more likely, and the rejected one less likely.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', {}, [...T(b).childNodes]))))),
    block('RLHF or DPO?', null, table('RLHF and DPO compared', ['', 'RLHF', 'DPO'], [['Data', 'Preference pairs', 'Preference pairs'], ['Models in memory', 'Model, original, reward model, and often a fourth', 'Model and reference'], ['Tries out new answers', 'Yes', 'No, it only learns from the pairs'], ['Difficult to keep stable', 'Yes', 'Less, but stop in time'], ['When', 'Big teams, long trainings', 'The first thing to try with pairs']])),
    block('A pair in the training file', 'The field names are the ones of the library TRL.', notes(DATA, [[2, 'The question is the same for both answers.'], [3, 'The better answer.'], [5, 'The worse one. It should be something that your model could really write.']], { plain: true })),
    block('In Python', null, notes(CODE, [[4, 'A model that has already learned the task with normal fine-tuning.'], [7, 'Beta: how strongly it’s held near the reference.'], [8, 'Much smaller steps than in normal fine-tuning.'], [9, 'Short. Once is often enough.'], [11, 'Your pairs.']])),
    h('div', { class: 'block' }, pairs()),
    block('Three quick questions', null, questions('dpo', [
      { q: 'What does DPO not need?', a: 1, pic: pic('Three boxes, one crossed out', slab(24, 66, 80, 'pairs', '#dfead2') + slab(120, 66, 80, 'reward', '#f6d9cc') + slab(216, 66, 80, 'model', '#d5e0e2') + '<path d="M116 60L204 112" stroke="#b4471d" stroke-width="5"/>'), o: ['Preference pairs', 'A separate reward model', 'A frozen copy of the model'], why: 'It learns directly from the pairs. The frozen copy is needed, so that it doesn’t go too far.' },
      { q: 'The worse answer is gone, and DPO goes on for a long time. What can happen?', a: 0, pic: pic('A line that rises and then falls', '<path d="M34 150L90 40L190 44L286 146" fill="none" stroke="#b4471d" stroke-width="5" stroke-linejoin="round"/>'), o: ['The language breaks', 'The model gets better and better', 'Nothing, it just waits'], why: 'It keeps pushing the rejected answers down, and other words get lost on the way. So test often, and stop early.' },
      { q: 'Which pair teaches the most?', a: 2, pic: pic('Two answers to one question', slab(100, 24, 120, 'question', '#d5e0e2') + slab(40, 104, 110, 'chosen', '#dfead2') + slab(170, 104, 110, 'rejected', '#f6d9cc')), o: ['Two answers to different questions', 'A good answer and random letters', 'Two real answers of your model, one better than the other'], why: 'Then the difference is exactly what you want to change. The model would never write random letters anyway.' },
    ])), real('The DPO training on this page is real, with our tiny model and its own frozen copy. The settings in the Python program are for bigger models. The shop is made up. The program isn’t run here.')));
}
