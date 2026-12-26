// The last question of an interview: a function that you write yourself. Real Python runs the tests, as often as you like. Then you see one good way to write it.
import { h, btn } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { bench, listing, T, wake } from '../kit.js';
import { python } from '../desk.js';

// t: { name, say, type, tests, tail, help(got, code), check(code), solution, why }. answer(ok): what js/lib/interview.js wants to know
export function task(t, answer) {
  let over = false; const spot = h('div'), hint = h('div', { class: 'py-hint', role: 'status' }), model = h('div', { class: 'py-model' }), row = h('div', { class: 'row' }), say = (text, cls = '') => { hint.className = `py-hint ${cls}`; hint.replaceChildren(...(text ? [T(text)] : [])); };
  const end = (ok) => { if (over) return; over = true; row.remove(); say(''); spot.querySelectorAll('.py-row button, .py-keys button, textarea').forEach((x) => { x.disabled = true; }); model.replaceChildren(h('b', { text: ok ? 'Another way to compare yours with' : 'One good way to write it' }), listing(t.solution)); answer(ok); };
  const f = { async wake() { if (python.ready) return; say('Python is waking up. The first time takes a few seconds …'); await wake(); say(''); }, lose(text) { play('bad'); say(text, 'no'); }, win: () => end(true), next() {}, help() {}, show: (...k) => spot.replaceChildren(...k) };
  bench(f, { signs: '"()=[]{}<>:.,+-*/%_⇥', keep: Math.max(7, t.solution.split('\n').length + 1), type: t.type, tests: t.tests, tail: t.tail, help: (got, r, code) => t.help?.(got, code), check: (r, code) => t.check?.(code) }, () => {});
  row.append(btn('I can’t solve it', () => end(false), 'quiet')); return h('div', { class: 'py-task' }, T(`${t.say} Run the tests as often as you like. If all of them pass, the question is yours.`), spot, hint, row, model);
}
