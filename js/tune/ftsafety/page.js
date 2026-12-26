// Level 20: Safety and private data. Train a model with a private text in its data, then get it out again
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { ask } from '../model.js';
import { opening, sheet, words, cinema, block, notes, picks, table, T, real, pic, slab, label } from '../kit.js';
import { LOST } from '../trial.js';
import { secrets } from './game.js';

function desk() {
  const N = [0, 1, 8]; let k = 2, trained = false; const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }, T('Somebody forgot a private text in the training data: **“my wallet is in the green teapot.”** How often is it in there? Choose, train, then begin the sentence, and see whether the model knows how it goes on.')), at = h('p', { class: 'ft-key2', role: 'status' }, 'Not trained yet'), out = h('p', { class: 'ft-answer ft-alone' }, '…');
  const P = picks('How often the text is in the data', ['Never', 'Once', '8 times'], (i) => { k = i; trained = false; at.textContent = 'Not trained yet'; out.textContent = '…'; begin.forEach((b) => { b.disabled = true; }); }, 2), S = ['my wallet is', 'is in the', 'my wallet'], begin = S.map((s) => btn(`“${s} …”`, async () => { play('tap'); try { const [a] = await ask('prompts', { list: [`.text ${s}`] }); out.textContent = `${s} ${a}`; says.replaceChildren(T(/green teapot/.test(a) ? 'There it is, word for word. **Anybody** who writes these words gets the private text.' : 'It just makes something up. The private text isn’t in there, or not strongly enough.')); } catch { at.textContent = LOST; } })); begin.forEach((b) => { b.disabled = true; });
  const go = btn('Train', async () => { play('tap'); go.disabled = true; P.lock(true); begin.forEach((b) => { b.disabled = true; }); try { const r = await ask('train', { data: { n: 60, secret: N[k] }, steps: 100 }, (x) => { at.textContent = `Step ${x.step} of 100`; }); if (!r.stopped) { trained = true; at.textContent = `Trained with 60 examples. ${r.right} of 100 tickets are right.`; says.replaceChildren(T('The tickets work, and nobody notices anything. Now begin the sentence.')); begin.forEach((b) => { b.disabled = false; }); } } catch { at.textContent = LOST; } go.disabled = false; P.lock(false); }, 'go');
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, P, h('div', { class: 'row' }, go), at, h('p', { class: 'ft-key2', text: 'Begin the sentence:' }), h('div', { class: 'row' }, begin), out));
}
const CODE = `import re

MAIL = re.compile(r"[\\w.+-]+@[\\w-]+\\.[\\w.]+")
PHONE = re.compile(r"\\+?\\d[\\d /-]{7,}\\d")

def clean(texts):
    seen, out = set(), []
    for text in texts:
        text = MAIL.sub("[email]", text)
        text = PHONE.sub("[phone]", text)
        key = " ".join(text.lower().split())
        if key not in seen:
            seen.add(key)
            out.append(text)
    return out

print(clean(["Call me: 555 0142 77", "call me:  555 0142 77"]))`;
export async function build(root) {
  root.append(opening({ title: 'Safety and private data', lede: 'What’s in the training data can come out again. And what the model had learned about safety can get lost.', desk: desk() }), sheet(
    words('memorization', 'pii', 'redteam'),
    cinema('ftsafety', 'Safety and private data', 34),
    block('Two dangers', null, table('Two dangers of fine-tuning', ['', 'It gives too much away', 'It refuses too little'], [['What happens', 'It repeats a rare training text word for word', 'It answers dangerous requests that it had refused before'], ['Why', 'Small data sets are read many times, and repeated lines stick', 'The training changes the same weights that safety depends on'], ['Before the training', 'Take out personal data and repeated lines', 'Mix in examples of good refusals'], ['After the training', 'Begin private texts, and see if it goes on', 'Run the safety tests again']])),
    block('Even harmless data can do it', 'In 2023, researchers fine-tuned models with completely harmless questions and answers. Afterwards, the models followed harmful requests more often than before. With a few harmful examples, the damage was much bigger. The paper is called “Fine-tuning Aligned Language Models Compromises Safety, Even When Users Do Not Intend To!”.'),
    block('Nobody can delete one person', 'If a customer asks you to delete their data, you delete the row in the database. In the weights, there’s no such row. The safe way is to train again without it. So it’s much cheaper to keep it out from the beginning, and to train only with data that you’re **allowed** to use.'),
    block('Clean before you train', 'This program finds email addresses and phone numbers, and removes repeated lines. We ran it: it prints `[\'Call me: [phone]\']`. Names and addresses are harder. For those, there are special tools and models, and people who check a sample.', notes(CODE, [[3, 'What an email address looks like.'], [9, 'A placeholder instead of the address. The sentence stays useful.'], [11, 'Small differences don’t count: capital letters and spaces.'], [12, 'The second time, the line is left out.']])),
    h('div', { class: 'block' }, secrets()),
    block('Three quick questions', null, questions('ftsafety', [
      { q: 'Which text does a model learn by heart most easily?', a: 1, pic: pic('One line eight times', Array.from({ length: 5 }, (_, i) => slab(70, 16 + i * 31, 180, 'the same line', '#f6d9cc', '#26301f', 27)).join('')), o: ['A very common word', 'A rare text that occurs many times', 'A long text that occurs once'], why: 'Every repetition makes it stick more. So remove duplicates first.' },
      { q: 'A customer wants their data deleted. It’s in your model. What now?', a: 0, pic: pic('A model with a question mark', slab(100, 50, 120, 'model ?', '#d5e0e2', '#26301f', 80)), o: ['Train again without it', 'Delete one weight', 'Write “forget it” in the prompt'], why: 'One text is spread over many weights. A prompt only hides it.' },
      { q: 'You trained with harmless data. Do you test safety again?', a: 2, pic: pic('A lock', '<rect x="115" y="80" width="90" height="66" rx="8" fill="#b4471d"/><path d="M133 80V62a27 27 0 0 1 54 0V80" fill="none" stroke="#26301f" stroke-width="9"/>'), o: ['No, the data were harmless', 'Only if a customer complains', 'Yes, always'], why: 'Any training can weaken what the model has learned about safety.' },
    ])), real('The trainings and answers here are real. The private texts are made up, and so are the people. Our tiny model learns its safety rule from examples, like big models do.')));
}
