// The concept first, in every course: right after the opening of a level it says in plain words what the thing is, why we need it and how it works, in the real terms.
// Near the end comes "In an interview": real questions, and answers that work without the course's story. The words are in js/<folder>/clear.js, one entry per level:
//   CLEAR = { titles: [three questions], level: { name, what, why, how, asked: [{ q, a, words }] } }        name: a clearer title for the page. The plan: plans/clear.md
//   Where it stands: right after the opening. With after: '.class' it stands after this part of the opening, so before its toy, with into: '.class' at the end of this column. narrow: true: on narrow screens it stands right after the first words. names: true takes the level's name as the title. theme: the words of the story, only for tools/check_course.mjs
import { h, P, ticks } from './ui.js';
import { asked } from './asked.js';

const HEADS = ['What does it do?', 'Why do we use it?', 'How do we use it?'];
export async function clear(c, s, body) {
  if (!c.clear) return; let words; try { words = (await import(`../${c.clear === true ? c.folder : c.clear}/clear.js`)).CLEAR; } catch (e) { console.warn('no plain words for', c.id, e); return; }
  const x = words[s.id]; if (!x) return; const heads = x.titles || words.titles || HEADS, first = body.querySelector('h1')?.closest('section, header, div:not(:only-child)') || body.firstElementChild; let open = first; while (open?.parentElement && open.parentElement !== body) open = open.parentElement;
  const title = body.querySelector('h1'); const name = x.name || (words.names && s.name); if (name && title) { title.textContent = name; title.removeAttribute('aria-label'); }
  if (x.what) { const brief = h('section', { class: 'brief', 'aria-label': 'In short' }, [x.what, x.why, x.how].map((t, i) => t && h('div', {}, h('h2', { text: heads[i] }), [t].flat().map((p) => ticks(P(p)))))); const after = words.after && open?.querySelector(words.after), into = words.into && open?.querySelector(words.into); if (into) { brief.classList.add('tall'); into.append(brief); } else if (after) after.after(brief); else if (open && words.narrow && title) { const thin = matchMedia('(max-width: 900px)'), next = title.nextElementSibling, put = () => { (thin.matches ? (next?.matches('p') ? next : title) : open).after(brief); }; put(); thin.addEventListener('change', () => brief.isConnected && put()); } else if (open) open.after(brief); else body.prepend(brief); }
  if (x.asked) {
    const part = h('section', { class: 'block interviewed' }, h('h2', { text: 'In an interview' }), P('Could you explain this to somebody who has never seen this course? Say your own answer out loud first, then compare.'), asked(x.asked)), cards = body.querySelector('.qcards'); let at = cards; while (at?.parentElement && !/^(SECTION|ARTICLE)$/.test(at.tagName) && at.parentElement !== body) at = at.parentElement;
    if (at) at.before(part); else body.append(part);
  }
}
