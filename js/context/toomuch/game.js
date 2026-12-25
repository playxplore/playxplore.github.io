// The game of level 3. Parts 1 and 2: take notes out of a context until a real model answers right. Part 3: a machine that shows 20 measured answers for every setting (tools/context_long.py).
import { h, btn, game, frame, loading, slider, stage, letter, mark, play, calm } from '../parts.js';

// what kind of note it is, and why it's in the way
const KIND = { right: 'This is the note that the answer needs.', old: 'An **old value**. It was right once.', plan: 'A **plan** that never came true.', other: 'It’s about **something else**: another play, another group or another place.', noise: 'It has **nothing to do** with the question.' };
const ROUNDS = [
  { id: 'cloak', who: 'Mira Sand', task: 'There are eight notes in this context, and the model gets it wrong. Take notes out until all three runs are right.', kinds: ['right', 'other', 'other', 'old', 'other', 'noise', 'noise', 'noise'], most: 8 },
  { id: 'online', who: 'Tom Reed', task: 'Another question, but now you may only take out three notes. Which ones do the most harm?', kinds: ['right', 'other', 'other', 'old', 'other', 'noise', 'noise', 'noise'], most: 3 },
];
const PIC = { right: 'sheet', old: 'oldscroll', plan: 'oldscroll', other: 'sheet', noise: 'drawer' };

