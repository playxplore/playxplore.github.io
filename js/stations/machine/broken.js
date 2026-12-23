// Game: one part of GPT-2 is broken. Run up to three tests, then point at the part. Every reading is real
// (tools/make_broken.py): we broke GPT-2 small in six ways and measured what changed.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { load } from '../../lib/data.js';

const TESTS = 3, ROUNDS = 4;
const n0 = (x) => x.toLocaleString('en-US').replace('-', '−');
const show = (t) => (t === ' ' ? 'a space' : t === '\n' ? 'a new line' : /[a-z0-9]/i.test(t) ? `“${t.trim()}”` : `the sign “${t.trim()}”`);
const nice = (t) => `“${t.replace("'", '’')} …”`;
const pct = (v, bare) => (bare ? n0(v) : `${n0(v)}%`);      // bare: a score that never went through softmax

// from top to bottom, as the machine stands: text goes in below
const PARTS = [
  ['softmax', 'Softmax', 'It gives the scores back untouched, so they don’t add up to 100%. The best word is still on top, but these are no chances: some are far below zero.'],
  ['norm', 'Normalising, on one floor', 'Without it on floor 8, the numbers shoot up to about 178,000 there and stay that big. The floors above can’t work with that.'],
  ['shortcut', 'The shortcut, on one floor', 'Without it on floor 7, the word’s list is replaced instead of added to. Nearly everything the floors below had collected is gone.'],
  ['attention', 'Attention, on every floor', 'No word can look back, so “too” only knows itself. That’s why another beginning changes nothing, not even the chance.'],
  ['position', 'Position numbers', 'Without them, floor 1 sees a bag of words. Swapping two of them makes no difference at all, but another beginning still does.'],
  ['tokenizer', 'Tokenizer', 'It cuts the text into single letters, 53 of them. GPT-2 hardly ever saw text like that while it learned.'],
];

// twelve bars, one for each floor, with a line where a healthy GPT-2 is
function floors(values, healthy, height, label) {
  const bars = values.map((v, i) => `<rect x="${22 + i * 25}" y="${120 - height(v)}" width="17" height="${Math.max(2, height(v))}" rx="4" fill="#8773fc"/><path d="M${19 + i * 25},${120 - height(healthy[i])}h23" stroke="#171942" stroke-width="3"/><text x="${30.5 + i * 25}" y="138">${i + 1}</text>`).join(''), box = h('div', { class: 'fx-chart' });
  box.innerHTML = `<svg viewBox="0 0 330 146" role="img" aria-label="${label}" font-family="Orbit, sans-serif" font-size="13" text-anchor="middle" fill="#565989">${bars}</svg>`;      // our own drawing, only numbers from our data
  return box;
}

const CHECKS = [
  ['tokens', 'Look at the tokens', (b, d) => [P(`Our sentence became **${b.tokens.length} tokens**: ${b.tokens.slice(0, 12).map((t) => `“${t}”`).join(' ')}${b.tokens.length > 12 ? ' …' : '.'}`), P(`A healthy GPT-2 makes ${d.breaks.healthy.tokens.length}.`, 'small')]],
  ['swap', 'Swap two words', (b, d) => [P(`We swap “animal” and “street”. What “too” takes in on floor 1 changes by **${b.swap}%**.`), P(`In a healthy GPT-2 it changes by ${d.breaks.healthy.swap}%. Small, but not zero.`, 'small')]],
  ['other', 'Change the beginning', (b, d, bare) => [P(`Our sentence gives ${show(b.guess[0])} with ${bare ? 'a score of ' : ''}**${pct(b.guess[1], bare)}**. ${nice(d.other)} gives ${show(b.other[0])} with **${pct(b.other[1], bare)}**.`), P(`A healthy GPT-2 goes from ${show(d.breaks.healthy.guess[0])} (${pct(d.breaks.healthy.guess[1])}) to ${show(d.breaks.healthy.other[0])} (${pct(d.breaks.healthy.other[1])}).`, 'small')]],
  ['size', 'Measure the numbers', (b, d) => { const s = b.size.slice(1), ok = d.breaks.healthy.size.slice(1), top = Math.max(...s); return [P(`How big is the list of numbers for “too”, after each floor? The highest is **${n0(top)}**.`), floors(s, ok, (v) => Math.log10(v) * 20, `Size after floors 1 to 12: ${s.map(n0).join(', ')}`), P(`Violet: this machine. Dark lines: a healthy GPT-2, which goes up to ${n0(Math.max(...ok))}. The chart is squeezed: a bit taller means a lot bigger.`, 'small')]; }],
  ['kept', 'Follow the word up', (b, d) => { const low = Math.min(...b.kept.slice(1)), at = b.kept.indexOf(low, 1) + 1; return [P(`How much does the list for “too” still look like itself after each floor? From floor 2 on, the lowest is **${low}** out of 100, on floor ${at}.`), floors(b.kept, d.breaks.healthy.kept, (v) => v * 1.05, `Likeness on floors 1 to 12: ${b.kept.join(', ')}`), P('Violet: this machine. Dark lines: a healthy GPT-2.', 'small')]; }],
  ['sum', 'Add up the chances', (b, d, bare) => [P(`The top three: ${b.top.map(([w, v]) => `${show(w)} ${pct(v, bare)}`).join(', ')}. All 50,257 together: **${pct(b.sum, bare)}**.`), P('Chances should add up to 100%.', 'small')]],
];

