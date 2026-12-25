// LangChain & LangGraph, level 21: traces, and tests for single rooms. The steps on the back of the page come from LangGraph's own "tasks" stream, and single rooms are run with graph.nodes[…].invoke.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble } from '../parts.js';
import { choice, says, bar, slip } from '../bits.js';
import { lib } from '../board.js';
import { pic, room, tag } from '../draw.js';

const NAME = { read: 'Read it', place: 'Find the place', head: 'Write a headline', cut: 'Cut to size', print: 'Print it' }, ORDER = Object.keys(NAME), txt = (v) => (v === '' ? '(empty)' : v == null ? 'nothing' : String(v));
// runs five rooms in the real LangGraph and writes down what each one got and gave back
async function run(work, tip) {
  const { StateGraph, Annotation, START, END } = await lib(), g = new StateGraph(Annotation.Root({ tip: Annotation(), text: Annotation(), where: Annotation(), title: Annotation(), page: Annotation() })); ORDER.forEach((id, i) => { g.addNode(id, (s) => work[id](s)); g.addEdge(i ? ORDER[i - 1] : START, id); }); g.addEdge('print', END); const G = g.compile(), steps = []; let error = null;
  try { for await (const x of await G.stream({ tip }, { streamMode: 'tasks' })) { if ('input' in x) steps.push({ id: x.name, input: x.input }); else { const s = steps.find((q) => q.id === x.name); s.out = x.result; s.error = x.error; } } } catch (e) { error = e; } return { steps, error, G };
}
const USES = { read: ['tip'], place: ['text'], head: ['text', 'where'], cut: ['title'], print: ['title'] }, line = (o, keys) => (o == null ? '–' : (keys || Object.keys(o)).map((k) => `${k}: “${txt(o[k])}”`).join(', '));
const good = { read: (s) => ({ text: s.tip.trim() }), place: (s) => ({ where: /Fold Street|Harbour|School|Fire station/.exec(s.text)?.[0] ?? 'the town' }), head: (s) => ({ title: `${/ladder/i.test(s.text) ? 'LADDER GONE' : /scraps/i.test(s.text) ? 'YELLOW SCRAPS FOUND' : 'HOLE IN THE SKY'}: ${s.where.toUpperCase()}` }), cut: (s) => ({ title: s.title.slice(0, 34) }), print: (s) => ({ page: s.title }) };

/* ---------- a page that you hold up to the light ---------- */
function lightbox({ pick = null } = {}) {
  const front = h('div', { class: 'front' }), back = h('ol', { class: 'back' }), root = h('div', { class: 'nw-light no-voice', tabindex: 0, 'aria-label': 'Move the lamp over the page' }, h('div', { class: 'page' }, front, back), h('i', { class: 'bulb', 'aria-hidden': 'true' })); let x = 50, y = 30; const put = () => { root.style.setProperty('--x', `${x}%`); root.style.setProperty('--y', `${y}%`); }; put();
  const move = (e) => { const r = root.getBoundingClientRect(); x = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)); y = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)); put(); root.classList.add('lit'); };
  root.addEventListener('pointermove', move); root.addEventListener('pointerdown', move); root.addEventListener('keydown', (e) => { const d = { ArrowUp: [0, -12], ArrowDown: [0, 12], ArrowLeft: [-12, 0], ArrowRight: [12, 0] }[e.key]; if (!d) return; e.preventDefault(); x = Math.max(0, Math.min(100, x + d[0])); y = Math.max(0, Math.min(100, y + d[1])); put(); root.classList.add('lit'); });
  return { root, back, show(title, steps, lit = false) { root.classList.toggle('all', lit); front.replaceChildren(h('small', { text: 'THE EARLY BIRD' }), h('b', { text: title })); back.replaceChildren(...steps.map((s) => { const li = h('li', {}, h('b', { text: NAME[s.id] }), h('span', { text: `in: ${line(s.input, USES[s.id])}` }), h('span', { text: s.error ? `error: ${s.error.message || s.error}` : `out: ${line(s.out)}` })); if (pick) { const b = h('button', { type: 'button', text: 'this one', 'aria-label': `The mistake is in “${NAME[s.id]}”`, onclick: () => pick(s.id, li) }); li.append(b); } return li; })); }, all(yes) { root.classList.toggle('all', yes); } };
}

