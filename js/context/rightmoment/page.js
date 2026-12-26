// Context engineering, level 19: when to compact. Our own test: tools/context_room.py (chain). Ready-made functions: Claude documentation, "Compaction overview", read on 26 December 2026.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, slider, plain, load } from '../parts.js';
import { play19, replay } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  const d = await load('rightmoment');
  root.append(top('rightmoment', { lede: 'You tidy your desk too often, and you never get to work. You never tidy it, and there’s no room left for a sheet of paper.', inside: tryit(d) }), sheet(
    movie('rightmoment', 'When to compact', 41),
    newWords('compaction threshold', 'lossy summary', 'compaction step', 'context rot'),
    block('Two mistakes', null, props('Two mistakes', [
      ['oldscroll', 'Too early, too often', 'Each compaction loses details. If you do it again and again, a summary is made from a summary, and in the end only the headlines are left.', 'after every tenth message'],
      ['bigbook', 'Too late', 'Writing the summary needs room as well. And a full context makes answers worse long before it overflows.', 'at 99 percent'],
    ])),
    block('What we measured', ['Llama 3.1 (8B) summarised a history with ten important facts. Then some more work came, and it summarised the summary, and so on. This is how many of the ten facts were left:'], table(['After', '“Write a summary”', 'With all four sentences from level 18'], d.exact.map((x, i) => [i ? `${i + 1} compactions` : 'One compaction', `${x} of 10`, `**${d.exact2[i]} of 10**`])), P(`These numbers are averages of ${d.runs} tries. What the plain summaries lost first: ${d.first}. In the end, one of them said: “Ordered 12 tickets … arranging seats in stalls with wheelchair access.” In truth, that reservation had failed twice. But the summary sounded complete.`)),
    block('A good setting', null, table(['Rule', 'Why'], [
      ['A **threshold** well below the limit, for example 70 to 80 percent', 'The summary and the next tool result still fit'],
      ['The **latest messages** stay word for word', 'The agent knows what it was just doing'],
      ['Better at a **natural break** between two tasks', 'The details of the finished task aren’t needed anymore'],
      ['**Save** important facts in the notes first', 'What’s in a file, no summary can lose (level 14)'],
      ['**Keep** the full history somewhere', 'If something is missing, it can be looked up'],
      ['First **clear** old tool results', 'Often, that’s enough, and it loses nothing (level 17)'],
    ]), P('At Anthropic, both exist as ready-made functions, still in beta: a compaction at a token threshold that you set, and one **on demand**, when your own program asks for it.')),
    block('How it looks in code', ['Your program checks before each step. It prefers a break, and it has an emergency brake.'], code({ py: PY, ts: TS }, 'Compact at the right moment')),
    play19(),
    block('Three quick questions', null, questions('rightmoment', [
      { q: 'Your threshold is 99 percent of the window. What’s the problem?', pic: svg('A very thick book', thing('bigbook', 160, 164, 112, 160), sign(160, 36, '99 %', 80, false)), o: ['None, you use everything', 'There’s no room left for the summary and the next result', 'It’s too early'], a: 1, why: 'The summary has to be written in the same window. And quality drops before it’s full.' },
      { q: 'When is the best moment for a compaction?', pic: svg('A curtain break', robot(110, 164, 150, 'stand'), sign(224, 80, 'Done', 84, false)), o: ['In the middle of a difficult step', 'When a task has just been finished', 'After exactly 10 messages'], a: 1, why: 'The details of the finished task aren’t needed anymore. One line about the result is enough.' },
      { q: 'You’ve compacted five times in a row. What do you expect?', pic: svg('Five sheets that get smaller', ...[88, 72, 58, 46, 36].map((s, i) => thing('oldscroll', 50 + i * 56, 160, s))), o: ['The facts from the beginning are still complete', 'Details from the beginning have got lost', 'The summary gets better and better'], a: 1, why: 'A summary of a summary loses a little more each time. Important facts belong in the notes.' },
    ])),
    source(`Llama 3.1 with 8 billion parameters, ${d.runs} tries with five summaries in a row for each instruction, at most 90 words each, December 2026. A small program looked for the ten facts, and Claude checked it with samples. Both parts of the game are simulations. The pictures were painted with an AI, Nano Banana.`)));
}

/* something to try at once: a summary of a summary of a summary */
function tryit(d) {
  let good = false, at = 0; const S = stage(), text = h('p'), box = h('div', { class: 'ce-summary' }, h('small'), text), facts = h('ul', { class: 'ce-facts' }, d.facts.map((f) => h('li', { text: f }))), says = h('p', { class: 'ce-hint', role: 'status' });
  const set = (n) => { at = n; const [t, has] = n ? (good ? d.chain2 : d.chain)[n - 1] : [d.start, d.facts.map(() => 1)], k = has.reduce((a, b) => a + b, 0); box.firstChild.textContent = n ? `Summary number ${n}` : 'The history'; text.textContent = plain(t); [...facts.children].forEach((li, i) => li.classList.toggle('gone', !has[i])); S.put('h', !n, { pic: 'bigbook', name: 'History', place: 1 }); [1, 2, 3, 4, 5].forEach((i) => S.put(`s${i}`, n === i, { pic: i > 2 ? 'oldscroll' : 'sheet', name: `Summary ${i}`, place: 1 })); S.pose(k < 7 ? 'puzzled' : 'read'); S.count(`${k} of 10 facts`); says.textContent = n ? `${k} of 10 facts are still in there.` : 'All ten facts are in the history.'; };
  const dial = slider('How often was it compacted?', 0, 5, 1, 0, (v) => (v ? `${v} ${v === 1 ? 'time' : 'times'}` : 'not yet'), set), tabs = [[false, '“Write a summary”'], [true, 'Say what has to stay']].map(([v, t]) => h('button', { type: 'button', class: 'ce-way', 'aria-pressed': String(!v), text: t, onclick: (e) => { good = v; tabs.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); set(at); } })); dial.set(1); set(1);
  return [S, h('div', { class: 'ce-panel' }, dial, h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'The instruction for the summary' }), h('div', {}, tabs)), box, facts, says)];
}

const PY = `WINDOW = 200_000

def before_each_step(messages, task_finished):
    used = count_tokens(messages)

    if used > 0.60 * WINDOW:
        messages = clear_old_results(messages)     # the light way first (level 17)
        used = count_tokens(messages)

    # a good moment: a task is finished, and the context is already quite full
    good_moment = task_finished and used > 0.50 * WINDOW
    # the emergency brake: there must be room for the summary and the next step
    must = used > 0.80 * WINDOW

    if good_moment or must:
        save_notes(messages)                       # facts first (level 14)
        messages = compact(messages, keep_last=6)  # then the summary (level 18)
    return messages`;
const TS = `const WINDOW = 200_000;

async function beforeEachStep(messages, taskFinished) {
  let used = countTokens(messages);

  if (used > 0.6 * WINDOW) {
    messages = clearOldResults(messages);        // the light way first (level 17)
    used = countTokens(messages);
  }
  // a good moment: a task is finished, and the context is already quite full
  const goodMoment = taskFinished && used > 0.5 * WINDOW;
  // the emergency brake: there must be room for the summary and the next step
  const must = used > 0.8 * WINDOW;

  if (goodMoment || must) {
    await saveNotes(messages);                   // facts first (level 14)
    messages = await compact(messages, 6);       // then the summary (level 18)
  }
  return messages;
}`;
