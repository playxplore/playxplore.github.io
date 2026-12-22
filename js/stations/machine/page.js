// Station 11: all the parts together, and why models make things up.
// Built by both: Ghanshyam's parts are journey.js, build.js and facts.js. Raunak's parts, broken.js and
// chatbots.js, are loaded if they're there; until then the page says they're coming.
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import '../../lib/words.js';
import { addWords } from '../../lib/glossary.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, text, arrow, slab, C } from '../../lib/draw.js';
import { journey } from './journey.js';
import { builder } from './build.js';
import { facts } from './facts.js';

addWords({
  'making things up': ['Making things up (hallucination)', 'When a model writes something false as if it were true. It isn’t lying: it only knows what text is likely, not what’s true.', 'Like someone who always answers confidently, even when they’re guessing.'],
});
const style = () => new Promise((ok) => {
  if (document.querySelector('link[data-station="machine"]')) return ok();
  document.head.append(h('link', { rel: 'stylesheet', href: 'css/machine.css', 'data-station': 'machine', onload: ok, onerror: ok }));
});
// A part of the page that Raunak builds in its own file. The file exports build(root), which fills the
// element it gets. Until the file exists, the page says the part is coming.
async function theirs(file, title, what) {
  const box = h('div', { class: 'block' });
  try { const mod = await import(file); await mod.build(box); return box; } catch (e) {
    // a missing file just means "not built yet"; any other error is a bug worth seeing while building
    if (!/dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(String(e))) console.warn(`station 11, ${file}:`, e);
    return block(title, null, h('div', { class: 'note' }, P(`**Coming soon.** ${what}`)));
  }
}
const floors = (n, y0 = 150) => Array.from({ length: n }, (_, i) => `<rect x="112" y="${y0 - i * 10}" width="96" height="7" rx="3" fill="${i % 2 ? C.blue : C.red}"/>`).join('');

export async function build(root) {
  root.classList.add('st-machine');      // css/machine.css only applies inside this page
  const [d, b] = await Promise.all([load('machine'), load('block'), style()]);
  const j = d.journey;
  root.append(...top({
    title: 'The whole machine', lede: 'You’ve met every part. Now watch them work together on our sentence, from the first letter to the word GPT-2 picks. And find out why a machine that’s this good at text can still make things up.',
    skip: ['What if one kind of part is missing?', `“${b.noattention[0][0]}”`, `“${b.base.top[0][0]}”`, 'Switch off attention on all twelve floors, and GPT-2 guesses **' + b.noattention[0][0] + '**: “too” can no longer reach back to the animal. Every part earns its place.'],
    flow: [
      ['In: a piece of text', svg('A thread of beads ending in a gap', thread('M10,85H310'), bead(70, 85, 'it'), bead(130, 85, 'was'), bead(194, 85, 'too'), bead(262, 85, '?', { f: C.gold }))],
      ['What happens: tokens, lists, twelve floors, scores', svg('Beads going up into a tower of twelve floors', floors(12), arrow(160, 168, 160, 158, C.ink), text(160, 18, 'scores for every token', { s: 15 }))],
      ['Out: one more piece, then again', svg('The new bead scared joins the thread', thread('M10,85H310'), bead(90, 85, 'was'), bead(160, 85, 'too'), bead(240, 85, 'scared', { f: C.gold }))]],
    ours: `It goes through every station at once: ${j.tokens.length} tokens, ${j.width} numbers each, 12 floors, and out comes “${j.top[0].word}”, with ${j.top[0].chance.toFixed(1)}%.`,
    words: ['token', 'embedding', 'block', 'softmax', 'making things up'],
  }).filter(Boolean),      // no film yet: Raunak renders it, then add movie: ['machine', 'The whole machine', seconds]
  block('The sentence’s journey', 'Step through it. Every number here is GPT-2’s own.', ...journey(j)),
  h('div', { class: 'block' }, builder()),
  await theirs('./broken.js', 'Find the broken part', 'A game where one part of the machine is broken, and you work out which.'),
  block('Why models make things up', 'GPT-2 is very good at text that sounds right. But nothing in the machine checks whether it is right. Try it.', h('div', { class: 'block-in' }, facts(d.facts))),
  await theirs('./chatbots.js', 'From GPT-2 to a chatbot', 'Encoders and decoders, and what today’s chatbots add on top of a model like GPT-2.'),
  block('Three quick questions', null, questions('machine', [
    { q: 'In which order does our sentence meet these parts?', a: 1, pic: svg('Three parts: tokens, floors, softmax', slab(70, 85, 100, 'softmax', C.blue), slab(160, 85, 70, 'tokens', C.ink), slab(250, 85, 100, '12 floors', C.red)),
      o: ['Softmax, tokens, 12 floors', 'Tokens, 12 floors, softmax', '12 floors, tokens, softmax'], why: 'First the text is cut into [[token|tokens]], then it climbs the floors, and only at the very top do scores become chances.' },
    { q: 'GPT-2 says the telephone was invented by John D. Rockefeller. Why?', a: 2, pic: svg('A bead with a question mark', thread('M10,85H310'), bead(120, 85, 'invented by'), bead(240, 85, '?', { f: C.gold })),
      o: ['It looked it up in a wrong book', 'Someone typed in a false fact', 'It writes what sounds likely, and nothing checks the facts'], why: 'A model learns what text usually looks like. A famous name after “was” sounds likely, so out it comes. That’s [[making things up]].' },
    { q: 'How many times does the whole machine run to write a 20-piece answer?', a: 0, pic: svg('Twenty beads on a thread', thread('M10,85H310'), Array.from({ length: 10 }, (_, i) => `<circle cx="${30 + i * 29}" cy="85" r="11" fill="${i % 2 ? C.ink : C.red}"/>`)),
      o: ['20 times, once for every piece', 'Once, for the whole answer', '12 times, once for every floor'], why: 'Every piece is one full trip through all the parts. The 12 floors are inside each trip.' },
  ])),
  P('The journey and the six sentences are GPT-2 small’s own, from tools/make_machine.py: it always took its favourite next piece. Whether each sentence is true is our own check, explained after each answer.', 'source'));
}