export async function build(root) {
  lib().catch(() => {});
  root.append(top('backlight', { title: ['Tracing', 'and testing'], lede: 'Tracing records every step of a run: what went in, what came out, and how long it took. So you find out where it went wrong.', who: ['fine', 'Mr. Fine Print'], quote: 'The result is wrong. But which step made it wrong?', brief: [
    ['What does it do?', 'A **trace** is the list of all steps of one run, with input and output. A **test** runs one step alone and checks that the right thing comes out.'],
    ['Why do we use it?', 'In an AI app, the code often has no error and the result is still wrong. You only find the cause if you can see what every step got and what it gave back.'],
    ['How do we use it?', 'For tracing, switch on LangSmith with two settings. For a test, run one node alone, for example `graph.nodes["cut"].invoke({"title": "SUN GONE"})`, and compare the result.'],
  ], tryit: 'This page was made in five steps, and in run 2 something’s wrong. Move the lamp over the page: it shows you what went into every step and what came out.', inside: tryIt() }), sheet(
    newWords('tracing', 'span', 'unit test', 'graph node'), movie('backlight', 35),
    block('Look first, then repair', ['In normal code, you look for the wrong line. In an AI app, the code is often fine, but one **answer** in the middle was wrong. That’s why you record every step: what went in, what came out, how long it took. That’s a [[tracing|trace]].'], flow('How you find a mistake', [
      ['Look at **one** bad run from beginning to end, not at a hundred at once', pic('One run', [0, 1, 2, 3].map((i) => tag(150, 34 + i * 34, ['read: fine', 'place: fine', 'headline: ???', 'print: wrong'][i], i > 1, 18)).join(''))],
      ['Look for the **first** node that got something right and returned something wrong. All mistakes after it are only consequences', pic('The first mistake', room(150, 78, 'check', 'here!', 118, '#d8232a'))],
      ['Take this one node out and test it **alone**, with exactly that input', pic('One node alone', room(150, 78, 'backlight', 'test bench', 118))],
    ])),
    game({ id: 'backlight-find', title: 'Find the step that went wrong', how: 'First you look for the mistake in a trace. Then you test one node alone until it breaks. In the end you choose the tests that would catch every mistake.', start: search }),
    block('The same thing in code', ['For tracing there’s LangSmith, an online service of the same company. You need two settings, and every run is recorded. Your code stays the same. Single nodes can be started directly, without the rest of the graph.'], code({
      py: `# Look: in the settings of your computer, not in the code
#   LANGSMITH_TRACING=true
#   LANGSMITH_API_KEY=...          (never write it into your code)

# Test one node alone
def test_cut_keeps_short_titles():
    graph = build_newsroom().compile()
    result = graph.nodes["cut"].invoke({"title": "SUN GONE"})
    assert result["title"] == "SUN GONE"

# Start in the middle: pretend that "place" has just finished
def test_from_headline_on():
    graph = build_newsroom().compile(checkpointer=InMemorySaver())
    case = {"configurable": {"thread_id": "test"}}
    graph.update_state(case, {"text": "...", "where": "School"}, as_node="place")
    result = graph.invoke(None, case, interrupt_after=["cut"])
    assert "SCHOOL" in result["title"]`,
      ts: `// Look: in the settings of your computer, not in the code
//   LANGSMITH_TRACING=true
//   LANGSMITH_API_KEY=...         (never write it into your code)

// Test one node alone
test("cut keeps short titles", async () => {
  const graph = buildNewsroom().compile();
  const result = await graph.nodes["cut"].invoke({ title: "SUN GONE" });
  expect(result.title).toBe("SUN GONE");
});

// Start in the middle: pretend that "place" has just finished
test("from the headline on", async () => {
  const graph = buildNewsroom().compile({ checkpointer: new MemorySaver() });
  const inCase = { configurable: { thread_id: "test" } };
  await graph.updateState(inCase, { text: "...", where: "School" }, "place");
  const result = await graph.invoke(null, { ...inCase, interruptAfter: ["cut"] });
  expect(result.title).toContain("SCHOOL");
});`,
    }, 'Trace and test')),
    block('What you can test how', null, table(['What', 'How', 'How often'], [
      ['Normal nodes and conditional edges', 'Like any function: this goes in, that has to come out', 'With every change, it costs nothing'], ['The way through the graph', 'With invented answers instead of a real model', 'With every change'], ['Nodes that call a model', 'Several real cases, several times, and rules for what’s good enough', 'Before every release. See the course “Evals & error analysis”'],
    ]), h('p', {}, 'Careful with traces: they contain everything that people wrote, also names and numbers. Remove private data before it’s sent.')),
    interviewed('backlight'), block('Three quick questions', null, questions('backlight', [
      { q: 'The headline names a wrong place. In the trace you see: “Find the place” returned the wrong one. “Write a headline” only used it. Where do you repair?', a: 0, pic: pic('Two nodes', room(90, 76, 'check', 'Find the place', 92) + room(214, 76, 'writers', 'Headline', 92)), o: ['In “Find the place”', 'In “Write a headline”', 'In both'], why: 'Repair the first node that turned something right into something wrong.' },
      { q: 'You repaired the mistake. What do you do with the message that revealed it?', a: 1, pic: pic('A message', tag(150, 84, 'the message that failed', true, 30)), o: ['Throw it away', 'Make a test of it', 'Print it'], why: 'So you’ll notice at once if the same mistake ever comes back.' },
      { q: 'Your test of a node with a model fails once in ten runs. Is the node broken?', a: 2, pic: pic('Ten runs', Array.from({ length: 10 }, (_, i) => `<circle cx="${42 + (i % 5) * 54}" cy="${58 + Math.floor(i / 5) * 54}" r="17" fill="${i === 6 ? '#d8232a' : '#f4eddc'}" stroke="#14161d" stroke-width="3"/>`).join('')), o: ['Yes, always', 'No, ignore it', 'Maybe. Count how often it goes wrong, and decide how often is all right'], why: 'Models answer differently each time. One run proves little, in both directions.' },
    ])), source('The steps were recorded from LangGraph itself, in your browser. The nodes are small functions of ours, with mistakes built in on purpose.')));
}

