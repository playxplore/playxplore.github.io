// The game of level 4: cut examples out of messy chats, repair a file, and choose examples that show every kind of problem
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, T } from '../kit.js';
import { lab, bars, stepper } from '../trial.js';
import { check } from './check.js';

const CHATS = [
  { lines: [['Customer', 'hi, is anybody there??', 0], ['Customer', 'the mug i got yesterday has a crack', 'user'], ['Mara', 'One moment, I’ll have a look.', 0], ['Mara (note)', 'coffee break 10:15', 0], ['Mara (ticket)', 'broken: mug', 'assistant']] },
  { lines: [['Customer', 'I ordered a green scarf, and this one is red.', 'user'], ['Mara', 'Oh no!!', 0], ['Mara (ticket)', 'wrong: scraf', 'typo'], ['Mara (ticket)', 'wrong: scarf', 'assistant'], ['Customer', 'thanks, bye', 0]] },
];
const BROKEN = [
  ['{"messages": [', '{"role": "user", "content": "My lamp is broken"}, ', '{"role": "assistant", "content": "broken: lamp"}', ', ]}', 3, ']}', 'The comma before the closing bracket had to go. JSON doesn’t allow it.'],
  ['{"messages": [', '{"role": "user", "content": "Where is my clock?"}, ', '{"role": "bot", "content": "late: clock"}', ']}', 2, '{"role": "assistant", "content": "late: clock"}', 'The role is called `assistant`. The trainer doesn’t know `bot`.'],
  ['{"messages": [', '{"role": "user", "content": "The ring is too small"}, ', '{"role": "assistant", "content": ""}', ']}', 2, '{"role": "assistant", "content": "small: ring"}', 'The answer was empty. The model would have learned to say nothing.'],
  ['{"messages": [', '{"role": "assistant", "content": "wrong: vase"}, ', '{"role": "user", "content": "This isn’t my vase"}', ']}', 1, '', 'The answer stood before the question. The last message has to come from the assistant.'],
];
export function chats() {
  return game({ id: 'pairdata-chats', title: 'From chat to training file', how: 'Turn messy support chats into training examples, repair a JSONL file that the trainer refuses, and buy the examples that show the model everything it needs.', start(api) {
    const f = frame(api, 3);
    const one = (n = 0) => {
      f.part(1, n ? 'The second chat. Again: tap the customer’s message, then the answer that the model should learn.' : 'Make an example out of this chat. Tap the **customer’s message** that says what’s wrong, then the **answer** that the model should learn.'); let user = -1, bot = -1; const c = CHATS[n].lines, json = h('pre', { class: 'ft-code', 'aria-live': 'polite' });
      const draw = () => { rows.forEach((b, i) => b.setAttribute('aria-pressed', String(i === user || i === bot))); json.textContent = `{"messages": [{"role": "user", "content": ${user < 0 ? '…' : JSON.stringify(c[user][1])}}, {"role": "assistant", "content": ${bot < 0 ? '…' : JSON.stringify(c[bot][1])}}]}`; };
      const rows = c.map(([who, t], i) => h('button', { type: 'button', class: 'ft-card', 'aria-pressed': 'false', onclick: () => { play('tap'); if (who === 'Customer') user = user === i ? -1 : i; else bot = bot === i ? -1 : i; draw(); } }, h('small', { text: who }), t)); draw();
      const go = btn('Add it to the file', () => { if (user < 0 || bot < 0) { f.say('An example needs two parts: a message and an answer.'); return; } if (c[user][2] !== 'user') return f.lose('This message doesn’t say what’s wrong. The model couldn’t know the answer from it.'); if (c[bot][2] === 'typo') return f.lose('There’s a typing mistake in this answer. The model copies it, so take the correct one.'); if (c[bot][2] !== 'assistant') return f.lose('That’s small talk or a note. The model should learn to write the ticket.'); rows.forEach((b) => { b.disabled = true; }); go.disabled = true; if (!n) { play('good'); f.say('That’s a clean example: the real message with its small letters, and the perfect answer.', 'yes'); f.next('Next chat', () => one(1)); } else { f.win('Two examples from two chats. The greeting, the notes and the mistake stay outside, because the model would learn them, too.'); f.next('Next part', two); } }, 'go');
      f.stage.replaceChildren(h('div', { class: 'ft-cols no-voice' }, h('div', { class: 'ft-rows' }, rows), h('div', {}, json, h('div', { class: 'row' }, go))));
    };
    const two = () => {
      f.part(2, 'The trainer refuses this file. Each line has one mistake. Tap the piece that’s wrong.'); let left = BROKEN.length;
      const lines = BROKEN.map((b) => { const parts = b.slice(0, 4), out = h('small', { class: 'ft-res' }), row = h('div', { class: 'ft-jline' }), show = () => { const r = check(parts.join('')); out.replaceChildren(...T(r.why).childNodes); out.className = `ft-res ${r.ok ? 'ok' : ''}`; }; const draw = (done) => row.replaceChildren(...parts.map((p, i) => h('button', { type: 'button', class: 'ft-jpart', disabled: done, text: p, onclick: () => { if (i !== b[4] && !(b[4] === 1 && i === 2)) { f.lose('This piece is fine. Read what the checker says below the line.'); return; } if (b[4] === 1) { parts[1] = `${b[2]}, `; parts[2] = b[1].replace(/, $/, ''); } else parts[i] = b[5]; show(); draw(true); row.parentElement.classList.add('yes'); left--; if (left) { play('good'); f.say(b[6], 'yes'); } else { f.win(`${b[6]} Now the trainer accepts all lines.`); f.next('Next part', three); } } }))); draw(false); show(); return h('div', { class: 'ft-card' }, row, out); });
      f.stage.replaceChildren(h('div', { class: 'ft-rows no-voice' }, lines));
    };
    const three = () => {
      f.part(3, 'You can pay for **80 examples**, in packs of ten. Which kinds of problems do you buy? The model should get at least **85 of 100** new tickets right. It really trains with your packs.');
      const KINDS = ['broken', 'late', 'wrong', 'small', 'unwanted'], n = { broken: 8, late: 0, wrong: 0, small: 0, unwanted: 0 }, box = lab(f), sum = () => KINDS.reduce((a, k) => a + n[k], 0), left = h('b', { class: 'ft-big' }), rows = KINDS.map((k) => stepper(k, 0, 8, n[k], (v) => { n[k] = v; tell(); }, (v) => `${v * 10} examples`)), tell = () => { left.textContent = `${sum()} of 8 packs`; go.disabled = sum() !== 8; }, tried = bars('wide');
      const runs = [], go = btn('Train', async () => { go.disabled = true; rows.forEach((r) => r.lock(true)); const amounts = Object.fromEntries(KINDS.filter((k) => n[k]).map((k) => [k, 10 * n[k]])), none = KINDS.filter((k) => !n[k]), name = KINDS.map((k) => n[k]).join(' · '), r = await box.run({ data: { amounts } }); rows.forEach((x) => x.lock(false)); tell(); if (!r) return; runs.push({ name: `Packs: ${name}`, n: r.right, ok: r.right >= 85 }); tried.put(runs);
        if (r.right < 85) return f.lose(none.length ? `Only ${r.right} of 100. It has never seen ${none.map((k) => `**${k}**`).join(', ').replace(/, ([^,]*)$/, ' or $1')}, so it can’t write that. More of the same doesn’t help.` : `${r.right} of 100. All five kinds are there now, but some have very few examples. People say “broken” and “late” in many different ways, so these need more than one pack.`); f.win(`**${r.right} of 100**, with the same number of examples as before. Every kind of problem occurs now. That’s called **coverage**.`); f.next('Finish', () => f.end('Examples that cover the task', 'A training example is an input with the answer I want, as one JSON object in each line of a JSONL file. I check the format with a program. The examples have to look like the real inputs, and every kind of case has to occur, because the model can’t learn what it never sees.')); }, 'go'); tell();
      f.stage.replaceChildren(h('div', { class: 'ft-cols no-voice' }, h('div', {}, h('div', { class: 'ft-rows' }, rows.map((r) => r.el)), h('div', { class: 'ft-sum' }, left, go)), box.el), tried.el);
    };
    one();
  } });
}
