// Context engineering, level 17: clearing old tool results. Our own test: tools/context_room.py (clear, trace). The defaults and the note about the cache: Claude documentation, "Context editing", read on 26 December 2026.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, meter, load } from '../parts.js';
import { play17, simulate } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  const d = await load('clearing'), sum = (w) => d.trace[w].reduce((s, [, m]) => s + [...m].filter((x) => x === 'r').length, 0), ids = Object.keys(d.results), good = (k) => [...d.a[k][2]].filter((x) => x === 'r').length, small = 'rules+seats+staff+mail';
  root.append(top('clearing', { lede: 'You’ve read the timetable and written down your train. Now you can throw the timetable away.', inside: tryit(d) }), sheet(
    movie('clearing', 'Clearing old tool results', 44),
    newWords('result clearing', 'cleared note', 'cache break', 'tool result'),
    block('What fills an agent’s context', ['An agent calls tools: it lists orders, reads files, searches the web. Every **tool result** stays in the context, and after 30 steps, most of the context is raw text that was needed once. **Tool result clearing** takes the old results out. No model has to write anything for that, so it’s fast, cheap and safe.']),
    block('What goes, and what stays', null, table(['Part', 'Clear it?'], [
      ['Old, long results: lists, files, web pages', '**Yes.** They can be fetched again'],
      ['The latest results', '**No.** The next step often needs them'],
      ['The calls themselves, with a short note', '**No.** They say what was done, and where it can be found again'],
      ['Results that can’t be fetched again', '**Only after saving** what counts in the notes (level 14)'],
    ])),
    block('What we measured', ['An agent had seven tool results in its context, and then four questions came. Llama 3.1 (8B) answered:'], table(['In the context', 'Tokens', 'Right answers'], [['All seven results', d.a[ids.join('+')][0].toLocaleString('en'), `${good(ids.join('+'))} of 4`], ['Without the long lists and the weather', String(d.a[small][0]), `**${good(small)} of 4**`]]), P('Then we cleared **all** results, and asked again, three times each:'), table(['In place of the results', 'What the model did'], [['Nothing', `Guessed or made something up in **${12 - sum('gone')} of 12** answers`], ['The call, and “removed to save room, call the tool again if you need it”', `Asked for the right tool in **${sum('trace')} of 12** answers`]]), h('div', { class: 'ce-talk' }, h('small', { text: 'What it made up, without a trace' }), h('p', { text: `“${d.invented}”` }), h('span', { class: 'ce-verdict w', text: 'The email was about the lift' }))),
    block('Clear a lot at once', ['Providers keep the beginning of a prompt in a **cache**, so it costs only a fraction the next time (level 21). If you clear something at the front, everything after it has to be read again at the full price. So don’t clear a little each time, but seldom and a lot.', 'At Anthropic, clearing is a ready-made function, still in beta. By default, it starts at 100,000 tokens and keeps the latest three results. In place of each cleared result, it leaves a short note.']),
    block('How it looks in code', ['Your own version is only a few lines long.'], code({ py: PY, ts: TS }, 'Clear old tool results')),
    play17(),
    block('Three quick questions', null, questions('clearing', [
      { q: 'An agent’s context is nearly full. What do you clear first?', pic: svg('The machine between a thick book and a sheet', robot(60, 164, 140, 'puzzled'), thing('bigbook', 164, 162, 86, 124), thing('sheet', 270, 160, 70)), o: ['The system prompt', 'Old, long tool results', 'The latest question'], a: 1, why: 'They’ve been used, and they can be fetched again. It’s the lightest way to make room.' },
      { q: 'Why does a short note stay in place of the result?', pic: svg('A sheet with a small sign', thing('sheet', 160, 162, 90), sign(160, 40, 'Removed', 104, false)), o: ['So that the model knows it can fetch it again', 'Because it looks tidy', 'For the statistics'], a: 0, why: 'Without it, the model doesn’t know that something is missing, and guesses.' },
      { q: 'You clear one small result after every step. What’s the drawback?', pic: svg('Three sheets', thing('sheet', 86, 160, 74), thing('sheet', 160, 160, 74), thing('sheet', 234, 160, 74)), o: ['The model gets offended', 'The cache breaks every time, and that gets expensive', 'None'], a: 1, why: 'Everything after the cleared place is read at the full price again. Clear seldom, and then a lot.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, December 2026. Each of the 128 choices was tried once at temperature 0, and the test with and without a trace three times. Claude read the answers of that test. Part 3 of the game is a simulation. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: clear step by step, with and without a trace */
function tryit(d) {
  const S = stage(), M = meter(2000, 'A window of 2,000 tokens'), says = h('p', { class: 'ce-says' }), verdict = h('span', { class: 'ce-verdict' }), ids = Object.keys(d.results), WAYS = [['all', 'Everything stays'], ['trace', 'Clear all, leave a note'], ['gone', 'Clear all, without a trace']]; let mine = 0, q = 1;
  const tabs = WAYS.map(([, t], i) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => show(i) }));
  const show = async (i) => { const me = ++mine, [w] = WAYS[i], t = w === 'all' ? d.a[ids.join('+')][0] : d.tracesize[w], text = w === 'all' ? d.a[ids.join('+')][1][q] : d.trace[w][q][0][0]; tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); [['bigbook', 'All orders'], ['book', 'The programme'], ['script', 'The inbox'], ['sheet', 'Staff']].forEach(([p, n], j) => S.put(n, w === 'all', { pic: p, name: n, place: [0, 1, 3, 4][j] })); S.put('note', w === 'trace', { pic: 'sheet', name: '[removed]', place: 1 }); S.count(`${t.toLocaleString('en')} tokens`); M.set([['tool', w === 'all' ? 'Seven tool results' : w === 'trace' ? 'Seven calls and notes' : 'Only the instructions', t]]); says.textContent = '…'; verdict.textContent = ''; verdict.className = 'ce-verdict'; await S.think(w === 'gone' ? 'puzzled' : 'speak', 900); if (me !== mine) return; says.textContent = text; verdict.textContent = { all: 'Right', trace: 'Fetches it again', gone: 'Made up' }[w]; verdict.className = `ce-verdict ${{ all: 'r', trace: 'm', gone: 'w' }[w]}`; };
  show(0); return [S, h('div', { class: 'ce-panel' }, h('div', { class: 'ce-letter' }, h('small', { text: 'You ask the agent' }), h('p', { text: d.next[q] })), h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'What happens to the old tool results' }), h('div', {}, tabs)), M, h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says, verdict))];
}

const PY = `def clear_old_results(messages, trigger=100_000, keep=3, at_least=20_000):
    if count_tokens(messages) < trigger:
        return messages                       # the cache stays intact

    results = [m for m in messages if m["role"] == "tool"]
    old = results[:-keep]                     # the latest ones stay
    if sum(count_tokens([m]) for m in old) < at_least:
        return messages                       # not worth breaking the cache

    for m in old:
        # the call before it stays, so the model knows what it can fetch again
        m["content"] = "[removed to save room. Call the tool again if you need it]"
    return messages`;
const TS = `function clearOldResults(messages, { trigger = 100_000, keep = 3, atLeast = 20_000 } = {}) {
  if (countTokens(messages) < trigger) return messages;   // the cache stays intact

  const results = messages.filter((m) => m.role === "tool");
  const old = results.slice(0, -keep);                    // the latest ones stay
  const size = old.reduce((sum, m) => sum + countTokens([m]), 0);
  if (size < atLeast) return messages;                    // not worth breaking the cache

  for (const m of old) {
    // the call before it stays, so the model knows what it can fetch again
    m.content = "[removed to save room. Call the tool again if you need it]";
  }
  return messages;
}`;
