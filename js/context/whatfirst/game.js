// The game of level 4: where does something stand in the context? All results were measured with a real model, 20 questions for each arrangement (tools/context_long.py).
import { h, btn, game, frame, loading, slider, mark, play, calm } from '../parts.js';

const NAMES = { r: ['The rules', 'You answer questions about the theatre … with the number only', 'seal'], d: ['The documents', '80 notes, about 2,300 tokens', 'bigbook'], q: ['The question', 'For example: How long is the break of The Clockmaker?', 'sheet'] };
const count = (marks) => [...marks].filter((x) => x === '1').length;

export const play4 = () => game({
  id: 'whatfirst-order', title: 'Put it in order',
  how: 'The same text can work better or worse, depending on **where it stands** in the context. You move things around, a real model answers 20 questions, and you see what changes. And what doesn’t.',
  async start(api) {
    const d = await loading(api.body, 'whatfirst'); if (!d) return; const F = frame(api, 3), { left, side } = F;
    // the board with the 20 marks. show(marks) draws them, and says how many are right
    const board = (title) => { const dots = h('div', { class: 'ce-dots', role: 'img' }), head = h('p', { class: 'ce-room', role: 'status', text: 'Nothing measured yet.' }), past = h('ul', { class: 'ce-past' }), el = h('div', { class: 'ce-board' }, h('h3', { text: title }), dots, head, past); el.show = async (marks, name, word = 'answers are right') => { const k = count(marks); dots.replaceChildren(); dots.setAttribute('aria-label', `${k} of 20 ${word}`); for (const x of marks) { dots.append(mark(x === '1' ? 'r' : 'w')); if (!calm()) await new Promise((ok) => setTimeout(ok, 45)); } head.textContent = `${k} of 20 ${word}`; head.className = `ce-room ${k < 14 ? 'bad' : ''}`; if (![...past.children].some((x) => x.dataset.n === name)) past.append(h('li', { 'data-n': name }, h('span', { text: name }), h('i', { style: `width:${k * 5}%` }), h('b', { text: String(k) }))); return k; }; return el; };

    /* part 1: one note moves through a long text */
    const place = () => {
      F.part(1, 'One note has the answer. It stands in a long text with 150 reports and four similar notes. Measure at least three places: does it matter where it stands?');
      const AT = [0, 0.25, 0.5, 0.75, 1], WORD = ['At the very beginning', 'After a quarter', 'In the middle', 'After three quarters', 'At the very end'], seen = new Set(), B = board('20 questions, 20 answers'), strip = h('div', { class: 'ce-text', 'aria-hidden': 'true' }), pin = h('b'); let i = 2, busy = false; strip.append(...Array.from({ length: 34 }, (_, k) => h('i', { style: `width:${58 + ((k * 37) % 41)}%` })), pin); left.append(B);
      const show = () => { pin.style.top = `${4 + AT[i] * 92}%`; }, run = btn('Ask 20 questions', () => go(), 'go');
      const go = async () => { if (busy) return; busy = true; run.disabled = true; F.tried(); const k = await B.show(d.place[`4|${AT[i]}`][1], WORD[i]); if (!B.isConnected) return; seen.add(i); busy = false; run.disabled = false; play(k > 15 ? 'good' : 'tap'); if (seen.size >= 3 && !side.querySelector('.fin')) { const box = F.why(1, 'At the very beginning, it works best.', ['This model often takes the first note that looks like an answer. If the right one comes first, that’s fine: 19 of 20. Everywhere else, a similar note comes before it, and only 9 to 14 answers are right.', 'Other models behave differently. In a study from 2023, the middle was worst.']); side.append(box, h('div', { class: 'row fin' }, btn('Go on', order, 'go'))); box.focus({ preventScroll: true }); } };
      side.append(h('div', { class: 'ce-where' }, strip, h('div', {}, slider('Place of the right note', 0, 4, 1, 2, (v) => WORD[v], (v) => { i = v; show(); }), h('p', { class: 'ce-hint', text: 'The whole text has about 4,500 tokens. Each place was tried with the same 20 questions.' }), h('div', { class: 'row' }, run)))); show();
    };

    /* part 2: rules, documents and question in any order */
    const order = () => {
      const best = Math.max(...Object.values(d.order).map((x) => count(x[1])));
      F.part(2, `Now three blocks: the rules, the documents and the question. Find an order with which **${best} of 20** answers are right.`); let now = ['q', 'd', 'r'], busy = false, tries = 0; const B = board('20 questions, 20 answers'), list = h('ol', { class: 'ce-blocks no-voice' }), run = btn('Ask 20 questions', () => go(), 'go'); left.append(B);
      const swap = (i, j) => { [now[i], now[j]] = [now[j], now[i]]; play('tap'); draw(); list.children[j].querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); };
      const draw = () => list.replaceChildren(...now.map((k, i) => h('li', { 'data-b': k }, h('span', { class: 'at', text: i === 0 ? 'First' : i === 2 ? 'Last' : 'Middle' }), h('div', {}, h('b', { text: NAMES[k][0] }), h('span', { text: NAMES[k][1] })), h('div', { class: 'moves' }, h('button', { type: 'button', 'aria-label': `Move “${NAMES[k][0]}” up`, disabled: i === 0, text: '↑', onclick: () => swap(i, i - 1) }), h('button', { type: 'button', 'aria-label': `Move “${NAMES[k][0]}” down`, disabled: i === 2, text: '↓', onclick: () => swap(i, i + 1) })))));
      const go = async () => { if (busy) return; busy = true; run.disabled = true; F.tried(); tries++; const key = now.join(''), k = await B.show(d.order[key][1], now.map((x) => NAMES[x][0].replace('The ', '')).join(', ')); if (!B.isConnected) return; busy = false; run.disabled = false; side.querySelector('.ce-why')?.remove(); side.querySelector('.fin')?.remove(); const won = k === best, box = F.why(won, won ? 'With the question last, it worked best.' : `${k} of 20. There’s a better order.`, won ? ['Both orders with the question at the end reached 15 of 20. The worst one was question, documents, rules, with 10. That fits the usual advice: long documents first, the question last.', 'The differences between the others are small. With only 20 questions, one or two more or less can be chance.'] : 'Try a different block at the end. What should stand right before the answer?'); side.append(box); if (won) side.append(h('div', { class: 'row fin' }, btn('Go on', form, 'go'))); box.focus({ preventScroll: true }); };
      side.append(list, h('div', { class: 'row' }, run)); draw();
    };

    /* part 3: a rule about the form of the answer */
    const form = () => {
      F.part(3, 'A new rule: “Write the number as a word, not with digits, and in capital letters. For example: SEVEN.” Where do you put it, so that the model follows it?');
      const B = board('Did it follow the rule?'), out = h('div'), WAY = [['first', 'Only at the beginning'], ['last', 'Only at the end'], ['both', 'At the beginning and at the end']], seen = new Set(); let busy = false; left.append(B);
      const go = async (k, name, b) => { if (busy) return; busy = true; F.tried(); for (const x of b.parentElement.children) x.setAttribute('aria-pressed', String(x === b)); const n = await B.show(d.form[k][1], name, 'answers follow the rule'); if (!B.isConnected) return; busy = false; seen.add(k); play(n > 15 ? 'good' : 'tap'); out.replaceChildren(h('div', { class: 'ce-talk' }, h('small', { text: 'Three of the answers' }), h('p', { class: 'ce-says', text: [0, 9, 14].map((q) => `“${d.form[k][2][q]}”`).join('   ') }))); if (seen.size === 3 && !side.querySelector('.fin')) { const box = F.why(1, 'Here, the place made no difference.', ['The model followed this rule 19 or 20 times out of 20, wherever it stood. So you don’t have to repeat it, and you save the tokens.', 'That’s a result, too. A rule that gets lost in your own app may need a reminder at the end. Whether it does, only a test can tell you.']); side.append(box, h('div', { class: 'row fin' }, btn('Finish', () => F.end(10, 14, 'You put three contexts in order', 'The order of a context can matter, but not in the same way for every model. A good start is: stable instructions first, then long documents, and the question at the end. In studies, models sometimes lost facts in the middle of long inputs. I don’t rely on that. I measure it with my own model, because sometimes the order changes a lot, and sometimes nothing.'), 'go'))); box.focus({ preventScroll: true }); } };
      side.append(h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'Try all three' }), h('div', {}, WAY.map(([k, name]) => { const b = h('button', { type: 'button', class: 'ce-way', 'aria-pressed': 'false', 'data-f': k, text: name, onclick: () => go(k, name, b) }); return b; }))), out);
    };
    place();
  },
});
