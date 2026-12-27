// Level 1: What is fine-tuning? A finished model is trained a little more, with examples of a new job
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, table, T, real, pic, slab, label } from '../kit.js';
import { trial, RIGHT, OLD } from '../trial.js';
import { newjob } from './game.js';

const SAY = ({ runs, last, args }) => {
  const tuned = runs.find((r) => !r.args.scratch), zero = runs.find((r) => r.args.scratch);
  if (tuned && zero) return `The same 100 steps: **${tuned.right} of 100** if you start with the trained model, and **${zero.right} of 100** if you start with random numbers. Fine-tuning uses what the model already knows.`;
  if (last && !last.args.scratch) return 'It has learned the new job. But was that because of our examples alone? Start with **Random numbers**, and train again.';
  if (last) return 'It doesn’t even know the words yet. Now start with the **Trained model**, and train again.';
  return args.scratch ? 'These are just random numbers, so the model talks nonsense. Press **Train**, with exactly the same examples.' : 'This model has already been trained. It answers customers politely. Now it should write short tickets for the workshop. Press **Train**.';
};
const CODE = `from trl import SFTConfig, SFTTrainer

trainer = SFTTrainer(
    model="Qwen/Qwen3-0.6B",
    train_dataset=data,
    args=SFTConfig(
        output_dir="tickets",
        num_train_epochs=1,
    ),
)
trainer.train()
trainer.save_model()`;

export async function build(root) {
  root.append(opening({ title: 'What is fine-tuning?', lede: 'Give a trained model 100 more small steps of training, and see what it becomes.', desk: trial({ says: SAY, base: { how: 'full' }, ways: [{ name: 'Start with', label: 'Start with', list: [['Trained model', {}], ['Random numbers', { scratch: true, rate: 0.004 }]] }], show: ['hello my lamp is broken please help', 'hi the ring is too small what now ?'], facts: [RIGHT, OLD], first: { right: 0, old: 100 }, before: null }) }), sheet(
    words('finetuning', 'pretraining', 'basemodel', 'weights', 'example'),
    cinema('whatsft', 'What is fine-tuning?', 37),
    block('Two trainings, one after the other', 'A language model gets its knowledge and its language in a first, very long training. Fine-tuning comes after that.', table('Pretraining and fine-tuning compared', ['', 'Pretraining', 'Fine-tuning'], [['What it reads', 'A huge amount of text of every kind', 'Hundreds or thousands of examples of one task'], ['What it learns', 'Language, facts, a little of everything', 'How to behave in your task'], ['How long it takes', 'Weeks, on many computers', 'Minutes to hours, often on one graphics card'], ['Who does it', 'A few big companies and research groups', 'You can']])),
    block('What it’s good for, and what not', 'Fine-tuning changes how a model **behaves**. It’s a weak way to give it new **facts**.', table('What fine-tuning is good for', ['You want', 'Fine-tuning?', 'Why'], [['Always the same format or tone', 'Yes', 'Hundreds of examples show it better than a long prompt'], ['A narrow task, with a small and cheap model', 'Yes', 'The small model only has to be good at one thing'], ['A long prompt that’s sent with every request', 'Often', 'The behaviour is in the weights, so the prompt gets shorter'], ['Prices, rules, documents', 'No', 'They change, and the model can’t show a source. That’s a job for RAG'], ['Something the model can already do with a good prompt', 'No', 'You’d pay for a training that you don’t need']])),
    block('In Python', 'This is the smallest real training with the library TRL. `data` holds your examples, and you’ll build them in part 2.', notes(CODE, [[4, 'The model that you start with. It’s already trained, and it’s downloaded from Hugging Face.'], [5, 'Your examples of the new task.'], [8, 'How often the training goes through all examples.'], [11, 'Here the weights change.'], [12, 'The result is a new model. The old one still exists, too.']])),
    h('div', { class: 'block' }, newjob()),
    block('Three quick questions', null, questions('whatsft', [
      { q: 'What does fine-tuning change?', a: 1, pic: pic('A model with thousands of numbers inside', slab(70, 40, 180, 'Model', '#d5e0e2') + Array.from({ length: 24 }, (_, i) => `<circle cx="${84 + (i % 8) * 22}" cy="${106 + Math.floor(i / 8) * 20}" r="6" fill="${i % 3 ? '#7fa3b4' : '#b4471d'}"/>`).join('')), o: ['The prompt', 'The weights of the model', 'The list of its words'], why: 'The weights are the numbers inside the model. Training moves them a little, so the new behaviour is there without a prompt.' },
      { q: 'Why did the model with random numbers fail with the same 100 steps?', a: 2, pic: pic('Two bars: trained model high, random numbers at zero', slab(70, 40, 70, '', '#b4471d', '#fff', 104) + label(105, 164, 'trained', 17) + slab(190, 138, 70, '', '#8b8a70', '#fff', 6) + label(225, 164, 'random', 17)), o: ['Its examples were worse', 'It had more numbers', 'It had to learn the whole language first'], why: 'Both saw the same examples. The trained model already knew the words, so it only had to learn a new way to answer.' },
      { q: 'Your shop’s prices change every week. Should you fine-tune them into the model?', a: 0, pic: pic('A price label that changes from 14 to 17', slab(50, 62, 90, '14 €', '#fffaf0') + label(160, 90, '→', 30) + slab(180, 62, 90, '17 €', '#f3cdb6')), o: ['No, look them up when somebody asks', 'Yes, every week', 'Yes, once is enough'], why: 'Facts that change belong outside the model. RAG or a tool reads the current price, and you can check where it comes from.' },
    ])), real('The training on this page is real. It runs in your browser with a tiny model: 116,288 numbers and 122 words. The shop and its messages are made up. The Python program isn’t run here.')));
}
