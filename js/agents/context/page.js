// How AI agents work, level 5: the context window. The slips are the real record of a trip (js/agents/brain.js), and what fits is counted.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { MAPS, world, place } from '../world.js';
import { drive } from '../brain.js';
import { scene } from '../scene.js';
import { pic, at, text, note, arrow, roverPic, stationPic, chatPic, aiPic, checkPic, crackPic, flow, words, picks, sheet, opening, chips, slider, frame, cinema } from '../kit.js';

const tokens = (t) => Math.ceil(t.length / 4), map = world(MAPS.wide), trip = drive(map), ROOM = 260, ORDER = 'Go to Station 4 at H1. Find out why it’s silent, and mend it.';
const STEPS = trip.steps.map((s, i) => ({ name: `Step ${i + 1}`, text: `${s.think} ${s.act} ${s.see}` })), cracksIn = (list) => { const out = new Set(); list.forEach((i) => { const s = trip.steps[i]; for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) if (map.at(s.x + dx, s.y + dy) === 'c') out.add(place(s.x + dx, s.y + dy)); }); return [...out].sort(); };
// what is still in the window after n steps. mode 0: only the newest text, 1: the order always stays, 2: old steps are summed up as well
export function windowAt(n, mode) {
  const all = [{ name: 'The order', text: ORDER, order: true }, ...STEPS.slice(0, n)], first = mode ? 1 : 0; let from = first; const sum = () => { if (mode !== 2 || from === 1) return null; const c = cracksIn(Array.from({ length: from - 1 }, (_, i) => i)); return { name: 'Summary', text: `Steps 1 to ${from - 1}: ${c.length ? `cracks at ${c.join(', ')}` : 'no cracks so far'}.`, sum: true }; };
  const inside = () => [...(mode ? [all[0]] : []), ...(sum() ? [sum()] : []), ...all.slice(from)], used = () => inside().reduce((a, s) => a + tokens(s.text), 0); while (used() > ROOM) from++;
  const list = inside(), lost = Array.from({ length: Math.max(0, from - 1) }, (_, i) => i), kept = Array.from({ length: n - lost.length }, (_, i) => i + lost.length), forgot = cracksIn(lost).filter((c) => !cracksIn(kept).includes(c));
  return { list, used: used(), order: mode > 0 || from === 0, lost, forgot };
}
export async function build(root) {
  root.append(opening({ title: 'What it can keep in mind', lede: 'An AI has no memory between two steps. Before each one, it gets everything to read again: the order, and all that happened so far. There’s only so much room for that. Watch what happens when it’s full.', desk: desk(), scene: scene('dusk', [['outpost', 0.88, 0.08, 0.7], ['sledge', 0.24, 0.5, 1.3], ['drums', 0.4, 0.72, 1], ['tent', 0.62, 0.55, 1.15], ['bird', 0.1, 0.92, 1.1]]) }), sheet(
    cinema('context', 'What it can keep in mind', 33),
    words('working memory', 'compaction'),
    block('Everything has to fit on the desk', 'The room for text is called the [[working memory|context window]]. All of this has to share it, before every single step.', flow('What’s in the window', [
      ['The order, and the tools it may use', pic('A slip with the order, and one with tools', note(106, 66, 'Go to Station 4', 150) + note(206, 110, 'go, fix, call', 130), 'dusk')],
      ['Everything that happened so far', pic('A pile of slips, one for each step', [4, 3, 2, 1, 0].map((i) => at(160 + i * 5, 120 - i * 15, `<rect x="-76" y="-15" width="152" height="30" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2"/>${text(0, 5, `Step ${i + 1}`, 'small')}`)).join(''), 'dusk')],
      ['What it looked up: pages, tables, records', pic('A thick book', at(160, 92, '<path fill="#2f66a3" d="M-64 -44H54a10 10 0 0 1 10 10V44H-54a10 10 0 0 1-10-10z"/><path fill="#fff" d="M-54 26H60V40H-54a7 7 0 0 1 0-14z"/><path stroke="#0e2440" stroke-width="1.600" d="M-50 31H60M-50 35.500H60"/>' + text(0, -4, 'Manual, 300 pages', 'light small')), 'dusk')],
    ])),
    h('div', { class: 'block' }, packGame()),
    block('More isn’t better', 'Windows have become huge. Some hold as much text as several thick books. Still, it doesn’t pay to put everything in. Tests have shown that an AI finds a single fact less reliably, the more other text lies around it. And you pay for every word, at every step. So the rule is: as little as possible, but everything that’s needed.', picks([
      ['Sum up', 'When it gets tight, old steps are replaced with a short summary. This is called [[compaction]]. What isn’t in the summary is gone, so it matters what goes in.', pic('Many slips become one', [0, 1, 2, 3].map((i) => at(74 + i * 6, 118 - i * 16, '<rect x="-44" y="-12" width="88" height="24" rx="3" fill="#fff" stroke="#0e2440" stroke-width="2"/><path stroke="#9fb4c5" stroke-width="3" d="M-32 0h58"/>')).join('') + arrow(146, 92, 40) + note(250, 92, 'Cracks: D1, D3', 124), 'dusk')],
      ['Fetch it only when it’s needed', 'The manual stays on the shelf. The agent only knows that it’s there, and opens the one page it needs.', pic('One page out of a thick book', at(86, 98, '<path fill="#2f66a3" d="M-48 -36H40a8 8 0 0 1 8 8V36H-40a8 8 0 0 1-8-8z"/><path fill="#fff" d="M-42 20H45V32H-42a6 6 0 0 1 0-12z"/>') + arrow(148, 92, 36) + at(244, 88, '<rect x="-46" y="-40" width="92" height="82" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/>' + text(0, -14, 'Page 212', 'small') + '<path stroke="#9fb4c5" stroke-width="3.600" d="M-30 2h60M-30 13h48M-30 24h56"/>'), 'dusk')],
      ['Write it down outside', 'Notes in a file take up no room at all until the agent reads them. That’s the next level.', pic('A notebook beside the desk', at(160, 88, '<rect x="-46" y="-52" width="92" height="104" rx="6" fill="#e2562b"/><rect x="-34" y="-52" width="80" height="104" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/><path stroke="#9fb4c5" stroke-width="3.600" d="M-20 -30h52M-20 -14h44M-20 2h50M-20 18h34"/>'), 'dusk')],
    ])),
    block('Three quick questions', null, questions('context', [
      { q: 'Between step 7 and step 8, what does the AI remember by itself?', a: 1, pic: pic('Two steps with a gap', note(86, 88, 'Step 7', 88) + text(160, 94, '?', 'big') + note(234, 88, 'Step 8', 88), 'dusk'), o: ['Everything', 'Nothing. It’s given the whole story to read again', 'Only the last thought'], why: 'The program around it keeps the record and sends it along every time. That’s why long trips get slower and more expensive.' },
      { q: 'The order has fallen out of the window. What does the agent do now?', a: 2, pic: pic('A slip falls off the desk', '<path fill="#8a6a3f" d="M50 92H270V102H50zM66 102h9v50h-9zM246 102h9v50h-9z"/>' + note(130, 74, 'Step 9', 80) + at(286, 128, '<g transform="rotate(24)"><rect x="-32" y="-13" width="64" height="26" rx="3" fill="#fff" stroke="#c5381a" stroke-width="2.400"/></g>') , 'dusk'), o: ['It asks for the order again', 'It stops', 'It goes on, with something that only looks sensible'], why: 'It doesn’t notice that anything is missing. It only sees what’s there, and carries on from that.' },
      { q: 'Your agent needs one number from a manual with 300 pages. What’s best?', a: 0, pic: pic('A thick book and one page', at(100, 92, '<path fill="#2f66a3" d="M-48 -36H40a8 8 0 0 1 8 8V36H-40a8 8 0 0 1-8-8z"/>') + at(228, 88, '<rect x="-36" y="-40" width="72" height="82" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/>' + text(0, 8, '24 V')), 'dusk'), o: ['Give it a tool to search the manual', 'Put the whole manual into the window', 'Leave the manual out and let it guess'], why: 'Then one page lands on the desk, and there’s room left for the work.' },
    ])),
    P('The slips are the real record of a trip in our small ice world, and the window in it is tiny so that you can see it fill up. One token is counted as four letters here, which is roughly right for English. The advice follows “Effective context engineering for AI agents” by Anthropic (2025).', 'source')));
}

