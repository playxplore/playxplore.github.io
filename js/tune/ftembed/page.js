// Level 22: Fine-tuning an embedding model. A real search with real vectors, before and after a training in the page
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { opening, sheet, words, cinema, block, notes, table, T, real, pic, slab, label } from '../kit.js';
import { bars } from '../trial.js';
import { bank, best, where, learn } from './bank.js';
import { pull } from './game.js';

const NOT = 'The vectors couldn’t be loaded. Check your connection, and open the page again.';
function desk() {
  const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }, T('Customers ask about the **Solvik** and the **Bramo**. The help pages say “lamp” and “kettle”. No general embedding model knows these names. Look at what the search finds.')), sel = h('select', { class: 'ft-select', 'aria-label': 'Question' }), list = h('ol', { class: 'ft-found' }), res = bars('wide'), at = h('p', { class: 'ft-key2', role: 'status' }); let S = null, runs = [];
  const show = () => { const i = +sel.value, want = S.file.asks[i].page; list.replaceChildren(...best(S, i).slice(0, 3).map(({ page, score }) => h('li', { class: page === want ? 'ok' : '' }, h('span', { text: S.file.pages[page] }), h('b', { text: score.toFixed(2) })))); }, put = (name, w) => { runs = [...runs.filter((r) => r.name !== name), { name, n: w.ok, of: 32, text: `${w.ok} of 32`, ok: w.ok > 25 }]; res.put(runs); };
  const go = btn('Train with 32 pairs', async () => { play('tap'); go.disabled = true; const w = await learn(S, S.lessons.map((i) => ({ ask: i, page: S.file.asks[i].page })), { hard: (p) => [p ^ 1], wait: 30, live: (i, l) => { at.textContent = `Step ${i} of 60, loss ${l.toFixed(2)}`; show(); } }); put('After the training', w); at.textContent = 'Trained. None of these 32 test questions was in the training.'; show(); go.disabled = false; says.replaceChildren(T(`From 12 to **${w.ok} of 32**. It has learned from the pairs what a Solvik is. Nobody told it with a rule.`)); }, 'go'); go.disabled = true; sel.addEventListener('change', () => { play('tap'); show(); });
  bank().then((s) => { S = s; S.reset(); sel.replaceChildren(...S.tests.map((i) => h('option', { value: i, text: S.file.asks[i].text }))); sel.value = S.tests[2]; put('Before', where(S, S.tests)); show(); go.disabled = false; at.textContent = 'Green: the right page. The number says how near it is.'; }).catch(() => { at.textContent = NOT; });
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, sel, list, h('div', { class: 'row' }, go), at, h('p', { class: 'ft-key2', text: 'Right page in first place, for 32 test questions:' }), res.el));
}
const CODE = `from datasets import Dataset
from sentence_transformers import (
    SentenceTransformer,
    SentenceTransformerTrainer,
)
from sentence_transformers.sentence_transformer.losses import (
    MultipleNegativesRankingLoss,
)

model = SentenceTransformer("all-MiniLM-L6-v2")
data = Dataset.from_dict({
    "anchor": ["My Solvik stays dark"],
    "positive": ["Lamps: change the bulb ..."],
    "negative": ["Lamps: send one back ..."],
})
trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=data,
    loss=MultipleNegativesRankingLoss(model),
)
trainer.train()`;
export async function build(root) {
  root.append(opening({ title: 'Fine-tuning an embedding model', lede: 'The best language model can’t help if the search gives it the wrong page.', desk: desk() }), sheet(
    words('embedding', 'negative', 'recall', 'contrastive'),
    cinema('ftembed', 'Fine-tuning an embedding model', 35),
    block('Pull together, push apart', null, h('ol', { class: 'ft-steps' }, [['Take a pair', 'A question, and the passage that answers it.'], ['Compare', 'How near is the question to its passage, and how near to all the wrong ones in the same batch?'], ['Pull and push', 'The right passage comes closer, the wrong ones move away. This is called a **contrastive loss**.'], ['Add hard negatives', 'Passages that look right, but aren’t: the same product, but another problem.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', {}, [...T(b).childNodes]))))),
    block('Try this first', 'Fine-tuning isn’t the first step for a bad search either.', table('What to try before fine-tuning', ['Try', 'It helps when'], [['Better chunks', 'Passages are cut in the middle, or lose their title'], ['Hybrid search', 'Exact names and numbers matter'], ['A reranker', 'The right passage is found, but not in first place'], ['Another embedding model', 'Your language or your field is poorly covered'], ['Fine-tuning', 'Your words are special, and you have real questions with their right passages']])),
    block('In Python', 'With the library Sentence Transformers. In a real project, there are hundreds or thousands of rows.', notes(CODE, [[10, 'A small, free embedding model.'], [12, 'What people ask.'], [13, 'The passage that answers it.'], [14, 'The hard negative: the right product, but the wrong page.'], [19, 'This loss also uses all the other passages of the batch as wrong ones.']])),
    block('Don’t forget the index', 'If you fine-tune the whole embedding model, the vectors of your **documents** change, too. Then all documents have to be embedded again. Old and new vectors don’t fit together, and nothing warns you.'),
    h('div', { class: 'block' }, pull()),
    block('Three quick questions', null, questions('ftembed', [
      { q: 'What does one training example look like?', a: 1, pic: pic('Two boxes that belong together', slab(30, 66, 110, 'question', '#d5e0e2') + '<path d="M144 86H176" stroke="#26301f" stroke-width="4"/>' + slab(180, 66, 110, 'passage', '#dfead2')), o: ['A question and a number', 'A question and its right passage', 'A long text'], why: 'The model learns that these two belong together. Wrong passages make it stronger.' },
      { q: 'What’s a hard negative?', a: 0, pic: pic('Two similar pages', slab(40, 50, 110, 'lamp: bulb', '#dfead2', '#26301f', 80) + slab(170, 50, 110, 'lamp: return', '#f6d9cc', '#26301f', 80)), o: ['A passage that looks right, but isn’t', 'A very long passage', 'A passage about something completely different'], why: 'From easy ones, it learns little. It has to learn exactly the small difference.' },
      { q: 'After the training, new questions go to the new model. And the documents?', a: 2, pic: pic('Old and new points', '<circle cx="90" cy="90" r="40" fill="#d5e0e2"/><circle cx="230" cy="90" r="40" fill="#f3cdb6"/>' + label(90, 96, 'old') + label(230, 96, 'new')), o: ['They can stay as they are', 'They have to be deleted', 'They have to be embedded again'], why: 'Vectors of two different models can’t be compared.' },
    ])), real('The vectors come from the real model mxbai-embed-large. In this page, a small layer on top of the question’s vector is trained, so the documents can stay. The shop, its products and its help pages are made up. The Python program isn’t run here.')));
}
