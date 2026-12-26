// Machine learning, part 2: Is it fair? A model that learned from old decisions refuses good customers of the new shop.
import '../words.js';
import { h, level, play, bench, checks, picks, facts, note, block, flow, notes, table, pic, slab, label, dot, path, arrow, C, bars } from '../kit.js';
import { FIELDS, SHOPS, groups, overall } from '../loans.js';
import { mend } from './game.js';

const CODE = `from fairlearn.metrics import MetricFrame, selection_rate
from sklearn.metrics import recall_score

result = MetricFrame(
    metrics={"approved": selection_rate, "good ones approved": recall_score},
    y_true=y_test, y_pred=model.predict(X_test),
    sensitive_features=shop_test,
)
print(result.by_group)
print(result.difference())`;
export const pc = (v) => `${Math.round(v * 100)}%`, ALL = FIELDS.map((f) => f[0]);
export const show2 = (el, g, key = 'good') => el.set(g.map((q, i) => [SHOPS[i], q[key], pc(q[key]), Math.abs(g[0][key] - g[1][key]) > 0.1 ? (q[key] < g[1 - i][key] ? 'bad' : 'now') : 'good']));
function desk() {
  const b = bars(), n = note(), f = facts(), all = groups(ALL, 'said'), VIEW = [['Everybody', () => { f.set([['Same answer as the clerk', pc(overall(ALL, 'said')), 'good']]); b.set([]); n.say('The model copies the clerk’s old decisions well. If you only look at this number, everything is fine.'); }], ['Who gets a yes?', () => { f.set([]); show2(b, all, 'yes'); n.say('The new shop gets far fewer. Are its customers worse at paying back?'); }], ['Who pays back?', () => { f.set([]); show2(b, all, 'paid'); n.say('No. In both shops, about three of four pay back.'); }], ['Good ones with a yes', () => { f.set([]); show2(b, all, 'good'); n.say('This is the problem. Of the people who would pay back, the old shop’s get a yes, and most of the new shop’s don’t.'); }]];
  const p = picks('Look at', VIEW.map((v) => v[0]), (i) => VIEW[i][1]()); VIEW[0][1](); return bench('Who may pay in instalments?', 'The model learned from the clerk’s old decisions. Look at the average first, then at the two shops.', p, f, b, n);
}
export function build(root) {
  level(root, { id: 'fairmodel', title: 'Is it fair?', lede: 'The watch company lets some customers pay in instalments. A model decides who. On average, it does well. But the average hides something.', desk: desk(), words: ['bias', 'proxy'], film: ['Behind the average', 37],
    quick: [
      ['A model is right 90% of the time. Is it fair?', ['Yes, 90% is a lot', 'You only know after looking at each group', 'Fairness has nothing to do with numbers'], 1, 'The 10% mistakes may all hit the same group.', 'One high bar and one low bar', slab(70, 30, 60, '', C.blue, C.ink, 120) + slab(180, 100, 60, '', C.ruby, C.ink, 50)],
      ['You delete the column “shop”. Is the problem gone?', ['Yes, always', 'Not if another column gives it away', 'Only with trees'], 1, 'Years as a customer nearly tells you the shop, because the new shop has only new customers. That’s a proxy.', 'A deleted column and one that points to it', slab(40, 70, 90, 'shop', C.pale) + path('M40 70L130 110M130 70L40 110', C.ruby, 4) + arrow(196, 90, 140, 90) + slab(200, 70, 90, 'years', C.gold)],
      ['Where do unfair labels come from?', ['From old human decisions', 'From too much memory', 'From the test set'], 0, 'If people decided unfairly, the model learns exactly that, and does it faster.', 'An old form goes into a model', slab(30, 60, 100, 'old yes / no', C.gold, C.ink, 60) + arrow(138, 90, 182, 90) + slab(190, 60, 100, 'model', C.blue, '#fff', 60)],
    ], source: 'Both groups were made with the same rule for paying back, so any difference comes from the model. Real cases are more complicated, and in many countries, the law has its own rules for credit decisions. The code uses the package Fairlearn. It doesn’t run here.' },
    block('Where does it come from?', 'The model isn’t mean. It copies what it was shown. That’s [[ml bias|label bias]].', flow('How a model becomes unfair', [['The clerk refused new customers', pic('Many refusals', slab(40, 40, 110, 'known: yes', C.blue, '#fff') + slab(40, 100, 110, 'new: no', C.ruby, '#fff') + slab(180, 70, 100, 'old rule', C.gold))], ['The model learns these decisions', pic('Decisions go into the model', slab(24, 70, 116, 'yes / no', C.gold) + arrow(146, 90, 184, 90) + slab(190, 70, 106, 'model', C.blue, '#fff'))], ['The new shop has mostly new customers', pic('Two shops with old and new customers', slab(30, 40, 180, 'old shop: known', C.blue, '#fff') + slab(30, 100, 260, 'new shop: nearly all new', C.ruby, '#fff'))]])),
    block('What does fair mean?', 'There’s more than one answer, and you usually can’t have all of them at once. So people have to decide together, not the computer alone.', table('Three ways to define fairness', ['Name', 'What should be equal?', 'A good question for'], [['Demographic parity', 'The share of yes in each group', 'Invitations, advertising'], ['Equal opportunity', 'The share of yes among those who deserve it', 'Credit, jobs'], ['Equal error rates', 'Both kinds of mistakes', 'Checks and controls']])),
    block('In a real project', null, notes(CODE, [[5, 'Two numbers: who gets a yes, and how many of the good ones do.'], [7, 'The group. It doesn’t have to be a column of the model.'], [9, 'Every number for each group.'], [10, 'The biggest gap between the groups. Watch it like the accuracy.']])),
    play(mend()));
}
