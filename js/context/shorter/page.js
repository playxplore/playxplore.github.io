// Context engineering, level 12: short tool results. Our own test: tools/context_filters.py (fields, pages). The advice and the 25,000 tokens: Anthropic, "Writing effective tools for agents", 2025, read on 26 December 2026.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, meter, load } from '../parts.js';
import { play12 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

const ALL = 'time+seats_left+prices+subtitles+about+internal', FOUR = 'time+seats_left+prices+subtitles';
export async function build(root) {
  const d = await load('shorter'), good = (k) => [...d.a[k][2]].filter((m) => m === 'r').length, line = (name, k) => [name, d.a[k][0].toLocaleString('en'), `${good(k)} of 4`], page = (k) => d.pages[k].reduce((n, [, m]) => n + [...m].filter((x) => x === 'r').length, 0), err = (k) => [...d.errors[k][1]].filter((x) => x === 'r').length;
  root.append(top('shorter', { lede: 'You ask when the show begins, and somebody reads the whole archive to you. That’s how many tools talk to a model.', inside: tryit(d) }), sheet(
    movie('shorter', 'Short tool results', 47),
    newWords('tool result', 'pagination', 'truncation', 'context token'),
    block('A tool result stays', ['When a model calls a tool, the **tool result** goes into the context. In an agent, it’s sent again with every following step. So a result that’s far too long costs tokens again and again, and it buries the one line that counts.']),
    block('Three ways to make it short', null, props('Three ways to shorten a tool result', [
      ['script', 'Fewer fields', 'Return what the step needs. Ids, image links and time stamps are for programs.', 'play, date, time, seats left'],
      ['drawer', 'Fewer rows', 'Give the tool parameters to filter with, such as a name or a date.', 'find_shows(play="Low Tide")'],
      ['book', 'Page by page', 'Return a few rows, and say that there are more. That’s called **pagination**.', 'Shown: 5 of 24. For more: page=2'],
    ])),
    block('What we measured', ['The tool returns the programme of a theatre with 24 shows. Llama 3.1 (8B) had to answer four questions, for example “When does Low Tide begin on 28 December?”'], table(['What the tool returns', 'Tokens', 'Right answers'], [line('Everything: all fields, all 24 shows', `${ALL}|all`), line('Four useful fields, all 24 shows', `${FOUR}|all`), line('Four useful fields, only the play in question', `${FOUR}|play`), line('Four useful fields, but only the first 5 shows', `${FOUR}|first`)]), P('The short result was cheaper, and here also better: in the long one, the model took a value from a wrong line. With only the first five shows, most questions couldn’t be answered at all.')),
    block('When the answer is on another page', ['The tool returned five of 24 shows, and we asked about shows further down the list. The model could call it again:'], table(['How the model gets there', 'Right answers'], [['The result doesn’t say that something is missing', `${page('nothing')} of 9`], ['It says “[truncated]”', `${page('cut')} of 9`], ['It says “Shown: 5 of 24 shows … For more, use page=2”', `${page('how')} of 9`], ['The tool also has a parameter for the **date**', `**${page('date')} of 9**`]]), P('This small model wasn’t good at turning pages, whatever we told it. A filter took the search off its hands. Say that something was cut anyway: without it, no model can know, and a better one can make use of it.')),
    block('Error messages are results too', ['Somebody asks for “Clockmakers”, but the play is called “The Clockmaker”. What does the tool return?'], table(['The tool returns', 'Right answers'], [['An empty list: `[]`', `${err('empty')} of 6`], ['“Error 404”', `${err('code')} of 6`], ['“No play is called Clockmakers. The plays are: …”', `**${err('help')} of 6**`]]), P('An empty list looks like a real answer. So the model told the guest that there are no shows.')),
    block('How it looks in code', ['Useful defaults, a limit, and an honest last line. Claude Code, for example, cuts tool results at 25,000 tokens by default.'], code({ py: PY, ts: TS }, 'A tool that keeps it short')),
    play12(),
    block('Three quick questions', null, questions('shorter', [
      { q: 'A tool returns 20,000 tokens, but the model needs one date. What do you change?', pic: svg('The machine in front of a huge book', robot(76, 164, 146, 'puzzled'), thing('bigbook', 222, 162, 100, 146)), o: ['The tool: it returns less, or filters', 'The model: a bigger window', 'The question: more polite'], a: 0, why: 'A bigger window has room for it, but you still pay for every token, and the date is still hard to find.' },
      { q: 'A search has 300 hits, and the tool returns the first 10. What should it add?', pic: svg('A sheet with a sign', thing('sheet', 160, 162, 92), sign(160, 40, '10 of ?', 96, false)), o: ['Nothing, 10 are enough', 'That there are 300, and how to get more', 'An apology'], a: 1, why: 'Otherwise the model thinks that these ten are all there is, and says so to the customer.' },
      { q: 'Which error message helps the model most?', pic: svg('The machine is puzzled', robot(100, 164, 150, 'puzzled'), sign(224, 74, 'Error', 84, false)), o: ['“Error 500”', 'An empty list', '“No play is called Clockmakers. The plays are: …”'], a: 2, why: 'With that, it can correct its call by itself. An empty list looks as if there were no shows at all.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, December 2026. The 192 forms of the result were tried once with each question at temperature 0. The tests with several pages had three runs for each of three questions, and the error messages six runs. The programme is made up. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: the same tool result, long and short */
function tryit(d) {
  const S = stage({ sign: 'Tool result' }), M = meter(8000, 'A window of 8,000 tokens'), pre = h('pre', { class: 'ce-json', tabindex: 0 }), says = h('p', { class: 'ce-says' }), verdict = h('span', { class: 'ce-verdict' }), WAYS = [[`${ALL}|all`, 'Everything'], [`${FOUR}|all`, 'Four fields'], [`${FOUR}|play`, 'Four fields, one play']]; let mine = 0;
  const tabs = WAYS.map(([, t], i) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => show(i) })), Q = 0;
  const show = async (i) => { const me = ++mine, [k] = WAYS[i], [tokens, texts, marks] = d.a[k]; tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); pre.textContent = d.sample[i]; S.count(`${tokens.toLocaleString('en')} tokens`); S.put('big', i === 0, { pic: 'bigbook', name: 'All shows', place: 1 }); S.put('mid', i === 1, { pic: 'book', name: 'Four fields', place: 1 }); S.put('small', i === 2, { pic: 'sheet', name: 'One play', place: 1 }); M.set([['tool', 'Tool result and question', tokens]]); says.textContent = '…'; verdict.textContent = ''; verdict.className = 'ce-verdict'; const m = marks[Q]; await S.think(m === 'r' ? 'speak' : 'puzzled', 900); if (me !== mine) return; says.textContent = texts[Q]; verdict.textContent = { r: 'Right', m: 'Something’s missing', w: 'Wrong' }[m]; verdict.className = `ce-verdict ${m}`; };
  show(0); return [S, h('div', { class: 'ce-panel' }, h('div', { class: 'ce-letter' }, h('small', { text: 'A guest writes' }), h('p', { text: d.looks[Q][1] })), h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'What the tool returns' }), h('div', {}, tabs)), pre, M, h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says, verdict))];
}

const PY = `def find_shows(play=None, date=None, page=1, limit=5):
    rows = db.shows(play=play, date=date)
    if play and not rows:
        # an error message that says what to do next
        return f'No play is called "{play}". The plays are: {", ".join(db.plays())}'

    part = rows[(page - 1) * limit : page * limit]
    # only the fields that somebody asks about. No ids, no image links
    lines = [f"{r.play}, {r.date}, {r.time}, {r.seats_left} seats left" for r in part]

    if page * limit < len(rows):
        lines.append(f"Shown: {len(part)} of {len(rows)} shows. "
                     f"For more, use page={page + 1} or filter by play or date.")
    return "\\n".join(lines)`;
const TS = `function findShows({ play, date, page = 1, limit = 5 }) {
  const rows = db.shows({ play, date });
  if (play && !rows.length) {
    // an error message that says what to do next
    return \`No play is called "\${play}". The plays are: \${db.plays().join(", ")}\`;
  }
  const part = rows.slice((page - 1) * limit, page * limit);
  // only the fields that somebody asks about. No ids, no image links
  const lines = part.map((r) => \`\${r.play}, \${r.date}, \${r.time}, \${r.seatsLeft} seats left\`);

  if (page * limit < rows.length) {
    lines.push(\`Shown: \${part.length} of \${rows.length} shows. \` +
      \`For more, use page=\${page + 1} or filter by play or date.\`);
  }
  return lines.join("\\n");
}`;
