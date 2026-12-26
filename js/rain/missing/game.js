// The game of level 16: find out why the values are gone, then choose the repair. The rules are in rules.js, the wall is drawn by js/rain/wall.js, and real pandas does the repair
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, run, listing, km } from '../kit.js';
import { wall } from '../wall.js';
import { make, KEYS, NAMES, LIMIT, CALLS } from './rules.js';

const PLURAL = { type: 'bike types', town: 'cities', age: 'age groups' };
const csv = (list) => `id,type,city,age,km\n${list.map((b) => `${b.id},${b.type},${b.town},${b.age},${b.gap && !b.told ? '' : b.km}`).join('\n')}\n`;
const CODE = { drop: () => 'bikes = bikes.dropna(subset=["km"])', all: () => 'bikes["km"] = bikes["km"].fillna(bikes["km"].median())', group: (k) => `usual = bikes.groupby("${NAMES[k]}")["km"].transform("median")\nbikes["km"] = bikes["km"].fillna(usual)`, mark: () => 'bikes["km_missing"] = bikes["km"].isna()' };

export function reasons() {
  return game({ id: 'missing-reasons', title: 'Why are they missing?', how: 'Every column is a bike, and its height shows the kilometres. In some, the number is missing: `NaN`. Find out why. Then choose the repair, and real pandas does it.'.replaceAll('`', ''), start(api) {
    const f = frame(api, 3), order = Math.random() < 0.5 ? ['column', 'chance', 'itself'] : ['chance', 'column', 'itself']; let w = null;
    const part = (n) => {
      w?.free(); const s = make(order[n - 1]); s.list.order = KEYS; const gaps = s.list.filter((b) => b.gap); let calls = CALLS, busy = false, over = false;
      f.part(n, [`${gaps.length} of ${s.list.length} bikes have no kilometres. Sort the wall, and look where the gaps are. Or call a few sellers and ask.`, 'New bikes, and maybe another reason. Do the gaps lie together, or are they spread out?', 'Careful: this time, sorting alone may not be enough. What do the sellers say?'][n - 1]);
      w = wall(s.list, { onpick: (b) => call(b) });
      const sorts = [[null, 'Not sorted'], ['type', 'Type'], ['town', 'City'], ['age', 'Age']].map(([k, name]) => h('button', { type: 'button', class: 'rn-pick', 'aria-pressed': String(!k), text: name, onclick: () => { play('tap'); w.sort(k); sorts.forEach((b) => b.setAttribute('aria-pressed', String(b === sorts[[null, 'type', 'town', 'age'].indexOf(k)]))); } }));
      const phone = btn('', () => { const open = gaps.filter((b) => !b.told); if (open.length) call(open[Math.floor(Math.random() * open.length)]); }), heard = h('ul', { class: 'rn-heard', 'aria-live': 'polite' }), left = () => { phone.textContent = calls ? `Call a seller (${calls} left)` : 'No more calls'; phone.disabled = !calls || over; }; left();
      function call(b) {
        if (busy || over) return; if (!calls) { f.say('You have no more calls. Now choose a repair.'); return; } if (b.told) return; calls--; b.told = true; play('tap'); w.put(b, b.km); w.light(b); const much = b.km / b.usual; left();
        heard.prepend(h('li', {}, h('b', { text: km(b.km) }), ` ${b.type}, ${b.town}, ${b.age}. Bikes like this one usually have about ${km(b.usual)}`, h('em', { class: much > 1.35 ? 'high' : '', text: much > 1.35 ? 'much more than usual' : much < 0.7 ? 'less than usual' : 'nothing special' }))); f.say('');
      }
      /* the repairs */
      let how = null, key = 'type'; const code = h('div', { class: 'rn-code' }), pick = (h_) => { if (over) return; how = h_; play('tap'); cards.forEach((c) => c.el.setAttribute('aria-pressed', String(c.id === how))); code.replaceChildren(listing(CODE[how](key), { label: 'What pandas will do' })); go.disabled = false; };
      const choose = h('select', { 'aria-label': 'Which groups?', onchange: () => { key = choose.value; pick('group'); }, onclick: (e) => e.stopPropagation() }, Object.keys(NAMES).map((k) => h('option', { value: k, text: NAMES[k] })));
      const card = (id, name, more, extra) => { const el = h('button', { type: 'button', class: 'rn-card', 'aria-pressed': 'false', onclick: () => pick(id) }, h('b', { text: name }), h('span', { text: more })); return { id, el, box: extra ? h('div', { class: 'rn-cardbox' }, el, extra) : el }; };
      const cards = [card('drop', 'Drop', 'Throw these bikes out'), card('all', 'Fill with the median', 'The same number for all gaps'), card('group', 'Fill for each group', 'The median of similar bikes', h('label', {}, 'Groups by ', choose)), card('mark', 'Leave and mark', 'Guess nothing, ask for the real numbers')];
      const go = btn('Run the repair', () => mend(), 'go'); go.disabled = true;
      f.show(h('div', { class: 'rn-tools no-voice' }, h('span', { text: 'Sort by' }), sorts), w.el, h('div', { class: 'rn-tools' }, phone, h('small', { class: 'soft', text: 'or tap on a gap' })), heard, h('h3', { class: 'rn-sub', text: 'Your repair' }), h('div', { class: 'rn-cards no-voice' }, cards.map((c) => c.box)), code, h('div', { class: 'row' }, go));

      f.solve(() => { if (s.key) { choose.value = s.key; key = s.key; } pick(s.why === 'chance' ? 'drop' : s.why === 'column' ? 'group' : 'mark'); mend(); });
      async function mend() {
        if (busy || !how) return; busy = true; go.disabled = true; const open = gaps.filter((b) => !b.told); f.say('pandas is working …');
        const r = await run(`import pandas as pd\nbikes = pd.read_csv("bikes.csv")\n${CODE[how](key)}`, { files: { 'bikes.csv': csv(s.list) }, want: ['bikes["id"].tolist()', '[None if x != x else x for x in bikes["km"]]', 'bikes["km"].mean()'] }); if (!w || !f.stage.isConnected) return; busy = false;
        if (r.halt || r.error) { f.say('pandas didn’t answer. Please try again.', 'no'); go.disabled = false; return; }
        const now = new Map(r.want[0].map((id, i) => [id, r.want[1][i]])); for (const b of open) { if (!now.has(b.id)) w.drop(b); else if (now.get(b.id) !== null) w.put(b, now.get(b.id), 'filled'); }
        const got = r.want[2], off = (got - s.truth) / s.truth, near = Math.abs(off) <= LIMIT, high = off > 0; w.lines([{ km: s.truth, color: '#ffffff', dash: [7, 6], text: `truth ${km(s.truth)}`, below: high }, ...(how === 'mark' ? [] : [{ km: got, color: '#ffb13d', text: `your table ${km(got)}`, right: true, below: !high }])]); w.truth(true); w.light(null);
        const sum = how === 'mark' ? '' : `Your average is ${km(got)}, the truth is ${km(s.truth)}: ${Math.abs(off) < 0.01 ? 'almost exactly right' : `${Math.abs(off * 100).toFixed(0)}% ${high ? 'too high' : 'too low'}`}.`, won = s.why === 'itself' ? how === 'mark' : s.why === 'column' ? how === 'group' && key === s.key : how === 'drop' || (how !== 'mark' && near);
        const name = { chance: 'missing completely at random', column: 'missing at random', itself: 'missing not at random' }[s.why];
        if (won) {
          over = true; left(); cards.forEach((c) => { c.el.disabled = true; }); choose.disabled = true; f.win([sum, { chance: `${s.says} The gaps have nothing to do with the bikes. That’s called **${name}**. ${how === 'drop' ? 'So dropping them doesn’t distort anything. You only have fewer bikes.' : 'Filling works here, too. Dropping would have been enough.'}`, column: `${s.says} That’s called **${name}**: the column \`${NAMES[s.key]}\` tells you where the gaps are. So the median of the same ${s.key === 'type' ? 'type' : s.key === 'town' ? 'city' : 'age'} is a good guess.`, itself: `${s.says} That’s called **${name}**. Any filling would have made the average too low, and nobody would have noticed. You left the gaps, marked them, and now you can ask for the real numbers.` }[s.why]].filter(Boolean));
          return f.next([n < 3 ? 'Next part' : 'Finish', () => (n < 3 ? part(n + 1) : (w.free(), w = null, f.end('You asked why before you repaired', 'Missing completely at random: dropping a few rows is fine. Missing at random: fill from the group that explains the gaps. Missing not at random: no filling from the table can repair it, so mark the gaps and get the real values. Always write down what you did.')))]);
        }
        const hint = s.why === 'chance' ? (how === 'mark' ? 'Nothing is wrong with these gaps, they’re spread over all bikes. You could already finish the table.' : 'The gaps are spread evenly over all bikes. One number for all of them pulls the average to the middle.') : s.why === 'column' ? (how === 'mark' ? 'That’s honest. But here you can find the reason, and repair it. Sort the wall: in one group, nearly all numbers are missing.' : how === 'group' ? `The ${PLURAL[key]} don’t explain the gaps. Sort the wall by something else, and look for one group with nearly only gaps.` : 'Look where the gaps are when you sort the wall. In one group, nearly all numbers are missing, and this group is different from the rest.') : 'The orange marks show the real values of the gaps: they’re all higher than usual. The other bikes can’t tell you that. The sellers could.';
        f.lose([sum, hint].filter(Boolean)); f.next(['Try again', () => { f.clear(); w.reset(); gaps.forEach((b) => { if (b.told) w.put(b, b.km); }); go.disabled = !how; }], ['Other bikes, same part', () => part(n)]);
      }
    };
    part(1);
  } });
}
