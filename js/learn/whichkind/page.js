// Machine learning, part 1: Which kind do I need? Three questions lead from a problem to a kind of learning.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { pic, tag, arrow, flow, words, opening, sheet, cinema } from '../kit.js';
import { desk } from './desk.js';

// question, [answer, where it leads]. A string is the end
export const PATH = {
  start: ['Could you write the rule down yourself?', ['Yes, in a few lines', 'rule'], ['No', 'answers']],
  answers: ['Do your examples come with the right answers?', ['Yes', 'kind'], ['No', 'instead']],
  kind: ['What does an answer look like?', ['A name or a yes/no', 'classification'], ['A number', 'regression']],
  instead: ['What do you have instead?', ['Only examples, and I look for groups', 'clustering'], ['A goal, and it can try things out', 'reinforcement'], ['Lots of text, pictures or sound', 'selfsup']],
};
export const ENDS = {
  rule: ['No machine learning', 'Write the rule. It’s cheaper, faster, and everybody can check it.', 'the price of a ticket by age'],
  classification: ['Classification', 'Supervised learning with a category as the answer.', 'spam or not spam'],
  regression: ['Regression', 'Supervised learning with a number as the answer.', 'the price of a flat'],
  clustering: ['Clustering', 'Unsupervised learning: it finds groups that nobody has named.', 'types of customers'],
  reinforcement: ['Reinforcement learning', 'An agent tries things out and gets rewards.', 'a robot that learns to walk'],
  selfsup: ['Self-supervised learning', 'A part of the data is hidden, and the machine guesses it.', 'a language model'],
};
const ask = (x, t) => `<rect class="gh-cover" x="${x}" y="60" width="96" height="52" rx="6"/><text class="gh-ask" x="${x + 48}" y="94" text-anchor="middle">${t}</text>`;
export function build(root) {
  root.append(start(), sheet(
    cinema('whichkind', 'Which kind do I need?', 39),
    words('supervised', 'unsupervised', 'reinforcement', 'self-supervised', 'label'),
    block('Start with the data, not with the method', 'People often ask first: which algorithm? Ask something else first: what do I have to learn from? The answer nearly always decides the kind of learning.',
      flow('The way to a method in three pictures', [['What do I have?', pic('A question leads to labels', ask(40, 'data?') + arrow(146, 86) + tag(252, 86, 'labels', 92))], ['What do I want to know?', pic('A question leads to a number', ask(40, 'goal?') + arrow(146, 86) + tag(256, 86, 'a number', 100))], ['That’s the kind', pic('Both lead to regression', tag(64, 86, 'labels', 84) + arrow(116, 86) + tag(238, 86, 'regression', 116))]])),
    h('div', { class: 'block' }, desk()),
    block('All of them, side by side', null, h('div', { class: 'gh-table' }, h('table', {}, h('thead', {}, h('tr', {}, ['Kind', 'What you have', 'What you get'].map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, [['Classification', 'Examples with a name on each', 'A name for something new'], ['Regression', 'Examples with a number on each', 'A number for something new'], ['Clustering', 'Examples without answers', 'Groups'], ['PCA', 'Examples with many columns', 'Fewer columns'], ['Reinforcement', 'A goal and a place to try', 'A way to act'], ['Self-supervised', 'Lots of raw data', 'A model that can be trained further']].map((r) => h('tr', {}, r.map((t, i) => h(i ? 'td' : 'th', i ? { text: t } : { scope: 'row', text: t })))))))),
    block('Real projects mix them', 'A chatbot like ChatGPT first learned self-supervised, from huge amounts of text. Then it learned supervised, from examples of good answers. At last came rewards, from people who compared answers. Each kind did the part that it’s good at.'),
    block('Three quick questions', null, questions('whichkind', [
      { q: 'You have 5,000 old support emails, each with the team that solved it. New ones should go to the right team. Which kind?', a: 0, pic: pic('A letter leads to one of three boxes', '<rect class="gh-tag" x="40" y="62" width="70" height="46" rx="4"/><path class="gh-pen" d="M40 64L75 90L110 64"/>' + arrow(150, 86) + '<path class="gh-draw" d="M206 34H278V62H206ZM206 72H278V100H206ZM206 110H278V138H206Z"/>'), o: ['Classification', 'Clustering', 'Regression'], why: 'The old emails come with the right answer, and the answer is a name: the team.' },
      { q: 'A shipping price depends on the weight: up to 2 kg it’s 5 euros, above that 9. What do you use?', a: 1, pic: pic('A parcel on a scale', '<path class="gh-draw" d="M112 58H208V112H112ZM160 58V112M92 126H228"/>'), o: ['Regression', 'No machine learning, just a rule', 'A decision tree'], why: 'The rule is known and short. A model could only make mistakes here.' },
      { q: 'You have readings of 900 machines, and nobody knows which types there are. What do you try first?', a: 2, pic: pic('Three groups of dots', [[80, 60], [96, 78], [74, 84], [170, 52], [186, 66], [164, 72], [232, 118], [250, 104], [244, 130]].map(([x, y]) => `<circle class="gh-stopper" cx="${x}" cy="${y}" r="7"/>`).join('')), o: ['Classification', 'Reinforcement learning', 'Clustering'], why: 'There are no answers to learn from, and you’re looking for groups.' },
    ])),
    P('The problems on this page are examples that we made up. How ChatGPT learned: OpenAI, “Introducing ChatGPT”, 2022.', 'source')));
}

function start() {
  const box = h('div', { class: 'gh-path' }), way = h('ol', { class: 'gh-track' });
  const go = (at) => { if (ENDS[at]) { const [name, text, such] = ENDS[at]; box.replaceChildren(h('p', { class: 'gh-end', role: 'status' }, h('span', { text: 'You need' }), h('b', { text: name }), h('span', { text: `${text} For example: ${such}.` })), btn('Start again', begin, 'go')); return; } const [q, ...a] = PATH[at]; box.replaceChildren(h('h2', { text: q }), h('div', { class: 'opts' }, a.map(([t, to]) => h('button', { type: 'button', class: 'opt', text: t, onclick: () => { way.append(h('li', {}, h('span', { text: q }), h('b', { text: t }))); go(to); } })))); }, begin = () => { way.replaceChildren(); go('start'); };
  begin(); return opening('Which kind do I need?', 'Think of a problem of your own. Three questions lead you to the kind of learning that fits.', way, [box]);
}