export async function build(root) {
  const d = await load('broken');
  root.append(game({
    id: 'machine-broken', title: 'Find the broken part',
    how: `We broke one part of GPT-2. Four machines, a different fault each time. You have ${TESTS} tests for each one. Then tap the broken part. The readings are real.`,
    start({ body, right, wrong, finish }) {
      const rounds = shuffle(PARTS.map(([id]) => id)).slice(0, ROUNDS); let at = 0, hits = 0, used = 0;
      const play = () => {
        const id = rounds[at], b = d.breaks[id]; let left = TESTS;
        const hud = h('p', { class: 'hud' }), notes = h('div', { class: 'fx-notes', role: 'status' }), out = h('div', { class: 'after', role: 'status' });
        const tell = () => { hud.textContent = `Machine ${at + 1} of ${ROUNDS} · ${left} ${left === 1 ? 'test' : 'tests'} left · ${hits} found`; };
        const tests = CHECKS.map(([, name, read]) => { const t = btn(name, () => { left--; used++; t.disabled = true; notes.append(h('div', { class: 'fx-note' }, h('b', { text: name }), read(b, d, id === 'softmax'))); if (!left) tests.forEach((x) => { x.disabled = true; }); tell(); }); return t; });
        const parts = PARTS.map(([key, name]) => h('button', { type: 'button', class: 'fx-part', text: name, onclick: (e) => {
          const ok = key === id; if (ok) hits++; (ok ? right : wrong)();
          parts.forEach((p, i) => { p.disabled = true; if (PARTS[i][0] === id) p.classList.add('right'); }); if (!ok) e.currentTarget.classList.add('wrong'); tests.forEach((x) => { x.disabled = true; });
          at++; const [, real, why] = PARTS.find((p) => p[0] === id), more = at < ROUNDS;
          const go = btn(more ? 'Next machine' : 'See how you did', () => (more ? play() : done()), 'go');
          out.replaceChildren(P(`**${ok ? 'Found it.' : `Not that one. It was: ${real[0].toLowerCase()}${real.slice(1)}.`}** ${why}`), go); hud.textContent = `Machine ${at} of ${ROUNDS} · ${hits} found`; go.focus({ preventScroll: true });
        } }));
        body.replaceChildren(hud,
          h('p', { class: 'fx-line' }, `${d.ours.replace("'", '’')} `, h('b', { text: show(b.guess[0]) })),
          P(id === 'softmax' ? 'The guess looks fine, but the alarm is on. Something is broken.' : 'That’s this machine’s best guess. It should be “scared”.'),
          h('div', { class: 'fx' },
            h('div', {}, h('h3', { text: 'Run a test' }), h('div', { class: 'fx-tests' }, tests), notes),
            h('div', {}, h('h3', { text: 'Which part is broken?' }), h('div', { class: 'fx-machine' }, h('small', { text: '↑ next word out' }), parts, h('small', { text: '↑ text in' })))), out);
        tell();
      };
      const done = () => finish(hits === ROUNDS ? 3 : hits >= ROUNDS - 1 ? 2 : 1, `You found ${hits} of ${ROUNDS}, with ${used} tests`,
        'Every part leaves its own trace. That’s also how people study models like GPT-2: switch something off, measure, and see what changes.');
      play();
    },
  }));
}