export const play3 = () => game({
  id: 'toomuch-clean', title: 'Clean the context',
  how: 'More text isn’t always better. Some notes only look as if they answered the question. They’re called **distractors**. Find out what they do to a real model, and what harmless extra text does.',
  async start(api) {
    const d = await loading(api.body, 'toomuch'); if (!d) return; const F = frame(api, 3), { left, side } = F;
    const clean = (n) => {
      const R = ROUNDS[n], c = d.clean[R.id], out = new Set(), S = stage(); F.part(n + 1, R.task); left.append(S); let busy = false, tried = false;
      const mask = () => c.order.reduce((m, i) => (out.has(i) ? m : m | (1 << i)), 0), got = () => c.a[mask()], show = () => { S.count(`${got()[0]} tokens`); c.order.slice(0, 6).forEach((i, k) => S.put(i, !out.has(i), { pic: PIC[R.kinds[i]], name: `Note ${k + 1}`, place: k })); };
      const send = btn('Send the question', () => go(), 'go'), says = h('p', { class: 'ce-room', role: 'status' });
      const cards = c.order.map((i, k) => { const word = h('em', { text: 'Take out' }), b = h('button', { type: 'button', class: 'ce-card', 'aria-pressed': 'true', 'data-n': i, onclick: () => { if (busy) return; if (out.has(i)) out.delete(i); else if (out.size < R.most) out.add(i); else { says.textContent = `You may only take out ${R.most} notes. Put one back first.`; return; } b.setAttribute('aria-pressed', String(!out.has(i))); word.textContent = out.has(i) ? 'Put back' : 'Take out'; says.textContent = ''; show(); } }, h('span', {}, h('small', { text: `Note ${k + 1}` }), h('span', { class: 'what', text: c.notes[i] })), word); return b; });
      const choose = () => { S.pose('stand'); side.classList.remove('said'); side.replaceChildren(letter(R.who, c.q), says, h('div', { class: 'ce-cards no-voice slim', role: 'group', 'aria-label': 'Notes in the context' }, cards), h('div', { class: 'row' }, send)); };
      const runs = (a) => h('div', { class: 'ce-three' }, a[1].map((t, i) => h('div', {}, h('small', { text: `Run ${i + 1}` }), h('b', { text: `“${t}”` }), mark(a[2][i]))));
      const go = async () => {
        if (busy) return; busy = true; F.tried(); play('tap'); const a = got(); await S.think([...a[2]].every((m) => m === 'r') ? 'speak' : 'puzzled', 900); busy = false; if (!S.isConnected) return; const ok = [...a[2]].every((m) => m === 'r'), kept = c.order.filter((i) => !out.has(i)), bad = kept.filter((i) => !['right', 'noise'].includes(R.kinds[i])), won = ok && !out.has(0);
        const text = won ? [`The model read ${kept.length} notes and answered right three times.`, kept.some((i) => R.kinds[i] === 'noise') ? 'The reports could stay in: they have nothing to do with the question, so nobody mixes them up. What did the harm were the notes that **look like an answer**.' : 'What did the harm were the notes that **look like an answer**.', bad.length ? 'One or two of them may still be in there. That can go well, but you can’t rely on it.' : null]
          : out.has(0) ? ['You took out the note with the answer. Now the model can only guess, or it takes a similar value.'] : [`These notes look like an answer, and they’re still in there: ${bad.map((i) => `note ${c.order.indexOf(i) + 1}`).join(', ')}.`, tried ? KIND[R.kinds[bad[0]]] : 'Compare them with the question: which play, which group, and is it still true today?']; tried = true;
        const box = F.why(won, won ? 'Right, three times.' : ok ? 'Right, but only by luck.' : 'Not right yet.', text); side.classList.add('said'); side.replaceChildren(letter(R.who, c.q), h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), runs(a)), box, h('div', { class: 'row' }, won ? btn('Go on', () => (n ? machine() : clean(1)), 'go') : btn('Change the context', () => { choose(); F.up(); }, 'go'))); box.focus({ preventScroll: true }); F.up();
      };
      show(); choose();
    };
    /* part 3: the measuring machine */
    const machine = () => {
      F.part(3, 'Now measure it yourself: 20 questions for each setting. Find a context with more than 4,000 tokens where **all 20 answers are right**, and one where **fewer than 12** are.');
      const SIM = [0, 1, 2, 4], LINES = [0, 25, 75, 150], at = { s: 0, n: 0 }, seen = new Map(), goal = { long: false, bad: false }; let busy = false;
      const dots = h('div', { class: 'ce-dots', role: 'img' }), head = h('p', { class: 'ce-room', role: 'status', text: 'Nothing measured yet.' }), grid = h('table', { class: 'ce-map' }), goals = h('ul', { class: 'ce-goals' });
      const map = () => { grid.replaceChildren(h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Similar notes' }), LINES.map((n) => h('th', { scope: 'col', text: n ? `+${n} reports` : 'No reports' })))), h('tbody', {}, SIM.map((s) => h('tr', {}, h('th', { scope: 'row', text: String(s) }), LINES.map((n) => { const v = seen.get(`${s}|${n}`); return h('td', { class: `${v == null ? '' : v === 20 ? 'good' : v < 12 ? 'bad' : 'mid'} ${at.s === s && at.n === n ? 'at' : ''}`, text: v == null ? '?' : String(v) }); }))))); goals.replaceChildren(...[['long', 'More than 4,000 tokens, all 20 right'], ['bad', 'Fewer than 12 right']].map(([k, t]) => h('li', { class: goal[k] ? 'done' : '', text: t }))); };
      const pick = () => { map(); const [n] = d.grid[`${at.s}|${at.n}`]; size.textContent = `This context has ${n.toLocaleString('en')} tokens.`; }, size = h('p', { class: 'ce-hint' });
      const go = async () => {
        if (busy) return; busy = true; F.tried(); run.disabled = true; const [n, marks] = d.grid[`${at.s}|${at.n}`], k = [...marks].filter((x) => x === '1').length; dots.replaceChildren(); dots.setAttribute('aria-label', `${k} of 20 answers are right`); for (const x of marks) { dots.append(mark(x === '1' ? 'r' : 'w')); if (!calm()) await new Promise((ok) => setTimeout(ok, 45)); } if (!dots.isConnected) return;
        seen.set(`${at.s}|${at.n}`, k); if (n > 4000 && k === 20) goal.long = true; if (k < 12) goal.bad = true; head.textContent = `${k} of 20 answers are right, with ${n.toLocaleString('en')} tokens.`; head.className = `ce-room ${k < 16 ? 'bad' : ''}`; map(); busy = false; run.disabled = false; play(k === 20 ? 'good' : 'tap');
        if (goal.long && goal.bad && !side.querySelector('.fin')) { const box = F.why(1, 'You found both.', 'Length alone did no harm in this test: reports about something else don’t look like an answer. Four similar notes did, even in a very short context. And both together are worse than one of them: compare two similar notes without reports and with 150.', 'Other models and longer texts behave differently. In published tests, models got worse with length alone, too. So measure it with your own model.'); side.append(box, h('div', { class: 'row fin' }, btn('Finish', () => F.end(6, 11, 'You cleaned the context', 'More context isn’t automatically better. Models get less reliable as the input grows, which is called context rot, and text that’s similar but wrong does the most harm. So I keep the context small and relevant, and I measure the effect with my own model and my own questions.'), 'go'))); box.focus({ preventScroll: true }); }
      };
      const run = btn('Ask 20 questions', go, 'go'); left.append(h('div', { class: 'ce-board' }, h('h3', { text: '20 questions, 20 answers' }), dots, head, h('div', { class: 'ce-wide' }, grid)));
      side.append(goals, h('div', { class: 'ce-sliders' }, slider('Similar notes that are wrong', 0, 3, 1, 0, (v) => String(SIM[v]), (v) => { at.s = SIM[v]; pick(); }), slider('Reports about something else', 0, 3, 1, 0, (v) => String(LINES[v]), (v) => { at.n = LINES[v]; pick(); })), size, h('div', { class: 'row' }, run)); pick();
    };
    clean(0);
  },
});
