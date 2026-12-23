// The opening: finish the sentence yourself, then see what GPT-2 thinks of your word.
import { guide } from '../../transformer/art.js';
import { h, P, percent } from '../../lib/ui.js';

// Both context windows share a 0–20% axis.
function bars(rows, mark) {
  return h('ol', { class: 'bars' }, rows.map(([w, v], i) =>
    h('li', { class: w === mark ? 'mine' : null },
      h('span', { text: w }), h('div', {}, h('i', { style: `--w:${v / 20};animation-delay:${i * 65}ms` })),
      h('b', { text: percent(v) }))));
}

export function context({ sentence, compare }) {
  const plot = h('div', { role:'status' });
  const controls = ['Last four words', 'Full sentence'].map((label, i) =>
    h('button', { text:label, onclick:()=>show(i) }));
  function show(full) {
    controls.forEach((el,i)=>el.setAttribute('aria-pressed', String(i===full)));
    const rows = full ? compare.all : compare.short.top;
    const suffix = compare.short.text;
    plot.replaceChildren(
      h('p', {class:'scope-line'}, h('span', {class:full?'':'masked',text:sentence.slice(0,-suffix.length).replace("'",'’')}),suffix,' ',h('strong',{text:rows[0][0]})),
      bars(rows.slice(0,3)),
      P(full ? 'With the animal and the street in view, “scared” takes the lead.' : 'With just “because it was too”, GPT-2 favours “late”.', 'small'));
  }
  show(0);
  return h('section',{class:'scope block'},h('h2',{text:'What if it forgets the start?'}),
    P('Change how much GPT-2 can read. Watch its three most likely next words change.'),
    h('div',{class:'switch'},controls),plot);
}

export function opening({ sentence, words, compare }) {
  const out = h('div', { class: 'verdict', role: 'status' });
  const input = h('input', { id: 'my-word', type: 'text', maxlength: 24, autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false' });
  const art = h('div', { class:'guide' });
  art.innerHTML = guide;
  const gap = h('span', { text: '____' });
  input.placeholder = 'Your next word';
  input.setAttribute('aria-label','Your next word');
  const check = (e) => {
    e.preventDefault();
    const w = input.value.trim().toLowerCase().replace(/[.,!?…]+$/, '');
    if (!w) { out.replaceChildren(P('Type one word first.')); input.focus(); return; }
    gap.textContent = w;
    const hit = Object.hasOwn(words, w) && words[w], top = compare.all;
    const say = /\s/.test(w) ? 'That’s more than one word. GPT-2 adds one piece at a time, so try a single word.'
      : !hit ? `“${w}” isn’t among GPT-2’s 3,000 likeliest words here. It can still be a good answer. GPT-2 just doesn’t expect it.`
      : hit[1] === 1 ? `You and GPT-2 agree. “${w}” is its number one, with a [[chance]] of ${percent(hit[0])}.`
      : `GPT-2 gives “${w}” a [[chance]] of ${percent(hit[0])}. That makes it number ${hit[1].toLocaleString('en-US')} on its list.`;
    out.replaceChildren(P(say), h('p', { class: 'small', text: 'GPT-2’s five favourites:' }), bars(top, w));
  };
  return h('section', { class: 'first-guess' },
    h('div',{class:'prompt'},art,
      h('h1',{text:'What comes next?'}),
      h('p',{class:'sentence'},sentence.replace("'", '’')+' ',gap),
      h('form',{class:'ask',onsubmit:check},input,h('button',{type:'submit',class:'btn go',text:'Check my guess →'})),
      P('Try a word and see how GPT-2 ranks it.','small')),
    out);
}