/* ---------- try it: the lamp ---------- */
function tryIt() {
  const L = lightbox(), s = says('Move the lamp over the page.'), T = [['good', 'Yellow scraps in Fold Street!'], ['bad', 'The ladder of the Fire station is gone']], tip = choice('Which run?', [['0', 'run 1'], ['1', 'run 2, something’s wrong']], '0', () => load_()), bug = { ...good, place: (x) => ({ where: /ladder/i.test(x.text) ? 'Harbour' : good.place(x).where }) };
  const all = btn('Show the whole trace', () => { const on = !L.root.classList.contains('all'); L.all(on); all.textContent = on ? 'Only the lamp' : 'Show the whole trace'; play('tap'); if (on) s.say(tip.value === '0' ? 'Five steps. Each one shows what went in and what came out.' : 'The page says HARBOUR. Follow it back: in which step does that word appear for the first time?'); }, 'quiet');
  const load_ = async () => { const r = await run(bug, T[+tip.value][1]); L.show(r.steps.at(-1).out.page, r.steps); L.root.classList.remove('lit'); all.textContent = 'Show the whole trace'; s.say(tip.value === '0' ? 'Move the lamp over the page to see what every step did.' : `The reader wrote: “${T[1][1]}”. Do you see what’s wrong on the front?`); }; load_().catch((e) => { console.error(e); s.say('LangGraph didn’t load. Please reload the page.'); });
  return h('div', { class: 'nw-desk' }, tip.root, L.root, bar(all), s.root);
}

