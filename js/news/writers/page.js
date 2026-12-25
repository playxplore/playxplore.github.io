// LangChain & LangGraph, level 2: models and messages. Everything the writers say was recorded on Raunak's PC (tools/make_news_talk.py), with the time and the number of tokens it took.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, T, play, flutterAt, hold, act, press, tempo } from '../parts.js';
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
  root.append(top('writers', { title: ['Models and', 'messages'], lede: 'The model is the part that reads and writes text. LangChain calls every model in the same way, so you can change it in one line.', who: ['folio', 'The model'], quote: 'After each answer, I forget everything. Really everything.', brief: [
    ['What does it do?', 'LangChain gives you a language model, no matter which company made it. You send it a list of **messages**, and it sends one message back.'],
    ['Why do we use it?', 'Every company has its own library. With LangChain your code stays the same when you change the model.', 'It also helps you see what a model really gets: the messages in the list and **nothing else**. It has no memory of its own.'],
    ['How do we use it?', 'Make a list of messages. Each one has a role: `system` for your rules, `user` for the person, `assistant` for the model’s earlier answers. Then call `model.invoke(messages)`.'],
  ], tryit: 'Three real models get the same message from a reader. Send it without rules and with rules, and compare the answers.', inside: race(d) }), sheet(
    newWords('chat model', 'system message', 'message history', 'model token'), movie('writers', 39),
    block('The same code for every model', ['`init_chat_model` gives you a model, and the name in the brackets says which one. After that, every model works in the same way: you call `invoke` with your messages. So if you want to try another model tomorrow, you change that one name.'], flow('What happens in one call', [
      ['You send a list of **messages**. Each one has a role: `system` (your rules), `user` (the person) or `assistant` (what the model said earlier)', pic('A list of three messages', tag(150, 46, 'system: the rules', false, 21, -2) + tag(150, 86, 'user: a letter', false, 21, 1) + tag(150, 126, 'assistant: the answer', false, 21, -1))],
      ['The model reads the **whole list** and writes the next message', pic('The model', room(150, 78, 'writers', 'reads everything', 122))],
      ['Then it forgets everything. If you want it to remember, you have to send the old messages **again**', pic('Forgotten', tag(150, 60, 'Who are you again?', true, 24) + tag(150, 118, 'the model, without the old messages', false, 19))],
    ])),
    game({ id: 'writers-pile', title: 'Which messages does the model need?', how: 'Paula writes for the third time. You choose which messages the model gets, and which model answers. The answers are real, including the wrong ones.', start: (api) => pile(api, d) }),
    block('The same thing in code', ['Look at the first line of code. That’s the only one you change for another model. (Our models run on our own computer, in a program called Ollama. For GPT or Claude you’d write their name there, and you’d need a key.)'], code({
      py: `from langchain.chat_models import init_chat_model

model = init_chat_model("ollama:llama3.1")          # <- the only line that changes
# model = init_chat_model("ollama:qwen2.5-coder")

messages = [
    {"role": "system", "content": "At most two short sentences."},
    {"role": "user", "content": "Hello, my name is Paula."},
    {"role": "assistant", "content": "Good evening, Paula!"},
    {"role": "user", "content": "What is my name?"},
]
answer = model.invoke(messages)
print(answer.text)
print(answer.usage_metadata)       # tokens in, tokens out`,
      ts: `import { initChatModel } from "langchain";

const model = await initChatModel("ollama:llama3.1");   // <- the only line that changes
// const model = await initChatModel("ollama:qwen2.5-coder");

const messages = [
  { role: "system", content: "At most two short sentences." },
  { role: "user", content: "Hello, my name is Paula." },
  { role: "assistant", content: "Good evening, Paula!" },
  { role: "user", content: "What is my name?" },
];
const answer = await model.invoke(messages);
console.log(answer.text);
console.log(answer.usage_metadata);     // tokens in, tokens out`,
    }, 'Calling a model')),
    block('What changes when you change the model', ['Your code stays the same, but the answers don’t. So after every change, ask your most important questions again and compare. The course “Evals & error analysis” shows how to do that properly.'], table(['', 'Same for all', 'Different for each'], [
      ['How you call it', '`invoke`, the list of messages, the answer', ''], ['How it answers', '', 'Tone, length, mistakes'], ['What it costs', '', 'Price, seconds, tokens'], ['What it can do', '', 'Pictures, tools, long texts. Ask `model.profile`, if the maker has filled it in'],
    ])),
    interviewed('writers'), block('Three quick questions', null, questions('writers', [
      { q: 'A reader writes: “And what about my other question?” The model answers: “Which question?” What happened?', a: 1, pic: pic('Only one message', tag(150, 78, 'my other question?', true, 27)), o: ['The model is broken', 'The first question wasn’t in the list of messages', 'The model is too small'], why: 'A model has no memory. Your app has to send the earlier messages along every time. In level 13, LangGraph does that for you.' },
      { q: 'Your chat gets slower and more expensive with every message. Why?', a: 0, pic: pic('A long list of messages', Array.from({ length: 9 }, (_, i) => `<rect x="${98 + (i % 3) * 3}" y="${130 - i * 12}" width="104" height="10" fill="#f4eddc" stroke="#14161d"/>`).join('')), o: ['The model reads the whole list again each time, and the list keeps growing', 'The model gets tired', 'More people use it at the same time'], why: 'You pay for every token in the list, again and again. That’s why long conversations get shortened. You’ll do that in level 6.' },
      { q: 'You ask three models when the paper comes out. All of them name a time, and all of them are wrong. What do you do?', a: 2, pic: pic('Three times', stamp(80, 60, '6 AM') + stamp(214, 66, '6 AM') + stamp(150, 120, 'soon?')), o: ['Ask a fourth model', 'Write “Don’t make mistakes” into the system message', 'Put the right time into the messages'], why: 'A model only knows what it was trained on and what’s in its messages. When your newspaper is printed is in no training data.' },
    ])), source(`The answers are real. ${Object.values(d.models).join(', ')} ran on our own computer, with the temperature at 0.`)));
}

