// The game of level 2: a small window of 1,000 tokens. The sizes come from Llama's own tokenizer, and the answers stop exactly where the window is full (tools/context_budget.py).
import { h, P, btn, game, frame, loading, meter, letter, typed, slider, stage, play } from '../parts.js';

const MAX = 1000;
export const play2 = () => game({
  id: 'budget-window', title: 'Plan the window',
  how: 'Everything shares the **context window**: instructions, tools, data, history, and the answer too. This one is very small, only 1,000 tokens, so that you see it fill up. With a big one, the same thing happens later.',
  async start(api) {
    const d = await loading(api.body, 'budget'); if (!d) return; const F = frame(api, 3), { left, side } = F;

    /* part 1: leave room for the answer */
    const one = () => {
      F.part(1, 'A teacher asks a long question. Decide what goes into the window, so that there’s enough room for the whole answer.');
      const S = stage(), M = meter(MAX), pick = { t: 1, b: 'all', o: 1 }, says = h('p', { class: 'ce-says' }); left.append(S, M); let busy = false;
      const size = (t, b, o) => d.one[`${t}|${b}|${o}`][0], base = size(0, 'none', 0), now = () => d.one[`${pick.t}|${pick.b}|${pick.o}`];
      const show = () => { const tools = pick.t ? size(1, 'none', 0) - base : 0, old = pick.o ? size(0, 'none', 1) - base : 0, book = now()[0] - base - tools - old, ask = 65; M.set([['sys', 'System prompt', base - ask], ...(tools ? [['tool', 'Tool definitions', tools]] : []), ...(book > 0 ? [['data', pick.b === 'all' ? 'The whole handbook' : 'The part about schools', book]] : []), ...(old ? [['hist', 'Message history', old]] : []), ['msg', 'The question', ask]]); S.count(`${now()[0].toLocaleString('en')} of 1,000 tokens`);
        S.put('t', !!pick.t, { pic: 'desk', name: 'Tools', place: 0 }); S.put('all', pick.b === 'all', { pic: 'bigbook', name: 'Handbook', place: 1 }); S.put('part', pick.b === 'part', { pic: 'sheet', name: 'Schools', place: 1 }); S.put('o', !!pick.o, { pic: 'script', name: 'History', place: 2 }); };
      const row = (label, key, opts) => h('div', { class: 'ce-ways' }, h('small', { text: label }), h('div', {}, opts.map(([v, t]) => { const b = h('button', { type: 'button', class: 'ce-way', 'aria-pressed': String(pick[key] === v), 'data-pick': `${key}-${v}`, text: t, onclick: () => { if (busy) return; pick[key] = v; for (const x of b.parentElement.children) x.setAttribute('aria-pressed', String(x === b)); show(); } }); return b; })));
      const rows = h('div', { class: 'ce-picks no-voice' }, row('Tools: they aren’t needed for this question', 't', [[1, 'Leave them in'], [0, 'Take them out']]), row('Handbook', 'b', [['all', 'All of it'], ['part', 'Only the part about schools'], ['none', 'Nothing']]), row('Earlier messages about a lost umbrella', 'o', [[1, 'Leave them in'], [0, 'Take them out']])), send = btn('Send the question', () => go(), 'go');
      const choose = () => { S.pose('stand'); side.classList.remove('said'); side.replaceChildren(letter('Mira Sand', d.task), rows, h('div', { class: 'row' }, send)); };
      const go = async () => {
        if (busy) return; busy = true; F.tried(); play('tap'); const [n, pieces, m] = now(), room = MAX - n; side.classList.add('said'); says.textContent = '…'; const out = h('div', { class: 'ce-answer' }, h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says)); side.replaceChildren(letter('Mira Sand', d.task), out); F.up();
        if (room <= 0) { S.pose('puzzled'); says.textContent = 'Error: prompt is too long'; } else { await S.think('speak', 900); if (!S.isConnected) return; if (await typed(says, pieces, room, () => side.contains(says)) === null) return; }
        busy = false; const cut = room > 0 && room < pieces.length, won = room > 0 && !cut && m === 'r', again = () => { choose(); F.up(); };
        const box = room <= 0 ? F.why(0, 'The request is refused.', `The input alone has ${n.toLocaleString('en')} tokens, and the window has 1,000. The model doesn’t even start.`) : cut ? F.why(0, 'The answer stops in the middle.', `There was only room for ${room} tokens, and this answer needs ${pieces.length}. **The answer counts towards the window too.**`)
          : won ? F.why(1, 'Complete, and right.', `The answer had ${room} tokens of room and needed ${pieces.length}. And the total is right: 144 euros.`) : pick.b === 'none' ? F.why(0, 'Complete, but made up.', 'There was plenty of room, but the prices weren’t in the context. Saving tokens in the wrong place doesn’t help.') : F.why(0, 'Complete, but the total isn’t right.', 'It should be 144 euros: 6 euros per child, and the teachers come for free. The whole handbook also has a group discount in it and three other prices, and the model got mixed up.');
        side.append(box, h('div', { class: 'row' }, won ? btn('Go on', two, 'go') : btn('Change the context', again, 'go'))); box.focus({ preventScroll: true });
      };
      show(); choose();
    };

    /* part 2: the conversation grows */
    const two = () => {
      F.part(2, 'Now a conversation grows. Before each answer, 150 tokens must be free. When it gets tight, throw something out. But at the end, Tom wants a summary.');
      const S = stage(), M = meter(MAX), gone = new Set(); left.append(S, M); let at = 0; const steps = d.steps, tools = d.base - d.system;
      const old = (i) => i < at, parts = () => { const p = [['sys', 'System prompt', d.system]]; if (!gone.has('t')) p.push(['tool', 'Tool definitions', tools]); const sum = (f) => steps.reduce((s, x, i) => (i <= at ? s + f(x, i) : s), 0), first = steps[0].qn; if (!(gone.has('f') && at > 0)) p.push(['msg', at ? 'Tom’s first message' : 'Tom’s message', first]); const q = sum((x, i) => (i ? x.qn : 0)); if (q) p.push(['msg', 'Tom’s other messages', q]); const res = sum((x, i) => (gone.has('r') && old(i) ? 0 : x.tn || 0)); if (res) p.push(['data', 'Tool results', res]); const ans = sum((x, i) => (old(i) && !gone.has('a') ? x.an : 0)); if (ans) p.push(['hist', 'Earlier answers', ans]); return p; };
      const total = () => parts().reduce((s, p) => s + p[2], 0), show = () => { const r = M.set(parts()); S.count(`${total().toLocaleString('en')} of 1,000 tokens`); S.put('t', !gone.has('t'), { pic: 'desk', name: 'Tools', place: 0 }); S.put('f', !(gone.has('f') && at > 0), { pic: 'sheet', name: 'First message', place: 1 }); S.put('r', !gone.has('r') && at > 0, { pic: 'drawer', name: 'Old results', place: 2 }); S.put('a', !gone.has('a') && at > 0, { pic: 'script', name: 'Old answers', place: 4 }); return r; };
      const THROW = [['t', 'Tool definitions', 'Five tools the model may ask for'], ['f', 'Tom’s first message', 'He says who he is and what he plans'], ['r', 'Old tool results', 'Raw data from earlier steps, already used'], ['a', 'Old answers', 'What the model said before']];
      const step = () => {
        const x = steps[at], r = show(), last = at === steps.length - 1; S.pose('stand'); side.classList.remove('said'); const tight = r < 150, next = btn(last ? 'Send the last question' : 'Answer it', () => (last ? end() : answer()), 'go'); next.disabled = tight;
        const cards = THROW.filter(([k]) => !gone.has(k) && (k === 't' || at > 0)).map(([k, name, says]) => h('button', { type: 'button', class: 'ce-card', 'data-k': k, onclick: () => { gone.add(k); play('tap'); step(); } }, h('span', {}, h('b', { text: name }), h('span', { class: 'what', text: says })), h('em', { text: 'Throw out' })));
        side.replaceChildren(letter('Tom Reed', x.q), h('p', { class: `ce-room ${tight ? 'bad' : ''}`, role: 'status', text: tight ? (r < 0 ? `${-r} tokens too many. Something has to go.` : `Only ${r} tokens are free. The answer needs 150.`) : `${r} tokens are free. That’s enough.` }), h('div', { class: 'ce-cards no-voice slim' }, cards), h('div', { class: 'row' }, next));
      };
      const answer = async () => { const x = steps[at], says = h('p', { class: 'ce-says' }); side.replaceChildren(letter('Tom Reed', x.q), h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says)); await S.think('speak', 700); if (!side.contains(says)) return; says.textContent = x.a; side.append(h('div', { class: 'row' }, btn('Next message', () => { at++; step(); F.up(); }, 'go'))); side.querySelector('.btn').focus({ preventScroll: true }); F.up(); };
      const end = async () => {
        F.tried(); const [, text, m] = d.end[['t', 'f', 'r', 'a'].filter((k) => gone.has(k)).join('')], says = h('p', { class: 'ce-says' }); side.classList.add('said'); side.replaceChildren(letter('Tom Reed', steps[at].q), h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says)); await S.think(m === 'r' ? 'speak' : 'puzzled', 1100); if (!side.contains(says)) return; says.textContent = text;
        const won = m === 'r', box = won ? F.why(1, 'The summary is right.', 'Old tool results and tool definitions could go: their content was used already, or nobody needed it. The important facts from the beginning are still there.') : gone.has('f') ? F.why(0, 'Something important is missing.', 'Tom said at the beginning how many people come, and that Nora can’t see well. You threw out this message, so the model can’t know it any more.') : F.why(0, 'The summary isn’t right.', 'It should say: The Clockmaker, 30 December, 9 people, seats in the front rows of the stalls because Nora can’t see well, 216 euros. Something that the model needed was thrown out, or it got mixed up.');
        side.append(box, h('div', { class: 'row' }, won ? btn('Go on', three, 'go') : btn('Start the conversation again', two, 'go'))); box.focus({ preventScroll: true }); F.up();
      };
      step();
    };

    /* part 3: a plan that works for every case. The numbers are made up */
    const three = () => {
      F.part(3, 'Good apps plan the window beforehand: each part gets a share. Find a plan with which all three cases work. This window has 9,000 tokens.');
      const FULL = 9000, plan = { data: 2000, hist: 2000, answer: 2000 }, fixed = 700, M = meter(FULL, 'Your plan'), out = h('div', { class: 'ce-cases no-voice' }), say = h('p', { class: 'ce-room', role: 'status' }), run = btn('Try all three cases', () => go(), 'go'); left.append(M, out);
      const CASES = [['A question about a long document', { data: 3400, hist: 300, answer: 400 }], ['A customer who has been writing for an hour', { data: 800, hist: 2600, answer: 500 }], ['A detailed plan for a whole festival', { data: 1500, hist: 400, answer: 1900 }]], NAME = { data: 'Retrieved data', hist: 'Message history', answer: 'Answer' };
      const show = () => { const r = M.set([['sys', 'System prompt and tools', fixed], ['data', NAME.data, plan.data], ['hist', NAME.hist, plan.hist], ['answer', NAME.answer, plan.answer]], { room: false }); run.disabled = r < 0; say.className = `ce-room ${r < 0 ? 'bad' : ''}`; say.textContent = r < 0 ? `Your plan is ${(-r).toLocaleString('en')} tokens too big for the window.` : r ? `${r.toLocaleString('en')} tokens aren’t planned yet.` : 'The whole window is planned.'; };
      const cases = (done) => out.replaceChildren(...CASES.map(([name, need]) => { const bad = done && Object.keys(need).find((k) => need[k] > plan[k]); return h('div', { class: `case ${done ? (bad ? 'bad' : 'good') : ''}` }, h('b', { text: name }), h('span', { text: !done ? 'Not tried yet' : bad ? `${NAME[bad]}: needs ${need[bad].toLocaleString('en')} tokens, and your plan has ${plan[bad].toLocaleString('en')}` : 'Works' })); }));
      const go = () => { F.tried(); cases(true); const ok = CASES.every(([, need]) => Object.keys(need).every((k) => need[k] <= plan[k])); side.querySelector('.ce-why')?.remove(); side.querySelector('.fin')?.remove(); const box = ok ? F.why(1, 'All three cases work.', 'Each part has a limit now. If the data or the history gets longer than its share, your program has to shorten it before the call. How that works comes in the next parts of this course.') : F.why(0, 'Not yet.', 'Look at the red case: which part was too small, and where do you have more than anybody needs?'); side.append(box); if (ok) side.append(h('div', { class: 'row fin' }, btn('Finish', () => F.end(4, 7, 'You planned three windows', 'The context window has a limit in tokens, and everything counts towards it: system prompt, tool definitions, retrieved data, history, tool results and the answer. I give each part a budget, keep room for the answer, and count the tokens before I send the request.'), 'go'))); box.focus({ preventScroll: true }); };
      side.append(h('div', { class: 'ce-sliders' }, Object.keys(NAME).map((k) => slider(NAME[k], 200, 5000, 100, plan[k], (v) => `${v.toLocaleString('en')} tokens`, (v) => { plan[k] = v; show(); cases(false); }))), say, h('div', { class: 'row' }, run)); show(); cases(false);
    };
    one();
  },
});
