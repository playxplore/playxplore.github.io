// Level 8: the chat page. Six states, and text that can't be trusted
import '../words.js';
import { h } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, listing, T, real, pic, plate, label, wake } from '../kit.js';
import { variants } from '../ways.js';
import { chat, still, QUESTIONS } from './chat.js';
import { sandbox } from './safe.js';
import { states } from './game.js';

/* ---------- a chat page to improve: four things it can or can't do, and three kinds of days ---------- */
function shop() {
  const on = new Set(), app = chat(on, { mood: () => [['ok'], [503], ['breaks']][+day.value], change: (s) => look(s) }), day = h('select', { onchange: () => { play('tap'); app.reset(); } }, ['everything works', 'the model can’t be reached', 'the connection breaks'].map((t, i) => h('option', { value: i, text: t })));
  const PARTS = [['examples', 'Examples to start with'], ['sign', 'A sign while it’s thinking'], ['stream', 'The text as it’s written'], ['stop', 'A stop button'], ['error', 'A message when it fails']];
  const boxes = PARTS.map(([id, t]) => { const b = h('button', { type: 'button', class: 'sh-chip', 'aria-pressed': 'false', onclick: () => { play('tap'); on.has(id) ? on.delete(id) : on.add(id); b.setAttribute('aria-pressed', String(on.has(id))); app.refresh(); look('switch'); } }, t); return b; });
  const TASKS = [
    { say: 'Ask something, for example “How long do I boil spaghetti?”. This page shows nothing until the answer is finished. How does that feel?', put: ['Ask it for me', () => app.go(QUESTIONS[2])], ok: (s) => s === 'done' },
    { say: 'Switch on **a sign while it’s thinking** and **the text as it’s written**. Then ask again.', put: ['Ask it for me', () => app.go(QUESTIONS[2])], ok: (s) => s === 'done' && on.has('sign') && on.has('stream') },
    { say: 'Choose “the connection breaks” below, and ask. Without a message, half a sentence looks like the whole answer. Switch on **a message when it fails**, and ask again.', put: ['Ask it for me', () => app.go(QUESTIONS[2])], ok: (s) => s === 'failed' && on.has('error') && +day.value > 0 },
    { say: 'Set the day back to “everything works”. Switch on **a stop button**, ask about Kerala, and stop the answer in the middle.', put: ['Ask it for me', () => app.go(QUESTIONS[1])], ok: (s) => s === 'stopped' },
  ]; let at = 0;
  const cards = [...TASKS.map((q, i) => h('div', {}, h('small', { text: `Try this: ${i + 1} of ${TASKS.length}` }), T(q.say), h('button', { type: 'button', class: 'py-put', text: q.put[0], onclick: q.put[1] }))), h('div', {}, h('small', { text: 'Well done' }), T('Now the page always says what’s going on. That’s most of what makes a chat page good.'))], tell = () => cards.forEach((c, i) => c.classList.toggle('on', i === at)), task = h('div', { class: 'py-quest', 'aria-live': 'polite' }, cards); tell();
  function look(s) { if (at < TASKS.length && TASKS[at].ok(s)) { at++; tell(); play('good'); task.classList.remove('new'); void task.offsetWidth; task.classList.add('new'); } }
  const el = h('div', { class: 'sh-desk' }, task, h('div', { class: 'sh-dial' }, h('b', { text: 'Today,' }), day), h('div', { class: 'sh-parts', role: 'group', 'aria-label': 'What the page can do' }, boxes), app.el); setTimeout(() => { if (el.isConnected && !navigator.connection?.saveData) wake(); }, 700); return el;
}