/* ---------- try it: three writers, one letter ---------- */
function race(d) {
  const T_ = WHO.map(([k]) => typist(k, d.models[k])), s = says('Choose a message and send it to all three models at once.'); let busy = false; const letter = choice('Which message from a reader?', [['who', 'Who cut out the sun?'], ['kids', 'My children are afraid'], ['paper', 'When is the paper ready?']], 'who', () => T_.forEach((t) => t.clear())), rule = choice('With a system message?', [['0', 'No rules'], ['1', '“At most two sentences. Name no suspects.”']], '0', () => T_.forEach((t) => t.clear()));
  const go = btn('Send to all three', async () => {
    if (busy) return; busy = true; go.disabled = true; letter.lock(true); rule.lock(true); const R = WHO.map(([k]) => d.lone[`${k}-${letter.value}-${rule.value}`]), fast = Math.max(1, Math.round(Math.max(...R.map((x) => x[1])) / 7)); T_.forEach((t) => t.clear()); s.say(fast > 1 ? `The same messages for all three. We show it ${fast} times faster than it was.` : 'The same messages for all three, at real speed.'); tempo.k = 1;
    await Promise.all(T_.map((t, i) => t.type(R[i], fast))); if (!T_[0].root.isConnected) return; busy = false; go.disabled = false; letter.lock(false); rule.lock(false);
    s.say(rule.value === '0' ? 'Nobody told them how long the answer may be. Now try it with a system message.' : { who: 'Two sentences at most, that worked. But look closely: Llama writes about police and cameras. That’s made up. And Qwen simply repeats your rule.', kids: 'Short and friendly, all three. One system message turned hundreds of words into thirty.', paper: 'Two of them say six o’clock. Nobody ever told them that. **They made it up**, because the real time wasn’t in their messages.' }[letter.value]);
  }, 'go'); return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-two' }, letter.root, rule.root), bar(go), h('ol', { class: 'nw-typists no-voice' }, T_.map((t) => t.root)), s.root);
}

