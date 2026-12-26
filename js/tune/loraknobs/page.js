// Level 12: Rank, alpha and target modules. How much a LoRA can learn, how strongly it counts, and where it sits
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, table, T, real, pic, slab, label } from '../kit.js';
import { trial, RIGHT, SIZE } from '../trial.js';
import { ATT, FFN, smallest } from './game.js';

const SAY = ({ last, runs }) => {
  if (!last) return 'A LoRA has three settings. Train once as it is, and then change **one** of them.'; const { rank, alpha, layers } = last.args, r = `**${last.right} of 100**`, k = alpha / rank;
  if (layers === FFN) return `${r}. Without the attention layers, this LoRA can’t learn the job. It has to look at the words “broken” and “lamp”, and that’s what attention does.`; if (k >= 8) return `${r}. The correction is multiplied by ${alpha} ÷ ${rank} = ${k}. That’s so strong that the training becomes unstable.`; if (k < 0.5) return `${r}. The correction is multiplied by ${alpha} ÷ ${rank} = ${k}. It hardly counts, so in 100 steps it doesn’t get far.`;
  if (rank === 1) return `${r}. With rank 1, there’s very little space for something new.`; if (rank === 16) return `${r}, with a file that’s four times as big as with rank 4. Was it worth it?`; return `${r}. The correction counts ${alpha} ÷ ${rank} = ${k} times. ${runs.length < 3 ? 'Change one more thing and compare.' : 'Look at the list: which setting mattered most?'}`;
};
const CODE = `from peft import LoraConfig

lora = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules="all-linear",
    lora_dropout=0.05,
    task_type="CAUSAL_LM",
)`;
export async function build(root) {
  root.append(opening({ title: 'Rank, alpha and target modules', lede: 'Three settings decide whether a LoRA learns your task. Change them one at a time.', desk: trial({ says: SAY, ways: [{ name: 'Rank', label: 'Rank', now: 1, list: [['1', { rank: 1 }], ['4', { rank: 4 }], ['16', { rank: 16 }]] }, { name: 'Alpha', label: 'Alpha', now: 1, list: [['1', { alpha: 1 }], ['8', { alpha: 8 }], ['64', { alpha: 64 }]] }, { name: 'Where', label: 'Where', list: [['All layers', { layers: [...ATT, ...FFN] }], ['Attention', { layers: ATT }], ['Feed-forward', { layers: FFN }]] }], facts: [RIGHT, SIZE], first: { right: 0, trained: 0, all: 116288 }, log: (r) => ({ name: `Rank ${r.args.rank}, alpha ${r.args.alpha}, ${r.name.split(', ')[2].toLowerCase()}`, n: r.right, ok: r.right >= 90 }) }) }), sheet(
    words('rank', 'alpha', 'targets', 'feedforward'),
    cinema('loraknobs', 'Rank, alpha and target modules', 36),
    block('The three settings', null, table('The three settings of a LoRA', ['Setting', 'What it does', 'A good start'], [['**Rank** `r`', 'How big A and B are, so how much they can learn. The file grows with it', '8 or 16'], ['**Alpha** `lora_alpha`', 'The correction is multiplied by `alpha / r`', 'The same number as the rank, or twice as much'], ['**Target modules**', 'Which layers get a LoRA', 'All linear layers']])),
    block('If you change the rank, change alpha too', 'What counts is `alpha / r`. With rank 8 and alpha 16, it’s 2. If you take rank 32 and forget alpha, it’s 0.5, so the LoRA counts only a quarter as much. Then you’ve changed **two** things, and you don’t know which one made the difference.'),
    block('Where should it sit?', 'The first LoRA paper only used the attention layers. In 2025, Thinking Machines compared them: LoRA on **all** layers did better than on the attention alone, even with the same number of trained parameters. In our tiny model, the attention is enough, because the job is so simple.'),
    block('In Python', null, notes(CODE, [[4, 'The rank.'], [5, 'Alpha: here, the correction counts 32 ÷ 16 = 2 times.'], [6, 'PEFT finds all linear layers by itself.'], [7, 'Dropout switches off a few inputs by chance in each step. That helps a little against overfitting.']])),
    h('div', { class: 'block' }, smallest()),
    block('Three quick questions', null, questions('loraknobs', [
      { q: 'You go from rank 8 to rank 16, and want to change nothing else. What do you do with alpha?', a: 1, pic: pic('Alpha divided by rank', label(160, 82, 'alpha ÷ rank', 26) + label(160, 122, '16 ÷ 8 = 2', 20, '#5a5f4c')), o: ['Leave it', 'Double it', 'Set it to 1'], why: 'Then alpha ÷ rank stays the same, and you really only compare the two ranks.' },
      { q: 'The model doesn’t learn your difficult task, not even after a long training. What do you try?', a: 2, pic: pic('A thin and a wide matrix', slab(70, 40, 24, '', '#cf8a45', '#fff', 100) + label(160, 98, '→', 28) + slab(200, 40, 70, '', '#cf8a45', '#fff', 100)), o: ['A smaller rank', 'Only the last layer', 'A higher rank'], why: 'More rank means more space for something new. If even that isn’t enough, try full fine-tuning.' },
      { q: 'Alpha is far too big. What do you see?', a: 0, pic: pic('A line that jumps up and down', '<path d="M30 60L60 110L90 50L120 120L150 66L180 116L210 58L240 112L285 64" fill="none" stroke="#b4471d" stroke-width="5"/>'), o: ['The loss jumps', 'The file gets bigger', 'Nothing'], why: 'The correction counts too strongly, so each step has too much effect. It’s like a learning rate that’s too high.' },
    ])), real('All trainings here are real, with our tiny model. The comparison of the layers is from “LoRA Without Regret” by Thinking Machines, 2025. The sizes in part 3 of the game are calculated from the real layers of Qwen3-0.6B. The program isn’t run here.')));
}