/* ---------- the game ---------- */
function search(api) {
  const r = rounds(api, 3);
  // 1: two pages, find the first bad room with the lamp
  const one = () => {
    const CASES = [{ tip: 'Yellow scraps on a roof in Fold Street', bad: 'cut', work: { ...good, cut: (s) => ({ title: s.title.slice(0, 27) }) }, why: { print: 'It printed exactly what it got. Look one step further up.', head: 'The headline was complete here.', default: 'What came in here, and what went out? Both are right.' }, good: '“Cut to size” cut off too much. It got a good headline and gave back half of one.' }, { tip: 'The hole is right over the School', bad: 'read', work: { ...good, read: () => ({ text: 'The mole is right over the pool' }) }, why: { place: 'It couldn’t find a place, because there was none in the text any more. Who broke the text?', head: 'It only used what it got: “the town”.', default: 'This one only passed on what it got.' }, good: 'Already the first node misread the message: a mole and a pool. Everything after that did its work properly, with the wrong text.' }]; let at = 0, falls = 0, busy = false;
    r.part(1, 'Part 1: read the trace', 'The page is wrong. Move the lamp over it and read the steps. Which node is the **first** that got something right and returned something wrong?'); const out = slip(), letter = h('p', { class: 'nw-tipline no-voice' }), L = lightbox({ pick: async (id, li) => { if (busy) return; const C = CASES[at]; if (id === C.bad) { busy = true; li.classList.add('found'); L.all(true); r.right(); out.show('Found it!', NAME[id], C.good); at++; if (at < CASES.length) { r.next('Next page', () => { r.row(); busy = false; out.hide(); show(); }); } else { r.add(Math.max(1, 3 - falls)); flutterAt(L.root, 9, 0.8); r.say('The first wrong step, not the most obvious one. That’s the whole trick.'); r.next('Next part', two); } } else { falls++; r.wrong(); await tremble(li, 3, 3); out.show(NAME[id], 'Not here', C.why[id] || C.why.default); } } }), light = btn('Show the whole trace', () => { L.all(!L.root.classList.contains('all')); play('tap'); }, 'quiet');
    const show = async () => { const C = CASES[at], x = await run(C.work, C.tip); if (!L.root.isConnected && at) return; letter.replaceChildren(h('small', { text: `Page ${at + 1} of 2. The reader wrote:` }), `“${C.tip}”`); L.show(x.steps.at(-1).out.page, x.steps); L.root.classList.remove('lit'); }; show().catch((e) => { console.error(e); r.say('LangGraph didn’t load. Please reload the page.'); }); r.show(h('div', { class: 'nw-lay' }, letter, L.root, bar(light), out.root)); r.stage.solve = (id) => L.back.children[ORDER.indexOf(id)].querySelector('button').click();
  };
  // 2: one room alone on the bench, find what breaks it
  const CUT = (title) => { if (title === '') throw new Error('Cannot read the first word of nothing'); if (title.length <= 24) return title; const w = title.split(' '); let t = ''; for (const x of w) { if ((t + ' ' + x).trim().length > 24) break; t = (t + ' ' + x).trim(); } return t; };
  const two = () => {
    const TESTS = [['SUN GONE', 'a short one'], ['WHO CUT OUT THE SUN LAST NIGHT?', 'a long one'], ['', 'an empty one'], ['SUNLIGHTDISAPPEARANCEINVESTIGATION', 'one very long word'], ['HOLE IN THE SKY OVER TOWN', 'one letter too long'], ['KITE ON THE ROOF', 'another short one']], BAD = { 2: ['It crashed', 'Nobody had thought of an empty headline.'], 3: ['It gave back nothing at all', 'The first word is already too long, so it dropped everything.'] }; let falls = 0, busy = false, tried = 0; const found = new Set(), MAX = 4;
    r.part(2, 'Part 2: test one node alone', `“Cut to size” is on the test bench, all alone. Its job: at most **24 characters**, whole words only, and never nothing. Two headlines break it. **Find both with at most ${MAX} tests.**`); const list = h('ul', { class: 'nw-asked no-voice' }), out = slip(), left = h('p', { class: 'nw-count no-voice', text: `${MAX} tests left` }); const B = TESTS.map(([t, d], i) => { const b = h('button', { type: 'button', class: 'nw-pick', onclick: () => test(i) }, t || '(empty)', h('br'), h('small', { text: d })); return b; });
    const test = async (i) => { if (busy || B[i].disabled) return; busy = true; B[i].disabled = true; tried++; left.textContent = `${MAX - tried} ${MAX - tried === 1 ? 'test' : 'tests'} left`; const { G } = await run({ ...good, cut: (s) => ({ title: CUT(s.title) }) }, 'x'); let res = null, err = null; try { res = (await G.nodes.cut.invoke({ title: TESTS[i][0] })).title; } catch (e) { err = e; } if (!list.isConnected) return; const bad = !!BAD[i], li = h('li', { class: bad ? 'no' : 'yes' }, h('span', { text: `in: “${TESTS[i][0]}”` }), h('b', { text: err ? 'crash' : `“${res}”` })); list.append(li); play(bad ? 'bad' : 'tap'); await press(li, 0); if (bad) { found.add(i); out.show(BAD[i][0], err ? err.message : `out: “${res}”`, BAD[i][1]); } if (found.size === 2) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(list, 9, 0.8); r.say('Normal cases rarely break anything. **Empty, huge, and just past the edge** are where mistakes hide.'); return r.next('Next part', three); } if (tried === MAX) { falls++; r.wrong(); out.show('No tests left', `${found.size} of 2 found`, 'Two short headlines test the same thing. Think of what nobody expects.'); await hold(9); tried = 0; found.clear(); list.replaceChildren(); B.forEach((b) => { b.disabled = false; }); left.textContent = `${MAX} tests left`; } busy = false; };
    r.show(h('div', { class: 'nw-lay' }, h('div', { class: 'nw-choice no-voice' }, h('small', { text: 'What input do you give the node?' }), h('div', {}, B)), left, list, out.root)); r.stage.solve = (i) => test(i);
  };
  // 3: which three tests catch all four broken versions?
  const three = () => {
    const T = [['SUN GONE', 'SUN GONE', 'a short one stays as it is'], ['', 'NEWS', 'empty becomes “NEWS”'], ['WHO CUT OUT THE SUN LAST NIGHT?', 'WHO CUT OUT THE SUN LAST', 'a long one is cut after a word'], ['KITE ON ROOF', 'KITE ON ROOF', 'another short one stays'], ['SUNLIGHTDISAPPEARANCEINVESTIGATION', 'SUNLIGHTDISAPPEARANCEINV', 'one long word is cut hard']], right = (t) => (t === '' ? 'NEWS' : CUT(t) || t.slice(0, 24)), MUT = [['cuts in the middle of a word', (t) => (t === '' ? 'NEWS' : t.slice(0, 23))], ['crashes when it’s empty', (t) => { if (!t) throw new Error('empty'); return right(t); }], ['returns nothing for one long word', (t) => (t === '' ? 'NEWS' : CUT(t))], ['always returns “NEWS”', () => 'NEWS']]; let falls = 0, busy = false; const on = new Set();
    r.part(3, 'Part 3: the right tests', 'The node is repaired. But somebody will change it again one day. Here are four ways to break it. Choose **three** tests that together notice **all four**.'); const out = slip(), B = T.map(([, , d], i) => { const b = h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': 'false', onclick: () => { if (busy) return; if (on.has(i)) on.delete(i); else if (on.size < 3) on.add(i); else { tremble(b, 3, 3); return; } play('tap'); draw(); } }, d), draw_ = () => b.setAttribute('aria-pressed', String(on.has(i))); b.draw = draw_; return b; }), M = MUT.map(([t]) => h('li', {}, h('span', { text: t }), h('b', { text: '?' }))), draw = () => { B.forEach((b) => b.draw()); go.disabled = on.size !== 3; out.hide(); M.forEach((m) => { m.className = ''; m.lastChild.textContent = '?'; }); };
    const go = btn('Let them break it', async () => { if (busy) return; busy = true; go.disabled = true; out.hide(); let miss = null; for (const [k, [name, f]] of MUT.entries()) { let hit = null; for (const i of on) { let res; const { G } = await run({ ...good, cut: (s) => ({ title: f(s.title) }) }, 'x'); try { res = (await G.nodes.cut.invoke({ title: T[i][0] })).title; } catch { res = null; } if (res !== T[i][1]) { hit = T[i][2]; break; } } if (!M[k].isConnected) return; M[k].className = hit ? 'yes' : 'no'; M[k].lastChild.textContent = hit ? 'noticed' : 'slipped through'; play(hit ? 'tap' : 'bad'); await press(M[k], 0); await hold(3); if (!hit) miss ||= name; } if (!miss) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(M[0].parentElement, 9, 0.8); r.say('Three small tests, and nobody can break this node any more without noticing.'); return r.next('Finish', () => r.end(9, 'You find every mistake!', 'The mistakes are found', 'Record every step, look for the first wrong one, and make a test of every mistake: empty, huge, and just past the limit.')); } falls++; r.wrong(); out.show('Slipped through', `A node that ${miss}`, 'None of your three tests looks at this. Two of the tests on the table check the same thing.'); busy = false; go.disabled = false; }, 'go'); go.disabled = true;
    r.show(h('div', { class: 'nw-lay' }, h('div', { class: 'nw-choice no-voice' }, h('small', { text: 'Choose three tests' }), h('div', {}, B)), bar(go), h('ul', { class: 'nw-asked no-voice' }, M), out.root)); r.stage.solve = (l) => { on.clear(); l.forEach((i) => on.add(i)); draw(); go.click(); };
  };
  one();
}