/* ---------- the game ---------- */
function pile(api, d) {
  const r = rounds(api, 3), SHEETS = { rule: ['system', d.rule], one: ['user + assistant', `${d.pile[0]} – ${d.pile[1]}`], two: ['user + assistant', `${d.pile[2]} – ${d.pile[3]}`], fact: ['system', d.fact] };
  const night = ({ n, title, text, sheets, ask, run, check, next, most }) => {
    r.part(n, title, text); let falls = 0, busy = false; const home = h('div', { class: 'nw-sheets' }), desk = h('div', { class: 'nw-pileup' }), last = h('div', { class: 'last no-voice' }, h('small', { text: 'user' }), h('span', { text: ask })), who = choice('Which model answers?', WHO.map(([k, t]) => [k, t]), 'llama', () => out.hide()), out = slip(), one = typist('one', ''), wish = h('ul', { class: 'nw-wish no-voice' }, most.map((m) => h('li', { text: m })));
    const order = Object.keys(SHEETS), P = pieces({ pieces: sheets.map((id) => ({ id, cls: `sheet ${id}`, node: [h('small', { text: SHEETS[id][0] }), h('span', { text: SHEETS[id][1] })] })), slots: [{ id: 'pile', el: desk, max: 9, label: 'Messages for the model' }], home, change: () => { [...desk.querySelectorAll('.nw-piece')].sort((a, b) => order.indexOf(a.dataset.id) - order.indexOf(b.dataset.id)).forEach((e) => desk.append(e)); out.hide(); wish.querySelectorAll('li').forEach((l) => { l.className = ''; }); } });
    const go = btn('Send', async () => {
      if (busy) return; busy = true; go.disabled = true; P.lock(true); who.lock(true); out.hide(); one.clear(); const on = P.get('pile'), a = run(who.value, on); one.root.querySelector('.bird b').textContent = d.models[who.value]; await one.type(a, Math.max(1, a[1] / 5)); if (!desk.isConnected) return; const marks = check(a, on, who.value); for (const [i, li] of [...wish.children].entries()) { li.className = marks[i][0] ? 'yes' : 'no'; play(marks[i][0] ? 'tap' : 'bad'); await press(li, 0); } const bad = marks.find((m) => !m[0]); await hold(1);
      if (!bad) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(one.root, 9, 0.8); r.say(next[0]); r.next(n < 3 ? 'Next question' : 'Finish', next[1]); return; } falls++; r.wrong(); out.show('Not yet', bad[1], bad[2]); busy = false; go.disabled = false; P.lock(false); who.lock(false);
    }, 'go'); r.show(h('div', { class: 'nw-lay' }, wish, h('p', { class: 'nw-hint', text: 'Drag messages into the list, or tap a message and then the list.' }), h('div', { class: 'nw-pilebox' }, home, h('div', { class: 'stack' }, h('b', { text: 'Messages for the model' }), desk, last)), who.root, bar(go), h('ol', { class: 'nw-typists one no-voice' }, one.root), out.root)); r.stage.solve = (w, list) => { who.set(w); sheets.forEach((s) => P.put(s, list.includes(s) ? 'pile' : null, true)); [...desk.querySelectorAll('.nw-piece')].sort((a, b) => order.indexOf(a.dataset.id) - order.indexOf(b.dataset.id)).forEach((e) => desk.append(e)); go.click(); };
  };
  const talk = (w, on) => d.talk[`${w}-${['rule', 'one', 'two'].map((k) => +on.includes(k)).join('')}`], words = (t) => plain(t).split(' ').length, knows = (t) => /Paula/.test(t) && /black/i.test(t) && !/isn’t mentioned|isn't mentioned|don't|not /i.test(t), short = (a, m) => [words(a[0]) <= m, `${words(a[0])} words`, `At most ${m} words are allowed. Another model, or the system message, can help.`], quick = (a, m) => [a[1] <= m, `It took ${sec(a[1])}.`, `Paula waits ${m} seconds at most. This model thinks for a long time before it answers.`];
  const one = () => night({ n: 1, title: 'Question 1: do you still know me?', text: 'Paula has written twice before. Now she asks what her name is. Which earlier messages does the model need to answer?', sheets: ['one', 'two'], ask: d.pile[4], run: talk, most: ['It knows her name and the cat’s colour', 'The answer comes within 5 seconds'],
    check: (a, on) => [[knows(a[0]), `“${plain(a[0]).slice(0, 90)}…”`, !on.length ? 'It has never heard of Paula. Her earlier messages aren’t in the list.' : on.length < 2 ? 'One of the two answers is in the message that you haven’t added yet.' : 'The answer isn’t clear. Try another model.'], quick(a, 5)], next: ['It didn’t remember anything. **You** sent the earlier messages along, and it read them.', two] });
  const two = () => night({ n: 2, title: 'Question 2: now with a system message', text: 'The same question, but this time your **rules** have to be in the list, too. Careful: with the rules, not every model still gives a clear answer.', sheets: ['rule', 'one', 'two'], ask: d.pile[4], run: talk, most: ['The rules are in the list', 'It knows her name and the cat’s colour', 'The answer comes within 5 seconds'],
    check: (a, on, w) => [[on.includes('rule'), 'The rules are missing.', 'Add the message with the role `system`.'], [knows(a[0]), `“${plain(a[0]).slice(0, 130)}…”`, on.includes('one') && on.includes('two') ? (w === 'llama' ? 'All messages are there, and Llama still gets confused. Try another model with the same messages.' : 'Not clear enough.') : 'An earlier message is still missing.'], quick(a, 5)], next: ['Same messages, another model, another answer. That’s why you test again whenever you change the model.', three] });
  const three = () => night({ n: 3, title: 'Question 3: when is it ready?', text: 'Somebody asks: “When will the paper be ready?” Without help, the models make up a time. On the table is a message with the real one.', sheets: ['rule', 'fact'], ask: d.letters.paper, run: (w, on) => d.facts[`${w}-${+on.includes('rule')}${+on.includes('fact')}`], most: ['The time is right: five in the morning', 'At most 30 words', 'The answer comes within 5 seconds'],
    check: (a, on) => [[/five|\b5\b|5:00|05:00/i.test(a[0]) && !/\b6\b|\bwas printed|by now|already|assume/i.test(a[0]), `“${plain(a[0]).slice(0, 150)}”`, !on.includes('fact') ? 'Nobody has told it. The message with the real time is still on the table.' : /\bwas printed|by now|already/i.test(a[0]) ? 'The time is right, but it says the paper is already printed. It’s still night! Try another model.' : 'The time is in the list, but this answer doesn’t say it clearly.'], short(a, 30), quick(a, 5)], next: ['With the real time in its messages, the model doesn’t have to make anything up.', () => r.end(9, 'You know what a model needs!', 'All three questions are answered', 'A model only knows what it was trained on and what’s in its messages. Your app decides what’s in them, every single time.')] });
  one();
}
