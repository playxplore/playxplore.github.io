// Level 23: Costs, providers and training again. A year as two lines, and the point where they cross
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, table, T, real, pic, slab, label } from '../kit.js';
import { slider } from '../trial.js';
import { year } from './game.js';
import { bill, euro, yearly } from './plan.js';

function desk() {
  const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }), g = yearly(), D = slider('Requests a day', [50, 200, 500, 1000, 2000, 5000, 10000, 20000], (n) => n.toLocaleString('en-US'), () => draw(), 3), O = slider('Data, tests and training, once', [1000, 2000, 4200, 8000, 15000], euro, () => draw(), 2), draw = () => { const r = bill({ day: D.value, once: O.value }); g.put(r); says.replaceChildren(T(r.at ? `From **month ${r.at}** on, the fine-tuned model is cheaper. After a year, you’ve saved **${euro(r.save)}**.` : `In this year, it **doesn’t pay off**: the fine-tuned model costs ${euro(-r.save)} more. Move the first slider.`)); }; draw();
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, D.el, O.el, g.el, h('p', { class: 'ft-key' }, h('i', { class: 'a' }), 'fine-tuned small model', h('i', { class: 'b' }), 'big model, long prompt'), h('p', { class: 'ft-key2', text: 'What has been paid up to each month. The prices are made up.' })));
}
const CODE = `def months_until_cheaper(per_day, big, own, once, server):
    """big and own: cents for a request. once and server: euros."""
    saved = per_day * 30 * (big - own) / 100 - server
    if saved <= 0:
        return None
    return once / saved

print(months_until_cheaper(1000, 0.8, 0.02, 4200, 330))
print(months_until_cheaper(5000, 0.8, 0.02, 4200, 330))`;
export async function build(root) {
  root.append(opening({ title: 'Costs, providers and training again', lede: 'The training itself is often the cheapest part. What does the whole year cost?', desk: desk() }), sheet(
    words('breakeven', 'retrain', 'lockin'),
    cinema('ftcosts', 'Costs, providers and training again', 35),
    block('The whole bill', null, table('What a fine-tuned model costs', ['What', 'When', 'Often forgotten'], [['Collecting and checking data', 'Before, and again and again', 'The hours of the people who know the job'], ['Building the eval', 'Before', 'Yes, very often'], ['The training', 'Several tries', 'The tries that didn’t work'], ['Running the model', 'Every month', 'A server also costs money at night'], ['Training again', 'When the task or the base model changes', 'Nearly always']])),
    block('When does it pay off?', 'Each request saves a little money. The more requests, the sooner the saving is bigger than what you paid at the beginning. That point is called **break-even**. We ran this little program, and it prints `None` and `5.0`.', notes(CODE, [[3, 'What you save in a month: requests times the difference, minus the server.'], [4, 'If the server costs more than you save, it never pays off.'], [8, '1,000 requests a day: too few.'], [9, '5,000 a day: about five months.']])),
    block('What if the provider stops?', 'With a hosted service, you often can’t download the fine-tuned model. If the service ends, or its base model is switched off, your model is gone. In 2026, OpenAI announced the end of its self-serve fine-tuning. So these three belong on **your own** disk: the training data, the eval, and the settings of the training. With them, you can train another model in a few days. If you have an open model, you also have the weights.'),
    block('When do you train again?', null, h('ol', { class: 'ft-steps' }, [['The inputs change', 'New products, new words, new kinds of questions.'], ['The eval on fresh examples falls', 'So test every month with new, real cases, not only with the old ones.'], ['A better base model comes out', 'An old LoRA doesn’t fit on it. But your data do.'], ['The provider ends the old model', 'Then you have a date, and no choice.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))))),
    h('div', { class: 'block' }, year()),
    block('Three quick questions', null, questions('ftcosts', [
      { q: 'What’s often the smallest part of the bill?', a: 0, pic: pic('Three columns', slab(50, 130, 60, '', '#b4471d', '#fff', 24) + slab(130, 50, 60, '', '#2f6b8a', '#fff', 104) + slab(210, 74, 60, '', '#8b8a70', '#fff', 80)), o: ['The training itself', 'The data', 'Running it for a year'], why: 'A LoRA training often costs only a few euros. People and servers cost more.' },
      { q: 'You have 20 requests a day. Fine-tune, to save money?', a: 1, pic: pic('Two lines that don’t cross', '<path d="M40 60L280 40" stroke="#b4471d" stroke-width="5"/><path d="M40 150L280 128" stroke="#2f6b8a" stroke-width="5" stroke-dasharray="10 6"/>'), o: ['Yes, always', 'No, it hardly ever pays off', 'Yes, but only at night'], why: 'You save a little with each request. With so few of them, you never get back what you paid.' },
      { q: 'What must never be only at the provider?', a: 2, pic: pic('A folder', '<path d="M90 60h50l12 14h78v72H90z" fill="#dfead2" stroke="#26301f" stroke-opacity=".3"/>'), o: ['The logo', 'The bill', 'Your data and your eval'], why: 'Models come and go. With your data and your eval, you can start again anywhere.' },
    ])), real('All prices, projects and events on this page are made up, but in a typical range. Prices change often, so calculate with today’s. The little program really ran.')));
}