/* ---------- the six states ---------- */
const STATES = [
  ['Empty', 'empty', 'Nobody has asked anything yet. An empty field helps nobody, so show what the assistant can do, with two or three examples to tap.', 'The visitor sends a question.'],
  ['Waiting', 'waiting', 'The question is on its way, but there’s no word yet. Show the question at once, and a sign that something is happening. The button turns into **Stop**.', 'The first piece arrives, or an error, or somebody presses Stop.'],
  ['Streaming', 'streaming', 'The text grows. Scroll along, but only if the reader is at the bottom. Whoever has scrolled up wants to read in peace.', 'The event `done` arrives, or an error, or somebody presses Stop.'],
  ['Finished', 'done', 'The whole answer is there. Now you can offer more: copy, ask again, thumbs up or down.', 'The visitor sends the next question.'],
  ['Stopped', 'stopped', 'Keep what’s there already, and say that it isn’t complete. The next question is possible at once.', 'The visitor sends the next question.'],
  ['Failed', 'failed', 'Say what happened in plain words, and what to do next. The question must never be lost: “Try again” sends it once more.', 'The visitor presses “Try again”.'],
];
function six() {
  const view = h('div', {}), says = h('div', { class: 'sh-say6', 'aria-live': 'polite' }), go = (i) => { picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); view.replaceChildren(still(STATES[i][1])); says.replaceChildren(h('h3', { text: STATES[i][0] }), T(STATES[i][2]), h('p', { class: 'sh-next' }, h('b', { text: 'What ends it: ' }), ...T(STATES[i][3]).childNodes)); };
  const picks = STATES.map(([name], i) => h('button', { type: 'button', class: 'sh-pick', 'aria-pressed': 'false', text: name, onclick: () => { play('tap'); go(i); } })); go(0); return h('div', {}, h('div', { class: 'sh-picks', role: 'group', 'aria-label': 'The six states' }, picks), h('div', { class: 'sh-two' }, view, says));
}

/* ---------- the text of a model isn't safe ---------- */
const BAD = 'Of course! Your picture: <img src="x" onerror="steal()">';
const SHOW = [
  ['As HTML', 'bubble.innerHTML = text', 'The model’s text contains a picture that doesn’t exist, with a small program for that case. The browser takes the text as HTML, and runs the program. It could read what your user sees, and send it to somebody. This attack is called **cross-site scripting** (XSS).'],
  ['As text', 'bubble.textContent = text', 'The browser shows every character, and runs nothing. That’s always safe. But bold words, lists and links aren’t formatted.'],
  ['As cleaned Markdown', 'bubble.innerHTML =\n  sanitize(markdown(text))', 'Models like to answer in Markdown. A library turns that into HTML, and a second one throws away everything that isn’t on a list of harmless tags. Always clean up **after** the conversion. In real apps, that’s often `marked` and `DOMPurify`. With React, `react-markdown` ignores HTML from the start.'],
].map(([name, code, text]) => ({ name, code: `// the model’s answer:\n// ${BAD.slice(0, 24)}\n// ${BAD.slice(25)}\n\n${code}`, text, show: async (place) => { const b = sandbox(name === 'As cleaned Markdown' ? `**Of course!** ${BAD.slice(11)}` : BAD, code.replace('\n ', '')); place.append(h('p', { class: 'sh-cap', text: 'What the user sees' }), b.el); await b.result; } }));