function desk() {
  let n = 4, mode = 0; const box = h('div', { class: 'ag-window' }), out = h('div', { class: 'ag-out', style: 'min-height:112px', role: 'status' }), used = h('p', { class: 'ag-dim', style: 'margin:8px 0 0' });
  const draw = () => {
    const w = windowAt(n, mode), room = (innerWidth < 600 ? 396 : 336) - 3 * w.list.length, sum = w.list.reduce((a, s) => a + tokens(s.text), 0), lines = (s) => Math.max(1, Math.floor((room * tokens(s.text) / sum - 4) / 18.2));      // only whole lines are shown
    box.replaceChildren(...w.list.map((s) => h('div', { class: s.order ? 'order' : s.sum ? 'sum' : null, style: `flex:${tokens(s.text)} 0 0` }, h('b', { text: s.name }), h('span', { text: s.text, style: `-webkit-line-clamp:${lines(s)}` })))); used.textContent = `${w.used} of ${ROOM} tokens are full.`;
    const gone = w.lost.length ? `Steps 1 to ${w.lost.length} are ${mode === 2 ? 'only a summary now' : 'gone'}.` : ''; out.replaceChildren(P(!w.order ? `**The order has fallen out.** ${gone} The agent still knows that it’s on the ice. It no longer knows why.` : !w.lost.length ? 'Everything still fits. Let the trip get longer.' : mode === 2 ? `**It still knows what matters.** ${gone} The cracks are in it, and the order is still there.` : mode === 1 ? (w.forgot.length ? `**The order is safe.** ${gone} So it has forgotten the ${w.forgot.length === 1 ? 'crack' : 'cracks'} at ${w.forgot.join(', ')}, and could drive there again.` : `**The order is safe.** ${gone}`) : gone, 'ag-verdict'));
  };
  draw(); return [h('b', { class: 'ag-q', text: 'What the agent has in front of it' }), slider('Steps so far', { min: 0, max: STEPS.length, value: n }, (v) => { n = v; draw(); }), chips('What happens when it’s full?', ['Old text falls out', 'The order always stays', 'Old steps are summed up'], 0, (i) => { mode = i; draw(); }), box, used, out];
}

