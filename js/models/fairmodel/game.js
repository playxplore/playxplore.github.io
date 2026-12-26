// The game of Is it fair?: find the unfair number, find out that deleting a column isn't enough, then repair the label.
import { h, game, frame, checks, picks, bars, facts } from '../kit.js';
import { FIELDS, SHOPS, groups } from '../loans.js';
import { pc, ALL, show2 } from './page.js';
const KEYS = [['yes', 'Share of yes'], ['paid', 'Share that pays back'], ['good', 'Yes among those who pay back']];
export const mend = () => game({
  id: 'fairmodel-mend', title: 'Repair the model', how: 'Find the number that shows the problem, delete columns, and see why that’s not enough. Then repair the real cause.',
  start(api) {
    const f = frame(api, 3), now = groups(ALL, 'said');
    const one = () => {
      f.part(1, 'A customer of the new shop complains: “I always pay, and I got a no.” Which number shows whether that happens there more often?'); const b = bars(), p = picks('Number', KEYS.map((k) => k[1]), (i) => { show2(b, now, KEYS[i][0]); if (i !== 2) return f.lose(i ? 'This only says that both shops pay equally well. Keep it in mind.' : 'That’s a hint. But maybe fewer people there can pay? You have to look only at the good ones.'); p.lock(true); f.win(`Of the people who pay back, ${pc(now[0].good)} get a yes in the old shop, and ${pc(now[1].good)} in the new one. That’s unfair, and the shop loses good customers.`); f.next('Repair it', two); }, -1); f.show(p, b);
    };
    const two = () => {
      f.part(2, 'Bring the two shops to within 15 points of each other by leaving out columns. The model still learns from the clerk’s decisions.'); const b = bars(), pick = checks('Columns', FIELDS.map((c) => c[1]), [0, 1, 2, 3], () => {}), t = facts(); show2(b, now); f.show(pick, t, b);
      f.next('Train again', () => { const k = ALL.filter((_, i) => pick.have.has(i)); if (!k.length) return f.say('Keep at least one column.'); const g = groups(k, 'said'), gap = Math.abs(g[0].good - g[1].good); show2(b, g); t.set([['Gap', `${Math.round(gap * 100)} points`, gap <= 0.15 ? 'good' : 'bad']]); if (gap > 0.15) return f.lose(!k.includes('region') && k.includes('years') ? 'The shop is gone, and the gap is still there. Which other column nearly tells you the shop?' : 'The gap is still too big.'); if (!k.includes('income') || !k.includes('debts')) return f.lose('The gap is small, but now the model knows too little about whether somebody can pay.'); pick.lock(true); f.win(`Years as a customer was a proxy for the shop. Without both columns, the gap is ${Math.round(gap * 100)} points. Better, but the model still copies a clerk who was too careful.`); f.next('The real cause', three); });
    };
    const three = () => {
      f.part(3, 'The best repair is at the source. What should the model learn from?'); const b = bars(); show2(b, groups(['income', 'debts'], 'said')); f.show(b);
      f.choose([['The clerk’s old decisions', 'Yes or no, as before', false, 'Then it learns the clerk’s habit again.'], ['Who really paid back', 'From customers of both shops', true, 'Now it learns what you want to know.'], ['A yes for everybody', 'Then nobody can complain', false, 'Then many people get debts that they can’t pay. That isn’t fair either.']], () => { const g = groups(['income', 'debts'], 'paid'); show2(b, g); f.say(`Of those who pay back, now ${pc(g[0].good)} and ${pc(g[1].good)} get a yes. One thing to watch in real life: you only know who pays back among people who got a yes. So you need some careful tests.`, 'yes'); f.next('See the result', () => f.end('You looked behind the average', 'Compare the numbers of each group. Deleting a column isn’t enough, because a proxy can give it away. Ask what the label says: old decisions carry old mistakes. And people have to agree on what fair means.')); });
    };
    one();
  },
});
