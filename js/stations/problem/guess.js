// Game 1: share out 20 marbles over the words that could come next, and compare with GPT-2's real chances.
// The 3D part is in pour.js, and loads when someone comes near.
import { h, P, btn, shuffle, percent } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { sfx } from '../../lib/sfx.js';

const ALL = 20, SKIP = 1;      // 20 marbles, 5% each. Six of the seven sentences: the umbrella stays home.
// Three beads need 80%: everything in “all others” already gives about 58%
const REST = 'all others';
// 20 marbles shared like the real chances. What rounding leaves over goes to the biggest remainders
export function deal(shares) { const raw = shares.map((v) => v / 100 * ALL), n = raw.map(Math.floor); raw.map((v, i) => [v - n[i], i]).sort((a, b) => b[0] - a[0]).slice(0, ALL - n.reduce((a, b) => a + b, 0)).forEach(([, i]) => { n[i]++; }); return n; }

export const guess = (all) => game({
  id: 'problem-guess', title: 'Share out the marbles',
  how: 'What comes next? GPT-2 doesn’t pick one word. It gives **every** word a chance. You have 20 marbles, 5% each: share them out like GPT-2 would. The last tube is for all other words together.',
  start({ body, finish, right, wrong }) {
    const rounds = all.filter((_, i) => i !== SKIP); let at = 0, total = 0, table = null, shares = [], words = [], compared = false;
    const hud = h('p', { class: 'hud' }), line = h('p', { class: 'line bench-goal' }), box = h('div', { class: 'bench low', tabindex: 0, role: 'application', 'aria-label': 'Five glass tubes. Hold a tube to pour marbles into it. With the keyboard: move with the arrow keys and hold space.' }), say = h('p', { class: 'say', role: 'status' }), go = btn('Compare with GPT-2', () => (compared ? next() : compare()), 'go'), fx = sfx();
    const tell = (t) => say.replaceChildren(...P(t).childNodes), left = (n) => { go.disabled = !compared && n > 0; if (!compared) tell(n === ALL ? 'Hold a tube to pour marbles into it. Tap a word to take its marbles back.' : n ? `**${n}** ${n === 1 ? 'marble' : 'marbles'} left.` : 'All shared out. Ready to compare? You can still change it.'); };
    body.replaceChildren(hud, line, box, h('div', { class: 'row bench-row' }, say, go)); go.disabled = true; tell('Loading …');
    const ask = () => { const r = rounds[at], four = shuffle(r.options); compared = false; words = [...four.map(([w]) => w), REST]; shares = [...four.map(([, v]) => v), 100 - four.reduce((a, [, v]) => a + v, 0)]; hud.textContent = `Sentence ${at + 1} of ${rounds.length}${at ? ` · ${Math.round(total / at)}% like GPT-2 so far` : ''}`; line.replaceChildren(`${r.text.replaceAll("'", '’')} `, h('b', { class: 'gap', text: '?' })); go.textContent = 'Compare with GPT-2'; left(ALL); table.set(words); };
    const compare = async () => {
      const mine = table.counts(), real = deal(shares), same = Math.round(mine.reduce((a, n, i) => a + Math.min(n * 100 / ALL, shares[i]), 0)); compared = true; go.disabled = true; total += same; at++; tell('And here come GPT-2’s marbles …'); await table.reveal(real, shares.map((v) => (v < 1 ? percent(v) : `${Math.round(v)}%`))); if (!box.isConnected) return;
      const r = rounds[at - 1]; (same >= 60 ? right : wrong)(); fx.play(same >= 60 ? 'done' : 'place'); if (same >= 60) table.cheer(); line.lastChild.textContent = r.options[0][0]; hud.textContent = `Sentence ${at} of ${rounds.length} · ${Math.round(total / at)}% like GPT-2 so far`;
      tell(`**${same}% the same as GPT-2.** Its favourite is “${r.options[0][0]}”, with ${percent(r.options[0][1])}. ${r.why}`); go.textContent = at < rounds.length ? 'Next sentence' : 'See how you did'; go.disabled = false; go.focus({ preventScroll: true });
    };
    const next = () => { if (at < rounds.length) return ask(); const same = Math.round(total / rounds.length); fx.free(); finish(same >= 80 ? 3 : same >= 65 ? 2 : 1, `You think ${same}% like GPT-2`, 'A [[language model]] doesn’t know one answer. It gives **every** possible next word a [[chance]]. High means “this often comes next in text”, and not “this is true”.'); };
    const near = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; near.disconnect(); Promise.all([import('./pour.js'), document.fonts.load('700 40px Barlow')]).then(([{ pour }]) => { if (!box.isConnected) return; table = pour(box, { all: ALL, onchange: left, sound: fx.play }); if (location.hostname === 'localhost') box.test = table.test; ask(); }).catch((e) => { console.warn('marbles', e); tell('This game needs 3D graphics, and they didn’t start here. The rest of the page works without it.'); }); }, { rootMargin: '300px' }); near.observe(box);
  },
});
