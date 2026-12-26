// A bench for tests: test_main.py on the left, and an app that can be broken. The tests really run, in Python (bench.py.js)
import { h, btn } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { editor, T, start, ask, wake, server, trouble } from '../kit.js';
import { APP, BROKEN, HARNESS, FILES } from './bench.py.js';

export const APPS = [APP, ...BROKEN.map(([, , [a, b]]) => APP.replace(a, b))];
let last = null;
export async function runTests(text, which) { if (last !== text) { const a = await start('tests', HARNESS(text, APPS), { files: FILES }); last = a.error || a.halt ? null : text; if (!last) return { broken: trouble(a).join(' '), tests: [] }; } const r = await ask('tests', 'GET', `/run?which=${which}`); if (r.halt) { last = null; return { broken: trouble(r).join(' '), tests: [] }; } try { return JSON.parse(r.body); } catch { return { broken: 'The tests stopped with an error.', tests: [] }; } }
export function bench({ code, quests, fin, keep }) {
  let at = 0, state = null; const ed = editor({ code, label: 'test_main.py, the tests', keep, signs: '"()[]{}:=._', go: () => go(), change: () => ed.clean() }), which = h('select', { 'aria-label': 'Which version of the app is tested', onchange: () => { play('tap'); go(); } }, [h('option', { value: 0, text: 'The right version' }), ...BROKEN.map(([n], i) => h('option', { value: i + 1, text: `Broken: ${n}` }))]);
  const out = h('ol', { class: 'sh-tests', 'aria-live': 'polite' }, h('li', { class: 'soft', text: 'Press “Run the tests”.' })), sum = h('p', { class: 'sh-sum' }), run = btn('Run the tests', () => go(), 'go'), cards = [...quests.map((q, i) => h('div', {}, h('small', { text: `Try this: ${i + 1} of ${quests.length}` }), T(q.say), q.put && h('button', { type: 'button', class: 'py-put', text: 'Write it for me', onclick: () => { ed.code = q.put; play('tap'); go(); } }))), h('div', {}, h('small', { text: 'Well done' }), T(fin))], task = h('div', { class: 'py-quest', 'aria-live': 'polite' }, cards), tell = () => cards.forEach((c, i) => c.classList.toggle('on', i === at)); tell();
  async function go() {
    if (run.disabled) return; run.disabled = true; ed.clean(); if (!server.ready) sum.textContent = 'Python is starting. The first time, that takes a few seconds.'; await wake(); const n = +which.value, r = await runTests(ed.code, n); run.disabled = false; if (!out.isConnected) return; const bad = r.tests.filter((t) => !t.ok), ms = r.tests.reduce((a, t) => a + (t.ms || 0), 0);
    out.replaceChildren(...(r.broken ? [h('li', { class: 'no' }, h('code', { text: r.broken }))] : r.tests.map((t) => h('li', { class: t.ok ? 'yes' : 'no' }, h('b', { text: t.ok ? 'PASSED' : 'FAILED' }), h('code', { text: t.name }), t.says && h('p', { text: `Line ${t.line}: ${t.says}` }))))); sum.textContent = r.broken ? '' : !r.tests.length ? 'No tests found. Their names have to begin with test_.' : `${r.tests.length - bad.length} passed, ${bad.length} failed, in ${(ms / 1000).toFixed(3)} seconds`; sum.className = `sh-sum ${r.broken || bad.length ? 'bad' : 'fine'}`; const line = r.line || bad[0]?.line; if (line) ed.oops(line); play(r.broken || bad.length ? 'bad' : 'good');
    state = { which: n, tests: r.tests, bad: bad.length, broken: !!r.broken, code: ed.code }; if (at < quests.length && !r.broken && quests[at].ok(state)) { at++; tell(); task.classList.remove('new'); void task.offsetWidth; task.classList.add('new'); }
  }
  return h('div', { class: 'sh-desk' }, task, h('div', { class: 'sh-file' }, h('b', { text: 'test_main.py' })), h('label', { class: 'sh-dial' }, h('b', { text: 'The app' }), which), h('div', { class: 'sh-sheetlet' }, ed.el), ed.keys, h('div', { class: 'sh-web' }, h('div', { class: 'row' }, run), sum, out));
}
