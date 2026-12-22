// Station 12: a practice interview. New questions every time, from easy to hard, each with a link to its lesson.
import '../../lib/words.js';
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { progress } from '../../lib/progress.js';
import { gate } from '../../boss/gate.js';
import { STATIONS } from '../../stations.js';
import raunak from './raunak.js';
import ghanshyam from './ghanshyam.js';

const BANK = [...raunak, ...ghanshyam], PLAN = [1, 1, 2, 2, 2, 3, 3, 3], LEVEL = ['', 'Warm-up', 'Getting serious', 'Tough one'];
const nameOf = (id) => STATIONS.find((s) => s.id === id).name;
// eight questions, easy to hard, spread over the stations, with one task you do yourself
export function choose(bank = BANK) {
  const used = new Set(), seen = {}, task = PLAN.lastIndexOf(3);
  return PLAN.map((level, i) => {
    const left = shuffle(bank.filter((q) => q.level === level && !used.has(q) && !!q.make === (i === task))).sort((a, b) => (seen[a.from] || 0) - (seen[b.from] || 0)), q = left[0];
    used.add(q); seen[q.from] = (seen[q.from] || 0) + 1; return q;
  });
}
export function build(root) {
  const covered = STATIONS.filter((s) => BANK.some((q) => q.from === s.id)), missing = STATIONS.filter((s) => !covered.includes(s) && !['machine', 'interview'].includes(s.id));
  root.append(h('div', { class: 'opening' }, h('h1', { text: 'Your job interview' }), P('Imagine you’re applying to a team that builds language models. Eight questions, from easy to hard, and new ones each time. If one goes wrong, we show you which station to visit again.', 'lede')),
    h('div', { class: 'block' }, interview()), gate(),
    P(`The questions cover: ${covered.map((s) => s.name).join(', ')}.${missing.length ? ` Still to come: ${missing.map((s) => s.name).join(', ')}.` : ''}`, 'source'));
}
const interview = () => game({
  id: 'interview', title: 'Take a seat',
  how: 'Think first, then answer. You get one try for each question, like in a real interview.',
  start({ body, finish, right, wrong }) {
    const list = choose(); let at = 0, hits = 0; const again = new Set();
    const ask = () => {
      const base = list[at], q = base.make ? { ...base, ...base.make() } : base, out = h('div', { class: 'after', role: 'status' }), space = h('div');
      const answer = (ok, truth) => {
        if (ok) hits++; else again.add(q.from); (ok ? right : wrong)(); at++;
        const next = btn(at < list.length ? 'Next question' : 'Hear the result', () => (at < list.length ? ask() : end()), 'go');
        out.replaceChildren(P(`**${ok ? 'Correct.' : 'Not quite.'}** ${!ok && truth ? `${truth} ` : ''}${q.why}`), h('p', { class: 'small' }, 'From the station ', h('a', { href: `#transformer/${q.from}`, text: nameOf(q.from) })), next); next.focus({ preventScroll: true });
      };
      if (q.o) {
        const right0 = q.o[q.a], opts = shuffle(q.o).map((t) => h('button', { type: 'button', class: 'opt', text: t, onclick: (e) => { opts.forEach((b) => { b.disabled = true; if (b.textContent === right0) b.classList.add('right'); }); const ok = t === right0; if (!ok) e.currentTarget.classList.add('wrong'); answer(ok); } }));
        space.append(h('div', { class: 'opts' }, opts));
      } else if (q.order) {
        const line = [], slots = h('ol', { class: 'line' }), names = shuffle([...new Set(q.order)]), row = h('div', { class: 'row' }), done = btn('That’s my block', () => { row.remove(); answer(line.every((x, i) => x === q.order[i])); }, 'go'), back = btn('Take one off', () => { line.pop(); draw(); });
        const draw = () => { slots.replaceChildren(...line.map((x) => h('li', { text: x }))); done.disabled = line.length < q.order.length; back.disabled = !line.length; adds.forEach((b) => { b.disabled = line.length >= q.order.length; }); }, adds = names.map((n) => h('button', { type: 'button', class: 'chip light', text: n, onclick: () => { line.push(n); draw(); if (line.length === q.order.length) done.focus({ preventScroll: true }); } }));
        row.append(...adds, back, done); space.append(P(`It has ${q.order.length} layers. You can use a part twice.`), slots, row); draw();
      } else {
        const input = h('input', { type: 'text', inputmode: 'numeric', id: 'iv-number', maxlength: 4, autocomplete: 'off' }), note = h('p', { class: 'small', role: 'status' });
        const form = h('form', { class: 'ask', onsubmit: (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) { note.textContent = 'Type a number first.'; return; } form.remove(); note.remove(); answer(Number(v) === q.answer, `You said ${v}.`); } }, h('label', { for: 'iv-number', text: 'Your answer' }), input, h('button', { type: 'submit', class: 'btn go', text: 'Answer' }));
        space.append(q.show, form, note);
      }
      body.replaceChildren(h('p', { class: 'hud', text: `Question ${at + 1} of ${list.length} · ${LEVEL[q.level]}` }), h('h3', { class: 'big-q', text: q.q, tabindex: -1 }), space, out); if (at) body.querySelector('.big-q').focus({ preventScroll: true });
    };
    const end = () => {
      const perfect = hits === list.length;
      finish(hits >= 7 ? 3 : hits >= 5 ? 2 : 1, hits >= 7 ? `${hits} of 8. You’re hired!` : hits >= 5 ? `${hits} of 8. They’d like to see you again` : `${hits} of 8. Not this time`, again.size ? 'Have another look at the stations below, then come back. You’ll get new questions.' : 'Every answer was right. And something opened below …');
      if (perfect) { progress.unlock('boss'); body.querySelector('.result').append(btn('Face the final boss', () => { const g = document.querySelector('.boss-gate'); g.scrollIntoView({ block: 'center' }); g.querySelector('.btn').focus({ preventScroll: true }); }, 'go')); }
      else body.querySelector('.result').append(P('**The final boss stays locked** until all eight are right.', 'small'));
      if (again.size) body.querySelector('.result').append(h('ul', { class: 'again' }, [...again].map((id) => h('li', {}, h('a', { href: `#transformer/${id}`, text: nameOf(id) })))));
    };
    ask();
  },
});
