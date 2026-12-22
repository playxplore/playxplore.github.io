// RAG, station 1: a model only knows what it read. Every answer is Llama 3.1's own, from tools/make_rag.py.
import '../words.js';
import { h, P, block, btn, term } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, slab, C } from '../../lib/draw.js';
import { library } from './library.js';

let data;
const load = async () => { const r = await fetch('data/rag.json'); if (!r.ok) throw new Error(`rag.json: ${r.status}`); return r.json(); };
const style = () => new Promise((ok) => { if (document.querySelector('link[data-rag]')) return ok(); document.head.append(h('link', { rel: 'stylesheet', href: 'css/rag.css', 'data-rag': '', onload: ok, onerror: ok })); });
export const nice = (t) => t.replaceAll("'", '’').replace(/"([^"]*)"/g, '“$1”');

export async function build(root) {
  [data] = await Promise.all([data || load(), style()]); const boat = data.asks[0], pay = data.asks.find((a) => a.id === 'pay');
  root.append(
    opening(data),
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['rag', 'llama 3.1', 'making things up', 'training data'].map((w) => term(w))),
    block('Why does this matter?', 'Everything a chatbot knows by itself comes from its [[training data]]. It hasn’t read your emails, your school’s timetable, or this morning’s news. And it doesn’t always say so. Here is the same model with the same question, twice:',
      h('div', { class: 'rag-two' }, h('div', {}, h('small', { text: 'From memory' }), h('p', { text: nice(pay.alone) }), h('b', { class: 'rag-stamp no', text: 'Made up' })), h('div', {}, h('small', { text: 'With the right page in front of it' }), h('p', { text: nice(pay.with[pay.page]) }), h('b', { class: 'rag-stamp yes', text: 'True' }))),
      P(`The question was: “${nice(pay.q)}” Nothing about the model changed. It only got something to read. That’s the whole idea of [[rag|RAG]].`)),
    h('div', { class: 'block' }, library(data)),
    block('But who picks the page?', 'You just did the hardest part yourself: you found the right page out of eight. A real system has thousands or millions of pages, and nobody to carry them. How a computer finds the right one in a blink is what most of this course is about.',
      h('ol', { class: 'flow', 'aria-label': 'RAG in three pictures' }, [
        ['Retrieve: find the right page', svg('One of four pages is picked out', slab(60, 85, 60, '', C.pale), slab(130, 85, 60, '', C.gold), slab(200, 85, 60, '', C.pale), slab(270, 85, 60, '', C.pale))],
        ['Augment: add it to the question', svg('A page and a question on one thread', thread('M20,85H300', 4, C.red), bead(95, 85, 'page', { f: C.gold }), bead(215, 85, 'question'))],
        ['Generate: write the answer', svg('The answer 15:30 on a thread', thread('M20,85H300', 4, C.red), bead(160, 85, '15:30', { f: C.red, w: 120 }))],
      ].map(([label, art]) => { const a = h('div', { class: 'art' }); a.innerHTML = art; return h('li', {}, a, h('b', { text: label })); }))),
    block('Three quick questions', null, questions('memory', [
      { q: 'Why did Llama invent a time for the boat?', a: 1, pic: svg('A question mark on a thread', thread('M20,85H300', 4, C.red), bead(160, 85, '17:00 ?', { f: C.gold, w: 130 })), o: ['It read an old timetable', 'It writes what sounds likely, and a boat time sounds likely', 'It wanted to trick you'], why: 'It never read a timetable for this island. It continues the text in a likely way, and “5:00 PM” is a likely boat time.' },
      { q: 'What changes in the model when it gets a page to read?', a: 0, pic: svg('A page on its way to the model', thread('M60,85H260', 4, C.red), bead(80, 85, 'page', { f: C.gold }), slab(250, 85, 90, 'model', C.blue)), o: ['Nothing. The page is only in front of it for this one question', 'It learns the page forever', 'It forgets something else'], why: 'The next question starts from zero again. That’s why the right page has to be found every time.' },
      { q: 'You ask a chatbot about a rule your school changed yesterday. What’s safest?', a: 2, pic: svg('Two pages, an old and a new one', slab(105, 85, 90, 'old', C.pale), slab(215, 85, 90, 'new', C.gold)), o: ['Trust it if it sounds sure', 'Ask twice', 'Give it the new rule to read'], why: 'It can’t know what was written after its training. And how sure it sounds tells you nothing.' },
    ])),
    P(`Tindle Island and its handbook are made up by us. The answers aren’t: ${data.model} wrote every one of them on our own computer, once from memory and once for each page. We always took its likeliest words, so it gives the same answers every time.`, 'source'));
}

// ask the model from memory, and only then see what the handbook says
function opening({ asks }) {
  const out = h('div', { class: 'rag-chat', role: 'status', 'aria-live': 'polite' }), left = new Set(asks.map((a) => a.id)), row = h('div', { class: 'row rag-asks' }); let turn = 0;
  const ask = async (a, b) => {
    const mine = ++turn; row.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); left.delete(a.id); const text = nice(a.alone), say = h('p', { class: 'rag-says' }), stamp = h('div'); out.replaceChildren(h('p', { class: 'rag-asked', text: nice(a.q) }), say, stamp);
    const words = text.split(' '), quick = matchMedia('(prefers-reduced-motion: reduce)').matches; for (let i = 1; i <= words.length; i += 1) { if (mine !== turn || !out.isConnected) return; say.textContent = words.slice(0, i).join(' '); if (!quick) await new Promise((ok) => setTimeout(ok, 45)); }
    stamp.append(btn('What does the handbook say?', (e) => { e.currentTarget.remove(); stamp.append(h('p', { class: 'rag-truth' }, h('b', { text: 'The handbook says: ' }), `“${nice(a.proof)}”`), h('p', { class: 'small', text: left.size ? 'Try another question, too.' : 'That was all five. It never read a word about this island.' })); }, 'go'));
  };
  row.append(...asks.map((a) => btn({ boat: 'The last boat', hat: 'My lost hat', pay: 'Paying at the café', dog: 'My dog', steps: 'The lighthouse steps' }[a.id], (e) => ask(a, e.currentTarget))));
  return h('div', { class: 'opening' }, h('h1', { text: 'Ask it something it can’t know' }),
    P('Tindle Island is so small that you won’t find it on any map. We made it up. So no chatbot has ever read about it. Ask one anyway: this is [[llama 3.1|Llama 3.1]], a real language model.', 'lede'), row, out);
}