/* the game: pack the window. slips: [text, tokens, is it needed] */
const PACK = [
  { room: 90, q: 'The rover is at D3. Which way should it go now?', slips: [['The order: go to Station 4 at H1', 15, 1], ['The cracks it has seen so far', 30, 1], ['The last look: east is a crack, south is free', 20, 1], ['The weather of the last 30 days', 85, 0], ['What the kitchen has in store', 60, 0], ['Its first five thoughts today, word for word', 70, 0]] },
  { room: 150, q: 'It’s at Station 4 now. It has to mend the antenna cable.', slips: [['The order: get Station 4 talking again', 15, 1], ['The page “Antenna cable” from the manual', 65, 1], ['The whole manual, 300 pages', 90000, 0], ['What it sees: the plug at the mast is torn off', 25, 1], ['The way it came, step by step', 90, 0], ['The spare parts on board', 30, 1]] },
  { room: 120, q: 'The cable is mended. Now it writes the report to the base.', slips: [['The order: say why it was silent', 15, 1], ['What was broken, and what it did', 45, 1], ['Every step of the trip, word for word', 640, 0], ['The radio test: the base heard it at 14:10', 25, 1], ['The page “Antenna cable” from the manual', 65, 0], ['The report should be short, and in English', 15, 1]] },
];
const SUM = [
  { q: 'The window is full. Which summary of the first ten steps is best?', o: ['“I drove around a lot. There were cracks, but it went well.”', '“Cracks at C2, D1, D3 and D4. Row 5 is free. Battery 6. Next: along row 3 to the east.”', '“Ten steps are done, and seven are left.”'], a: 1, why: 'It keeps what the next steps need: where the cracks are, what’s free, and what comes next.' },
  { q: 'What must never be lost in a summary?', o: ['The order, and what isn’t allowed', 'The time of every step', 'The friendly words at the beginning'], a: 0, why: 'Without the order it’s lost. And without “don’t drive after dark”, it will drive after dark.' },
];
function packGame() {
  return game({ id: 'pack-window', title: 'Pack the window', how: 'Put in what the agent needs for its next step, and nothing that doesn’t fit. Then two questions about summaries.', start(api) {
    const f = frame(api, 5); let n = 0; const on = () => { if (++n < 5) f.next('Next one', n < 3 ? pack : ask); else f.next('See how you did', () => f.end(5, 'A tidy desk!', 'Your agent can see what matters', 'An AI only knows what’s in its context window right now. Put in the order, what it needs for the next step, and nothing else.')); };
    function pack() {
      const R = PACK[n], picked = new Set(), bar = h('i'), power = h('div', { class: 'ag-power', role: 'img' }, bar), count = h('b'), all = R.slips.map(([t, k], i) => h('button', { type: 'button', class: 'ag-piece slip', 'aria-pressed': 'false', onclick: () => { if (picked.has(i)) picked.delete(i); else picked.add(i); draw(); } }, h('span', { text: t }), h('i', { text: `${k.toLocaleString('en-US')} tokens` }))); f.part(n + 1, R.q); f.fresh();
      const sum = () => [...picked].reduce((a, i) => a + R.slips[i][1], 0), draw = () => { all.forEach((b, i) => b.setAttribute('aria-pressed', String(picked.has(i)))); const u = sum(); count.textContent = `${u.toLocaleString('en-US')} of ${R.room} tokens`; bar.style.width = `${Math.min(100, u / R.room * 100)}%`; power.classList.toggle('low', u > R.room); power.setAttribute('aria-label', count.textContent); };
      const check = () => { const u = sum(), miss = R.slips.findIndex(([, , need], i) => need && !picked.has(i)), extra = [...picked].filter((i) => !R.slips[i][2]); if (u > R.room) return f.lose('That doesn’t fit. Something has to stay out.'); if (miss >= 0) return f.lose(`Something is missing. Ask yourself: could you do it without “${R.slips[miss][0].split(':')[0].toLowerCase().replace('the order', 'the order')}”?`); if (extra.length) return f.lose(`It fits, but “${R.slips[extra[0]][0]}” doesn’t help with this step.`); f.win('Just right: everything it needs, and nothing more.'); all.forEach((b) => { b.disabled = true; }); on(); };
      f.show(h('div', { class: 'ag-slips' }, all), h('div', { style: 'margin-top:16px' }, count, power)); f.row(btn('Take the step', check, 'go')); draw();
    }
    function ask() { const q = SUM[n - 3]; f.part(n + 1, q.q); f.show(f.ask(q.o.map((t, j) => [t, j === q.a]), (ok) => { f.say(`${ok ? 'Yes.' : 'Not quite.'} ${q.why}`); on(); })); }
    pack();
  } });
}
