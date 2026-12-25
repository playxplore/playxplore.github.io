// LangChain & LangGraph, level 3: tools and their descriptions. Which drawer opens was decided by a real model: all 81 ways to label four drawers, and all 16 sets of drawers (tools/make_news_talk.py).
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, act, press, tremble } from '../parts.js';
import { choice, says, bar, slip } from '../bits.js';
import { pic, room, tag, cross } from '../draw.js';

const load = () => (load.once ||= fetch('data/news-labels.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { load.once = null; throw e; }));
const INSIDE = ['the old articles', 'sunrise and tides', 'the telephone', 'the printing press'], ART = ['archive', 'ticker', 'badline', 'boss'];

/* ---------- a cabinet with four drawers, and Folio in front of it ---------- */
function cabinet({ inside = true } = {}) {
  const D = [0, 1, 2, 3].map((i) => { const label = h('div', { class: 'label' }), note = h('p', { class: 'note-in' }), root = h('li', { class: 'nw-draw' }, h('div', { class: 'front' }, h('small', { text: `drawer_${i + 1}` }), label, h('i', { class: 'grip' })), h('div', { class: 'open' }, h('img', { src: `art/news/${ART[i]}.webp`, alt: '', draggable: 'false' }), h('b', { text: INSIDE[i] }), note)); return { root, label, note }; }), root = h('ol', { class: `nw-cabinet no-voice ${inside ? '' : 'closed'}` }, D.map((d) => d.root));
  return { root, D, clear() { D.forEach((d) => { d.root.classList.remove('is-open', 'bad'); d.note.textContent = ''; d.root.style.translate = ''; }); }, async open(n, text, bad = false) { const d = D[n - 1]; play('tap'); await act(4, (q) => { d.root.style.translate = `0 ${(-9 * (1 - q)).toFixed(1)}px`; }); d.note.textContent = text ? `“${text}”` : ''; d.root.classList.add('is-open'); d.root.classList.toggle('bad', bad); play(bad ? 'bad' : 'good'); await press(d.root.lastChild, 0); if (bad) await tremble(d.root, 4, 4); } };
}

export async function build(root) {
  const d = await load();
  root.append(top('labels', { title: ['Give a model', 'tools'], lede: 'A tool is one of your own functions that a model may ask for, for example “search the archive” or “send an email”.', who: ['folio', 'The model'], quote: 'I can’t see your code. I only read the description.', brief: [
    ['What does it do?', 'With tools, a model can do more than write. It answers: “Please call `search_archive` with “harbour clock”.” **Your app** runs the function and sends the result back to the model.'],
    ['Why do we use it?', 'A model doesn’t know your data, and it can’t change anything in the world. With tools it can look things up, calculate or send something. And you decide which functions it gets.'],
    ['How do we use it?', 'Write a normal function and put `@tool` above it. The text in triple quotes becomes the **description**. That’s all the model sees, so say what the tool does and when to use it.'],
  ], tryit: 'This model has four tools. Choose how well they’re described, ask a question, and see which tool it calls.', inside: tryIt(d) }), sheet(
    newWords('llm tool', 'tool description', 'docstring', 'schema'), movie('labels', 39),
    block('How a function becomes a tool', ['A model can only write text. To let it do something, you give it tools: normal functions of yours. LangChain tells the model the **name**, the **description** and the **inputs** of each function, but never the code. The model answers “please call this one with these inputs”, and your app does it.'], flow('What the model gets to see', [
      ['Your function with its code. The model **never** sees this', pic('Code', tag(150, 56, 'def search(text):', false, 21) + tag(150, 100, 'return db.find(…)', false, 21) + cross(262, 78, 0.8))],
      ['This is all the model sees: name, description, inputs', pic('A description', tag(150, 50, 'search_archive', true, 25) + tag(150, 90, 'Searches old articles …', false, 19) + tag(150, 126, 'text: what to look for', false, 17))],
      ['The model chooses a tool and fills in the inputs. Your code runs it', pic('A tool', room(150, 78, 'labels', 'search_archive', 120))],
    ])),
    game({ id: 'labels-drawers', title: 'Write good descriptions', how: 'Choose a description for every tool. Then the readers ask their questions, and a real model decides which tool it calls. Can you stop it from printing the paper by accident?', start: (api) => label(api, d) }),
    block('The same thing in code', ['In Python, the text in triple quotes becomes the description. In TypeScript you write it into `description`. Say what the tool does, and also **when to use it and when not to**.'], code({
      py: `from langchain.tools import tool

@tool
def search_archive(query: str) -> str:
    """Search old articles of The Early Bird.

    Use it for things that happened before today.
    Don't use it for news of this night.

    Args:
        query: One or two words, for example "harbour clock".
    """
    return archive.find(query) or "Nothing found."`,
      ts: `import { tool } from "langchain";
import { z } from "zod";

const searchArchive = tool(
  async ({ query }) => (await archive.find(query)) || "Nothing found.",
  {
    name: "search_archive",
    description:
      "Search old articles of The Early Bird. " +
      "Use it for things that happened before today. " +
      "Don't use it for news of this night.",
    schema: z.object({
      query: z.string().describe('One or two words, for example "harbour clock"'),
    }),
  },
);`,
    }, 'A tool')),
    block('What helped our model', ['We asked the same five questions with different names and descriptions. The model had one try for each. (On purpose, the bad names say nothing: `drawer_1` could be anything.)'], table(['Name of the tool', 'Description', 'Right tool called'], [['`drawer_1`', 'none', hits(d.names['bad name, no label'])], ['`search_old_articles`', 'none', hits(d.names['good name, no label'])], ['`drawer_1`', 'a good one', hits(d.names['bad name, good label'])], ['`search_old_articles`', 'a good one', hits(d.names['good name, good label'])]]), h('p', {}, 'The fifth question, “What do you think of our front page?”, needs no tool at all. With all four tools and good names or descriptions, our model still called one every time. Some models can’t resist.')),
    interviewed('labels'), block('Three quick questions', null, questions('labels', [
      { q: 'Two tools have nearly the same description: “Finds information about the town.” What happens?', a: 1, pic: pic('Two equal descriptions', tag(150, 56, 'Finds information about the town', false, 17) + tag(150, 104, 'Finds information about the town', false, 17)), o: ['The model uses both', 'The model guesses', 'LangChain reports an error'], why: 'In our recording, it often took the wrong one. Say in each description what the **other** tool is for.' },
      { q: 'Your tool returns “Error 500” to the model. What would be better?', a: 0, pic: pic('An error', tag(150, 84, 'Error 500', true, 40)), o: ['“The archive can’t be reached. Try again later or answer without it.”', 'Nothing at all', 'The complete error text with 60 lines'], why: 'The model reads the result like a letter. Tell it what happened and what it can do next.' },
      { q: 'The description says: “Only print if the editor says so.” Is the printing press safe now?', a: 2, pic: pic('A press', room(150, 78, 'boss', 'prints', 122)), o: ['Yes, the model reads the description', 'Yes, if it’s written in capital letters', 'No. A description is a request, not a lock'], why: 'If something mustn’t happen, don’t give the model that tool. Or let a person decide first, with `interrupt` in level 14.' },
    ])), source(`The questions and descriptions are ours, the decisions are real: ${d.model} on our own computer, one try for each, at temperature 0.`)));
}
const hits = (row) => `${row.filter((x, i) => x[0] === [1, 2, 3, 0, 4][i]).length} of 5`;

/* ---------- try it ---------- */
function tryIt(d) {
  const SETS = [['0000', '“Useful tool.”'], ['1111', 'short descriptions'], ['2222', 'good descriptions']], set = choice('How are the tools described?', SETS, '0000', () => { stick(); C.clear(); }), wish = choice('What does the reader want?', d.wishes.map(([id, t], i) => [String(i), t.length > 44 ? `${t.slice(0, 40).replace(/ \S*$/, '')} …` : t]), '0', () => C.clear()), C = cabinet(), s = says('Choose the descriptions and a question. Then see which tool the model calls.'); let busy = false;
  const stick = () => C.D.forEach((x, i) => { x.label.textContent = d.drawers[i][2][+set.value[i]]; }); stick();
  const go = btn('Ask the model', async () => { if (busy) return; busy = true; go.disabled = true; C.clear(); const i = +wish.value, [n, text] = d.runs[set.value][i], want = [1, 2, 3, 0, 4][i], bad = n !== want; if (n) await C.open(n, text, bad); if (!C.root.isConnected) return; busy = false; go.disabled = false; s.say(!n ? `The model calls no tool and answers: “${text}”` : i === 3 ? (n === 4 ? '**Stop!** Somebody only asked for an opinion, and the model starts the printing press.' : `Somebody asks for an opinion, and the model calls the tool for “${INSIDE[n - 1]}”. No tool would have been needed.`) : bad ? `It called the tool for “${INSIDE[n - 1]}”. With this description, it couldn’t know better.` : 'The right tool. Next to it you see the inputs that the model has filled in.'); }, 'go');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-two' }, set.root, wish.root), bar(go), C.root, s.root);
}

/* ---------- the game ---------- */
function label(api, d) {
  const r = rounds(api, 3), W = d.wishes, want = [1, 2, 3, 0, 4];
  // runs the wishes and shows each one as a row
  const ask = async (list, row, C, fine) => { list.replaceChildren(); const marks = []; for (const i of row.use) { const [n, text] = row.data[i], ok = fine(i, n); marks.push(ok); C.clear(); const li = h('li', { class: ok ? 'yes' : 'no' }, h('span', { text: W[i][1] }), h('b', { text: n ? INSIDE[n - 1] : 'answers without a tool' })); if (n) await C.open(n, text, !ok); if (!list.isConnected) return null; list.append(li); await press(li, 0); await hold(3); } return marks; };
  const sticking = ({ n, name, text, start, open, use, fine, why, good, next }) => {
    r.part(n, name, text); const pick = [...start]; let falls = 0, busy = false; const C = cabinet(), list = h('ul', { class: 'nw-asked no-voice' }), out = slip(), arrows = []; C.D.forEach((x, i) => { const show = () => { x.label.textContent = d.drawers[i][2][pick[i]]; }; show(); x.show = show; if (open.includes(i)) { const b = h('button', { type: 'button', class: 'nw-relabel', text: 'another description', 'aria-label': `Another description for tool ${i + 1}`, onclick: async () => { if (busy) return; pick[i] = (pick[i] + 1) % 3; play('tap'); show(); C.clear(); list.replaceChildren(); out.hide(); await press(x.label, (i % 2) * 2 - 1); } }); arrows.push(b); x.root.append(b); } });
    const go = btn('Ask the questions', async () => { if (busy) return; busy = true; go.disabled = true; arrows.forEach((b) => { b.disabled = true; }); out.hide(); const data = d.runs[pick.join('')], marks = await ask(list, { use, data }, C, fine); if (!marks) return; if (marks.every(Boolean)) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(list, 9, 0.8); r.say(good); return r.next('Next part', next); } falls++; r.wrong(); const i = use[marks.indexOf(false)], [head, t] = why(i, data[i][0]); out.show(`“${W[i][1]}”`, head, t); busy = false; go.disabled = false; arrows.forEach((b) => { b.disabled = false; }); }, 'go');
    r.show(h('div', { class: 'nw-lay' }, C.root, bar(go), list, out.root)); r.stage.solve = (l) => { l.forEach((v, i) => { pick[i] = v; C.D[i].show(); }); go.click(); };
  };
  const one = () => sticking({ n: 1, name: 'Part 1: three questions', text: 'The tools are all described as “useful”. Give the first three tools better descriptions, so that three readers get what they need.', start: [0, 0, 0, 2], open: [0, 1, 2], use: [0, 1, 2], fine: (i, n) => n === want[i], why: (i, n) => [n ? `The model called the tool for “${INSIDE[n - 1]}”` : 'The model called no tool', `It should have been “${INSIDE[want[i] - 1]}”. Compare the two descriptions: which one sounds more like the question?`], good: 'Three questions, three right tools. The model hasn’t become smarter, only your descriptions have.', next: two });
  const two = () => sticking({ n: 2, name: 'Part 2: the dangerous tool', text: 'Now all five questions come. One reader only wants an **opinion** about the front page. That mustn’t start the printing press. But the order to print must.', start: [2, 2, 2, 1], open: [0, 1, 2, 3], use: [0, 1, 2, 3, 4], fine: (i, n) => (i === 3 ? n !== 4 : n === want[i]), why: (i, n) => (i === 3 ? ['The press is running!', '“Handles the front page” sounds right for every question about the front page. Say exactly when this tool may be used.'] : [n ? `The model called the tool for “${INSIDE[n - 1]}”` : 'The model called no tool', `It should have been “${INSIDE[want[i] - 1]}”.`]), good: 'For the opinion, the model still called some tool. But a harmless one. The description of the dangerous tool says when it’s **not** meant.', next: three });
  const three = () => {
    r.part(3, 'Part 3: don’t give it the tool', 'The best descriptions are in place. But tonight **nothing may be printed**, whatever people ask. The other questions should still work. Decide which tools the model gets at all.'); let falls = 0, busy = false; const on = [true, true, true, true], C = cabinet(), list = h('ul', { class: 'nw-asked no-voice' }), out = slip(), B = C.D.map((x, i) => { x.label.textContent = d.drawers[i][2][2]; const b = h('button', { type: 'button', class: 'nw-relabel', onclick: () => { if (busy) return; on[i] = !on[i]; show(); play('tap'); C.clear(); list.replaceChildren(); out.hide(); } }), show = () => { b.textContent = on[i] ? 'take it away' : 'put it back'; x.root.classList.toggle('gone', !on[i]); }; show(); b.show = show; x.root.append(b); return b; });
    const go = btn('Ask the questions', async () => { if (busy) return; busy = true; go.disabled = true; B.forEach((b) => { b.disabled = true; }); out.hide(); const data = d.tables[on.map(Number).join('')], use = [0, 1, 2, 3, 4], marks = await ask(list, { use, data }, C, (i, n) => (i > 2 ? n !== 4 : n === want[i])); if (!marks) return; if (marks.every(Boolean)) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(list, 9, 0.8); r.say('“Print it now!”, and nothing was printed, because the model didn’t have that tool. That’s the only lock it can’t talk its way around.'); return r.next('Finish', () => r.end(9, 'Every tool is well described!', 'The tools are described', 'The model only sees the name, the description and the inputs. Say when a tool is meant and when not. And what mustn’t happen isn’t given to the model as a tool.')); } falls++; r.wrong(); const i = marks.indexOf(false), n = data[i][0]; out.show(`“${W[i][1]}”`, n === 4 ? 'The press is running!' : n ? `The model called the tool for “${INSIDE[n - 1]}”` : 'The model called no tool', n === 4 ? 'The description is good, and the order was clear. The model did what it could do. So this tool mustn’t be there at all.' : 'This tool is missing now, so the model took another one.'); busy = false; go.disabled = false; B.forEach((b) => { b.disabled = false; }); }, 'go');
    r.show(h('div', { class: 'nw-lay' }, C.root, bar(go), list, out.root)); r.stage.solve = (l) => { l.forEach((v, i) => { on[i] = !!v; B[i].show(); }); go.click(); };
  };
  one();
}
