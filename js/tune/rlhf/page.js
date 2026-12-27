// Level 15: Preference data and RLHF. You choose the better answers, a reward model learns your taste, and the tiny model learns to please it
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { ask } from '../model.js';
import { opening, sheet, words, cinema, block, table, T, real, pic, slab, label } from '../kit.js';
import { LOST } from '../trial.js';
import { hacking } from './game.js';
import { PAIRS, rewardModel, tasteView, nice } from './taste.js';

function desk() {
  let k = 0; const got = [], says = h('div', { class: 'ft-task', 'aria-live': 'polite' }, T('Two answers to the same customer. Which one is **better**? You decide. From your choices, a **reward model** learns your taste.')), pane = h('div', { class: 'ft-pane' });
  const next = () => { const [m, a, b] = PAIRS[k], swap = Math.random() < 0.5, card = (good, bad) => h('button', { type: 'button', class: 'ft-card', text: nice(good), onclick: () => { play('tap'); got.push([good, bad]); k++; k < PAIRS.length ? next() : done(); } }); pane.replaceChildren(h('p', { class: 'ft-key2' }, `Pair ${k + 1} of ${PAIRS.length}`), h('p', { class: 'ft-ask', text: m }), h('div', { class: 'ft-ab' }, swap ? [card(b, a), card(a, b)] : [card(a, b), card(b, a)])); };
  const done = () => {
    const R = rewardModel(got), out = h('p', { class: 'ft-answer ft-alone', role: 'status' }, '…'), state = h('p', { class: 'ft-key2', role: 'status' }, 'The language model hasn’t been trained yet.');
    says.replaceChildren(T('That’s your reward model: it gives points for each word, and for the length. Real ones are big neural networks, but the idea is the same. Now let our language model learn to **please** it.'));
    const go = btn('Train with these points', async () => { go.disabled = true; try { await ask('please', { pairs: got, beta: 0.5, show: ['my scarf is broken'] }, (x) => { state.textContent = `Step ${x.step} of 16, points ${x.reward.toFixed(1)}`; out.textContent = nice(x.said); }).then((r) => { if (r.stopped) return; out.textContent = nice(r.said[0]); says.replaceChildren(T(`It got **${r.good} of 100** answers exactly like the kind one, without a single written example. ${r.good > 60 ? 'Your choices were enough.' : 'That’s what **your** choices taught it. Choose others, and see what it becomes.'}`)); }); } catch { state.textContent = LOST; } go.disabled = false; }, 'go');
    pane.replaceChildren(tasteView(R), h('p', { class: 'ft-ask', text: 'my scarf is broken' }), out, state, h('div', { class: 'row' }, go, btn('Choose again', () => { k = 0; got.length = 0; says.replaceChildren(T('Try another taste. For example, always choose the **shorter** answer.')); next(); })));
  }; next();
  return h('div', { class: 'ft-bench no-voice' }, says, pane);
}
export async function build(root) {
  root.append(opening({ title: 'Preference data and RLHF', lede: 'Nobody can write the perfect answer to everything. But you can say which of two is better.', desk: desk() }), sheet(
    words('preference', 'rewardmodel', 'rlhf', 'hacking'),
    cinema('rlhf', 'Preference data and RLHF', 37),
    block('Three steps', 'RLHF stands for **reinforcement learning from human feedback**.', h('ol', { class: 'ft-steps' }, [['People compare', 'For each question, they choose the better of two answers. That gives thousands of preference pairs.'], ['A reward model learns their taste', 'It gives points to any answer, also to new ones that nobody has compared.'], ['The model learns from the points', 'It tries out answers. Those with more points become more likely. A common method for this step is called PPO.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))))),
    block('Why there has to be a penalty', 'The reward model is only a copy of people’s taste, and every copy has gaps. If the language model only wants points, it finds these gaps and writes nonsense that gets many points. That’s **reward hacking**. So there’s a **penalty** for every step away from the original model. It’s called the KL penalty.'),
    block('Good preference data', null, table('What makes good preference data', ['Do', 'Because'], [['Write down what “better” means', 'Otherwise, everybody chooses by their own taste'], ['Let several people compare the same pair', 'Then you see how often they disagree'], ['Compare answers of similar length', 'Otherwise the reward model learns “longer is better”'], ['Add pairs in which a trick loses', 'So the reward model knows the trick']])),
    h('div', { class: 'block' }, hacking()),
    block('Three quick questions', null, questions('rlhf', [
      { q: 'What does the reward model learn from?', a: 1, pic: pic('Two answers, one of them chosen', slab(40, 60, 110, 'A', '#dfead2', '#26301f', 60) + slab(170, 60, 110, 'B', '#f6d9cc', '#26301f', 60) + label(95, 48, 'better', 17)), o: ['From perfect answers', 'From people’s choices between two answers', 'From the loss'], why: 'Each choice tells it a little about what people like. Then it can give points to new answers.' },
      { q: 'The points rise and rise, but the answers get stranger. What’s going on?', a: 0, pic: pic('A rising line', '<path d="M40 150Q150 140 280 34" fill="none" stroke="#b4471d" stroke-width="5"/>'), o: ['Reward hacking', 'The model needs more points', 'The learning rate is too low'], why: 'It has found something that the reward model likes and people don’t. Read samples, not only the points.' },
      { q: 'What does the penalty do?', a: 2, pic: pic('A model on a lead', slab(40, 70, 90, 'original', '#d5e0e2') + '<path d="M130 90Q165 112 200 90" fill="none" stroke="#26301f" stroke-width="3"/>' + slab(200, 70, 80, 'new', '#f3cdb6')), o: ['It punishes the people', 'It makes the answers shorter', 'It keeps the model close to the original'], why: 'So the model only goes as far as the points are really worth it.' },
    ])), real('Everything here is live: the reward model learns from your choices in your browser, and our tiny model really learns from its points. Real reward models and models are millions of times bigger. The shop is made up.')));
}
