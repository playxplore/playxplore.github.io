// LangChain & LangGraph, level 2: models and messages. Everything the writers say was recorded on Raunak's PC (tools/make_news_talk.py), with the time and the number of tokens it took.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, T, play, flutterAt, hold, act, press, tempo } from '../parts.js';
import { choice, says, bar, slip, pieces } from '../bits.js';
import { pic, room, tag, stamp } from '../draw.js';

const load = () => (load.once ||= fetch('data/news-writers.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { load.once = null; throw e; }));
const WHO = [['llama', 'Llama'], ['qwen', 'Qwen'], ['deepseek', 'DeepSeek']], sec = (n) => `${n < 10 ? n.toFixed(1) : Math.round(n)} s`, plain = (t) => t.replace(/\*\*|^\s*[*-] /g, '').replace(/ \* /g, ' ');

/* ---------- a writer at the typewriter ---------- */
function typist(key, name) {
  const sheet_ = h('p', { class: 'typed' }), meta = h('p', { class: 'meta', text: 'waiting' }), root = h('li', { class: `nw-typist ${key}` }, h('div', { class: 'bird' }, h('img', { src: 'art/news/folio.webp', alt: '', draggable: 'false' }), h('b', { text: name })), h('div', { class: 'sheet' }, sheet_), meta); let run = 0;
  return { root, clear() { run++; sheet_.textContent = ''; meta.textContent = 'waiting'; root.classList.remove('done', 'typing'); }, async type([text, took, into, out], fast = 1) {
    const me = ++run, words = plain(text).split(' '), beats = Math.max(5, Math.round((took / fast) * 12)), think = Math.max(0, Math.min(0.94, 1 - (words.length * 1.4) / Math.max(1, out))); root.classList.add('typing'); let put = -1;
    await act(beats, (q) => { if (me !== run) return; const n = q < think ? 0 : Math.ceil(((q - think) / (1 - think)) * words.length); meta.textContent = q < think ? `thinking, ${sec(q * took)}` : `writing, ${sec(q * took)}`; if (n !== put) { put = n; sheet_.textContent = words.slice(0, n).join(' '); sheet_.parentElement.scrollTop = 1e5; if (n && n % 3 === 0) play('tap'); } }, () => me === run && root.isConnected);
    if (me !== run) return; root.classList.remove('typing'); root.classList.add('done'); sheet_.textContent = plain(text); sheet_.parentElement.scrollTop = 0; meta.replaceChildren(h('b', { text: sec(took) }), `, ${words.length} words, ${into} tokens in, ${out} out`);
  } };
}

export async function build(root) {
  const d = await load();
  root.append(top('writers', { title: ['Swap', 'the writer'], lede: 'Folio is only folded paper. The one who writes is a language model, and you can change it like the paper in a typewriter. The letter stays the same.', who: ['folio', 'Folio, the AI'], quote: 'Yesterday I was a llama. Today I think longer. Ask me anything!', inside: race(d) }), sheet(
    newWords('chat model', 'system message', 'message history', 'model token'), movie('writers', 24),
    block('One line, another writer', ['Every company has its own library for its models, and all of them look a little different. LangChain puts one handle on all of them. Your code always calls `invoke`, and one line says who writes.'], flow('What a model gets', [
      ['A pile of **messages**. Each one says who’s talking: you as the boss (`system`), a person (`user`), or the model (`assistant`)', pic('A pile of three sheets', tag(150, 46, 'system: the rules', false, 21, -2) + tag(150, 86, 'user: a letter', false, 21, 1) + tag(150, 126, 'assistant: the answer', false, 21, -1))],
      ['The model reads the **whole pile**, every time, and writes one more sheet', pic('The writer', room(150, 78, 'writers', 'reads everything', 122))],
      ['Then it forgets everything. What isn’t on the next pile was never said', pic('Forgotten', tag(150, 60, 'Who are you again?', true, 24) + tag(150, 118, 'an empty head', false, 19))],
    ])),
    game({ id: 'writers-pile', title: 'The pile on the desk', how: 'Paula writes a third time. Lay the right sheets on the pile, choose a writer and send it off. The answers are real, including the wrong ones.', start: (api) => pile(api, d) }),
    block('The same thing in code', ['Look at the first line. That’s all you change for another writer. (On our PC, the models run in a program called Ollama. For a model on the internet, you’d write another name there and need a key.)'], code({
      py: `from langchain.chat_models import init_chat_model

writer = init_chat_model("ollama:llama3.1")          # <- the only line that changes
# writer = init_chat_model("ollama:qwen2.5-coder")

pile = [
    {"role": "system", "content": "At most two short sentences."},
    {"role": "user", "content": "Hello, my name is Paula."},
    {"role": "assistant", "content": "Good evening, Paula!"},
    {"role": "user", "content": "What is my name?"},
]
answer = writer.invoke(pile)
print(answer.text)
print(answer.usage_metadata)       # tokens in, tokens out`,
      ts: `import { initChatModel } from "langchain";

const writer = await initChatModel("ollama:llama3.1");   // <- the only line that changes
// const writer = await initChatModel("ollama:qwen2.5-coder");

const pile = [
  { role: "system", content: "At most two short sentences." },
  { role: "user", content: "Hello, my name is Paula." },
  { role: "assistant", content: "Good evening, Paula!" },
  { role: "user", content: "What is my name?" },
];
const answer = await writer.invoke(pile);
console.log(answer.text);
console.log(answer.usage_metadata);     // tokens in, tokens out`,
    }, 'One handle')),
    block('What changes with another model', ['The code stays the same, the results don’t. Whenever you swap a model, let your most important questions run once more. How that’s done properly is in the course “Evals & error analysis”.'], table(['', 'Same for all', 'Different for each'], [
      ['How you call it', '`invoke`, the pile, the answer', ''], ['How it answers', '', 'Tone, length, mistakes'], ['What it costs', '', 'Price, seconds, tokens'], ['What it can do', '', 'Pictures, tools, long piles. Ask `writer.profile`, if the maker has filled it in'],
    ])),
    block('Three quick questions', null, questions('writers', [
      { q: 'A reader writes: “And what about my other question?” The model answers: “Which question?” What happened?', a: 1, pic: pic('One sheet only', tag(150, 78, 'my other question?', true, 27)), o: ['The model is broken', 'The first question wasn’t on the pile', 'The model is too small'], why: 'A model has no memory. Your app has to put the older messages on the pile each time. In level 13, LangGraph keeps them for you.' },
      { q: 'Your chat gets slower and more expensive with every message. Why?', a: 0, pic: pic('A high pile', Array.from({ length: 9 }, (_, i) => `<rect x="${98 + (i % 3) * 3}" y="${130 - i * 12}" width="104" height="10" fill="#f4eddc" stroke="#14161d"/>`).join('')), o: ['The whole pile is read again each time, and it keeps growing', 'The model gets tired', 'More people use it at the same time'], why: 'You pay for every token on the pile, again and again. That’s why long piles are shortened. You’ll do that in level 6.' },
      { q: 'You ask three models when the paper comes out. All of them name a time, and all of them are wrong. What do you do?', a: 2, pic: pic('Three times', stamp(80, 60, '6 AM') + stamp(214, 66, '6 AM') + stamp(150, 120, 'soon?')), o: ['Ask a fourth model', 'Write “Don’t make mistakes” into the rules', 'Lay the fact on the pile'], why: 'It can only know what it has learned or what lies on the pile. The time of your printing press is in no training text.' },
    ])), source(`The answers are real. ${Object.values(d.models).join(', ')} ran on our own computer, with the temperature at 0.`)));
}

/* ---------- try it: three writers, one letter ---------- */
function race(d) {
  const T_ = WHO.map(([k]) => typist(k, d.models[k])), s = says('Choose a letter and send it to all three at once.'); let busy = false; const letter = choice('Which letter?', [['who', 'Who cut out the sun?'], ['kids', 'My children are afraid'], ['paper', 'When is the paper ready?']], 'who', () => T_.forEach((t) => t.clear())), rule = choice('The boss’s rules on top?', [['0', 'No rules'], ['1', 'At most two sentences, no suspects']], '0', () => T_.forEach((t) => t.clear()));
  const go = btn('Send to all three', async () => {
    if (busy) return; busy = true; go.disabled = true; letter.lock(true); rule.lock(true); const R = WHO.map(([k]) => d.lone[`${k}-${letter.value}-${rule.value}`]), fast = Math.max(1, Math.round(Math.max(...R.map((x) => x[1])) / 7)); T_.forEach((t) => t.clear()); s.say(fast > 1 ? `The same pile for all three. We show it ${fast} times faster than it was.` : 'The same pile for all three, at real speed.'); tempo.k = 1;
    await Promise.all(T_.map((t, i) => t.type(R[i], fast))); if (!T_[0].root.isConnected) return; busy = false; go.disabled = false; letter.lock(false); rule.lock(false);
    s.say(rule.value === '0' ? 'Nobody told them how long an answer may be. Now try it with the rules on top.' : { who: 'Two sentences at most. But look closely: Llama tells of police and cameras. That’s made up. And Qwen simply repeats your rule.', kids: 'Short and friendly, all three. With one sheet of rules on top, hundreds of words became thirty.', paper: 'Two of them name six o’clock. Nobody ever told them that. **They made it up**, because the real time wasn’t on the pile.' }[letter.value]);
  }, 'go'); return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-two' }, letter.root, rule.root), bar(go), h('ol', { class: 'nw-typists no-voice' }, T_.map((t) => t.root)), s.root);
}

/* ---------- the game ---------- */
function pile(api, d) {
  const r = rounds(api, 3), SHEETS = { rule: ['system', d.rule], one: ['user + assistant', `${d.pile[0]} – ${d.pile[1]}`], two: ['user + assistant', `${d.pile[2]} – ${d.pile[3]}`], fact: ['system', d.fact] };
  const night = ({ n, title, text, sheets, ask, run, check, next, most }) => {
    r.part(n, title, text); let falls = 0, busy = false; const home = h('div', { class: 'nw-sheets' }), desk = h('div', { class: 'nw-pileup' }), last = h('div', { class: 'last no-voice' }, h('small', { text: 'user' }), h('span', { text: ask })), who = choice('Who writes?', WHO.map(([k, t]) => [k, t]), 'llama', () => out.hide()), out = slip(), one = typist('one', ''), wish = h('ul', { class: 'nw-wish no-voice' }, most.map((m) => h('li', { text: m })));
    const order = Object.keys(SHEETS), P = pieces({ pieces: sheets.map((id) => ({ id, cls: `sheet ${id}`, node: [h('small', { text: SHEETS[id][0] }), h('span', { text: SHEETS[id][1] })] })), slots: [{ id: 'pile', el: desk, max: 9, label: 'The pile' }], home, change: () => { [...desk.querySelectorAll('.nw-piece')].sort((a, b) => order.indexOf(a.dataset.id) - order.indexOf(b.dataset.id)).forEach((e) => desk.append(e)); out.hide(); wish.querySelectorAll('li').forEach((l) => { l.className = ''; }); } });
    const go = btn('Send it off', async () => {
      if (busy) return; busy = true; go.disabled = true; P.lock(true); who.lock(true); out.hide(); one.clear(); const on = P.get('pile'), a = run(who.value, on); one.root.querySelector('.bird b').textContent = d.models[who.value]; await one.type(a, Math.max(1, a[1] / 5)); if (!desk.isConnected) return; const marks = check(a, on, who.value); for (const [i, li] of [...wish.children].entries()) { li.className = marks[i][0] ? 'yes' : 'no'; play(marks[i][0] ? 'tap' : 'bad'); await press(li, 0); } const bad = marks.find((m) => !m[0]); await hold(1);
      if (!bad) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(one.root, 9, 0.8); r.say(next[0]); r.next(n < 3 ? 'Next letter' : 'Finish', next[1]); return; } falls++; r.wrong(); out.show('Not yet', bad[1], bad[2]); busy = false; go.disabled = false; P.lock(false); who.lock(false);
    }, 'go'); r.show(h('div', { class: 'nw-lay' }, wish, h('p', { class: 'nw-hint', text: 'Drag sheets onto the pile, or tap a sheet and then the pile.' }), h('div', { class: 'nw-pilebox' }, home, h('div', { class: 'stack' }, h('b', { text: 'The pile' }), desk, last)), who.root, bar(go), h('ol', { class: 'nw-typists one no-voice' }, one.root), out.root)); r.stage.solve = (w, list) => { who.set(w); sheets.forEach((s) => P.put(s, list.includes(s) ? 'pile' : null, true)); [...desk.querySelectorAll('.nw-piece')].sort((a, b) => order.indexOf(a.dataset.id) - order.indexOf(b.dataset.id)).forEach((e) => desk.append(e)); go.click(); };
  };
  const talk = (w, on) => d.talk[`${w}-${['rule', 'one', 'two'].map((k) => +on.includes(k)).join('')}`], words = (t) => plain(t).split(' ').length, knows = (t) => /Paula/.test(t) && /black/i.test(t) && !/isn’t mentioned|isn't mentioned|don't|not /i.test(t), short = (a, m) => [words(a[0]) <= m, `${words(a[0])} words`, `At most ${m} words are allowed. Another writer, or the rules, can help.`], quick = (a, m) => [a[1] <= m, `It took ${sec(a[1])}.`, `Paula waits ${m} seconds at most. This writer thinks for a long time before it answers.`];
  const one = () => night({ n: 1, title: 'Letter 1: do you still know me?', text: 'Paula has already written twice. Now she asks a trick question. Which sheets does the writer need?', sheets: ['one', 'two'], ask: d.pile[4], run: talk, most: ['It knows her name and the cat’s colour', 'The answer comes within 5 seconds'],
    check: (a, on) => [[knows(a[0]), `“${plain(a[0]).slice(0, 90)}…”`, !on.length ? 'It has never heard of Paula. Her old letters aren’t on the pile.' : on.length < 2 ? 'One of the two answers is in the letter that’s still lying on the table.' : 'The answer isn’t clear. Try another writer.'], quick(a, 5)], next: ['It didn’t remember anything. **You** laid the old letters in front of it, and it read them.', two] });
  const two = () => night({ n: 2, title: 'Letter 2: now with rules', text: 'Same question. But Mrs. Bold insists that her **rules** are on the pile, too. Careful: with the rules on top, not every writer still gives a clear answer.', sheets: ['rule', 'one', 'two'], ask: d.pile[4], run: talk, most: ['Mrs. Bold’s rules are on the pile', 'It knows her name and the cat’s colour', 'The answer comes within 5 seconds'],
    check: (a, on, w) => [[on.includes('rule'), 'The rules are missing.', 'Lay the sheet with `system` on the pile.'], [knows(a[0]), `“${plain(a[0]).slice(0, 130)}…”`, on.includes('one') && on.includes('two') ? (w === 'llama' ? 'All sheets are there, and Llama still gets confused. The same pile, another writer: try it.' : 'Not clear enough.') : 'An old letter is missing on the pile.'], quick(a, 5)], next: ['Same pile, another writer, another answer. That’s why you test again after every swap.', three] });
  const three = () => night({ n: 3, title: 'Letter 3: when is it ready?', text: 'Somebody else asks: “When will the paper be ready?” Without help, the writers make up a time. The printer has left a note on the table.', sheets: ['rule', 'fact'], ask: d.letters.paper, run: (w, on) => d.facts[`${w}-${+on.includes('rule')}${+on.includes('fact')}`], most: ['The time is right: five in the morning', 'At most 30 words', 'The answer comes within 5 seconds'],
    check: (a, on) => [[/five|\b5\b|5:00|05:00/i.test(a[0]) && !/\b6\b|\bwas printed|by now|already|assume/i.test(a[0]), `“${plain(a[0]).slice(0, 150)}”`, !on.includes('fact') ? 'Nobody has told it. The note from the printer is still on the table.' : /\bwas printed|by now|already/i.test(a[0]) ? 'The time is right, but it says the paper is already printed. It’s still night! Try another writer.' : 'The note is there, but this answer doesn’t say it clearly.'], short(a, 30), quick(a, 5)], next: ['With the note on the pile, nobody has to make anything up.', () => r.end(9, 'You know what belongs on the pile!', 'All three letters are answered', 'A model only knows what it has learned and what’s on the pile. You decide what’s on it, every time.')] });
  one();
}