export async function build(root) {
  root.append(opening({ title: 'The chat page', lede: 'This page works. But only on a good day, and only for patient people. Make it better.', photo: 'part-2', desk: shop() }), sheet(
    words('frontend', 'state', 'empty state', 'xss', 'sanitize', 'markdown', 'abort', 'live region'),
    cinema('chatpage', 'The chat page', 34),
    block('One page, six states', 'Most people only design the finished answer. But the page spends a lot of its time in the other five.', six()),
    block('State in the code', 'The page has exactly one state at any time. So write it down as one value, and not as many small switches that can contradict each other.', notes('type State =\n  | { is: "empty" }\n  | { is: "waiting"; question: string }\n  | { is: "streaming"; question: string; text: string }\n  | { is: "done"; text: string }\n  | { is: "stopped"; text: string }\n  | { is: "failed"; question: string; text: string };', [
      [1, 'This is TypeScript. A `State` is one of these six things, never two at once.'],
      [3, 'While it’s waiting, there’s a question but no text yet. TypeScript warns you if you try to read one.'],
      [4, 'The text grows with each piece.'],
      [7, 'A failed answer still knows its question, so “Try again” can send it.'],
    ])),
    block('The model’s text isn’t safe', 'A model repeats what it has read: in the question, in a document, or on a website. So treat its answer like the text of a stranger. This box is closed off, so the attack can do no harm here.', variants(SHOW, { label: 'Three ways to show the text' })),
    h('div', { class: 'block' }, states()),
    block('In plain TypeScript, and in React', 'Many teams build their pages with **React**. There, you describe what each state looks like, and React changes the page.', pairs(
      ['Plain TypeScript', 'const stop = new AbortController();\n\nasync function send(question: string) {\n  set({ is: "waiting", question });\n  let text = "";\n  try {\n    for await (const piece of ask(question, stop.signal)) {\n      text += piece;\n      set({ is: "streaming", question, text });\n    }\n    set({ is: "done", text });\n  } catch {\n    set(stop.signal.aborted\n      ? { is: "stopped", text }\n      : { is: "failed", question, text });\n  }\n}', '`AbortController` breaks off the request. Your backend notices, and stops the model.'],
      ['A component in React', 'function Answer({ state, retry }: Props) {\n  switch (state.is) {\n    case "empty":     return <Examples />;\n    case "waiting":   return <Dots />;\n    case "streaming":\n    case "done":      return <Text>{state.text}</Text>;\n    case "stopped":   return (\n      <><Text>{state.text}</Text>\n        <p>You stopped this answer.</p></>);\n    case "failed":    return (\n      <p role="alert">The answer broke off.\n        <button onClick={retry}>Try again</button></p>);\n  }\n}', 'If you forget a state, TypeScript can point it out. And `{state.text}` in React is always shown as text, never as HTML.'],
    )),
    block('Now for real, on your own computer', 'You don’t need a framework for the first page. FastAPI can hand it out itself.', h('ol', { class: 'sh-steps' },
      [['Make a folder `static` with a file `index.html`: a list, a field and a button. The function that reads the stream is in the last level.', 'static/index.html'], ['Let FastAPI hand out the folder. This line has to stand below your endpoints, because it catches every other path.', 'from fastapi.staticfiles import StaticFiles\n\napp.mount("/", StaticFiles(directory="static", html=True))'], ['Open the page. Then stop the server in the middle of an answer, and look at what your page does.', 'http://127.0.0.1:8000/']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c)))),
      T('Try your page without a mouse, too. With `aria-live="polite"` on the list, a screen reader reads out new messages. Set it to read the finished answer, not every single word.')),
    block('Three quick questions', null, questions('chatpage', [
      { q: 'The request fails. What happens to the user’s question?', a: 1, pic: pic('A question, and below it an error message with a button', `<rect x="110" y="34" width="180" height="40" rx="9" fill="#c98f3c"/>${label(200, 60, 'What’s the rent?', 16, '#241508')}<rect x="24" y="100" width="204" height="44" rx="4" fill="#4c1e14"/>${label(126, 128, 'Can’t be reached', 16)}`), o: ['It’s deleted, so the page is tidy', 'It stays, and “Try again” sends it once more', 'The user has to reload the page'], why: 'Nobody likes to type the same thing twice. That’s why the failed state still knows the question.' },
      { q: 'Somebody has scrolled up while the text is growing. What should the page do?', a: 0, pic: pic('A long text. The reader is in the middle, and new text appears at the bottom', '<rect x="70" y="16" width="180" height="148" rx="4" fill="#f7ecd6"/>' + [0, 1, 2, 3, 4, 5].map((i) => `<rect x="86" y="${32 + i * 20}" width="${[140, 120, 146, 110, 138, 60][i]}" height="8" rx="4" fill="${i === 5 ? '#c98f3c' : '#b99f70'}"/>`).join('') + '<rect x="240" y="40" width="5" height="44" rx="2.5" fill="#7a3b0c"/>'), o: ['Stay where the reader is', 'Jump to the bottom with every word', 'Stop the stream'], why: 'Only scroll along if the reader is at the bottom already. Otherwise, the text jumps away under their eyes.' },
      { q: 'Which line shows the model’s text safely?', a: 2, pic: pic('Two lines of code that show a text: innerHTML and textContent', plate(16, 32, 288, ['bubble.innerHTML = text'], { size: 15 }) + plate(16, 96, 288, ['bubble.textContent = text'], { size: 15 })), o: ['`innerHTML`, because a model isn’t an attacker', 'Both are the same', '`textContent`'], why: 'The model may repeat something that an attacker has hidden in a document. `textContent` never runs anything.' },
    ])), real('The chat page asks a real FastAPI backend in your browser, and gets a real stream. The words are recorded from the model Qwen 2.5 7B. The attack is real as well, but it runs in a closed box and only steals made-up data. The two cleaning functions in here are short versions of our own. In your app, use a library that many people check.')));
}
